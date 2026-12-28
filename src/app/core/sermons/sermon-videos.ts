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
  "U7Icxo5gKvA": {
    "id": "2026-12-27-cand-il-pierdem-pe-isus",
    "title": {
      "ro": "Când Îl pierdem pe Isus",
      "es": "Cuando perdemos a Jesús"
    },
    "count": 3
  },
  "K1u1fYB8PQA": {
    "id": "2026-12-27-adevaruri-mari-de-la-oameni-mici",
    "title": {
      "ro": "Adevăruri mari de la oameni mici",
      "es": "Grandes verdades de gente pequeña"
    },
    "count": 3
  },
  "QerEzj3T3uc": {
    "id": "2026-12-25-prioritatile-adevaratei-inchinari",
    "title": {
      "ro": "Prioritățile adevăratei închinări",
      "es": "Las prioridades de la verdadera adoración"
    },
    "count": 3
  },
  "L-Edv-DsdGw": {
    "id": "2026-12-24-nasterea-lui-isus-hristos",
    "title": {
      "ro": "Nașterea lui Isus Hristos",
      "es": "El nacimiento de Jesucristo"
    },
    "count": 3
  },
  "VIvI5iyCK00": {
    "id": "2026-12-20-iubirea-venita-din-cer",
    "title": {
      "ro": "Iubirea venită din cer",
      "es": "El amor venido del cielo"
    },
    "count": 2
  },
  "Zi80-Il4JLI": {
    "id": "2026-12-20-oamenii-de-care-se-foloseste-dumnezeu",
    "title": {
      "ro": "Oamenii de care Se folosește Dumnezeu",
      "es": "Las personas que Dios usa"
    },
    "count": 3
  },
  "t43pFJ3h5GE": {
    "id": "2026-12-19-cel-mai-frumos-dar",
    "title": {
      "ro": "Cel mai frumos dar",
      "es": "El mejor regalo"
    },
    "count": 1
  },
  "WU8Lbpu2mR0": {
    "id": "2026-12-13-cuvantul-s-a-facut-trup",
    "title": {
      "ro": "Cuvântul S-a făcut trup",
      "es": "El Verbo fue hecho carne"
    },
    "count": 3
  },
  "TgeUNwXfhgM": {
    "id": "2026-12-13-ce-cerem-pentru-copiii-nostri",
    "title": {
      "ro": "Ce cerem pentru copiii noștri",
      "es": "Qué pedimos para nuestros hijos"
    },
    "count": 3
  },
  "pImgCR2jkUI": {
    "id": "2026-12-06-fara-filtru",
    "title": {
      "ro": "Fără filtru: cum se vede Evanghelia prin tine?",
      "es": "Sin filtro: ¿cómo se ve el Evangelio a través de ti?"
    },
    "count": 3
  },
  "Cgn8nMoICtw": {
    "id": "2026-12-06-gata-de-plecare",
    "title": {
      "ro": "Gata de plecare",
      "es": "Listos para partir"
    },
    "count": 3
  },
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
  },
  "fjkcbDouGoQ": {
    "id": "2026-11-22-de-ce-sa-fii-sigur-de-mantuirea-ta",
    "title": {
      "ro": "De ce să fii sigur de mântuirea ta?",
      "es": "¿Por qué estar seguro de tu salvación?"
    },
    "count": 2
  },
  "tPfhGtGMVwk": {
    "id": "2026-11-22-ce-poate-face-dumnezeu-cu-familia-ta",
    "title": {
      "ro": "Ce poate face Dumnezeu cu familia ta?",
      "es": "¿Qué puede hacer Dios con tu familia?"
    },
    "count": 2
  },
  "7_H6nV93s1w": {
    "id": "2026-11-22-ce-poate-face-dumnezeu-cu-familia-ta",
    "title": {
      "ro": "Ce poate face Dumnezeu cu familia ta?",
      "es": "¿Qué puede hacer Dios con tu familia?"
    },
    "count": 2
  },
  "rDMSjqNxZl0": {
    "id": "2026-11-15-lupta-spirituala",
    "title": {
      "ro": "Lupta spirituală",
      "es": "La lucha espiritual"
    },
    "count": 3
  },
  "P5R4OdK8J4A": {
    "id": "2026-11-15-legat-de-satan-dezlegat-de-hristos",
    "title": {
      "ro": "Legat de Satan și dezlegat de Hristos",
      "es": "Atado por Satanás y desatado por Cristo"
    },
    "count": 3
  }
};
