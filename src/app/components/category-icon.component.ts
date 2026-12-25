import { Component, input } from '@angular/core';
import { ReportCategory } from '../models/report.model';

const COLOR: Record<ReportCategory, string> = {
  bache: '#e0735a',
  luminaria: '#d98a14',
  microbasural: '#3fa675',
  senaletica: '#4a78e0',
  fuga_agua: '#2fa5c0',
  otro: '#7b6fd6',
};

/** Ícono de cada tipo de problema: círculo de color con trazo blanco. */
@Component({
  selector: 'app-category-icon',
  template: `
    <svg [style.width.px]="size()" [style.height.px]="size()" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <circle cx="20" cy="20" r="20" [attr.fill]="color()" />
      <g transform="translate(8 8)" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        @switch (category()) {
          @case ('bache') {
            <path d="M6 21L10 3M18 21L14 3" /><path d="M12 5v2.500M12 10v2" /><ellipse cx="12" cy="17.500" rx="3.800" ry="2" />
          }
          @case ('luminaria') {
            <path d="M6 21h7" /><path d="M9.500 21V8a3 3 0 0 1 3-3H18" /><path d="M15.500 5H21l-1 4.500h-4z" />
          }
          @case ('microbasural') {
            <path d="M4 7h16" /><path d="M9 7V4.500h6V7" /><path d="M6 7l1 13h10l1-13" /><path d="M10 11v6M14 11v6" />
          }
          @case ('senaletica') {
            <path d="M12 12v9" /><rect x="4.500" y="3" width="15" height="9" rx="2" transform="rotate(-8 12 7.500)" />
          }
          @case ('fuga_agua') {
            <path d="M12 3c3.500 4.500 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-11z" />
          }
          @default {
            <path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2.500" />
          }
        }
      </g>
    </svg>
  `,
  styles: [`:host { display: inline-block; line-height: 0; flex: none; } svg { display: block; }`],
})
export class CategoryIconComponent {
  readonly category = input<ReportCategory>('otro');
  readonly size = input(40);

  color(): string {
    return COLOR[this.category()];
  }
}
