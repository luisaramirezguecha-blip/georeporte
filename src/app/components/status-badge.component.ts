import { Component, input } from '@angular/core';
import { ReportStatus, STATUS_LABELS } from '../models/report.model';

/** Estado del reporte: píldora con punto de color y texto (no depende solo del color). */
@Component({
  selector: 'app-status-badge',
  template: `<span class="pill" [class]="kind()"><i></i>{{ label() }}</span>`,
  styles: [`
    :host { display: inline-block; }
    .pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; font-size: 0.75rem; font-weight: 700; line-height: 1.2; }
    i { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
    .pendiente { color: var(--gr-pendiente-fg); background: var(--gr-pendiente-bg); }
    .en_revision { color: var(--gr-revision-fg); background: var(--gr-revision-bg); }
    .resuelto { color: var(--gr-resuelto-fg); background: var(--gr-resuelto-bg); }
    .offline { color: var(--gr-offline-fg); background: var(--gr-offline-bg); }
  `],
})
export class StatusBadgeComponent {
  readonly kind = input.required<ReportStatus | 'offline'>();

  label(): string {
    const k = this.kind();
    return k === 'offline' ? 'Sin conexión' : STATUS_LABELS[k];
  }
}
