import { Component, inject, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { IonCard, IonIcon, NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronForward } from 'ionicons/icons';
import { CATEGORY_LABELS, Report } from '../models/report.model';
import { StatusBadgeComponent } from './status-badge.component';
import { CategoryIconComponent } from './category-icon.component';

/** Componente propio y reutilizable: tarjeta de una incidencia. */
@Component({
  selector: 'app-report-card',
  imports: [IonCard, IonIcon, StatusBadgeComponent, CategoryIconComponent, DatePipe],
  template: `
    <ion-card button class="card" (click)="open()" [attr.aria-label]="'Abrir reporte ' + report().title">
      <div class="row">
        <div class="media">
          @if (report().photo) {
            <img [src]="report().photo" alt="Foto del reporte" />
          } @else {
            <app-category-icon [category]="report().category" [size]="56" />
          }
        </div>
        <div class="body">
          <h3>{{ report().title }}</h3>
          <p class="meta">{{ categoryLabel() }} · {{ report().createdAt | date: 'dd/MM HH:mm' }}</p>
          @if (report().address) { <p class="meta addr">{{ report().address }}</p> }
          <div class="pills">
            <app-status-badge [kind]="report().status" />
            @if (report().pendingSync) { <app-status-badge kind="offline" /> }
          </div>
        </div>
        <span class="go"><ion-icon name="chevron-forward" aria-hidden="true"></ion-icon></span>
      </div>
    </ion-card>
  `,
  styles: [`
    .card { margin: 0 0 12px; border-radius: var(--gr-radius); background: var(--gr-card); box-shadow: var(--gr-shadow); }
    .row { display: flex; gap: 12px; padding: 12px; align-items: center; }
    .media { flex: none; width: 64px; height: 64px; display: grid; place-items: center; }
    .media img { width: 64px; height: 64px; border-radius: 18px; object-fit: cover; }
    .body { min-width: 0; flex: 1; }
    h3 { margin: 0 0 2px; font-size: 1rem; font-weight: 800; color: var(--gr-ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .meta { margin: 0; font-size: 0.8125rem; color: var(--gr-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pills { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }
    .go { flex: none; width: 34px; height: 34px; border-radius: 50%; background: var(--gr-coral); color: #fff; display: grid; place-items: center; font-size: 16px; }
  `],
})
export class ReportCardComponent {
  private nav = inject(NavController);
  readonly report = input.required<Report>();

  constructor() {
    addIcons({ chevronForward });
  }

  categoryLabel(): string { return CATEGORY_LABELS[this.report().category]; }
  open(): void { void this.nav.navigateForward(['/reporte', this.report().id]); }
}
