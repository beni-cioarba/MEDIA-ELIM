import { youtubeThumbUrl } from '../../../core/youtube-thumb';

/**
 * Documento que se puede abrir en los visores de la app (visor documental y
 * galería). Es el **único contrato** entre quien muestra algo y los visores:
 * cada módulo traduce su modelo (una familia, una persona, un boletín…) a
 * esto y los visores no saben nada de familias ni de personas.
 *
 * Sólo `src` es obligatorio; todo lo demás enriquece la presentación.
 */
export interface ViewerDocument {
  /** URL del fichero (mismo origen: las descargas y la impresión lo necesitan). */
  readonly src: string;
  /** Nombre que se muestra en la cabecera; si falta, el del fichero de `src`. */
  readonly name?: string;
  /** Tipo MIME, si se conoce (manda sobre la extensión al decidir el motor). */
  readonly mimeType?: string;
  /** Fuerza la categoría (y con ella el motor) cuando no se puede deducir. */
  readonly category?: DocumentCategory;
  /**
   * Vídeo de otra plataforma (`category: 'embed'`): la URL del reproductor
   * oficial que se incrusta (`embedUrl()` la construye desde la del vídeo).
   * `src` es entonces la página original: «abrir en pestaña» lleva allí y no
   * hay descarga (el vídeo no es nuestro).
   */
  readonly embed?: string;
  /** Proporción ancho / alto del vídeo incrustado (9/16 un reel, 16/9 lo demás). */
  readonly aspect?: number;

  /** Imágenes: variantes (`srcset`), para que el navegador elija según la pantalla. */
  readonly srcset?: string;
  /** Miniatura (tira de la galería). */
  readonly thumb?: string;
  /** Texto alternativo; si falta, el nombre. */
  readonly alt?: string;
  /**
   * Vídeo: segundo desde el que se reproduce (recorte de un arranque
   * defectuoso sin reprocesar el fichero). El reproductor no deja volver antes.
   */
  readonly start?: number;
  /**
   * Vídeo: segundo por el que arranca **esta vez** (se venía viendo en la
   * página y se abre en grande). No recorta: se puede volver atrás.
   */
  readonly from?: number;

  /** Descripción breve (galería: pie de foto). */
  readonly description?: string;
  /** Fecha del documento, `YYYY-MM-DD` (se formatea en el idioma activo). */
  readonly date?: string;
  /** Datos extra de la cabecera, tras la fecha («Rugăciune pentru familii»). */
  readonly meta?: readonly string[];
  /** Distintivo de estado en el centro de la cabecera. */
  readonly status?: { readonly label: string; readonly tone?: StatusTone };
  /** Filas del panel de información (además de nombre, tipo y fecha). */
  readonly details?: readonly { readonly label: string; readonly value: string }[];

  /** Nombre del fichero al descargar; si falta, el de `src`. */
  readonly downloadName?: string;
}

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

/** Familias de fichero: cada una tiene su motor, su icono y sus herramientas. */
export type DocumentCategory = 'image' | 'pdf' | 'video' | 'audio' | 'text' | 'embed' | 'unsupported';

/** Recorte de un vídeo incrustado, en segundos. */
export interface EmbedRange {
  readonly start?: number;
  readonly end?: number;
}

/** `90` · `1m30s` · `1h2m3s` → segundos (el `t=` de los enlaces de YouTube). */
function seconds(value: string | null): number | undefined {
  if (!value) return undefined;
  if (/^\d+s?$/.test(value)) return parseInt(value, 10);
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(value);
  return m && m[0] ? (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + (+(m[3] ?? 0)) : undefined;
}

/** Id de YouTube de cualquier forma de enlace (`watch?v=`, `youtu.be/`, `shorts/`, `live/`, `embed/`), o `null`. */
export function youtubeIdOf(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  let id: string | null = null;
  if (host === 'youtu.be') id = u.pathname.split('/')[1] ?? null;
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = u.searchParams.get('v') ?? /^\/(?:shorts|live|embed)\/([^/?#]+)/.exec(u.pathname)?.[1] ?? null;
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

/**
 * Reproductor oficial de un vídeo de Facebook o YouTube, o `null` si la URL no
 * es de ninguno de los dos (sólo se incrustan esos orígenes, a propósito).
 * En YouTube respeta el `t=` del enlace; `range` lo sustituye (y pone final).
 */
export function embedUrl(url: string, range: EmbedRange = {}): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m|web)\./, '');
  if (host === 'facebook.com' || host === 'fb.watch') {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&autoplay=true`;
  }
  const id = youtubeIdOf(url);
  if (!id) return null;
  const start = range.start ?? seconds(u.searchParams.get('t') ?? u.searchParams.get('start'));
  return (
    `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1` +
    (start ? `&start=${Math.floor(start)}` : '') +
    (range.end ? `&end=${Math.floor(range.end)}` : '')
  );
}

/** Proporción natural de un enlace: los `shorts` y los reels son verticales. */
export function embedAspect(url: string): number {
  return /\/shorts\/|\/reel\//.test(url) ? 9 / 16 : 16 / 9;
}

/** Miniatura de un vídeo de YouTube (16:9, existe siempre), o `undefined`. */
export function embedThumb(url: string): string | undefined {
  const id = youtubeIdOf(url);
  return id ? youtubeThumbUrl(id, 'mqdefault') : undefined;
}

/** Nombre del fichero de una URL (sin ruta, consulta ni ancla). */
export function fileNameOf(src: string): string {
  const path = src.split(/[?#]/)[0];
  return decodeURIComponent(path.slice(path.lastIndexOf('/') + 1)) || src;
}

/** Nombre a mostrar: el declarado o el del fichero. */
export function displayName(doc: ViewerDocument): string {
  return doc.name ?? fileNameOf(doc.src);
}
