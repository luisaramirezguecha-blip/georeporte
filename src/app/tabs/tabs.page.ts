import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { listOutline, addCircleOutline, statsChartOutline } from 'ionicons/icons';

/** Navegación principal por pestañas (ion-tabs + ion-tab-bar). */
@Component({
  selector: 'app-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="reportes">
          <ion-icon name="list-outline"></ion-icon>
          <ion-label>Reportes</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="nuevo">
          <ion-icon name="add-circle-outline"></ion-icon>
          <ion-label>Nuevo</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="resumen">
          <ion-icon name="stats-chart-outline"></ion-icon>
          <ion-label>Resumen</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  styles: [`
    ion-tab-bar { --background: #fff; --color: var(--gr-muted); --color-selected: var(--gr-indigo); border: 0; border-radius: 28px;
      margin: 0 14px calc(12px + env(safe-area-inset-bottom)); padding: 0 6px; min-height: 64px; box-shadow: 0 10px 28px rgba(63, 70, 184, 0.22); contain: none; }
    ion-tab-button { min-width: var(--gr-touch); min-height: var(--gr-touch); font-size: 0.75rem; font-weight: 700; position: relative; --background-focused: transparent; }
    ion-tab-button.tab-selected::after { content: ''; position: absolute; bottom: 5px; width: 5px; height: 5px; border-radius: 50%; background: var(--gr-coral); }
  `],
})
export class TabsPage {
  constructor() {
    addIcons({ listOutline, addCircleOutline, statsChartOutline });
  }
}
