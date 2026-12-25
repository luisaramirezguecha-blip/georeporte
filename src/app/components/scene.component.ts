import { Component, input } from '@angular/core';

/** Ilustración de la ciudad al amanecer, con una ruta de puntos (decorativa). */
@Component({
  selector: 'app-scene',
  template: `
    <svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#b3b0f2" />
          <stop offset="0.55" stop-color="#f3cddc" />
          <stop offset="1" stop-color="#fde1cd" />
        </linearGradient>
        <radialGradient id="gr-sun">
          <stop offset="0" stop-color="#fff7e2" stop-opacity="0.95" />
          <stop offset="1" stop-color="#fff7e2" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="360" height="220" fill="url(#gr-sky)" />
      <circle cx="268" cy="120" r="46" fill="url(#gr-sun)" />
      <circle cx="268" cy="120" r="19" fill="#fff4d6" />
      <g fill="#fff" opacity="0.45">
        <ellipse cx="70" cy="46" rx="34" ry="8" /><ellipse cx="96" cy="40" rx="22" ry="7" /><ellipse cx="302" cy="38" rx="30" ry="7" />
      </g>
      <g fill="#b4b6ee">
        <rect x="0" y="120" width="30" height="100" /><rect x="28" y="100" width="26" height="120" /><rect x="52" y="128" width="34" height="92" />
        <rect x="84" y="108" width="24" height="112" /><rect x="106" y="124" width="38" height="96" /><rect x="142" y="96" width="28" height="124" />
        <rect x="168" y="118" width="34" height="102" /><rect x="200" y="104" width="26" height="116" /><rect x="224" y="126" width="36" height="94" />
        <rect x="258" y="110" width="30" height="110" /><rect x="286" y="122" width="32" height="98" /><rect x="316" y="100" width="44" height="120" />
      </g>
      <g fill="#8d92de">
        <rect x="0" y="150" width="40" height="70" /><rect x="38" y="134" width="30" height="86" /><rect x="66" y="156" width="42" height="64" />
        <rect x="106" y="140" width="28" height="80" /><rect x="132" y="158" width="50" height="62" /><rect x="180" y="138" width="32" height="82" />
        <rect x="210" y="152" width="40" height="68" /><rect x="248" y="132" width="28" height="88" /><rect x="274" y="150" width="44" height="70" />
        <rect x="316" y="142" width="44" height="78" />
      </g>
      <g fill="#5b62c4">
        <rect x="0" y="172" width="56" height="48" /><rect x="54" y="158" width="34" height="62" /><rect x="86" y="176" width="50" height="44" />
        <rect x="134" y="164" width="30" height="56" /><rect x="196" y="168" width="48" height="52" /><rect x="242" y="154" width="36" height="66" />
        <rect x="276" y="174" width="50" height="46" /><rect x="324" y="160" width="36" height="60" />
      </g>
      <g fill="#ffd9a8" opacity="0.85">
        <rect x="60" y="168" width="5" height="6" /><rect x="72" y="180" width="5" height="6" /><rect x="248" y="164" width="5" height="6" />
        <rect x="262" y="178" width="5" height="6" /><rect x="332" y="172" width="5" height="6" /><rect x="10" y="184" width="5" height="6" />
        <rect x="204" y="180" width="5" height="6" /><rect x="142" y="176" width="5" height="6" />
      </g>
      <rect x="0" y="196" width="360" height="24" fill="#2d3180" />
      <path d="M0 208 H360" stroke="#c9ccff" stroke-width="2" stroke-dasharray="14 10" />
      <path d="M178 196 V150 Q178 144 184 144 H194" stroke="#2d3180" stroke-width="3" fill="none" stroke-linecap="round" />
      <rect x="190" y="142" width="13" height="5" rx="2" fill="#ffd9a8" stroke="#2d3180" stroke-width="1.5" />
      @if (pins()) {
        <path d="M28 150 C70 96 118 150 164 104 S262 62 330 98" stroke="#f0805f" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-dasharray="0.1 6.5" />
        <g stroke="#fff" stroke-width="2">
          <circle cx="28" cy="150" r="11" fill="#7e86e6" /><circle cx="164" cy="104" r="12" fill="#f0805f" /><circle cx="330" cy="98" r="11" fill="#f0805f" />
        </g>
        <g fill="#fff" font-size="10" font-weight="800" text-anchor="middle" font-family="sans-serif">
          <text x="28" y="153.5">1</text><text x="164" y="107.5">2</text><text x="330" y="101.5">3</text>
        </g>
      }
    </svg>
  `,
  styles: [`:host { display: block; } svg { display: block; width: 100%; height: 100%; }`],
})
export class SceneComponent {
  readonly pins = input(true);
}
