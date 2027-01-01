import { Injectable, InjectionToken, computed, inject, signal } from '@angular/core';
import { PassageRef } from '../bible/bible-refs';
import { ClockService } from '../services/clock.service';
import { IMPREUNA_EDITION, ImpreunaEdition, PlanDay, editionToday } from './impreuna-edition';
import { dayKind } from './impreuna-plan';

/** La edición que enseña la web (las pruebas ponen otra). */
export const IMPREUNA_PLAN = new InjectionToken<ImpreunaEdition>('IMPREUNA_PLAN', {
  providedIn: 'root',
  factory: () => IMPREUNA_EDITION,
});

/**
 * Qué se lee cada día: el plan del repositorio más las lecturas que han llegado
 * en vivo (`ImpreunaService.refresh`) y aún no están en él.
 *
 * Aparte del servicio para que el menú, Citirea Bibliei y la proyección sepan
 * la lectura de hoy sin arrastrar los vídeos ni preguntar a nadie.
 */
@Injectable({ providedIn: 'root' })
export class ImpreunaPlanStore {
  private readonly clock = inject(ClockService);
  readonly edition = inject(IMPREUNA_PLAN);

  private readonly live = signal<ReadonlyMap<number, readonly PassageRef[]>>(new Map());

  /** Hoy en la edición: día y si está en marcha (antes de empezar / ya acabada). */
  readonly today = computed(() => editionToday(new Date(this.clock.now()), this.edition));

  readonly days = computed<readonly PlanDay[]>(() => {
    const live = this.live();
    if (live.size === 0) return this.edition.days;
    return this.edition.days.map((day) => {
      const refs = day.refs.length ? undefined : live.get(day.day);
      return refs ? { ...day, refs, kind: dayKind(refs) } : day;
    });
  });

  /** ¿Se conocen ya todas las lecturas del año? */
  readonly complete = computed(() => this.days().every((day) => day.refs.length > 0));

  /** Un día de la edición (1-based) o `null` si no existe. */
  day(day: number): PlanDay | null {
    return this.days()[day - 1] ?? null;
  }

  /**
   * Añade lecturas recién publicadas. El plan del repositorio manda: ahí se
   * corrige a mano una errata del Cult, y lo que llega en vivo no la deshace.
   */
  add(readings: ReadonlyMap<number, readonly PassageRef[]>): void {
    const fresh = [...readings].filter(([day, refs]) => refs.length && this.day(day)?.refs.length === 0);
    if (fresh.length) this.live.update((live) => new Map([...live, ...fresh]));
  }
}
