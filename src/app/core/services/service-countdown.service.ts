import { Injectable, computed, inject } from '@angular/core';
import { ClockService } from './clock.service';
import { PresentationDisplayService } from './presentation-display.service';
import { ScheduleService } from './schedule.service';

/** Tras la hora de comienzo, «Începem acum» se mantiene este tiempo y desaparece. */
export const COUNTDOWN_AFTER_MS = 60_000;

/**
 * Lo que se da por durado un culto, para el modo «siempre»: mientras dura el
 * anterior no se anuncia el siguiente (el domingo, «Începem în 7:48:00» hacia
 * las 18:00 en plena reunión de la mañana). Las mismas dos horas con las que
 * `ScheduleService` delimita la ventana de un culto.
 */
const SERVICE_DURATION_MS = 120 * 60_000;

/** El próximo comienzo de hoy y de dónde sale. */
export interface CountdownTarget {
  /** Instante del comienzo (epoch ms). */
  readonly at: number;
  /** `HH:MM`, para el panel. */
  readonly time: string;
  /** `manual`: puesta a mano en el panel; `schedule`: del horario / eventos de hoy. */
  readonly source: 'manual' | 'schedule';
  /** Instante desde el que se proyecta (`at` − antelación). */
  readonly showFrom: number;
}

/**
 * Cuenta atrás hasta el **comienzo del culto**, para la proyección.
 *
 * ── De dónde sale la hora ─────────────────────────────────────────────
 * Automática: el próximo comienzo de **hoy** según el programa semanal y los
 * eventos con fecha de hoy (`ScheduleService.todayStarts`; el domingo «10:00
 * & 18:00» son dos). El operador puede fijar a mano una hora para hoy desde
 * el panel (`PresentationDisplayService.setCountdownManual`), que manda sobre
 * el horario y caduca sola a medianoche.
 *
 * ── Cuándo se ve ──────────────────────────────────────────────────────
 * Desde `leadSeconds` antes (15 s … 5 min, 90 s por defecto) hasta un minuto
 * después del comienzo («Începem acum»); fuera de esa ventana no existe. Con
 * `leadSeconds = null` («Mereu») se ve todo el día hasta el próximo comienzo,
 * salvo mientras dura un culto anterior de hoy (`SERVICE_DURATION_MS` desde su
 * comienzo). Ni siquiera se calcula al segundo: aquí sólo se resuelve el
 * objetivo con el reloj de minuto de la app; el segundero —y el temporizador
 * que abre la ventana en su segundo exacto— lo lleva el componente que lo
 * pinta, y sólo dentro de la ventana.
 *
 * Todas las ventanas de proyección leen los mismos ajustes (`localStorage`) y
 * el mismo reloj del sistema, así que marcan lo mismo sin sincronizarse.
 */
@Injectable({ providedIn: 'root' })
export class ServiceCountdownService {
  private readonly clock = inject(ClockService);
  private readonly schedule = inject(ScheduleService);
  private readonly display = inject(PresentationDisplayService);

  readonly enabled = computed<boolean>(() => this.display.countdown().enabled);

  /** Próximo comienzo de hoy (o el manual), aunque aún falte mucho. */
  readonly target = computed<CountdownTarget | null>(() => {
    const prefs = this.display.countdown();
    const now = this.clock.now();
    const midnight = new Date(now);
    midnight.setHours(0, 0, 0, 0);
    /**
     * Instante de una hora de hoy. Con `setHours` y no sumando minutos a la
     * medianoche: los domingos del cambio de hora el día tiene 23 o 25 horas y
     * la suma se iba una hora.
     */
    const instantOf = (minutes: number): number => new Date(midnight).setHours(0, minutes);
    const starts = this.schedule.todayStarts();

    /**
     * Desde cuándo se proyecta. Con antelación fija, `at − antelación`. En
     * «siempre», desde que acaba el culto anterior de hoy (o desde medianoche
     * si es el primero).
     */
    const showFromFor = (at: number, minutes: number): number => {
      if (prefs.leadSeconds !== null) return at - prefs.leadSeconds * 1_000;
      const previous = starts.filter((start) => start < minutes).at(-1);
      return previous === undefined
        ? midnight.getTime()
        : Math.min(at, instantOf(previous) + SERVICE_DURATION_MS);
    };

    const make = (minutes: number, source: CountdownTarget['source']): CountdownTarget => {
      const at = instantOf(minutes);
      return { at, time: toHHMM(minutes), source, showFrom: showFromFor(at, minutes) };
    };

    if (prefs.manual) {
      const [h, m] = prefs.manual.time.split(':').map(Number);
      const manual = make(h * 60 + m, 'manual');
      // Una hora manual ya pasada deja de mandar y vuelve el horario.
      if (manual.at + COUNTDOWN_AFTER_MS > now) return manual;
    }

    // El primer comienzo que aún no ha pasado (con el minuto de «acum»).
    const next = starts.find((minutes) => instantOf(minutes) + COUNTDOWN_AFTER_MS > now);
    return next === undefined ? null : make(next, 'schedule');
  });
}

function toHHMM(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}
