import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { APP_PATHS } from '../../core/navigation/app-paths';
import { SERMON_VIDEOS } from '../../core/sermons/sermon-videos';
import type { StreamGroup } from '../../core/youtube-parts';
import { IconComponent } from '../icon/icon.component';

/**
 * Lo que acompaña a una transmisión en cualquier lista (portada, Media,
 * página de transmisiones): **las partes** de un directo partido («Partea 1 ·
 * Partea 2», cada una a su vídeo) y **los apuntes** si el programa está
 * procesado en Predici. Va fuera del enlace principal de la tarjeta (no se
 * anidan enlaces). Sin partes ni apuntes no pinta nada.
 */
@Component({
  selector: 'app-stream-extras',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, RouterLink, IconComponent],
  host: { '[class.has-extras]': 'parts().length > 1 || !!notes()' },
  template: `
    @if (parts().length > 1) {
      @for (part of parts(); track part.id; let i = $index) {
        <a class="chip" [href]="part.url" target="_blank" rel="noopener noreferrer"
           [attr.aria-label]="('streams.part' | translate: { n: i + 1 }) + ': ' + group().title">
          <app-icon name="play" />{{ 'streams.part' | translate: { n: i + 1 } }}
        </a>
      }
    }
    @if (notes(); as link) {
      <a class="chip chip--notes" [routerLink]="link">
        <app-icon name="file-text" />{{ 'streams.notes' | translate }}
      </a>
    }
  `,
  styles: `
    @use 'ds' as *;

    :host {
      display: none;
      flex-wrap: wrap;
      gap: 0.3rem;
      margin-block-start: 0.4rem;
    }

    :host(.has-extras) {
      display: flex;
    }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      min-height: 1.75rem;
      padding: 0 0.55rem;
      border: 1px solid var(--c-hairline-strong);
      border-radius: var(--r-pill);
      background: var(--c-surface);
      color: var(--c-primary);
      font-size: 0.75rem;
      font-weight: 600;
      text-decoration: none;

      app-icon {
        font-size: var(--fs-xs);
        color: var(--c-gold-deep);
      }

      &:hover {
        border-color: var(--c-primary);
      }

      &:focus-visible {
        @include focus-ring;
      }

      &--notes {
        border-color: var(--c-gold);
        background: var(--c-gold-tint);
      }
    }
  `,
})
export class StreamExtrasComponent {
  readonly group = input.required<StreamGroup>();

  protected readonly parts = computed(() => this.group().parts);
  protected readonly notes = computed(() => {
    const hit = this.group().parts.map((p) => SERMON_VIDEOS[p.id]).find(Boolean);
    return hit ? ['/', APP_PATHS.sermons, hit.id] : null;
  });
}
