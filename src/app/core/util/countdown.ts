/**
 * Cuenta atrás corta y neutra en los dos idiomas: «45 min», «2 h»,
 * «2 h 15 min». La usan los chips de «lo próximo» de las portadas (inicio y
 * departamentos).
 */
export function formatIn(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Minutos desde que empieza una reunión durante los que cuenta como «en marcha». */
export const NOW_WINDOW_MIN = 120;

/**
 * Milisegundos que faltan → días, horas y minutos. Los minutos se redondean
 * **hacia arriba** (con «0 min» y el culto a punto de empezar se leería «ya»)
 * y **antes** de repartir: así 1 h 59 min 30 s da «2 h 0 min». Redondear sólo
 * el resto perdía la hora entera durante el último minuto.
 */
export function splitCountdown(ms: number): { days: number; hours: number; minutes: number } {
  const total = Math.max(0, Math.ceil(ms / 60_000));
  return { days: Math.floor(total / 1440), hours: Math.floor((total % 1440) / 60), minutes: total % 60 };
}
