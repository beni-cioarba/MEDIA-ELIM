import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { DepartmentPrayerChain } from '../../../core/departments.config';
import { DepartmentId } from '../../../core/navigation/app-paths';
import {
  PrayerChainEdition,
  prayerChainDay,
  prayerChainEditions,
  prayerChainState,
} from '../../../core/prayer-chain';
import { CalendarService } from '../../../core/services/calendar.service';
import { ClockService } from '../../../core/services/clock.service';
import { LanguageService } from '../../../core/services/language.service';
import { ScheduleService } from '../../../core/services/schedule.service';
import { IconComponent } from '../../../shared/icon/icon.component';
import { DateTicketComponent } from '../ticket/date-ticket.component';

/** La próxima + las dos siguientes. */
const EDITIONS_SHOWN = 3;

/** Cómo se participa, en orden (`<base>.steps.<key>`). */
const STEPS = ['choose', 'email', 'pray'] as const;

/**
 * Aviso para apuntarse: el miércoles en que se abre la lista, por la tarde.
 * Dos días antes del tercer viernes es siempre el miércoles del 13 al 19.
 */
const REMINDER = {
  rrule: 'FREQ=MONTHLY;BYDAY=WE;BYMONTHDAY=13,14,15,16,17,18,19',
  time: '20:00',
  durationMin: 15,
} as const;

/**
 * Cadena de oración por la misión: cuándo es la próxima, cómo se participa y
 * el enlace para apuntarse en la página de la agencia que la organiza. Las
 * fechas se calculan (`core/prayer-chain.ts`), así que el bloque no caduca.
 *
 * El botón cambia con la inscripción: antes de abrirse lleva a la página a
 * informarse; abierta, a elegir hora.
 */
@Component({
  selector: 'app-prayer-chain-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, IconComponent, DateTicketComponent],
  templateUrl: './prayer-chain-block.component.html',
  styleUrl: './prayer-chain-block.component.scss',
})
export class PrayerChainBlockComponent {
  readonly department = input.required<DepartmentId>();
  readonly module = input.required<DepartmentPrayerChain>();

  private readonly clock = inject(ClockService);
  private readonly calendar = inject(CalendarService);
  private readonly translate = inject(TranslateService);
  private readonly language = inject(LanguageService);
  private readonly schedule = inject(ScheduleService);

  protected readonly steps = STEPS;
  protected readonly base = computed(() => `departments.${this.department()}.prayer_chain`);
  protected readonly chain = computed(() => this.module().chain);

  protected readonly view = computed(() => {
    this.language.current();
    const now = new Date(this.clock.now());
    const chain = this.chain();
    const [next, ...later] = prayerChainEditions(chain, now, EDITIONS_SHOWN);
    if (!next) return null;
    return {
      day: prayerChainDay(chain, next, now),
      state: prayerChainState(chain, next, now),
      opens: `${this.schedule.formatWeekdayLong(next.opensOn)} ${this.schedule.formatEventDateShort(next.opensOn)}`,
      opensOn: next.opensOn,
      later: later.map((edition) => this.rangeOf(edition)),
    };
  });

  /** «19–20 FEB»: los dos días caen siempre en el mismo mes. */
  private rangeOf({ days }: PrayerChainEdition): string {
    const [from, to] = days.map((day) => this.schedule.formatDayParts(day));
    return `${from.day}–${to.day} ${from.month}`;
  }

  protected remind(): void {
    const opensOn = this.view()?.opensOn;
    if (!opensOn) return;
    const text = (key: string) => this.translate.instant(`${this.base()}.reminder.${key}`);
    this.calendar.downloadRecurring({
      id: `${this.department()}-prayer-chain`,
      ...REMINDER,
      firstDate: opensOn,
      title: text('title'),
      description: text('text'),
      url: this.chain().url,
      location: null,
      alarm: 'PT0M',
    });
  }
}
