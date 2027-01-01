import { Injectable, Signal, computed, inject } from '@angular/core';
import { CHURCH_CONFIG, WeeklyProgram } from '../../../core/church.config';
import { GUEST_HOSTS } from '../../../core/guests.config';
import { PEOPLE_INDEX } from '../../../core/leadership.config';
import { AppLanguage, LanguageService } from '../../../core/services/language.service';
import { ScheduleService } from '../../../core/services/schedule.service';
import { dateTimeFormat } from '../../../core/util/date-format';

/** Lo que las respuestas toman de los datos de la iglesia (`{{sunday}}`, `{{name}}`…). */
export type FaqParams = Readonly<Record<'name' | 'address' | 'sunday' | 'weekdays' | 'week' | 'friday', string>>;

/** Cultos de entre semana (todo menos el domingo), en el orden del calendario. */
export function weekdayServices(program: readonly WeeklyProgram[]): readonly WeeklyProgram[] {
  return program.filter((p) => p.day !== 0).sort((a, b) => a.day - b.day);
}

/** Sus días, como se dicen: «luni, marți și joi» · «lunes, martes y jueves». */
export function weekdayNames(program: readonly WeeklyProgram[], lang: AppLanguage): string {
  const weekday = dateTimeFormat(lang, { weekday: 'long' });
  // El 1/11/2026 es domingo: sumando el día de la semana sale su nombre.
  const names = weekdayServices(program).map((p) => weekday.format(new Date(2026, 10, 1 + p.day)));
  return new Intl.ListFormat(lang, { type: 'conjunction' }).format(names);
}

/**
 * Datos vivos de las respuestas: horas, dirección y pastor salen de donde ya
 * se publican. Si cambia el horario, cambia la respuesta sola.
 */
@Injectable({ providedIn: 'root' })
export class FaqParamsService {
  private readonly config = inject(CHURCH_CONFIG);
  private readonly language = inject(LanguageService);
  private readonly schedule = inject(ScheduleService);

  readonly params: Signal<FaqParams> = computed(() => {
    return {
      name: PEOPLE_INDEX.get(GUEST_HOSTS[0].person)?.name ?? '',
      address: this.config.location.address,
      sunday: this.schedule.usualTime(0),
      weekdays: weekdayNames(this.config.weeklyProgram, this.language.current()),
      // Todos los de entre semana, a la misma hora (lo comprueba `faq.config.spec.ts`).
      week: weekdayServices(this.config.weeklyProgram)[0]?.time ?? '',
      friday: this.schedule.usualTime(5),
    };
  });
}
