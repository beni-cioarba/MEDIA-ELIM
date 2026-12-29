import { TextSegment, allowedEdits, highlightTerms, queryTerms, withinEdits, words } from '../../../core/search/search-text';
import type { PrayerFamilyView, PrayerWeekView } from '../../../core/services/family-prayer.service';

/** Una familia encontrada: a qué ficha lleva y cómo se pinta su nombre. */
export interface FamilyHit {
  readonly family: PrayerFamilyView;
  readonly week: PrayerWeekView;
  /** «Iacob Constantin și Valerica», partido para resaltar lo escrito. */
  readonly name: readonly TextSegment[];
}

/**
 * Familias cuyo nombre coincide con lo escrito, en el orden de `weeks`, con
 * las que coinciden por el apellido delante.
 *
 * Se busca por **apellido y nombre de los padres**, en cualquier orden y sin
 * diacríticos («hadarau georgiana»). Los hijos no: son menores, y el resto de
 * la web tampoco los deja encontrar por su nombre (`78-search.md`).
 *
 * Sólo si nadie coincide se perdonan erratas («Georgeana» → «Georgiana»): con
 * resultados buenos delante, los parecidos son ruido.
 */
export function findFamilies(weeks: readonly PrayerWeekView[], query: string): readonly FamilyHit[] {
  const terms = queryTerms(query).map((term) => term.text);
  if (terms.length === 0) return [];

  const candidates = weeks.flatMap((week) =>
    week.families.map((family) => ({ week, family, names: words(family.fullName) })),
  );
  const matching = (matches: (names: readonly string[], term: string) => boolean) =>
    candidates.filter(({ names }) => terms.every((term) => matches(names, term)));

  const exact = matching(contains);
  const found = exact.length > 0 ? exact : matching(resembles);

  const bySurname = ({ family }: { family: PrayerFamilyView }) =>
    words(family.surname).some((word) => word.startsWith(terms[0])) ? 0 : 1;
  return [...found]
    .sort((a, b) => bySurname(a) - bySurname(b))
    .map(({ week, family }) => ({ week, family, name: highlightTerms(family.fullName, terms) }));
}

/**
 * Empieza por lo escrito. Desde cuatro letras vale también por dentro y de
 * una palabra a la siguiente: «ana maria» y «anamaria» son la misma persona.
 */
function contains(names: readonly string[], term: string): boolean {
  return names.some((name) => name.startsWith(term)) || (term.length >= 4 && names.join('').includes(term));
}

/**
 * Se parece: misma inicial y una o dos erratas, según lo larga que sea. Se
 * compara también con el principio del nombre: puede estar a medio escribir.
 */
function resembles(names: readonly string[], term: string): boolean {
  const max = allowedEdits(term);
  return (
    contains(names, term) ||
    (max > 0 && names.some(
        (name) =>
          name[0] === term[0] &&
          (withinEdits(name, term, max) || withinEdits(name.slice(0, term.length), term, max)),
      ))
  );
}
