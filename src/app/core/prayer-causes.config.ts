/**
 * «Cauzele Bisericii Elim» — las causas por las que ora la iglesia.
 *
 * Es una **lista vigente**, no semanal: se edita cuando cambia (alguien se
 * recupera, entra una familia nueva…) y se actualiza `updatedOn`. Receta en
 * `docs/ai/37-prayer-causes.md`.
 *
 * Dos tipos de causa, que se maquetan distinto (lo decide el dato, no una
 * etiqueta):
 *   · Con **personas** (`people`): se ora por ellas por su nombre.
 *   · **Generales** (`intent`): un título y la intención en una frase.
 *
 * El texto va en rumano y no se traduce, como el resto del contenido de la
 * iglesia.
 */

export interface PrayerCause {
  /** Estable, minúsculas: ancla en la web (`#vindecare`). */
  readonly id: string;
  /** «Vindecare», «Biserica Elim». */
  readonly title: string;
  /** La intención en una frase («Revigorare spirituală»). */
  readonly intent?: string;
  /** Nombres por los que se ora, tal como se dicen en la iglesia. */
  readonly people?: readonly string[];
}

/**
 * «Cauza săptămânii»: una de las causas de la lista, con el texto que el
 * pastor da para esa semana (lunes a domingo). Caduca sola: fuera de
 * `from`–`to` no se ve. La forma la da el dato: una frase de entrada, los
 * motivos (uno por punto) y, si la hay, la bendición final.
 */
export interface WeeklyPrayerFocus {
  /** `YYYY-MM-DD`, ambos incluidos. */
  readonly from: string;
  readonly to: string;
  /** `id` de la causa de la lista que se destaca esa semana. */
  readonly causeId: string;
  /** Frase de entrada, sin repetir el título de la causa. */
  readonly lead: string;
  /** Motivos, una frase completa cada uno. */
  readonly points: readonly string[];
  /** Cierre («Domnul să binecuvânteze…»), opcional. */
  readonly blessing?: string;
}

export interface PrayerCausesList {
  /** Última revisión de la lista (`YYYY-MM-DD`): se muestra como «actualizada el…». */
  readonly updatedOn: string;
  /** En el orden en que se leen. */
  readonly causes: readonly PrayerCause[];
  /** Causas de la semana, de la más antigua a la más reciente (se quedan como archivo). */
  readonly weekly?: readonly WeeklyPrayerFocus[];
}

export const PRAYER_CAUSES: PrayerCausesList = {
  updatedOn: '2026-11-09',
  causes: [
    {
      id: 'familii',
      title: 'Rugăciune pentru familii',
      people: ['Popițan Grigore și Maria', 'Zăgrean Mihael și Emanuela'],
    },
    {
      id: 'vindecare',
      title: 'Vindecare',
      people: [
        'Neluțu Andor',
        'Mirela Bucur',
        'Gicu Tomoiagă',
        'Zoltan Toth',
        'Alex Popițan',
        'Marcos Zăgrean',
        'Raúl García',
        'Marius Răduț',
      ],
    },
    {
      id: 'fiii-risipitori',
      // «ai Bisericii Elim» ya lo dice el rótulo de la lista.
      title: 'Fiii risipitori',
      intent: 'Întoarcere cu fața spre Dumnezeu',
    },
    {
      id: 'familiile-bisericii',
      title: 'Familiile bisericii',
      intent: 'Implicarea lui Dumnezeu în fiecare familie',
    },
    {
      // Todo el tineret de la iglesia (09/11/2026), detrás de las familias.
      id: 'tineretul-bisericii',
      title: 'Tineretul bisericii',
      intent: 'O generație statornică în credință și în chemare, care Îl caută pe Dumnezeu',
    },
    {
      id: 'romania',
      title: 'România',
      intent: 'Pentru țara noastră',
    },
    {
      id: 'biserica-elim',
      title: 'Biserica Elim',
      intent: 'Revigorare spirituală',
    },
  ],
  weekly: [
    {
      // Texto del pastor del 29/11/2026, corregido (diacríticos, «Duhul Sfânt»,
      // «cu de-amănuntul»); la idea, intacta.
      // Se anunció el domingo 29: visible desde ese día.
      from: '2026-11-29',
      to: '2026-12-06',
      causeId: 'tineretul-bisericii',
      lead: 'În această săptămână stăm înaintea Domnului în rugăciune pentru tineretul casei Domnului.',
      points: [
        'Dumnezeu să le dea multă înțelepciune, putere și sănătate.',
        'Să îi păzească de planurile celui rău și să îi îmbrace cu Duhul Sfânt, ca să fie folositori în lucrarea Domnului.',
        'Pentru liderii de tineret: înțelepciune și călăuzire, ca să îi poată învăța cu de-amănuntul calea Domnului.',
      ],
      blessing: 'Domnul să binecuvânteze pe toți tinerii Bisericii Elim!',
    },
  ],
};
