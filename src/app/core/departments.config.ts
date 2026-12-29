import { DEPARTMENT_SLUGS, DepartmentId } from './navigation/app-paths';
import { IconName } from './ui/icon-name';
import type { HeroSlide } from './church.config';
import { MeetingTopic, YOUTH_FRIDAY_PROGRAM } from './meeting-programs.config';
import type { PrayerChain } from './prayer-chain';
import { MonthlyRule } from './util/recurrence';

/**
 * DEPARTAMENTE
 * ============
 *
 * Una entrada por departamento. **Todo lo que la web enseña de un
 * departamento sale de aquí** (estructura) y de `departments.<id>.*` en
 * es/ro.json (textos): la portada `/departamente`, su página
 * `/departamente/<slug>`, el panel de la cabecera, el cajón y la barra de
 * accesos rápidos.
 *
 * ── Cómo crece ────────────────────────────────────────────────────────
 *  · Departamento nuevo → slug en `DEPARTMENT_SLUGS` (app-paths), entrada
 *    aquí, hijo en `MAIN_NAV` y sus textos. Ni componente ni ruta nuevos.
 *  · Contenido nuevo dentro de uno → otra clave en `pillars` / `activities`
 *    (más su texto) o un módulo más en `modules`.
 *  · Una pieza que hoy no existe (galería propia, documentos, inscripción…)
 *    → un `kind` nuevo en `DepartmentModule` y su `case` en la página. Así
 *    las páginas no se bifurcan: todas son la misma plantilla con distintos
 *    datos.
 *
 * Responsables: **no se escriben aquí**. `leadership` apunta al
 * departamento del organigrama (`leadership.config.ts`) y los nombres se
 * derivan de allí; cambiar quién lleva el coro es un cambio en un sitio.
 *
 * Textos de 09/10/2026: provisionales, redactados para que la sección se vea
 * completa. TODO(iglesia): que cada departamento revise los suyos.
 */

/**
 * Foto que representa al departamento en miniatura (mosaico de la portada de
 * Departamente y panel de la cabecera). La portada de su página es el
 * carrusel (`heroSlides`).
 */
export interface DepartmentCover {
  readonly image: string;
  readonly medium: string;
  readonly thumb: string;
}

/** Actividad con icono; su texto vive en `departments.<id>.activities.<key>`. */
export interface DepartmentActivity {
  readonly key: string;
  readonly icon: IconName;
}

/**
 * Reunión mensual fija del departamento (`kind: 'monthly'`). Textos en
 * `departments.<id>.monthly.<key>.*` (paquete de traducciones).
 */
export interface DepartmentMonthly {
  readonly kind: 'monthly';
  /** Sub-clave de textos y sufijo del `.ics`. */
  readonly key: string;
  readonly rule: MonthlyRule;
  /** `HH:MM`. */
  readonly time: string;
  readonly durationMin: number;
  /** Qué se ve esa noche: `departments.<id>.monthly.<key>.parts.<part>`. */
  readonly parts: readonly { readonly key: string; readonly icon: IconName }[];
  /** Tema de cada fecha, si se conoce (`meeting-programs.config.ts`). */
  readonly program?: readonly MeetingTopic[];
}

/**
 * Encuentro semanal (`kind: 'weekly'`): el día y la hora salen del programa
 * semanal (`weeklyProgram[].id`), no se repiten aquí. Textos en
 * `departments.<id>.weekly.<key>.*`.
 */
export interface DepartmentWeekly {
  readonly kind: 'weekly';
  readonly key: string;
  readonly weeklyProgramId: string;
  readonly durationMin: number;
  readonly parts: readonly { readonly key: string; readonly icon: IconName }[];
  /**
   * Pieza propia dentro del bloque. `youth-meal`: la invitación a quedarse a
   * la masa de después del programa (texto y `YOUTH_MEAL_PHOTOS`, sin datos
   * de la app interna).
   */
  readonly companion?: 'youth-meal';
  /** Tema de cada fecha, si se conoce (`meeting-programs.config.ts`). */
  readonly program?: readonly MeetingTopic[];
}

/**
 * Cadena de oración por la misión (`kind: 'prayer-chain'`): fechas calculadas
 * en `prayer-chain.ts`, inscripción en la página de quien la organiza. Textos
 * en `departments.<id>.prayer_chain.*`.
 */
export interface DepartmentPrayerChain {
  readonly kind: 'prayer-chain';
  readonly chain: PrayerChain;
}

/**
 * Materiales externos que le sirven al departamento (`kind: 'links'`). Se
 * enlazan, no se copian. Textos en `departments.<id>.links.<key>.*`.
 */
export interface DepartmentLinks {
  readonly kind: 'links';
  readonly links: readonly { readonly key: string; readonly icon: IconName; readonly url: string }[];
}

/** Foto de una crónica: base de los `.webp` de `assets/drive-media/` y su tamaño real. */
export interface StoryPhoto {
  /** `ancorat_2026_sala` → `<base>.webp`, `-960.webp`, `-thumb.webp`. */
  readonly base: string;
  readonly width: number;
  readonly height: number;
  /**
   * Ocupa 2 × 2 en el mosaico. Sirve para cuadrar la rejilla de 4 columnas
   * (vertical = 1 × 2, apaisada = 2 × 1): con una destacada, 4 verticales y
   * 2 apaisadas llenan 4 × 4 sin huecos.
   */
  readonly featured?: boolean;
  /**
   * Punto de encuadre en el mosaico (`object-position`, p. ej. `'50% 85%'`).
   * Las casillas cambian de proporción (3:1 junto al reel, 3:2 en la tira del
   * móvil) y el recorte centrado puede dejar fuera lo importante.
   */
  readonly focus?: string;
  /**
   * Portada de la crónica: se pinta arriba, a todo el ancho de la tarjeta y
   * entera (una panorámica de grupo no cabe en una casilla del mosaico sin
   * perder a media gente). Fuera del mosaico; en la galería, la primera.
   */
  readonly cover?: boolean;
  /**
   * La pieza es un **vídeo** (`assets/video/…mp4`): la casilla muestra su
   * portada (`base`, como una foto) con un ▶ y la galería lo reproduce.
   */
  readonly video?: string;
  /**
   * Sólo en la galería del visor, no en el mosaico: para crónicas con muchas
   * fotos buenas sin que el mosaico crezca. Van detrás de las del mosaico y la
   * última casilla lo anuncia («+N»).
   */
  readonly galleryOnly?: boolean;
}

/** Enlace externo de una crónica (`DepartmentStory.links`). */
export interface StoryLink {
  /** Texto en `<base>.links.<key>`. */
  readonly key: string;
  readonly url: string;
  /**
   * Vídeo de YouTube: el enlace se pinta como tarjeta con su miniatura (la
   * misma pieza que el directo de `youtubeId`), no como botón.
   */
  readonly youtubeId?: string;
  /** Canal o medio que lo publica («YouTube · Miros de Cer»). Nombre propio. */
  readonly source?: string;
  /**
   * Miniatura propia (base en `assets/drive-media/`: `<base>.webp` 1280 × 720
   * y `<base>-thumb.webp` 640 × 360) en vez de la de YouTube: un fotograma
   * mejor elegido, sacado del vídeo a 1080p.
   */
  readonly thumb?: string;
}

/** Vídeo propio (en `assets/video/`, fuera de la caché de la PWA). */
export interface StoryVideo {
  readonly src: string;
  readonly poster: string;
  /**
   * Segundo desde el que se reproduce (recorte sin reprocesar el fichero:
   * fragmento `#t=` + el reproductor no deja volver antes). Para quitar un
   * arranque defectuoso.
   */
  readonly start?: number;
  readonly width: number;
  readonly height: number;
}

/**
 * Parte del resumen de una predicación (`StorySermon.parts`). Textos en
 * `<story>.sermon.parts.<key>.{title,lead?,…}`; `at` es el segundo del
 * directo (`youtubeId`) en el que empieza, y la parte enlaza a ese punto.
 *  - `contrast` → tabla a dos columnas (`cols.{a,b}`; por fila
 *    `rows.<row>.{label,a,b}`). La última fila es el veredicto y se destaca.
 *  - `steps`    → pasos numerados (`items.<item>.{title,text,note}`).
 *  - `lessons`  → lecciones (`items.<item>.{title,text}`), sin iconos.
 */
export type SermonPart = {
  readonly key: string;
  readonly at?: number;
  /** Tiene entradilla propia (`parts.<key>.lead`). */
  readonly lead?: boolean;
} & (
  | { readonly kind: 'contrast'; readonly rows: readonly string[] }
  | { readonly kind: 'steps'; readonly items: readonly string[] }
  | {
      readonly kind: 'lessons';
      readonly items: readonly string[];
    }
);

/**
 * Resumen de la predicación de una crónica: qué se aprendió, por partes, con
 * enlace a cada momento del directo. Textos en `<story>.sermon.{eyebrow,
 * passage,title,lead,close.{title,text,verse,ref}}`.
 */
export interface StorySermon {
  /** Segundo del directo en el que empieza la predicación. */
  readonly at: number;
  readonly parts: readonly SermonPart[];
  /** Segundo del llamamiento final (`close`). */
  readonly closeAt: number;
}

/**
 * Crónica de algo que ya pasó (conferencia, tabără…). Textos en
 * `departments.<id>.stories.<storyId>.{title,lead,points.*,caption?}`.
 * Sin fotos, la tarjeta se queda en su versión compacta («fotos en breve»).
 */
export interface DepartmentStory {
  readonly id: string;
  readonly kind: 'conference' | 'evening' | 'camp' | 'concert' | 'campaign' | 'visit' | 'evangelism';
  readonly icon: IconName;
  /**
   * Fechas exactas, si se saben. Sin `start`, la crónica muestra su periodo
   * en texto (`departments.<id>.stories.<storyId>.period`, p. ej.
   * «Decembrie 2025»): mejor eso que una fecha inventada.
   */
  readonly start?: string;
  readonly end?: string;
  /** Nombre propio, no se traduce. */
  readonly place: string;
  readonly guest?: string;
  /** Claves de `departments.<id>.stories.<storyId>.points.<key>.{title,text}`. */
  readonly points: readonly string[];
  readonly photos: readonly StoryPhoto[];
  readonly video?: StoryVideo;
  /** Carpeta pública de Drive con todas las fotos (sólo el ID). */
  readonly driveFolderId?: string;
  /**
   * Retransmisión completa en YouTube (sólo el ID del vídeo o directo).
   * Se enlaza, no se incrusta: son horas de programa y un iframe pesaría
   * en la página por un vídeo que casi nadie verá entero.
   */
  readonly youtubeId?: string;
  /** Cita bíblica: `departments.<id>.stories.<storyId>.verse.{text,ref}`. */
  readonly verse?: boolean;
  /** Resumen de la predicación (requiere `youtubeId` para enlazar los momentos). */
  readonly sermon?: StorySermon;
  /**
   * Organización con la que se hizo (la que reparte, la que acoge…). Se
   * enlaza junto a las fotos. Nombre propio: no se traduce. Sin `url`
   * (organización sin web), el nombre va como etiqueta, sin enlace.
   */
  readonly partner?: { readonly name: string; readonly url?: string };
  /**
   * Otros enlaces externos (un vídeo de otro canal, una noticia…), junto a las
   * fotos. Texto en `<base>.links.<key>`. En la crónica compacta, con
   * enlaces no se anuncia «fotos en breve» (una edición antigua no las tendrá).
   */
  readonly links?: readonly StoryLink[];
  /**
   * Serie a la que pertenece (la misma campaña, un año tras otro). Las
   * crónicas **seguidas** de la misma serie se pintan como un solo bloque con
   * selector de edición (por año de `start`): la página no crece con cada
   * edición. Textos de la serie en `departments.<dept>.series.<serie>`.
   */
  readonly series?: string;
}

/**
 * Bloque de contenido propio de un departamento. Unión discriminada: cada
 * `kind` es una pieza que la página sabe pintar.
 *  - `weekly`     → su encuentro semanal (próxima fecha, qué pasa, `.ics`) y,
 *    si lo tiene, su pieza propia (la invitación a la masa de tineret).
 *  - `monthly`    → su reunión mensual (próxima fecha, siguientes, `.ics`).
 *  - `stories`    → crónicas de lo que ya pasó, con fotos y vídeo.
 *  - `events`     → sus eventos futuros (`upcomingEvents` con
 *    `departments` que lo incluyan). Sin eventos, no se pinta.
 */
export type DepartmentModule =
  | DepartmentWeekly
  | DepartmentMonthly
  | DepartmentPrayerChain
  | DepartmentLinks
  | { readonly kind: 'stories'; readonly stories: readonly DepartmentStory[] }
  | { readonly kind: 'events' };

export interface DepartmentConfig {
  readonly id: DepartmentId;
  readonly slug: string;
  readonly icon: IconName;
  /** Sin foto, la portada es navy con el icono en grande: no hace falta inventarla. */
  readonly cover?: DepartmentCover;
  /** Id del departamento en `SERVICE_AREAS` (organigrama), si lo tiene. */
  readonly leadership?: string;
  /** Culto del programa semanal en el que se reúne (`weeklyProgram[].id`). */
  readonly weeklyProgramId?: string;
  /** Pilares (3–4): `departments.<id>.pillars.<key>.{title,text}`. */
  readonly pillars: readonly string[];
  /** Qué hace: `departments.<id>.activities.<key>.{title,text}`. */
  readonly activities: readonly DepartmentActivity[];
  readonly modules: readonly DepartmentModule[];
  /** Ocupa la celda grande del mosaico de la portada. Uno como mucho. */
  readonly featured?: boolean;
  /**
   * Portada como la de inicio: carrusel a pantalla completa
   * (`app-hero-carousel`). Rótulos en `departments.<id>.hero.slides.<i18nKey>`.
   * Vacío o ausente: la misma portada a pantalla completa en navy con el
   * icono del departamento (Misiune externă, sin fotos todavía). Mejor apaisadas; una vertical entra
   * si su `focus` deja en el marco (≈ 2,2 : 1 en escritorio) a la gente.
   */
  readonly heroSlides?: readonly HeroSlide[];
}

/**
 * Crónicas de Tineret. Fotos: carpeta «ANCORAT › POZE CONFERINTA - NAOMI»
 * de «ELIM - MEDIA POZE» (planos de sala, ponentes, oración y alabanza: sin
 * primeros planos de menores) + IMG_3026 / 3050 / 3091, que facilitó el
 * usuario (cântare, predică, interviu). Vídeo: «VIDEO FINAL - INTRARE».
 * Tabăra: material entregado por el usuario (carpeta «TABARA › FINAL»,
 * 19/11/2026) y su carpeta de Drive con todo el contenido.
 * «Înainte să spui „DA”»: carpeta «2026-11-20 Conferinta tineret – Înainte Să
 * Spui Da» (41 fotos de Tezza, 1620 px) y el directo del canal.
 * Orden: la más reciente primero.
 */
const YOUTH_STORIES: readonly DepartmentStory[] = [
  {
    id: 'inainte_da_2026',
    kind: 'evening',
    icon: 'heart',
    // Seară de tineret a las 20:00 que abrió la Conferință de familie (20–22/11).
    start: '2026-11-20',
    place: 'Biserica Elim, Arganda del Rey',
    guest: 'Marian Condrat (Bellevue, SUA)',
    points: ['message', 'qa', 'heart', 'table'],
    // 4 × 4 sin huecos: destacada (2 × 2), dos verticales (1 × 2) y cuatro
    // apaisadas (2 × 1). Sin primeros planos de menores: sala, escenario,
    // pantalla y el mural sin gente.
    photos: [
      { base: 'inainte_da_2026_sala', width: 1600, height: 1067, featured: true },
      { base: 'inainte_da_2026_predica', width: 1080, height: 1620 },
      { base: 'inainte_da_2026_intrebari', width: 1080, height: 1620 },
      // Las apaisadas van en casillas de ≈ 2,3 : 1: encuadre en lo importante.
      { base: 'inainte_da_2026_lauda', width: 1600, height: 1067, focus: '50% 62%' },
      { base: 'inainte_da_2026_versetul', width: 1600, height: 1067 },
      { base: 'inainte_da_2026_inima', width: 1600, height: 1067 },
      // La pantalla con «Dejen que Dios tenga la última palabra», arriba.
      { base: 'inainte_da_2026_ultimul-cuvant', width: 1600, height: 1067, focus: '50% 22%' },
    ],
    // Drive: «2026-11-20 Conferinta tineret - Înainte Să Spui Da» (41 fotos)
    driveFolderId: '1tdPONU5XW8uTRB0wiPT-TG9A54gmy1kc',
    // Directo (1:10:53). Las preguntas y respuestas no se emitieron.
    youtubeId: 'Tufp6E4kzOw',
    verse: true,
    // Predicación de Marian Condrat, resumida de la transcripción automática
    // del directo (27/11/2026). Segundos medidos sobre él.
    sermon: {
      at: 1897,
      parts: [
        {
          kind: 'contrast',
          key: 'myths',
          at: 2283,
          rows: ['pray', 'change', 'escape', 'faith', 'happy', 'choice'],
        },
        { kind: 'steps', key: 'questions', at: 2382, lead: true, items: ['values', 'limits', 'home'] },
        {
          kind: 'lessons',
          key: 'lessons',
          at: 2604,
          items: ['give', 'free', 'work', 'talk', 'learn', 'guard'],
        },
      ],
      closeAt: 3971,
    },
  },
  {
    id: 'ancorat_2026',
    kind: 'conference',
    icon: 'megaphone',
    // Sólo el sábado 26 (la evanghelizare del domingo 27 es un punto aparte).
    start: '2026-09-26',
    place: 'Biserica Elim, Arganda del Rey',
    guest: 'Daniel Popa (Timișoara)',
    points: ['message', 'qa', 'wall', 'sunday'],
    // Orden pensado para la rejilla (4 × 4, sin huecos): destacada,
    // vertical, vertical, apaisada, vertical, vertical, apaisada.
    photos: [
      { base: 'ancorat_2026_sala', width: 1600, height: 1067, featured: true },
      { base: 'ancorat_2026_predica', width: 1080, height: 1620 },
      { base: 'ancorat_2026_interviu', width: 1080, height: 1620 },
      { base: 'ancorat_2026_ecran', width: 1600, height: 1067 },
      { base: 'ancorat_2026_rugaciune', width: 1080, height: 1620 },
      { base: 'ancorat_2026_lauda', width: 1080, height: 1620 },
      { base: 'ancorat_2026_cantare', width: 1600, height: 1067 },
    ],
    video: {
      src: 'assets/video/ancorat-2026-intrare.mp4',
      // Portada: fotograma de 16,2 s (las chicas alrededor del mural), elegido por el usuario.
      poster: 'assets/video/ancorat-2026-intrare-poster.webp',
      // El primer segundo es la entrada vacía (fallo de la grabación).
      start: 1,
      width: 576,
      height: 1024,
    },
    // Drive: «ELIM - MEDIA POZE › ANCORAT › POZE CONFERINTA - NAOMI» (50 fotos)
    driveFolderId: '1bzwggHsitKUKdterJ_wkie7vbQsXdpQO',
    // Directo de la conferencia en el canal de la iglesia.
    youtubeId: '5_4N6Ja0OdU',
    verse: true,
    // Predicación de Daniel Popa (1 Samuel 17:23–37), resumida de la
    // transcripción del directo (14/10/2026). Segundos medidos sobre él.
    sermon: {
      at: 3315,
      parts: [
        {
          kind: 'contrast',
          key: 'schools',
          at: 3680,
          rows: ['looks', 'invest', 'battle', 'words', 'fall', 'verdict'],
        },
        { kind: 'steps', key: 'mirrors', at: 5230, lead: true, items: ['family', 'others', 'god'] },
        {
          kind: 'lessons',
          key: 'lessons',
          at: 6560,
          items: ['fear', 'invest', 'energy', 'hope', 'glory', 'stand'],
        },
      ],
      closeAt: 6965,
    },
  },
  {
    id: 'tabara_2026',
    kind: 'camp',
    icon: 'map-pin',
    start: '2026-07-25',
    end: '2026-07-26',
    place: 'Granja Casavieja, Ávila',
    points: ['together', 'word', 'nature'],
    // Todo el material de «TABARA › FINAL» (19/11/2026), tal cual: tres fotos y
    // once vídeos. Portada: la foto de grupo con el recorte del usuario. En el
    // lateral, IMG_3731 (`video`). El resto, en el mosaico: cada vídeo como
    // vídeo (portada + ▶; se reproduce en la galería). Orden por la hora de la
    // cámara; 10 verticales + 2 apaisadas llenan 4 × 6 sin huecos.
    // Vídeos comprimidos a 720p / 30 fps (H.264 CRF 28, AAC 96k); portadas,
    // un fotograma de cada uno.
    photos: [
      { base: 'tabara_2026_grup', width: 1465, height: 654, cover: true },
      { base: 'tabara_2026_v-cor', width: 720, height: 1280, video: 'assets/video/tabara-2026/cor.mp4' },
      { base: 'tabara_2026_v-joc', width: 720, height: 1280, video: 'assets/video/tabara-2026/joc.mp4' },
      { base: 'tabara_2026_v-stejar-seara', width: 720, height: 1280, video: 'assets/video/tabara-2026/stejar-seara.mp4' },
      { base: 'tabara_2026_stejar', width: 1080, height: 1620 },
      // Apaisado: la gente está abajo (arriba, el techo del pabellón).
      { base: 'tabara_2026_v-pavilion', width: 1280, height: 720, video: 'assets/video/tabara-2026/pavilion.mp4', focus: '50% 85%' },
      { base: 'tabara_2026_v-lauda', width: 720, height: 1280, video: 'assets/video/tabara-2026/lauda.mp4' },
      { base: 'tabara_2026_v-formatie', width: 720, height: 1280, video: 'assets/video/tabara-2026/formatie.mp4' },
      { base: 'tabara_2026_noapte', width: 1600, height: 1067 },
      { base: 'tabara_2026_v-noapte-1', width: 720, height: 1280, video: 'assets/video/tabara-2026/noapte-1.mp4' },
      { base: 'tabara_2026_v-noapte-2', width: 720, height: 1280, video: 'assets/video/tabara-2026/noapte-2.mp4' },
      { base: 'tabara_2026_v-sesiune-aer-liber', width: 720, height: 1280, video: 'assets/video/tabara-2026/sesiune-aer-liber.mp4' },
      { base: 'tabara_2026_v-camp', width: 720, height: 1280, video: 'assets/video/tabara-2026/camp.mp4' },
    ],
    // IMG_3731: la sesión bajo la encina, en el lateral.
    video: {
      src: 'assets/video/tabara-2026/lateral.mp4',
      poster: 'assets/video/tabara-2026/lateral-poster.webp',
      width: 720,
      height: 1280,
    },
    // Drive: carpeta con todo el material de la tabără (la dio el usuario, 19/11/2026).
    driveFolderId: '15stXH7Cv4-lo5qXV7pfHegICrJXSlrWk',
  },
];

/** Diapositiva del carrusel de portada desde una foto de `assets/drive-media/`. */
const slide = (
  id: string,
  i18nKey: string,
  name: string,
  tone: string,
  focus?: HeroSlide['focus'],
): HeroSlide => ({
  id,
  i18nKey,
  image: `assets/drive-media/${name}.webp`,
  medium: `assets/drive-media/${name}-960.webp`,
  thumb: `assets/drive-media/${name}-thumb.webp`,
  tone,
  focus,
});

/** Crónicas de los demás departamentos (carpetas de «ELIM - ACCES PUBLIC»). */
const BRASS_STORIES: readonly DepartmentStory[] = [
  {
    id: 'tarancon_2026',
    kind: 'visit',
    icon: 'map-pin',
    start: '2026-09-20',
    place: 'Tarancón',
    points: [],
    photos: [],
    // Drive: «Fanfara - Tarrancon - 2026/09/20» (fotos aún sin optimizar para la web)
    driveFolderId: '1ZONMdAMMZazHrwxCjl48ly4lbO2JPccL',
  },
];

const CHOIR_STORIES: readonly DepartmentStory[] = [
  {
    id: 'colinde_2025',
    kind: 'concert',
    icon: 'music',
    place: 'Biserica Elim, Arganda del Rey',
    points: [],
    photos: [{ base: 'concert_colinde_2025', width: 1600, height: 1067, featured: true }],
    // Drive: «Concert De Colinde Elim»
    driveFolderId: '1vnZxeXBrojLXcghG6o8HcgE5vbJ7MFUl',
  },
];

const RELIEF_STORIES: readonly DepartmentStory[] = [
  {
    // Edición 2026, de la presentación oficial de la iglesia («Zâmbetul din
    // cutie · România 2026», PDF que dio el usuario el 27/11/2026): meta de
    // 1.500 cajas, 25 € (20 + 5 de transporte), inscripción los domingos 1, 8
    // y 15/11, empaquetado el sábado 21/11 y reparto con MGM del 4 al 6/12.
    // Material del día (carpeta de Drive «2026-11-21 - Zambetul din cutie»:
    // 9 vídeos 4K y 2 fotos HEIC del iPhone, 21/11/2026 09:33–10:28; la 5099
    // recortada a 22 s por petición del usuario). Vídeos a 720p en
    // `assets/video/zambetul-2026/`; portada = un fotograma.
    id: 'zambetul_2026',
    series: 'zambetul',
    kind: 'campaign',
    icon: 'gift',
    start: '2026-11-21',
    end: '2026-12-06',
    place: 'Biserica Elim, Arganda del Rey',
    points: ['price', 'same', 'packing', 'distribution', 'team', 'friend'],
    // Cinco piezas principales, 4 × 4 sin huecos: el cort (destacado), la
    // niña con los cartones, los cartones de envío, la furgoneta cargada y
    // las niñas con las cajas (apaisadas 2 × 2 a 16:9, verticales 1 × 2). Los
    // otros 6 vídeos, sólo en el visor («+6»), por orden de cámara.
    photos: [
      { base: 'zambetul_2026_v-cort', width: 1280, height: 720, video: 'assets/video/zambetul-2026/cort.mp4', featured: true },
      { base: 'zambetul_2026_fetita', width: 1600, height: 2133 },
      { base: 'zambetul_2026_v-cartoane', width: 1280, height: 720, video: 'assets/video/zambetul-2026/cartoane.mp4' },
      { base: 'zambetul_2026_duba', width: 1600, height: 2133 },
      { base: 'zambetul_2026_v-cutii', width: 1280, height: 720, video: 'assets/video/zambetul-2026/cutii.mp4' },
      { base: 'zambetul_2026_v-benzi', width: 1280, height: 720, video: 'assets/video/zambetul-2026/benzi.mp4', galleryOnly: true },
      { base: 'zambetul_2026_v-impachetare', width: 1280, height: 720, video: 'assets/video/zambetul-2026/impachetare.mp4', galleryOnly: true },
      { base: 'zambetul_2026_v-jucarii', width: 1280, height: 720, video: 'assets/video/zambetul-2026/jucarii.mp4', galleryOnly: true },
      { base: 'zambetul_2026_v-mese', width: 1280, height: 720, video: 'assets/video/zambetul-2026/mese.mp4', galleryOnly: true },
      { base: 'zambetul_2026_v-umplere', width: 1280, height: 720, video: 'assets/video/zambetul-2026/umplere.mp4', galleryOnly: true },
      { base: 'zambetul_2026_v-inchidere', width: 1280, height: 720, video: 'assets/video/zambetul-2026/inchidere.mp4', galleryOnly: true },
    ],
    // Drive: «2026-11-21 - Zambetul din cutie»
    driveFolderId: '1lPg-4lPAUs4RcRRNBv2pWJ4zFJczyPcJ',
    partner: { name: 'Asociația MGM', url: 'https://misiuneamgm.ro/' },
  },
  {
    id: 'zambetul_2025',
    series: 'zambetul',
    kind: 'campaign',
    icon: 'gift',
    // Fecha de la cámara (EXIF) de las 829 fotos de la carpeta: todas del
    // 22/11/2025 (la hora de la cámara está desfasada: hay sol de mañana).
    // La presentación oficial de 2025 lo confirma: 22/11, 09:00. Reparto del
    // 4 al 7/12/2025 (`end`).
    start: '2025-11-22',
    end: '2025-12-07',
    place: 'Biserica Elim, Arganda del Rey',
    points: ['history', 'boxes', 'content', 'together', 'table', 'distribution'],
    // Selección del fotógrafo (24 fotos; la 2646 es la destacada). Mosaico
    // 4 × 4 sin huecos: destacada (2 × 2), dos verticales (1 × 2) y cuatro
    // apaisadas (2 × 1), en el orden del día: cartones, rechizite, cajas,
    // envolver, masa. El resto, sólo en el visor (`galleryOnly`, «+17» en la
    // última casilla), por orden de cámara.
    photos: [
      { base: 'zambetul_cutie_2025', width: 1600, height: 1067, featured: true },
      { base: 'zambetul_2025_2421', width: 1600, height: 2400 },
      { base: 'zambetul_2025_2816', width: 1600, height: 2400 },
      // Casillas de ≈ 3 : 1: las caras, arriba.
      { base: 'zambetul_2025_2377', width: 1600, height: 1067, focus: '50% 30%' },
      { base: 'zambetul_2025_2403', width: 1600, height: 1067, focus: '50% 28%' },
      { base: 'zambetul_2025_2562', width: 1600, height: 1067, focus: '50% 40%' },
      { base: 'zambetul_2025_2955', width: 1600, height: 1067, focus: '50% 45%' },
      { base: 'zambetul_2025_2368', width: 1600, height: 1067, galleryOnly: true },
      { base: 'zambetul_2025_2411', width: 1600, height: 1067, galleryOnly: true },
      { base: 'zambetul_2025_2414', width: 1600, height: 1067, galleryOnly: true },
      { base: 'zambetul_2025_2431', width: 1600, height: 2400, galleryOnly: true },
      { base: 'zambetul_2025_2438', width: 1600, height: 2400, galleryOnly: true },
      { base: 'zambetul_2025_2441', width: 1600, height: 1067, galleryOnly: true },
      { base: 'zambetul_2025_2461', width: 1600, height: 1067, galleryOnly: true },
      { base: 'zambetul_2025_2474', width: 1600, height: 1067, galleryOnly: true },
      { base: 'zambetul_2025_2476', width: 1600, height: 1067, galleryOnly: true },
      { base: 'zambetul_2025_2482', width: 1600, height: 1067, galleryOnly: true },
      { base: 'zambetul_2025_2507', width: 1600, height: 2400, galleryOnly: true },
      { base: 'zambetul_2025_2522', width: 1600, height: 2400, galleryOnly: true },
      { base: 'zambetul_2025_2619', width: 1600, height: 1067, galleryOnly: true },
      { base: 'zambetul_2025_2641', width: 1600, height: 2400, galleryOnly: true },
      { base: 'zambetul_2025_2711', width: 1600, height: 2400, galleryOnly: true },
      { base: 'zambetul_2025_2946', width: 1600, height: 2400, galleryOnly: true },
      { base: 'zambetul_2025_3486', width: 1600, height: 1067, galleryOnly: true },
    ],
    // Drive: «Zambetul din cutie - 2025» (829 fotos)
    driveFolderId: '1ADjG_UdCDXSEthe6Hr1GcYNXIWRKxXw-',
    verse: true,
    // Presentación oficial «Zâmbetul din cutie · România 2025»: el reparto
    // de 2025 fue con Asociația EBEN-EZER Botoșani, en Oltenia (MGM es el
    // socio de 2026). Sin web propia localizada: sin `url`, sólo el nombre.
    partner: { name: 'Asociația EBEN-EZER Botoșani' },
  },
  {
    // Edición 2024: cartel oficial («Zâmbetul din Cutie · Anul 2024 ·
    // Bucuria TA», AMAE), mensajes de la iglesia por WhatsApp y el vídeo del
    // canal de la iglesia (16/11/2024, 12 min). Cifra: 1.068 cajas (de la
    // presentación oficial de 2025). Sin el teléfono ni el Bizum del cartel.
    id: 'zambetul_2024',
    series: 'zambetul',
    kind: 'campaign',
    icon: 'gift',
    start: '2024-11-16',
    place: 'Biserica Elim, Arganda del Rey',
    points: ['register', 'day', 'children', 'count'],
    photos: [],
    verse: true,
    links: [
      {
        key: 'video',
        url: 'https://www.youtube.com/watch?v=zpAcLpkYlIg',
        youtubeId: 'zpAcLpkYlIg',
        source: 'Elim Arganda',
        // Fotograma del minuto 5:23 (elegido por el usuario), 1080p, sin la
        // franja negra ni el logo del canal; la de YouTube es el cartel.
        thumb: 'zambetul_2024_pregatire',
      },
    ],
  },
  {
    // Edición 2022. Fuente oficial: la presentación «Presentacion ZDC
    // 2022.pptx» (13 láminas, dada por el usuario el 27/11/2026): la organiza
    // la asociación de la iglesia, «Misiune și Ajutorare ELIM» (AMAE), y
    // reparte con Asociația «Miros de Cer» en Constanța y Moldova; recogida
    // los domingos 20 y 27/11/2022 (`start`/`end`). Más: mensajes de la
    // iglesia por WhatsApp (culto de las 19:00 con Simi Bumbar) y dos vídeos
    // públicos (`links`).
    id: 'zambetul_2022',
    series: 'zambetul',
    kind: 'campaign',
    icon: 'gift',
    start: '2022-11-20',
    end: '2022-11-27',
    place: 'Biserica Elim, Arganda del Rey',
    points: ['home', 'inside', 'not', 'collection', 'distribution', 'history'],
    photos: [],
    partner: { name: 'Asociația Miros de Cer', url: 'https://www.youtube.com/channel/UCPIrEW-69Z6t86gRidao5qQ' },
    links: [
      { key: 'prepare', url: 'https://www.youtube.com/watch?v=GQEKxV6SOPo' },
      {
        key: 'distribution',
        url: 'https://www.youtube.com/watch?v=B38nhLIjPXU',
        youtubeId: 'B38nhLIjPXU',
        source: 'Miros de Cer',
        // Fotograma del minuto 3:25 (elegido por el usuario), 1080p, sin la
        // interfaz del reproductor y con un enfoque suave.
        thumb: 'zambetul_2022_impartire',
      },
    ],
  },
];

const EVANGELISM_STORIES: readonly DepartmentStory[] = [
  {
    id: 'martie_2026',
    kind: 'evangelism',
    icon: 'megaphone',
    start: '2026-03-13',
    end: '2026-03-15',
    place: 'Biserica Elim, Arganda del Rey',
    guest: 'Gabi Zagrean · Frații Strugariu',
    points: [],
    photos: [],
    // Drive: «Evanghelizare - 13/15-03-2026 - Gabi Zagrean / Frati Strugariu»
    driveFolderId: '1ii8Kpq_qKKqV7JRZV7s3xpYx1_lwlmP6',
  },
];

const cover = (name: string): DepartmentCover => ({
  image: `assets/drive-media/${name}.webp`,
  medium: `assets/drive-media/${name}-960.webp`,
  thumb: `assets/drive-media/${name}-thumb.webp`,
});

/** El orden es el del menú y el del mosaico. */
export const DEPARTMENTS: readonly DepartmentConfig[] = [
  {
    id: 'youth',
    slug: DEPARTMENT_SLUGS.youth,
    icon: 'flame',
    // La misma foto que la segunda diapositiva de la portada.
    cover: cover('inchinare_tineret_2026'),
    leadership: 'youth',
    weeklyProgramId: 'vineri',
    pillars: ['worship', 'word', 'fellowship', 'service'],
    // Lo que no cuentan ya sus bloques (el encuentro de vineri, la masa y la
    // seară mensual tienen el suyo): no se repite.
    activities: [
      { key: 'worship', icon: 'music' },
      { key: 'conferences', icon: 'megaphone' },
      { key: 'camp', icon: 'map-pin' },
    ],
    modules: [
      {
        // Cada vineri: el encuentro y, dentro, la invitación a la masa de después.
        kind: 'weekly',
        key: 'friday',
        weeklyProgramId: 'vineri',
        durationMin: 150,
        parts: [
          { key: 'worship', icon: 'music' },
          { key: 'word', icon: 'book' },
        ],
        companion: 'youth-meal',
        program: YOUTH_FRIDAY_PROGRAM,
      },
      {
        // Prima duminică a lunii, la serviciul de seară: programul îl duc în
        // mare parte tinerii.
        kind: 'monthly',
        key: 'sunday',
        rule: { weekday: 0, nth: 1 },
        time: '18:00',
        durationMin: 120,
        parts: [
          { key: 'worship', icon: 'music' },
          { key: 'testimonies', icon: 'megaphone' },
          { key: 'word', icon: 'book' },
        ],
      },
      { kind: 'events' },
      { kind: 'stories', stories: YOUTH_STORIES },
    ],
    // Portada en carrusel: el tineret en alabanza (la de la portada de
    // inicio) y ANCORAT (sala, alabanza, cântare, predică, interviu). Las
    // dos verticales llevan `focus` para que el recorte deje a las personas.
    heroSlides: [
      {
        id: 'youth_worship',
        i18nKey: 'worship',
        image: 'assets/drive-media/inchinare_tineret_2026.webp',
        medium: 'assets/drive-media/inchinare_tineret_2026-960.webp',
        thumb: 'assets/drive-media/inchinare_tineret_2026-thumb.webp',
        tone: '#6b645f',
        focus: 'center',
      },
      {
        // Lo más reciente: «Înainte să spui „DA”» (20/11/2026), la sala llena.
        id: 'youth_inainte_da_hall',
        i18nKey: 'inainte_da_hall',
        image: 'assets/drive-media/inainte_da_2026_sala.webp',
        medium: 'assets/drive-media/inainte_da_2026_sala-960.webp',
        thumb: 'assets/drive-media/inainte_da_2026_sala-thumb.webp',
        tone: '#6a5e55',
      },
      {
        // El comienzo de la noche: todos en pie, el título en la pantalla.
        id: 'youth_inainte_da_opening',
        i18nKey: 'inainte_da_opening',
        image: 'assets/drive-media/inainte_da_2026_inceput.webp',
        medium: 'assets/drive-media/inainte_da_2026_inceput-960.webp',
        thumb: 'assets/drive-media/inainte_da_2026_inceput-thumb.webp',
        tone: '#615548',
      },
      {
        // Las preguntas de los jóvenes a Marian Condrat, en el escenario.
        id: 'youth_inainte_da_dialog',
        i18nKey: 'inainte_da_dialog',
        image: 'assets/drive-media/inainte_da_2026_dialog.webp',
        medium: 'assets/drive-media/inainte_da_2026_dialog-960.webp',
        thumb: 'assets/drive-media/inainte_da_2026_dialog-thumb.webp',
        tone: '#736962',
        focus: 'center',
      },
      {
        id: 'youth_ancorat_hall',
        i18nKey: 'ancorat_hall',
        image: 'assets/drive-media/ancorat_2026_sala.webp',
        medium: 'assets/drive-media/ancorat_2026_sala-960.webp',
        thumb: 'assets/drive-media/ancorat_2026_sala-thumb.webp',
        tone: '#776760',
      },
      {
        id: 'youth_ancorat_worship',
        i18nKey: 'ancorat_worship',
        image: 'assets/drive-media/ancorat_2026_ecran.webp',
        medium: 'assets/drive-media/ancorat_2026_ecran-960.webp',
        thumb: 'assets/drive-media/ancorat_2026_ecran-thumb.webp',
        tone: '#867d78',
        focus: 'center',
      },
      {
        id: 'youth_ancorat_singing',
        i18nKey: 'ancorat_singing',
        image: 'assets/drive-media/ancorat_2026_cantare.webp',
        medium: 'assets/drive-media/ancorat_2026_cantare-960.webp',
        thumb: 'assets/drive-media/ancorat_2026_cantare-thumb.webp',
        tone: '#776b63',
        focus: 'center',
      },
      {
        id: 'youth_ancorat_sermon',
        i18nKey: 'ancorat_sermon',
        image: 'assets/drive-media/ancorat_2026_predica.webp',
        medium: 'assets/drive-media/ancorat_2026_predica-960.webp',
        thumb: 'assets/drive-media/ancorat_2026_predica-thumb.webp',
        tone: '#68665e',
        focus: 'center',
      },
      {
        id: 'youth_ancorat_interview',
        i18nKey: 'ancorat_interview',
        image: 'assets/drive-media/ancorat_2026_interviu.webp',
        medium: 'assets/drive-media/ancorat_2026_interviu-960.webp',
        thumb: 'assets/drive-media/ancorat_2026_interviu-thumb.webp',
        tone: '#645d58',
        focus: 'center',
      },
    ],
    featured: true,
  },
  {
    id: 'brass',
    slug: DEPARTMENT_SLUGS.brass,
    icon: 'music',
    cover: cover('fanfara_2026'),
    heroSlides: [slide('brass_band', 'band', 'fanfara_2026', '#7d7976')],
    leadership: 'brass_band',
    pillars: ['preparation', 'harmony', 'generations'],
    activities: [
      { key: 'services', icon: 'church' },
      { key: 'rehearsals', icon: 'clock' },
      { key: 'special', icon: 'sparkles' },
      { key: 'learners', icon: 'users' },
    ],
    modules: [{ kind: 'events' }, { kind: 'stories', stories: BRASS_STORIES }],
  },
  {
    id: 'choir',
    slug: DEPARTMENT_SLUGS.choir,
    icon: 'mic-vocal',
    cover: cover('cor_2026'),
    heroSlides: [
      slide('choir_service', 'service', 'cor_2026', '#78716d'),
      slide('choir_carols', 'carols', 'concert_colinde_2025', '#777e7e'),
    ],
    leadership: 'choir',
    pillars: ['worship', 'message', 'unity'],
    activities: [
      { key: 'services', icon: 'church' },
      { key: 'rehearsals', icon: 'clock' },
      { key: 'concerts', icon: 'sparkles' },
      { key: 'voices', icon: 'users' },
    ],
    modules: [{ kind: 'events' }, { kind: 'stories', stories: CHOIR_STORIES }],
  },
  {
    id: 'missions',
    slug: DEPARTMENT_SLUGS.missions,
    icon: 'globe',
    pillars: ['prayer', 'support', 'sending'],
    activities: [
      { key: 'prayer', icon: 'pray' },
      { key: 'partners', icon: 'network' },
      { key: 'trips', icon: 'map-pin' },
      { key: 'news', icon: 'mail' },
    ],
    modules: [
      { kind: 'events' },
      {
        kind: 'prayer-chain',
        chain: {
          rule: { weekday: 5, nth: 3 },
          start: '05:00',
          end: '17:00',
          romania: { start: '06:00', end: '18:00' },
          opensDaysBefore: 2,
          url: 'https://www.apme.ro/rugaciune-misionari/',
        },
      },
      {
        kind: 'links',
        links: [
          { key: 'calendar', icon: 'calendar', url: 'https://www.apme.ro/calendar-de-rugaciune/' },
          { key: 'peoples', icon: 'globe', url: 'https://www.apme.ro/gne/' },
          { key: 'kids', icon: 'family', url: 'https://www.apme.ro/calendarul-pentru-copii/' },
          { key: 'trips', icon: 'map-pin', url: 'https://www.apme.ro/misiune-pe-termen-scurt/' },
        ],
      },
    ],
  },
  {
    id: 'relief',
    slug: DEPARTMENT_SLUGS.relief,
    icon: 'hand-heart',
    // «Zâmbetul din Cutie»: la campaña de cajas de regalo.
    // Portada: el cort de «Zâmbetul din Cutie» 2026, fotograma 0:06,5 del
    // vídeo IMG_5088 en 4K (elegido por el usuario; con la variante 2560).
    // Segunda, la de siempre (2025). Tercera y cuarta, fotogramas a 1080p de
    // los vídeos de 2024 (la sala, 5:23) y 2022 (el reparto, 3:25): sin
    // variante 2560 (el vídeo no da más).
    cover: cover('zambetul_2026_cort_portada'),
    heroSlides: [
      {
        ...slide('relief_tent', 'tent', 'zambetul_2026_cort_portada', '#a29d95', 'lower'),
        large: 'assets/drive-media/zambetul_2026_cort_portada-2560.webp',
      },
      slide('relief_boxes', 'boxes', 'zambetul_cutie_2025', '#736d74', 'top'),
      slide('relief_prepare_2024', 'prepare_2024', 'zambetul_2024_pregatire_portada', '#716d73', 'center'),
      slide('relief_give_2022', 'give_2022', 'zambetul_2022_impartire_portada', '#867771', 'center'),
    ],
    pillars: ['compassion', 'discretion', 'stewardship'],
    activities: [
      { key: 'families', icon: 'family' },
      { key: 'campaigns', icon: 'gift' },
      { key: 'collections', icon: 'heart' },
      { key: 'visits', icon: 'home' },
    ],
    modules: [{ kind: 'events' }, { kind: 'stories', stories: RELIEF_STORIES }],
  },
  {
    id: 'evangelism',
    slug: DEPARTMENT_SLUGS.evangelism,
    icon: 'sprout',
    // Concierto de villancicos abierto a la ciudad: evangelización en acto.
    cover: cover('concert_colinde_2025'),
    // La invitación (villancicos abiertos a la ciudad) y el fruto (bautismo).
    heroSlides: [
      slide('evangelism_carols', 'carols', 'concert_colinde_2025', '#777e7e'),
      slide('evangelism_candidates', 'candidates', 'candidati_botez_2026', '#918880', 'top'),
      slide('evangelism_baptism', 'baptism', 'botez_2025', '#91979f'),
    ],
    pillars: ['message', 'love', 'discipleship'],
    activities: [
      { key: 'evenings', icon: 'megaphone' },
      { key: 'concerts', icon: 'music' },
      { key: 'materials', icon: 'file-text' },
      { key: 'invitations', icon: 'send' },
    ],
    modules: [{ kind: 'events' }, { kind: 'stories', stories: EVANGELISM_STORIES }],
  },
];

const BY_ID = new Map(DEPARTMENTS.map((d) => [d.id, d]));
const BY_SLUG = new Map(DEPARTMENTS.map((d) => [d.slug, d]));

export function departmentById(id: string | null | undefined): DepartmentConfig | null {
  return (id && BY_ID.get(id as DepartmentId)) || null;
}

export function departmentBySlug(slug: string | null | undefined): DepartmentConfig | null {
  return (slug && BY_SLUG.get(slug)) || null;
}

// ---------------------------------------------------------------------
// La masa de después del programa (tineret)
// ---------------------------------------------------------------------

/** Foto de la masa: base de los `.webp` de `assets/drive-media/` y tamaño real del `.webp`. */
export interface MealPhoto {
  /** Textos en `departments.youth.meal.photos.<key>.{caption,alt}`. */
  readonly key: string;
  readonly base: string;
  readonly width: number;
  readonly height: number;
  /** Hay variante `-2560.webp` (el original medía 2400 px o más). */
  readonly large?: boolean;
}

/** En orden de relato: primero se prepara, luego está lista. */
export const YOUTH_MEAL_PHOTOS: readonly MealPhoto[] = [
  { key: 'prepare', base: 'tineret_masa_pregatire_2026', width: 1600, height: 1202, large: true },
  { key: 'ready', base: 'tineret_masa_2026', width: 1600, height: 1202, large: true },
];

// ---------------------------------------------------------------------
// App administrativa de tineret (ADM-TINERET)
// ---------------------------------------------------------------------

/**
 * La app interna del Departament de Tineret (quién prepara la masa de cada
 * vineri, părinți de sprijin, normas). Repo `INEB_ELIM_Administrativ/elim-admin`.
 *
 * Es una herramienta de organización, no contenido para el visitante: la web
 * pública sólo la enlaza desde el pie (barra de herramientas), junto al panel
 * de control y la guía de estilos (13/10/2026).
 */
export const YOUTH_ADMIN_APP_URL = 'https://beni-cioarba.github.io/ADM-TINERET/';
