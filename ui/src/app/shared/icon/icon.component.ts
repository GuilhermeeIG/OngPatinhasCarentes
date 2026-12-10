import { Component, Input } from '@angular/core';

// Ícones simples em SVG (herdam a cor do texto e o tamanho da fonte do elemento pai).
// Substituem os emojis: aparecem iguais em qualquer sistema e não dependem de fonte.
// name: 'paw' | espécie do animal (CACHORRO, GATO, AVE, OUTRO)
@Component({
  selector: 'app-icon',
  standalone: true,
  template: `
    <svg viewBox="0 0 64 64" width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false">
      @switch (name) {
        @case ('CACHORRO') {
          <ellipse cx="14" cy="32" rx="7" ry="14" transform="rotate(12 14 32)"/>
          <ellipse cx="50" cy="32" rx="7" ry="14" transform="rotate(-12 50 32)"/>
          <ellipse cx="32" cy="34" rx="16" ry="18"/>
          <ellipse cx="32" cy="45" rx="8" ry="6" fill="#fff" opacity=".9"/>
          <ellipse cx="32" cy="42" rx="3.5" ry="2.6"/>
          <circle cx="25" cy="30" r="2.6" fill="#fff"/>
          <circle cx="39" cy="30" r="2.6" fill="#fff"/>
        }
        @case ('GATO') {
          <polygon points="12,34 14,8 30,22"/>
          <polygon points="52,34 50,8 34,22"/>
          <ellipse cx="32" cy="38" rx="20" ry="17"/>
          <ellipse cx="25" cy="35" rx="2.8" ry="3.6" fill="#fff"/>
          <ellipse cx="39" cy="35" rx="2.8" ry="3.6" fill="#fff"/>
          <polygon points="29,43 35,43 32,47" fill="#fff"/>
        }
        @case ('AVE') {
          <polygon points="16,36 2,24 4,46"/>
          <ellipse cx="30" cy="38" rx="17" ry="13"/>
          <circle cx="44" cy="24" r="10"/>
          <polygon points="52,21 62,26 52,29"/>
          <circle cx="46" cy="22" r="2.4" fill="#fff"/>
          <rect x="26" y="48" width="2.5" height="10"/>
          <rect x="34" y="48" width="2.5" height="10"/>
        }
        @default {
          <ellipse cx="32" cy="43" rx="14" ry="11"/>
          <circle cx="13" cy="29" r="6.5"/>
          <circle cx="25" cy="17" r="7"/>
          <circle cx="39" cy="17" r="7"/>
          <circle cx="51" cy="29" r="6.5"/>
        }
      }
    </svg>
  `,
  styles: [`:host { display: inline-block; line-height: 0; vertical-align: middle; }`]
})
export class IconComponent {
  @Input() name = 'paw';
}
