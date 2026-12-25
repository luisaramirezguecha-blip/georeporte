import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { Report } from '../models/report.model';

const CACHE_KEY = 'georeporte.cache';
const QUEUE_KEY = 'georeporte.queue';

/** Caché local y cola de reportes pendientes (offline-first) sobre @capacitor/preferences. */
@Injectable({ providedIn: 'root' })
export class OfflineStorageService {
  async getCache(): Promise<Report[]> {
    return this.read<Report[]>(CACHE_KEY, []);
  }
  async saveCache(reports: Report[]): Promise<void> {
    await this.write(CACHE_KEY, reports);
  }
  async getQueue(): Promise<Report[]> {
    return this.read<Report[]>(QUEUE_KEY, []);
  }
  async saveQueue(queue: Report[]): Promise<void> {
    await this.write(QUEUE_KEY, queue);
  }

  private async read<T>(key: string, fallback: T): Promise<T> {
    try {
      const { value } = await Preferences.get({ key });
      return value ? (JSON.parse(value) as T) : fallback;
    } catch {
      return fallback;
    }
  }
  private async write(key: string, data: unknown): Promise<void> {
    try {
      await Preferences.set({ key, value: JSON.stringify(data) });
    } catch (e) {
      console.warn('No se pudo guardar en el almacenamiento local', e);
    }
  }
}
