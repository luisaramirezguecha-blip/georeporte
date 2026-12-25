import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonButton, IonIcon, NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { mapOutline, syncOutline, alert, search, checkmark } from 'ionicons/icons';
import { ReportStore } from '../../services/report-store.service';
import { UiService } from '../../services/ui.service';
import { CATEGORY_LABELS, CATEGORY_LIST, Report, STATUS_LABELS, STATUS_LIST } from '../../models/report.model';
import { PageHeroComponent } from '../../components/page-hero.component';
import { CategoryIconComponent } from '../../components/category-icon.component';

@Component({
  selector: 'app-resumen',
  templateUrl: 'resumen.page.html',
  styleUrls: ['resumen.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonButton, IonIcon,
    PageHeroComponent, CategoryIconComponent,
  ],
})
export class ResumenPage {
  private store = inject(ReportStore);
  private ui = inject(UiService);
  private nav = inject(NavController);

  readonly reports = toSignal(this.store.reports$, { initialValue: [] });
  readonly online = toSignal(this.store.online$, { initialValue: true });
  readonly pending = toSignal(this.store.pendingCount$, { initialValue: 0 });
  readonly syncing = toSignal(this.store.syncing$, { initialValue: false });

  readonly statuses = STATUS_LIST;
  readonly statusLabels = STATUS_LABELS;
  readonly categoryLabels = CATEGORY_LABELS;

  readonly counts = computed(() => {
    const result: Record<string, number> = { pendiente: 0, en_revision: 0, resuelto: 0 };
    for (const r of this.reports()) result[r.status]++;
    return result;
  });

  readonly total = computed(() => this.reports().length);
  readonly resolved = computed(() => this.counts()['resuelto']);
  readonly percent = computed(() => (this.total() ? Math.round((this.resolved() / this.total()) * 100) : 0));

  /** Cuántos reportes hay por tipo de problema, con su proporción para dibujar la barra. */
  readonly byCategory = computed(() => {
    const max = Math.max(1, ...CATEGORY_LIST.map((c) => this.reports().filter((r) => r.category === c).length));
    return CATEGORY_LIST.map((c) => {
      const n = this.reports().filter((r) => r.category === c).length;
      return { category: c, n, width: (n / max) * 100 };
    }).filter((x) => x.n > 0);
  });

  readonly located = computed(() =>
    this.reports().filter((r) => r.latitude !== undefined && r.longitude !== undefined).slice(0, 8)
  );

  constructor() {
    addIcons({ mapOutline, syncOutline, alert, search, checkmark });
  }

  mapUrl(r: Report): string {
    return `https://www.openstreetmap.org/?mlat=${r.latitude}&mlon=${r.longitude}#map=17/${r.latitude}/${r.longitude}`;
  }

  open(r: Report): void {
    void this.nav.navigateForward(['/reporte', r.id]);
  }

  async sync(): Promise<void> {
    if (!this.online()) {
      await this.ui.toast('Sin conexión por ahora. Enviaremos todo apenas vuelva internet.', 'error');
      return;
    }
    const sent = await this.store.syncPending();
    await this.store.refresh();
    await this.ui.toast(sent > 0 ? `Listo: ${sent} reporte(s) enviado(s)` : 'Todo está al día');
  }
}
