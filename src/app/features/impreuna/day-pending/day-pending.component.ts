import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { IMPREUNA_SITE } from '../../../core/impreuna/impreuna.config';
import { APP_PATHS } from '../../../core/navigation/app-paths';
import { IconComponent } from '../../../shared/icon/icon.component';

/**
 * El sitio de «Citirea zilei» cuando la lectura no está: aún no la han
 * publicado (dice cuándo sale), está llegando (esqueleto con la forma de las
 * filas) o no se pudo traer (dónde encontrarla y volver a intentarlo).
 */
@Component({
  selector: 'app-impreuna-pending',
  imports: [RouterLink, TranslatePipe, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './day-pending.component.html',
  styleUrl: './day-pending.component.scss',
})
export class DayPendingComponent {
  readonly state = input.required<'pending' | 'loading' | 'missing'>();
  /** «luni, 4 ianuarie»: la víspera, cuando se publica. */
  readonly publishedOn = input.required<string>();
  /** La meditación del día en YouTube (su descripción trae la lectura) o, sin ella, el canal. */
  readonly videoUrl = input.required<string>();
  /** Volver a pedirla ya. */
  readonly retry = output<void>();

  protected readonly site = IMPREUNA_SITE;
  protected readonly todayLink = ['/', APP_PATHS.impreuna];
}
