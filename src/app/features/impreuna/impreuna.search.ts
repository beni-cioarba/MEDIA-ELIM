import { inject } from '@angular/core';
import { formatReading } from '../../core/bible/bible-refs';
import { ImpreunaPlanStore } from '../../core/impreuna/impreuna-plan.store';
import { APP_PATHS } from '../../core/navigation/app-paths';
import type { SearchEntry, SearchProvider } from '../../core/search/search.model';
import { parseIsoDate } from '../../core/util/iso-date';
import { dateTimeFormat } from '../../core/util/date-format';

/**
 * Proiectul Împreună: los días del plan, para encontrar cuándo se lee un libro
 * («Geneza», «Salmos 23») o abrir un día. Pesan poco: son cientos, y quien
 * escribe «Ioan» puede buscar también a una persona.
 */
export const IMPREUNA_SEARCH: SearchProvider = (ctx) => {
  const other = ctx.lang === 'ro' ? 'es' : 'ro';
  const date = dateTimeFormat(ctx.lang, { day: 'numeric', month: 'long' });
  const known = inject(ImpreunaPlanStore).days().filter((day) => day.refs.length > 0);
  return known.map(
    (day): SearchEntry => ({
      id: String(day.day),
      kind: 'bible',
      title: formatReading(day.refs, ctx.lang),
      altTitle: formatReading(day.refs, other),
      context: `${ctx.t('nav.impreuna')} · ${ctx.t('search.ctx.day', { n: day.day })} · ${date.format(parseIsoDate(day.date))}`,
      path: `/${APP_PATHS.impreuna}/${APP_PATHS.impreunaDay}/${day.day}`,
      icon: 'book-open',
      boost: 0.5,
    }),
  );
};
