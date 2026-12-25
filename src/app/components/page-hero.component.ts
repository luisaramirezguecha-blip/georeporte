import { Component, input } from '@angular/core';
import { SceneComponent } from './scene.component';

/** Portada de cada pestaña: ilustración de la ciudad con título encima. */
@Component({
  selector: 'app-page-hero',
  imports: [SceneComponent],
  template: `
    <section class="hero">
      <app-scene class="bg" [pins]="pins()" />
      <div class="shade"></div>
      <div class="extra"><ng-content /></div>
      <div class="txt">
        <h1>{{ title() }}</h1>
        <p>{{ subtitle() }}</p>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; margin-bottom: 16px; }
    .hero { position: relative; height: 188px; border-radius: 28px; overflow: hidden; box-shadow: var(--gr-shadow); }
    .bg { position: absolute; inset: 0; }
    .shade { position: absolute; inset: 0; background: linear-gradient(to top, rgba(31, 36, 96, 0.9) 0%, rgba(31, 36, 96, 0.35) 45%, transparent 75%); }
    .extra { position: absolute; top: 14px; right: 14px; }
    .txt { position: absolute; left: 18px; right: 18px; bottom: 16px; color: #fff; }
    h1 { margin: 0; font-size: 1.5rem; line-height: 1.15; font-weight: 800; letter-spacing: -0.02em; }
    p { margin: 4px 0 0; font-size: 0.875rem; font-weight: 500; color: #e6e8ff; }
  `],
})
export class PageHeroComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly pins = input(true);
}
