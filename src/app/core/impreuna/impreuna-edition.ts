/**
 * Proiectul Împreună — la edición en curso, con sus lecturas ya interpretadas.
 *
 * Sólo depende del plan (`data/<año>.plan.json`): lo leen también los scripts
 * (`loadTsModule`). Hay dos clases de edición:
 *  · **plan completo** (2026): se sabía desde el principio, de YouVersion;
 *  · **día a día** (2027): el Cult no ha publicado el plan, sólo la lectura de
 *    cada día la víspera. El fichero trae las que ya se conocen y el resto
 *    llega en vivo (`ImpreunaPlanStore`).
 *
 * Edición nueva: `docs/ai/32-impreuna.md` → «Edición nueva».
 */
import plan from './data/2027.plan.json';
import { DayKind, dayKind, dayOfEdition, daysInYear, isoDateOfDay, youversionDay } from './impreuna-plan';
import { PassageRef, parseReading } from '../bible/bible-refs';

/** `data/<año>.plan.json`, lo que escribe `npm run impreuna:sync`. */
export interface EditionPlanJson {
  readonly year: number;
  /** El plan de YouVersion que sigue y sus días saltados; `null` = día a día. */
  readonly source: { readonly youversion: number; readonly skipped: readonly number[] } | null;
  /** La lectura de cada día (`GEN.1;GEN.2`), desde el 1. Faltan (o van a `null`) las que no se conocen. */
  readonly readings: readonly (string | null)[];
}

/** Un día del plan, listo para pintar. */
export interface PlanDay {
  readonly day: number;
  /** `YYYY-MM-DD`. */
  readonly date: string;
  /** Vacía si la lectura aún no se conoce. */
  readonly refs: readonly PassageRef[];
  readonly kind: DayKind | null;
  /** El mismo día en el plan de la app Biblia, si la edición sigue uno de YouVersion. */
  readonly youversionDay: number | null;
}

export interface ImpreunaEdition {
  readonly year: number;
  /** Días de la edición (365 / 366). */
  readonly total: number;
  /** Plan de YouVersion que se sigue, si se conoce. */
  readonly youversionPlan: number | null;
  /** Todos los días, en orden; los que aún no tienen lectura, con `refs` vacía. */
  readonly days: readonly PlanDay[];
}

export function buildEdition({ year, source, readings }: EditionPlanJson): ImpreunaEdition {
  const total = daysInYear(year);
  return {
    year,
    total,
    youversionPlan: source?.youversion ?? null,
    days: Array.from({ length: total }, (_, i) => {
      const refs = parseReading(readings[i] ?? '');
      return {
        day: i + 1,
        date: isoDateOfDay(year, i + 1),
        refs,
        kind: dayKind(refs),
        youversionDay: source ? youversionDay(i + 1, source.skipped) : null,
      };
    }),
  };
}

export const IMPREUNA_EDITION: ImpreunaEdition = buildEdition(plan);

/** En qué punto de la edición está una fecha. */
export type EditionStatus = 'before' | 'running' | 'ended';

/** Día de hoy en la edición (o el más cercano) y si la edición está en marcha. */
export function editionToday(
  now: Date,
  { year, total }: Pick<ImpreunaEdition, 'year' | 'total'> = IMPREUNA_EDITION,
): { readonly status: EditionStatus; readonly day: number } {
  const raw = dayOfEdition(now, year);
  if (raw < 1) return { status: 'before', day: 1 };
  if (raw > total) return { status: 'ended', day: total };
  return { status: 'running', day: raw };
}
