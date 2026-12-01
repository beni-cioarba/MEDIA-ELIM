import type { SermonLang } from '../../core/sermons/sermon.model';

const LOCALES: Record<SermonLang, string> = { ro: 'ro-RO', es: 'es-ES' };

/** `2026-11-29` → «Duminică, 29 noiembrie 2026» / «Domingo, 29 de noviembre de 2026» (con mayúscula: abre frase o rótulo). */
export function formatSermonDate(iso: string, lang: SermonLang, weekday = true): string {
  const [y, m, d] = iso.split('-').map(Number);
  const text = new Intl.DateTimeFormat(LOCALES[lang], {
    ...(weekday ? { weekday: 'long' } : {}),
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
  return text.charAt(0).toLocaleUpperCase(LOCALES[lang]) + text.slice(1);
}

/** `2026-11-29` → `{ day: '29', month: 'nov.' }` para la columna de fecha. */
export function dateParts(iso: string, lang: SermonLang): { day: string; month: string; year: string } {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const month = new Intl.DateTimeFormat(LOCALES[lang], { month: 'short', timeZone: 'UTC' }).format(date).replace('.', '');
  return { day: String(d), month, year: String(y) };
}
