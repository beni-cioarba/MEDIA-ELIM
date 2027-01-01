import { dateTimeFormat } from '../../core/util/date-format';
import type { SermonLang } from '../../core/sermons/sermon.model';

const LOCALES: Record<SermonLang, string> = { ro: 'ro-RO', es: 'es-ES' };

/** `2026-11-29` → «29 nov. 2026» / «29 nov 2026», para que quepa en una línea junto al culto. */
export function shortSermonDate(iso: string, lang: SermonLang): string {
  const [y, m, d] = iso.split('-').map(Number);
  return dateTimeFormat(LOCALES[lang], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** `2026-11-29` → «Duminică, 29 noiembrie 2026» / «Domingo, 29 de noviembre de 2026» (con mayúscula: abre frase o rótulo). */
export function formatSermonDate(iso: string, lang: SermonLang): string {
  const [y, m, d] = iso.split('-').map(Number);
  const text = dateTimeFormat(LOCALES[lang], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
  return text.charAt(0).toLocaleUpperCase(LOCALES[lang]) + text.slice(1);
}

/** `2026-11-29` → `{ weekday: 'Duminică', day: '29', month: 'nov', year: '2026' }` para la columna de fecha. */
export function dateParts(
  iso: string,
  lang: SermonLang,
): { weekday: string; day: string; month: string; year: string } {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const part = (options: Intl.DateTimeFormatOptions): string =>
    dateTimeFormat(LOCALES[lang], { ...options, timeZone: 'UTC' }).format(date);
  const weekday = part({ weekday: 'long' });
  return {
    weekday: weekday.charAt(0).toLocaleUpperCase(LOCALES[lang]) + weekday.slice(1),
    day: String(d),
    month: part({ month: 'short' }).replace('.', ''),
    year: String(y),
  };
}
