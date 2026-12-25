import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonButton, IonIcon,
  IonSegment, IonSegmentButton, IonLabel, IonSkeletonText, AlertController, NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { trashOutline, mapOutline, alert, search, checkmark, flagOutline, calendarOutline, locationOutline, partlySunnyOutline, navigateOutline } from 'ionicons/icons';
import { ReportStore } from '../../services/report-store.service';
import { UiService } from '../../services/ui.service';
import { SceneComponent } from '../../components/scene.component';
import { StatusBadgeComponent } from '../../components/status-badge.component';
import { CategoryIconComponent } from '../../components/category-icon.component';
import { folio, relativeTime } from '../../utils/format';
import { CATEGORY_LABELS, PRIORITY_LABELS, Report, ReportStatus, STATUS_LABELS, STATUS_LIST } from '../../models/report.model';

@Component({
  selector: 'app-detalle',
  templateUrl: 'detalle.page.html',
  styleUrls: ['detalle.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonButton, IonIcon,
    IonSegment, IonSegmentButton, IonLabel, IonSkeletonText, StatusBadgeComponent, CategoryIconComponent, SceneComponent,
  ],
})
export class DetallePage {
  private route = inject(ActivatedRoute);
  private store = inject(ReportStore);
  private ui = inject(UiService);
  private alertCtrl = inject(AlertController);
  private nav = inject(NavController);

  readonly report = signal<Report | undefined>(undefined);
  readonly loading = signal(true);
  readonly busy = signal(false);

  readonly statuses = STATUS_LIST;
  readonly statusLabels = STATUS_LABELS;
  readonly categoryLabels = CATEGORY_LABELS;
  readonly priorityLabels = PRIORITY_LABELS;

  constructor() {
    addIcons({ trashOutline, mapOutline, alert, search, checkmark, flagOutline, calendarOutline, locationOutline, partlySunnyOutline, navigateOutline });
  }

  async ionViewWillEnter(): Promise<void> {
    this.loading.set(true);
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.report.set(await this.store.getById(id));
    this.loading.set(false);
  }

  goBack(): void {
    void this.nav.navigateBack('/tabs/reportes');
  }

  statusIcon(s: ReportStatus): string {
    return s === 'resuelto' ? 'checkmark' : s === 'en_revision' ? 'search' : 'alert';
  }

  statusNote(s: ReportStatus): string {
    return s === 'resuelto'
      ? 'Gracias por avisar, el problema ya se solucionó.'
      : s === 'en_revision'
        ? 'Estamos evaluando el problema.'
        : 'Todavía nadie lo ha revisado.';
  }

  folioOf(r: Report): string {
    return folio(r.id);
  }

  whenOf(r: Report): string {
    return relativeTime(r.createdAt);
  }

  mapUrl(r: Report): string {
    return `https://www.openstreetmap.org/?mlat=${r.latitude}&mlon=${r.longitude}#map=17/${r.latitude}/${r.longitude}`;
  }

  async changeStatus(ev: Event): Promise<void> {
    const r = this.report();
    const next = (ev as CustomEvent<{ value?: string | number }>).detail.value as ReportStatus | undefined;
    if (!r?.id || !next || next === r.status || this.busy()) return;
    this.busy.set(true);
    try {
      await this.store.updateStatus(r.id, next);
      this.report.set({ ...r, status: next });
      await this.ui.toast(`Estado cambiado a ${STATUS_LABELS[next]}`);
    } catch (e) {
      this.report.set({ ...r });
      await this.ui.toast(e instanceof Error ? e.message : 'No se pudo cambiar el estado.', 'error');
    } finally {
      this.busy.set(false);
    }
  }

  async confirmDelete(): Promise<void> {
    const r = this.report();
    if (!r?.id) return;
    const alert = await this.alertCtrl.create({
      header: 'Eliminar reporte',
      message: `Se eliminará "${r.title}". Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            void this.remove(r.id as string);
          },
        },
      ],
    });
    await alert.present();
  }

  private async remove(id: string): Promise<void> {
    this.busy.set(true);
    try {
      await this.store.remove(id);
      await this.ui.toast('Reporte eliminado');
      await this.nav.navigateBack('/tabs/reportes');
    } catch (e) {
      await this.ui.toast(e instanceof Error ? e.message : 'No se pudo eliminar.', 'error');
    } finally {
      this.busy.set(false);
    }
  }
}
