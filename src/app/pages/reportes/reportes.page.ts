import { Component, computed, inject, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonSearchbar,
  IonRefresher, IonRefresherContent, IonInfiniteScroll, IonInfiniteScrollContent, IonSkeletonText,
  IonFab, IonFabButton, IonIcon, IonButton, NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, cloudOfflineOutline } from 'ionicons/icons';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { ReportStore } from '../../services/report-store.service';
import { UiService } from '../../services/ui.service';
import { ReportCardComponent } from '../../components/report-card.component';
import { SceneComponent } from '../../components/scene.component';
import { PageHeroComponent } from '../../components/page-hero.component';
import { CategoryIconComponent } from '../../components/category-icon.component';
import { CATEGORY_LIST, ReportCategory, ReportStatus } from '../../models/report.model';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-reportes',
  templateUrl: 'reportes.page.html',
  styleUrls: ['reportes.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonSearchbar,
    IonRefresher, IonRefresherContent, IonInfiniteScroll, IonInfiniteScrollContent, IonSkeletonText,
    IonFab, IonFabButton, IonIcon, IonButton, ReportCardComponent, PageHeroComponent, CategoryIconComponent, SceneComponent,
  ],
})
export class ReportesPage {
  private store = inject(ReportStore);
  private ui = inject(UiService);
  private nav = inject(NavController);
  private destroyRef = inject(DestroyRef);

  readonly reports = toSignal(this.store.reports$, { initialValue: [] });
  readonly loading = toSignal(this.store.loading$, { initialValue: false });
  readonly error = toSignal(this.store.error$, { initialValue: null });
  readonly online = toSignal(this.store.online$, { initialValue: true });
  readonly statusFilter = toSignal(this.store.statusFilter$, { initialValue: 'todos' as ReportStatus | 'todos' });

  readonly query = signal('');
  readonly category = signal<ReportCategory | 'todas'>('todas');
  readonly pageSize = signal(PAGE_SIZE);

  readonly categories = CATEGORY_LIST;
  readonly statusFilters: { value: ReportStatus | 'todos'; label: string }[] = [
    { value: 'todos', label: 'Todos' },
    { value: 'pendiente', label: 'Pendientes' },
    { value: 'en_revision', label: 'En revisión' },
    { value: 'resuelto', label: 'Resueltos' },
  ];
  readonly shortLabels: Record<ReportCategory, string> = {
    bache: 'Baches',
    luminaria: 'Luz',
    microbasural: 'Basura',
    senaletica: 'Señales',
    fuga_agua: 'Agua',
    otro: 'Otros',
  };

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const status = this.statusFilter();
    const cat = this.category();
    return this.reports().filter((r) => {
      if (status !== 'todos' && r.status !== status) return false;
      if (cat !== 'todas' && r.category !== cat) return false;
      if (!q) return true;
      return `${r.title} ${r.description} ${r.address ?? ''}`.toLowerCase().includes(q);
    });
  });
  readonly visible = computed(() => this.filtered().slice(0, this.pageSize()));
  readonly hasMore = computed(() => this.visible().length < this.filtered().length);

  private search$ = new Subject<string>();

  constructor() {
    addIcons({ add, cloudOfflineOutline });
    // Debounce en el buscador: evita filtrar en cada tecla.
    this.search$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((q) => {
        this.query.set(q);
        this.pageSize.set(PAGE_SIZE);
      });
  }

  onSearch(ev: Event): void {
    this.search$.next((ev as CustomEvent<{ value?: string | null }>).detail.value ?? '');
  }

  setStatus(value: ReportStatus | 'todos'): void {
    this.store.statusFilter$.next(value);
    this.pageSize.set(PAGE_SIZE);
  }

  setCategory(value: ReportCategory | 'todas'): void {
    this.category.set(value);
    this.pageSize.set(PAGE_SIZE);
  }

  async onRefresh(ev: Event): Promise<void> {
    await this.store.syncPending();
    await this.store.refresh();
    (ev.target as unknown as { complete: () => void }).complete();
    const err = this.store.error$.value;
    await this.ui.toast(err ?? 'Lista actualizada', err ? 'error' : 'info');
  }

  loadMore(ev: Event): void {
    this.pageSize.update((n) => n + PAGE_SIZE);
    void (ev.target as unknown as { complete: () => Promise<void> }).complete();
  }

  async retry(): Promise<void> {
    await this.store.refresh();
  }

  clearFilters(): void {
    this.query.set('');
    this.category.set('todas');
    this.store.statusFilter$.next('todos');
    this.pageSize.set(PAGE_SIZE);
  }

  goNew(): void {
    void this.nav.navigateForward('/tabs/nuevo');
  }
}
