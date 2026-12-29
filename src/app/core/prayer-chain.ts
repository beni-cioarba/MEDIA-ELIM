import { parseIsoDate, toIsoDate } from './util/iso-date';
import { MonthlyRule, nextMonthlyDates } from './util/recurrence';

/**
 * Cadena de oración por la misión (APME, Agenția Penticostală de Misiune
 * Externă): dos días seguidos al mes, el tercer viernes y el sábado siguiente,
 * repartidos en cuartos de hora. La organiza la agencia y la inscripción está
 * en su página; aquí sólo se calcula cuándo toca.
 *
 * Puro y sin Angular.
 */
export interface PrayerChain {
  /** El viernes con el que empieza. El segundo día es siempre el siguiente. */
  readonly rule: MonthlyRule;
  /** Horario de cada día, en hora de España (`HH:MM`). */
  readonly start: string;
  readonly end: string;
  /** El mismo horario en Rumanía: es el que enseña la lista de inscripción. */
  readonly romania: { readonly start: string; readonly end: string };
  /** Días de antelación con los que se abre la lista. */
  readonly opensDaysBefore: number;
  /** Página de la agencia con la lista de inscripción. */
  readonly url: string;
}

export interface PrayerChainEdition {
  /** Los dos días (`YYYY-MM-DD`). */
  readonly days: readonly [string, string];
  /** Día en que se abre la inscripción. */
  readonly opensOn: string;
}

/** Sin abrir · inscripción abierta · rezando ahora mismo. */
export type PrayerChainState = 'soon' | 'open' | 'live';

const shift = (iso: string, days: number): string => {
  const date = parseIsoDate(iso);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
};

/** Instante (ms) de `YYYY-MM-DD` a las `HH:MM`. */
export const chainInstant = (iso: string, time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return parseIsoDate(iso).setHours(h, m, 0, 0);
};

/**
 * Las próximas ediciones. La que está en marcha cuenta hasta que acaba el
 * sábado: por eso se busca desde ayer y se descartan las ya terminadas.
 *
 * El sábado se saca del viernes y no como «tercer sábado»: en los meses que
 * empiezan en sábado (mayo de 2027), el tercer sábado cae antes.
 */
export function prayerChainEditions(
  chain: PrayerChain,
  now: Date,
  count: number,
): PrayerChainEdition[] {
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  return nextMonthlyDates(chain.rule, yesterday, count + 1)
    .map((friday): PrayerChainEdition => ({
      days: [friday, shift(friday, 1)],
      opensOn: shift(friday, -chain.opensDaysBefore),
    }))
    .filter((edition) => chainInstant(edition.days[1], chain.end) > now.getTime())
    .slice(0, count);
}

export function prayerChainState(
  chain: PrayerChain,
  edition: PrayerChainEdition,
  now: Date,
): PrayerChainState {
  const ms = now.getTime();
  const live = edition.days.some(
    (day) => chainInstant(day, chain.start) <= ms && ms < chainInstant(day, chain.end),
  );
  if (live) return 'live';
  return ms >= parseIsoDate(edition.opensOn).getTime() ? 'open' : 'soon';
}

/** Día de la edición que toca enseñar: el viernes hasta que acaba, luego el sábado. */
export function prayerChainDay(
  chain: PrayerChain,
  edition: PrayerChainEdition,
  now: Date,
): string {
  const [friday, saturday] = edition.days;
  return chainInstant(friday, chain.end) > now.getTime() ? friday : saturday;
}
