/**
 * Miniaturas de YouTube en **16:9 de verdad**.
 *
 * La API devuelve `hqdefault.jpg`, que mide 480×360 (**4:3**): YouTube recorta
 * los lados de la miniatura original —que la iglesia diseña en 16:9, con el
 * nombre del predicador en una banda lateral— para rellenar ese formato. Al
 * pintarla luego en una caja 16:9 con `object-fit: cover` se recorta otra vez,
 * ahora por arriba y por abajo. Resultado: la banda lateral desaparece y la
 * imagen se ve «comida» por los cuatro lados.
 *
 * Estos dos formatos sí son 16:9 exactos, así que la miniatura se ve **entera**:
 *  - `hq720.jpg` (1280×720): nitidez para pantallas grandes y densidad 2×.
 *    No existe en vídeos antiguos o subidos en baja resolución.
 *  - `mqdefault.jpg` (320×180): existe **siempre**. Es el respaldo.
 *
 * Se pintan con `img[appYoutubeThumb]` (`shared/youtube-thumb`), que pasa de un
 * tamaño al siguiente. No se toca el dato que llega del cron: la corrección es
 * de presentación.
 */

export type YoutubeThumbSize = 'hq720' | 'sddefault' | 'mqdefault';

/** Tamaños que se prueban, de mejor a peor. */
export const YOUTUBE_THUMB_SIZES: readonly YoutubeThumbSize[] = ['hq720', 'mqdefault'];

/** Id del vídeo a partir de él mismo o de una URL de `i.ytimg.com`; si no, `null`. */
export function youtubeVideoId(video: string): string | null {
  if (/^[\w-]{11}$/.test(video)) return video;
  return /i\.ytimg\.com\/vi\/([^/]+)\//.exec(video)?.[1] ?? null;
}

/** Dirección de la miniatura de un vídeo en un tamaño concreto. */
export const youtubeThumbUrl = (id: string, size: YoutubeThumbSize): string => `https://i.ytimg.com/vi/${id}/${size}.jpg`;
