import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, firstValueFrom, pairwise, filter } from 'rxjs';
import { map } from 'rxjs/operators';
import { Report, ReportStatus } from '../models/report.model';
import { ReportApiService } from './report-api.service';
import { OfflineStorageService } from './offline-storage.service';
import { PeripheralsService } from './peripherals.service';

const isLocal = (id?: string) => !!id && id.startsWith('local-');
const byDateDesc = (a: Report, b: Report) => b.createdAt.localeCompare(a.createdAt);

/**
 * Estado de la aplicación (Observer / programación reactiva con BehaviorSubject).
 * Orquesta API remota, caché local y cola offline (offline-first).
 */
@Injectable({ providedIn: 'root' })
export class ReportStore {
  private api = inject(ReportApiService);
  private storage = inject(OfflineStorageService);
  private peripherals = inject(PeripheralsService);

  private server: Report[] = [];
  private queue: Report[] = [];
  private initialized = false;

  private readonly _reports$ = new BehaviorSubject<Report[]>([]);
  readonly reports$ = this._reports$.asObservable();
  readonly loading$ = new BehaviorSubject<boolean>(false);
  readonly syncing$ = new BehaviorSubject<boolean>(false);
  readonly error$ = new BehaviorSubject<string | null>(null);
  readonly statusFilter$ = new BehaviorSubject<ReportStatus | 'todos'>('todos');
  readonly online$ = this.peripherals.online$;
  readonly pendingCount$ = this._reports$.pipe(map((r) => r.filter((x) => x.pendingSync).length));

  /** Muestra de inmediato lo cacheado y luego actualiza desde la red. */
  async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    this.server = await this.storage.getCache();
    this.queue = await this.storage.getQueue();
    this.emit();

    // Al recuperar internet: sincroniza la cola automáticamente y refresca.
    this.peripherals.online$
      .pipe(pairwise(), filter(([prev, now]) => !prev && now))
      .subscribe(() => void this.syncPending().then(() => this.refresh()));

    if (this.peripherals.online$.value) {
      await this.syncPending();
      await this.refresh();
    }
  }

  async refresh(): Promise<void> {
    this.loading$.next(true);
    this.error$.next(null);
    try {
      if (!this.peripherals.online$.value) throw new Error('Sin conexión: mostrando datos guardados.');
      this.server = await firstValueFrom(this.api.getAll());
      await this.storage.saveCache(this.server);
    } catch (e) {
      this.error$.next(e instanceof Error ? e.message : 'No se pudo actualizar.');
    } finally {
      this.emit();
      this.loading$.next(false);
    }
  }

  /** Crea el reporte; si no hay red o falla el envío, lo deja en cola local. */
  async create(data: Omit<Report, 'id'>): Promise<{ synced: boolean; report: Report }> {
    if (this.peripherals.online$.value) {
      try {
        const created = await firstValueFrom(this.api.create(data));
        this.server = [created, ...this.server];
        await this.storage.saveCache(this.server);
        this.emit();
        return { synced: true, report: created };
      } catch {
        /* cae a la cola offline */
      }
    }
    const local: Report = { ...data, id: `local-${Date.now()}`, pendingSync: true };
    this.queue = [local, ...this.queue];
    await this.storage.saveQueue(this.queue);
    this.emit();
    return { synced: false, report: local };
  }

  /** Envía a la API los reportes creados sin conexión. Devuelve cuántos se sincronizaron. */
  async syncPending(): Promise<number> {
    if (this.syncing$.value || !this.queue.length || !this.peripherals.online$.value) return 0;
    this.syncing$.next(true);
    let done = 0;
    try {
      for (const item of [...this.queue]) {
        const { id: _id, pendingSync: _p, ...payload } = item;
        try {
          const created = await firstValueFrom(this.api.create(payload));
          this.queue = this.queue.filter((q) => q.id !== item.id);
          this.server = [created, ...this.server];
          done++;
        } catch {
          break; // se reintentará en la próxima sincronización
        }
      }
      await this.storage.saveQueue(this.queue);
      await this.storage.saveCache(this.server);
    } finally {
      this.emit();
      this.syncing$.next(false);
    }
    return done;
  }

  async getById(id: string): Promise<Report | undefined> {
    const found = this._reports$.value.find((r) => r.id === id);
    if (found || isLocal(id) || !this.peripherals.online$.value) return found;
    try {
      return await firstValueFrom(this.api.getById(id));
    } catch {
      return undefined;
    }
  }

  async updateStatus(id: string, status: ReportStatus): Promise<void> {
    if (isLocal(id)) {
      this.queue = this.queue.map((r) => (r.id === id ? { ...r, status } : r));
      await this.storage.saveQueue(this.queue);
    } else {
      await firstValueFrom(this.api.updateStatus(id, status));
      this.server = this.server.map((r) => (r.id === id ? { ...r, status } : r));
      await this.storage.saveCache(this.server);
    }
    this.emit();
  }

  async remove(id: string): Promise<void> {
    if (isLocal(id)) {
      this.queue = this.queue.filter((r) => r.id !== id);
      await this.storage.saveQueue(this.queue);
    } else {
      await firstValueFrom(this.api.delete(id));
      this.server = this.server.filter((r) => r.id !== id);
      await this.storage.saveCache(this.server);
    }
    this.emit();
  }

  private emit(): void {
    this._reports$.next([...this.queue, ...this.server].sort(byDateDesc));
  }
}
