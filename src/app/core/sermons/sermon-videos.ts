// GENERADO por `npm run predici:index` (scripts/sermons.mjs). No editar a mano.
// Vídeo de YouTube → sus apuntes en /predici (docs/ai/82-predici.md). Lo usan
// las tarjetas de transmisiones: un enlace «Notițe» cuando el programa está procesado.
import type { Localized } from './sermon.model';

export interface SermonVideo {
  /** Id del mensaje principal (`/predici/<id>`). */
  readonly id: string;
  readonly title: Localized;
  /** Mensajes procesados en ese vídeo. */
  readonly count: number;
}

export const SERMON_VIDEOS: Readonly<Record<string, SermonVideo>> = {
  "tlwCPbza3gs": {
    "id": "2026-11-29-stapaneste-ti-limba",
    "title": {
      "ro": "Stăpânește-ți limba",
      "es": "Domina tu lengua"
    },
    "count": 3
  },
  "_yYfJLJifGU": {
    "id": "2026-11-29-iertarea-care-aduce-putere",
    "title": {
      "ro": "Iertarea care aduce putere",
      "es": "El perdón que da poder"
    },
    "count": 2
  },
  "LrXOuMtzRX8": {
    "id": "2026-11-29-iertarea-care-aduce-putere",
    "title": {
      "ro": "Iertarea care aduce putere",
      "es": "El perdón que da poder"
    },
    "count": 2
  }
};
