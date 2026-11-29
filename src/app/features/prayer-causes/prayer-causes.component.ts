import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PrayerCausesService } from '../../core/services/prayer-causes.service';
import { PageSectionComponent } from '../../shared/page-section/page-section.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { CausesBoardComponent } from './public/causes-board/causes-board.component';

/**
 * «Cauzele Bisericii Elim» — página `/cauze-de-rugaciune`.
 *
 * Cabecera + la «cauza săptămânii» (sólo entre sus fechas) + el mismo
 * tablero que se proyecta + la fecha de la última revisión de la lista (que
 * no caduca: se actualiza a mano).
 */
@Component({
  selector: 'app-prayer-causes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, PageSectionComponent, IconComponent, CausesBoardComponent],
  template: `
    <header class="page-hero">
      <div class="page-hero__inner">
        <p class="page-hero__eyebrow">{{ 'prayer_causes.eyebrow' | translate }}</p>
        <h1 class="page-hero__title">{{ 'prayer_causes.title' | translate }}</h1>
        <p class="page-hero__lead">{{ 'prayer_causes.lead' | translate }}</p>
      </div>
    </header>

    <app-page-section>
      <div class="pc">
        @if (causes.weekly(); as week) {
          <article class="pc-week" aria-labelledby="pc-week-title">
            <p class="pc-week__eyebrow">
              {{ 'prayer_causes.weekly' | translate }} ·
              <span class="pc-week__dates">{{ causes.formatWeek(week) }}</span>
            </p>
            <h2 id="pc-week-title" class="pc-week__title">{{ week.title }}</h2>
            <p class="pc-week__lead">{{ week.lead }}</p>
            <ul class="pc-week__points" role="list">
              @for (point of week.points; track point) {
                <li>{{ point }}</li>
              }
            </ul>
            @if (week.blessing) {
              <p class="pc-week__blessing">{{ week.blessing }}</p>
            }
          </article>
        }
        <app-causes-board />
        <p class="pc__updated">
          <app-icon name="clock" />
          {{ 'prayer_causes.updated' | translate: { date: causes.formatUpdated() } }}
        </p>
      </div>
    </app-page-section>
  `,
  styles: `
    @use 'ds' as *;
    @use '../../shared/styles/page-hero' as *;

    :host {
      display: block;
    }

    /* Toda la columna común, como el resto de páginas (antes, tope de
       68 rem que dejaba vacío el tercio derecho en pantalla ancha). */
    .pc {
      display: grid;
      gap: var(--sp-4);
    }

    /* Cauza săptămânii: misma tarjeta blanca que el tablero, con el filete
       de oro arriba que la distingue como lo de esta semana. Texto a
       medida de lectura (~68ch); los motivos, separados por filetes. */
    .pc-week {
      display: grid;
      gap: var(--sp-2);
      /* El mismo marco y relleno que el tablero de debajo. */
      padding: clamp(1.25rem, 0.75rem + 1.5vw, 2rem);
      border: 1px solid var(--c-hairline);
      border-radius: var(--r-lg);
      background: var(--c-surface);
      box-shadow: inset 0 3px 0 var(--c-gold);

      > * {
        max-width: 68ch;
        margin: 0;
      }
    }

    .pc-week__eyebrow {
      font-size: var(--fs-sm);
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--c-gold-deep);
    }

    /* El tramo de fechas nunca se parte: si no cabe, baja entero. */
    .pc-week__dates {
      white-space: nowrap;
    }

    .pc-week__title {
      font-family: var(--font-display);
      font-size: var(--fs-h3);
      line-height: 1.2;
      color: var(--c-primary);
    }

    .pc-week__lead,
    .pc-week__points {
      line-height: 1.55;
    }

    .pc-week__points {
      padding: 0;
      list-style: none;

      li {
        padding: var(--sp-2) 0 var(--sp-2) var(--sp-4);
        border-top: 1px solid var(--c-hairline);
        position: relative;

        &::before {
          content: '';
          position: absolute;
          left: 0;
          top: calc(var(--sp-2) + 0.7em);
          width: 0.4rem;
          height: 0.4rem;
          border-radius: 50%;
          background: var(--c-gold);
        }
      }
    }

    .pc-week__blessing {
      font-family: var(--font-display);
      font-style: italic;
      font-weight: 600;
      color: var(--c-primary);
    }

    .pc__updated {
      display: inline-flex;
      align-items: center;
      gap: var(--sp-2);
      margin: 0;
      font-size: var(--fs-sm);
      color: var(--c-muted);
    }
  `,
})
export class PrayerCausesComponent {
  protected readonly causes = inject(PrayerCausesService);
}
