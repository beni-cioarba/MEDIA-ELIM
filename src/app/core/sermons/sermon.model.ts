/**
 * Predici — modelo de datos. Lógica pura, sin Angular: lo leen la app y
 * `scripts/sermons.mjs` (índice, validación, páginas estáticas).
 *
 * Un fichero por **programa** de YouTube (`data/<fecha>-<slujba>.json`), con
 * uno o varios **mensajes** (la predicación y, si los hubo, los îndemnuri).
 * Cada mensaje tiene su URL: `/predici/<fecha>-<slug>`.
 *
 * Todo texto visible va en los dos idiomas (`Localized`). Los tiempos, en
 * segundos desde el inicio del vídeo. Las referencias bíblicas, en USFM
 * (`JAS.3.1-10`), las mismas que usa `core/bible`.
 *
 * Receta completa: `docs/ai/82-predici.md`.
 */

export type SermonLang = 'ro' | 'es';

/** Un texto (o una lista) en los dos idiomas de la web. */
export interface Localized<T = string> {
  readonly ro: T;
  readonly es: T;
}

/** Qué culto era: da el rótulo («Slujba de seară») y el orden del día. */
export type SermonService = 'dimineata' | 'seara' | 'saptamana' | 'conferinta' | 'special';

/** Predicación (el mensaje principal) o îndemn (exhortación breve). */
export type SermonKind = 'predica' | 'indemn';

export interface SermonSpeaker {
  /** Id de `PEOPLE` (`core/leadership.config.ts`) si es de la casa: enlaza su perfil si lo tiene. */
  readonly personId?: string;
  /** Nombre tal cual se publica (también para invitados, que no tienen `personId`). Vacío si es `anonymous`. */
  readonly name: string;
  /**
   * Quien predica ha pedido no aparecer en la web: el mensaje se publica sin
   * decir quién habla (`name: ''`, sin `personId` ni `role`).
   */
  readonly anonymous?: true;
  /** Invitados: quién es («Păstor, Biserica Ebenezer din Castellón»). Los de la casa lo sacan de su perfil. */
  readonly role?: Localized;
  /** Sólo en el índice: tiene perfil `/conducere/<personId>` (lo calcula el script). */
  readonly profile?: true;
}

/**
 * Un vídeo de otra plataforma al que alude el predicador (un reel que cita,
 * una noticia). **No se descarga**: se incrusta el reproductor oficial al
 * pulsar. Se pinta discreto, al final del punto que ilustra.
 */
export interface SermonMedia {
  /** URL pública del vídeo (Facebook o YouTube). */
  readonly url: string;
  /** Índice (desde 0) del punto de `points` al que acompaña. */
  readonly point: number;
  /** Qué es, para el visor y los lectores de pantalla. */
  readonly label: Localized;
  /** `vertical` (reel, short: 9:16) u `horizontal` (16:9, por defecto). */
  readonly format?: 'vertical' | 'horizontal';
}

/** Un apartado del esquema: empieza en `t` y se abre en ese segundo. */
export interface SermonSection {
  readonly t: number;
  readonly title: Localized;
  /** Pasajes citados en el apartado (USFM). */
  readonly refs: readonly string[];
  readonly points: Localized<readonly string[]>;
  /** Referencias en vídeo (opcional). */
  readonly media?: readonly SermonMedia[];
}

/** Una frase literal del predicador (ro) con su traducción (es). */
export interface SermonQuote {
  readonly t: number;
  readonly ro: string;
  readonly es: string;
}

export interface SermonMessage {
  /** Parte de la URL, en rumano sin diacríticos: `stapaneste-ti-limba`. */
  readonly slug: string;
  /**
   * En qué parte del programa está (índice de `videos`, 0 por defecto).
   * `startS` / `endS` y los tiempos del esquema son **de ese vídeo**.
   */
  readonly video?: number;
  readonly kind: SermonKind;
  readonly speaker: SermonSpeaker;
  readonly startS: number;
  readonly endS: number;
  readonly title: Localized;
  /** Texto base (lo que se leyó al empezar). */
  readonly passages: readonly string[];
  /** La idea central, 1–3 frases. Es lo que se ve en la lista. */
  readonly bigIdea: Localized;
  /** Resumen en párrafos. */
  readonly summary: Localized<readonly string[]>;
  readonly outline: readonly SermonSection[];
  readonly quotes?: readonly SermonQuote[];
  /** Para llevarse: aplicación práctica. */
  readonly takeaways?: Localized<readonly string[]>;
  /** Para pensar o para un grupo. */
  readonly questions?: Localized<readonly string[]>;
}

/**
 * Un vídeo del programa. Normalmente hay uno; si el directo se cortó, una
 * entrada por parte, **en orden de emisión** (la 1 es la que empezó).
 */
export interface SermonVideo {
  readonly youtubeId: string;
  readonly durationS: number;
}

/** Un fichero de `data/`: un programa del canal. */
export interface SermonProgram {
  /** `<fecha>-<slujba>`: el nombre del fichero. */
  readonly id: string;
  readonly date: string;
  readonly service: SermonService;
  /** Las partes del directo (una si no se cortó). */
  readonly videos: readonly SermonVideo[];
  /** Título del directo en YouTube, tal cual (referencia, no se pinta). */
  readonly sourceTitle: string;
  readonly messages: readonly SermonMessage[];
}

/** Lo que la lista necesita de cada mensaje (sin esquema ni resumen): va en el índice. */
export interface SermonEntry {
  /** `<fecha>-<slug>`: la URL. */
  readonly id: string;
  readonly programId: string;
  readonly date: string;
  readonly service: SermonService;
  /** El vídeo donde está el mensaje (su parte, si el directo se cortó). */
  readonly youtubeId: string;
  /** Directo partido: en qué parte está y cuántas hay (`null` si es un solo vídeo). */
  readonly part: { readonly n: number; readonly of: number } | null;
  readonly kind: SermonKind;
  readonly speaker: SermonSpeaker;
  readonly startS: number;
  readonly endS: number;
  readonly title: Localized;
  readonly passages: readonly string[];
  readonly bigIdea: Localized;
  /** Apartados del esquema (para la lista: «13 apartados»). */
  readonly sections: number;
}

/** `JAS.3.1-10` y `PSA.23` son válidos; el libro lo comprueba el script contra `bible-books.json`. */
export const USFM_REF = /^[1-3A-Z][A-Z0-9]{2}\.\d+(\.\d+(-\d+)?)?$/;

/** Id del mensaje en la URL. */
export const sermonId = (date: string, slug: string): string => `${date}-${slug}`;

/** `4954` → `1:22:34`; `386` → `6:26`. */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** Iniciales de quien predica (nombre y último apellido): `Gabriel Daniel Cifor` → `GC`. */
export function speakerInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toLocaleUpperCase('ro');
}

/** Duración legible: `1636` → `27 min`. */
export const durationMinutes = (fromS: number, toS: number): number => Math.max(1, Math.round((toS - fromS) / 60));

/** Enlace a YouTube en un segundo concreto (abre la app en el móvil). */
export const youtubeAt = (id: string, seconds: number): string =>
  `https://www.youtube.com/watch?v=${id}&t=${Math.floor(seconds)}s`;

/**
 * Reproductor sin cookies, del segundo `start` al `end`, con la API de
 * mensajes activada (`enablejsapi`) para saltar a un apartado sin recargar.
 */
export const youtubeEmbed = (id: string, start: number, end: number, origin: string): string =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&modestbranding=1` +
  `&start=${Math.floor(start)}&end=${Math.floor(end)}&enablejsapi=1&origin=${encodeURIComponent(origin)}`;
