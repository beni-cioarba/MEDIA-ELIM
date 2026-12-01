import type { YouTubeVideo } from './youtube.service';

/**
 * Directos **partidos**: cuando la emisión se corta (la conexión cae, se
 * reinicia el codificador), YouTube deja dos o más vídeos con el mismo
 * título. Para la web son **una** transmisión con partes: una tarjeta, y
 * dentro, «Partea 1 · Partea 2» para elegir.
 *
 * Regla: mismo título (sin distinguir espacios ni saltos de línea, que el
 * canal a veces mete) = mismo culto, porque el título lleva la fecha. Las
 * partes van en orden de emisión (la más antigua es la 1). Lógica pura.
 * Pruebas: `youtube-parts.spec.ts`. Docs: `docs/ai/50-build-deploy.md` →
 * «Datos de YouTube».
 */
export interface StreamGroup {
  /** Id de la primera parte (estable: sirve de `track`). */
  readonly id: string;
  /** Título limpio (un espacio donde había saltos de línea). */
  readonly title: string;
  /** Enlace de la primera parte (el culto empieza ahí). */
  readonly url: string;
  /**
   * Miniatura de la **última** parte: es la que la iglesia termina de diseñar
   * (título, pasaje) cuando el directo se ha cortado; la primera suele
   * quedarse con la portada genérica del culto.
   */
  readonly thumbnail: string;
  /** Fecha de la última parte (la que manda en el orden de la lista). */
  readonly publishedAt: string;
  /** Todas las partes, en orden de emisión. Una sola = no está partido. */
  readonly parts: readonly YouTubeVideo[];
}

const cleanTitle = (title: string): string => title.replace(/\s+/g, ' ').trim();
const key = (title: string): string => cleanTitle(title).toLocaleLowerCase('ro');

/** Agrupa las partes de un mismo directo; conserva el orden de la lista (más reciente primero). */
export function groupStreamParts(videos: readonly YouTubeVideo[]): StreamGroup[] {
  const byKey = new Map<string, YouTubeVideo[]>();
  const order: string[] = [];
  for (const video of videos) {
    const k = key(video.title);
    const list = byKey.get(k);
    if (list) list.push(video);
    else {
      byKey.set(k, [video]);
      order.push(k);
    }
  }
  return order.map((k) => {
    const parts = [...(byKey.get(k) ?? [])].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
    const first = parts[0];
    return {
      id: first.id,
      title: cleanTitle(first.title),
      url: first.url,
      thumbnail: parts[parts.length - 1].thumbnail,
      publishedAt: parts[parts.length - 1].publishedAt,
      parts: parts.map((p) => ({ ...p, title: cleanTitle(p.title) })),
    };
  });
}
