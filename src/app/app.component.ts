import { Component, OnInit, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  IonApp, IonRouterOutlet, IonMenu, IonContent,
  IonList, IonListHeader, IonItem, IonLabel, IonIcon, IonChip, MenuController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  albumsOutline, timeOutline, searchOutline, checkmarkCircleOutline, syncOutline,
  wifiOutline, cloudOfflineOutline, folderOpenOutline, location,
} from 'ionicons/icons';
import { ReportStore } from './services/report-store.service';
import { UiService } from './services/ui.service';
import { ReportStatus } from './models/report.model';
import { SceneComponent } from './components/scene.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [IonApp, IonRouterOutlet, IonMenu, IonContent, IonList, IonListHeader, IonItem, IonLabel, IonIcon, IonChip, SceneComponent],
})
export class AppComponent implements OnInit {
  private store = inject(ReportStore);
  private ui = inject(UiService);
  private router = inject(Router);
  private menu = inject(MenuController);

  readonly online = toSignal(this.store.online$, { initialValue: true });
  readonly syncing = toSignal(this.store.syncing$, { initialValue: false });
  readonly pending = toSignal(this.store.pendingCount$, { initialValue: 0 });
  readonly reports = toSignal(this.store.reports$, { initialValue: [] });
  readonly filter = toSignal(this.store.statusFilter$, { initialValue: 'todos' as ReportStatus | 'todos' });

  readonly filters: { value: ReportStatus | 'todos'; label: string; icon: string }[] = [
    { value: 'todos', label: 'Todos los reportes', icon: 'albums-outline' },
    { value: 'pendiente', label: 'Pendientes', icon: 'time-outline' },
    { value: 'en_revision', label: 'En revisión', icon: 'search-outline' },
    { value: 'resuelto', label: 'Resueltos', icon: 'checkmark-circle-outline' },
  ];

  constructor() {
    addIcons({ albumsOutline, timeOutline, searchOutline, checkmarkCircleOutline, syncOutline, wifiOutline, cloudOfflineOutline, folderOpenOutline, location });
  }

  ngOnInit(): void {
    void this.store.init();
  }

  async applyFilter(value: ReportStatus | 'todos'): Promise<void> {
    this.store.statusFilter$.next(value);
    await this.menu.close();
    await this.router.navigateByUrl('/tabs/reportes');
  }

  async syncNow(): Promise<void> {
    if (!this.online()) {
      await this.ui.toast('Sin conexión por ahora. Enviaremos todo apenas vuelva internet.', 'error');
      return;
    }
    const sent = await this.store.syncPending();
    await this.store.refresh();
    await this.menu.close();
    await this.ui.toast(sent > 0 ? `Listo: ${sent} reporte(s) enviado(s)` : 'Todo está al día');
  }
}
