import { bookName, parseRef, refLabel } from '../../core/bible/bible-refs';
import { routePackLoader } from '../../core/i18n/route-packs';
import { APP_PATHS } from '../../core/navigation/app-paths';
import type { SearchEntry, SearchProvider } from '../../core/search/search.model';
import { SERMON_ENTRIES } from '../../core/sermons/sermons.index';

/**
 * Predici: **cada mensaje**, por título (en los dos idiomas), predicador,
 * pasaje y libro («Iacov», «Santiago») y la idea central como cuerpo. Así
 * «predica despre limbă» o «Iacov 3» llevan directo a la predicación.
 */
export const SERMONS_SEARCH: SearchProvider = async (ctx) => {
  await ctx.pack('sermons', routePackLoader('sermons'));
  const other = ctx.lang === 'ro' ? 'es' : 'ro';
  return SERMON_ENTRIES.map((e): SearchEntry => {
    const refs = e.passages.map(parseRef);
    return {
      id: e.id,
      kind: 'media',
      title: e.title[ctx.lang],
      altTitle: e.title[other],
      context: [ctx.t(`sermons.kind.${e.kind}`), e.speaker.name, refs.map((r) => refLabel(r, ctx.lang)).join('; ')]
        .filter(Boolean)
        .join(' · '),
      path: `/${APP_PATHS.sermons}/${e.id}`,
      icon: 'mic-vocal',
      keywords: [
        ctx.t('sermons.title'),
        ctx.alt('sermons.title'),
        ...refs.map((r) => refLabel(r, other)),
        ...refs.map((r) => bookName(r.book, other)),
      ],
      body: e.bigIdea[ctx.lang],
      boost: e.kind === 'predica' ? 0.9 : 0.75,
    };
  });
};
