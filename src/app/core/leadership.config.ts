import { IconName } from './ui/icon-name';

/**
 * ORGANIGRAMA DE LA IGLESIA
 * =========================
 *
 * Vive fuera de `church.config.ts` porque tiene una forma propia (un grafo
 * personas ↔ departamentos) y porque se actualiza con otra cadencia: el
 * organigrama cambia cuando cambia la iglesia, no cuando cambia la web.
 *
 * ── La decisión de diseño importante ──────────────────────────────────
 * Una misma persona sirve en varios sitios: el pastor aparece en cuatro
 * departamentos, Samuel Bogdan en tres. Si cada departamento guardara el
 * nombre suelto habría cuatro copias que se desincronizan a la primera
 * corrección ortográfica, y sería imposible responder a «¿qué hace esta
 * persona en la iglesia?» sin leerse el fichero entero.
 *
 * Por eso hay **un registro de personas** (`PEOPLE`) y los departamentos
 * sólo guardan **referencias** (`PersonId`). Consecuencias:
 *
 *  1. El nombre se escribe una vez. Corregirlo se hace en un sitio.
 *  2. `PersonId` es una unión derivada de `PEOPLE`: referenciar a alguien
 *     que no existe **no compila**.
 *  3. El perfil de cada persona (todos sus cargos) se *deriva*, no se
 *     mantiene a mano. Ver `PEOPLE_INDEX`.
 *
 * ── Cómo actualizarlo ─────────────────────────────────────────────────
 *  · Persona nueva  → añádela a `PEOPLE` y refiérela desde su departamento.
 *  · Cargo nuevo    → `PersonTitle` o `ServiceRole` + su clave en es/ro.json.
 *  · Departamento   → añádelo al área que le corresponda y crea
 *                     `leadership.departments.<clave>` en ambos idiomas.
 */

// ---------------------------------------------------------------------
// Vocabulario
// ---------------------------------------------------------------------

/**
 * Cargo **permanente** de una persona en la iglesia, independiente del
 * departamento. Es un atributo suyo y viaja con ella a todas partes.
 * Cada valor necesita su clave en `leadership.titles.*`.
 */
export type PersonTitle =
  | 'pastor'
  | 'assistant_pastor'
  | 'elder'
  | 'deacon'
  | 'secretary'
  | 'treasurer'
  | 'censor'
  | 'lawyer';

/**
 * Función **dentro de un departamento concreto**. La misma persona puede
 * ser responsable en uno y colaboradora en otro.
 * Cada valor necesita su clave en `leadership.roles.*`.
 */
export type ServiceRole = 'lead' | 'assistant' | 'conductor' | 'delegate';

/** Persona del organigrama. `titles` son sus cargos permanentes. */
export interface Person {
  readonly id: string;
  /** Nombre propio — nunca se traduce. */
  readonly name: string;
  readonly titles?: readonly PersonTitle[];
  // La foto no se declara aquí: la pone `scripts/import-leadership-photos.mjs`
  // (manifiesto `leadership-photos.generated.ts`, por `id`). Sin ella se pinta
  // la silueta; ninguna pantalla depende de que estén todas.
}

// ---------------------------------------------------------------------
// Registro de personas — ÚNICA fuente de nombres
// ---------------------------------------------------------------------
// Criterio de nomenclatura: siempre «nombre + apellido», aunque el
// organigrama en papel alterne el orden. La consistencia es lo que hace
// que una lista de 30 nombres se lea de un vistazo.
const PEOPLE = [
  { id: 'pavel-negrusier', name: 'Pavel Negrușier', titles: ['pastor'] },
  { id: 'samuel-bogdan', name: 'Samuel Bogdan', titles: ['secretary', 'deacon'] },
  { id: 'pavel-santa', name: 'Pavel Șanta', titles: ['treasurer'] },
  { id: 'ioan-andor', name: 'Ioan Andor', titles: ['elder'] },
  { id: 'petrica-halas', name: 'Petrică Halas', titles: ['elder'] },
  { id: 'grigore-tomoiaga', name: 'Grigore Tomoiagă', titles: ['assistant_pastor'] },
  { id: 'ionel-sidor', name: 'Ionel Sidor', titles: ['elder'] },
  { id: 'gabriel-daniel-cifor', name: 'Gabriel Daniel Cifor', titles: ['censor'] },
  { id: 'vali-roman', name: 'Vali Roman', titles: ['censor'] },
  { id: 'ramona-fluerariu', name: 'Ramona Fluerariu', titles: ['lawyer'] },
  { id: 'sebastian-birle', name: 'Sebastian Bîrle' },
  { id: 'iosif-negru', name: 'Iosif Negru' },
  { id: 'otniel-birle', name: 'Otniel Bîrle' },
  { id: 'ilie-petrescu', name: 'Ilie Petrescu' },
  { id: 'ioan-lauran', name: 'Ioan Lauran' },
  { id: 'daniel-motrescu', name: 'Daniel Motrescu' },
  { id: 'adriana-gherasim', name: 'Adriana Gherasim' },
  { id: 'beni-galambicza', name: 'Beni Galambicza' },
  { id: 'kevin-mitoseriu', name: 'Kevin Mitoșeriu' },
  { id: 'luigi-halas', name: 'Luigi Halas' },
  { id: 'alin-negrusier', name: 'Alin Negrușier' },
  { id: 'emanuel-marcu', name: 'Emanuel Marcu' },
  { id: 'daniel-dulca', name: 'Daniel Dulcă' },
  { id: 'natanael-beniamin-cioarba', name: 'Natanael Beniamin Cioarba' },
  { id: 'andrei-stanus', name: 'Andrei Stănuș' },
  { id: 'mihai-zagrean', name: 'Mihai Zăgrean' },
  { id: 'vasile-valean', name: 'Vasile Vălean' },
  { id: 'silviu-dobre', name: 'Silviu Dobre' },
  { id: 'aurel-burdet', name: 'Aurel Burdeț' },
  { id: 'ionut-mitoseriu', name: 'Ionuț Mitoșeriu' },
  { id: 'maria-copran', name: 'Maria Copran' },
  { id: 'matias-zagrean', name: 'Matias Zăgrean' },
  { id: 'david-dobre', name: 'David Dobre' },
  // «Balean» en la lista de Sunet; «Băleanu» en la de Proiecție (12/11/2026) y
  // en la familia de rugăciune pentru familii: se queda la forma completa.
  { id: 'samuel-baleanu', name: 'Samuel Băleanu' },
  { id: 'fineas-les', name: 'Fineas Les' },
  // Profesoras de la școala duminicală (Copii), por grupos — 18/10/2026.
  { id: 'cristina-bucurici', name: 'Cristina Bucurici' },
  { id: 'marta-stuleanec', name: 'Marta Stuleanec' },
  { id: 'manu-mic', name: 'Manu Mic' },
  { id: 'sara-bolfa', name: 'Sara Bolfa' },
  { id: 'sara-stuleanec', name: 'Sara Stuleanec' },
  { id: 'nerea-marc', name: 'Nerea Marc' },
  { id: 'melisa-marc', name: 'Melisa Marc' },
  { id: 'simona-pintilei', name: 'Simona Pintilei' },
  { id: 'monica-barz', name: 'Monica Barz' },
  // Sin apellido en la lista recibida: completarlo cuando se sepa (cambia el `id` y el fichero de la foto).
  { id: 'ierasmina', name: 'Ierasmina' },
  { id: 'naomi-creta', name: 'Naomi Creța' },
  { id: 'dina-istratoaie', name: 'Dina Istratoaie' },
  { id: 'sara-toth', name: 'Sara Toth' },
  { id: 'denisa-naros', name: 'Denisa Naroș' },
  { id: 'marinela-dobre', name: 'Marinela Dobre' },
  { id: 'elena-valean', name: 'Elena Valean' },
  { id: 'naomi-valean', name: 'Naomi Valean' },
  { id: 'noemi-toader', name: 'Noemi Toader' },
  { id: 'cristina-circu', name: 'Cristina Cîrcu' },
  // «Instratoaie» en la lista recibida: errata de Istratoaie (como Dina).
  { id: 'ruben-istratoaie', name: 'Ruben Istratoaie' },
  { id: 'naomi-muresan', name: 'Naomi Mureșan' },
  // Tomoiagă con ă, como Grigore (en los botezuri figura «Tomoiaga»).
  { id: 'eunice-rahela-tomoiaga', name: 'Eunice Rahela Tomoiagă' },
  { id: 'timeea-noemi-halas', name: 'Timeea Noemi Halas' },
  // En Transmisie live figuraba como «Ioan Strugaru»: su lista (01/01/2027) le
  // llama Ionuț, igual que la de Comunicare. Es una sola persona.
  { id: 'ionut-strugaru', name: 'Ionuț Strugaru' },
  // Primire, ospitalitate și ordine (08/11/2026). La lista llegó en
  // mayúsculas y a veces «Apellido Nombre»: aquí «Nombre Apellido»; sin
  // inventar diacríticos en apellidos (Teglas tal cual; Ivașcu y Biriș, confirmados).
  { id: 'aron-suciu', name: 'Aron Suciu' },
  // TODO(iglesia): «Gicu» es el diminutivo de Grigore: ¿es Grigore Tomoiagă
  // (pastor asistente)? Si lo es, se borra y se usa `grigore-tomoiaga`.
  { id: 'gicu-tomoiaga', name: 'Gicu Tomoiagă' },
  { id: 'dumitru-ivascu', name: 'Dumitru Ivașcu' },
  { id: 'valentin-pintilei', name: 'Valentin Pintilei' },
  { id: 'ioan-vit', name: 'Ioan Vit' },
  // «Stulianec» en la lista; en el registro la familia es Stuleanec.
  { id: 'stefan-stuleanec', name: 'Ștefan Stuleanec' },
  { id: 'doru-marcu', name: 'Doru Marcu' },
  { id: 'vasile-rus', name: 'Vasile Rus' },
  { id: 'florin-biris', name: 'Florin Biriș' },
  { id: 'nicu-teglas', name: 'Nicu Teglas' },
  { id: 'oleg-ciobanu', name: 'Oleg Ciobanu' },
  // Proiecție (12/11/2026). «Andrey Stanuș» en la lista = `andrei-stanus`.
  { id: 'david-pintilei', name: 'David Pintilei' },
  { id: 'vlad-valean', name: 'Vlad Vălean' },
  { id: 'david-dulca', name: 'David Dulcă' },
  { id: 'samuel-apalaghiei', name: 'Samuel Apalaghiei' },
  // Traen îndemnuri en Predici (culto del 15/11/2026); sin cargo ni
  // departamento conocidos. Nombres como los anuncia quien preside.
  { id: 'andrei-creta', name: 'Andrei Creța' },
  { id: 'daniel-riza', name: 'Daniel Riza' },
  // Îndemn del 13/12/2026; miembro de la iglesia (confirmado el 23/12/2026).
  { id: 'calin-mic', name: 'Călin Mic' },
  // Îndemn del 20/12/2026; bautizado en la iglesia (`baptisms.config.ts`).
  { id: 'david-copran', name: 'David Copran' },
  // Îndemn del 25/12/2026; bautizado en la iglesia (`baptisms.config.ts`).
  { id: 'luca-marc', name: 'Luca Marc' },
  // Grupuri de laudă (12/12/2026). «Sebi Birle» = `sebastian-birle` (Sebi es
  // su diminutivo); Kevin y Eunice ya estaban. «Leș» tal cual llegó.
  // «Paul Negrușier» NO es el pastor Pavel: persona distinta (confirmado).
  { id: 'paul-negrusier', name: 'Paul Negrușier' },
  { id: 'zoltan-toth', name: 'Zoltan Toth' },
  { id: 'timo-halas', name: 'Timo Halas' },
  { id: 'alina-les', name: 'Alina Leș' },
  // Transmisie live (01/01/2027). La lista llegó sin diacríticos: Zăgrean,
  // Hădărău y Biriș como en sus familias; Retevoescu y Mic, tal cual. El
  // «Mihael Zagrean» de la lista es `mihai-zagrean`.
  { id: 'elias-zagrean', name: 'Elias Zăgrean' },
  { id: 'ionut-hadarau', name: 'Ionuț Hădărău' },
  { id: 'emanuel-retevoescu', name: 'Emanuel Retevoescu' },
  { id: 'denis-mic', name: 'Denis Mic' },
  { id: 'sara-biris', name: 'Sara Biriș' },
] as const satisfies readonly Person[];

/** Unión derivada del registro: referenciar a alguien inexistente no compila. */
export type PersonId = (typeof PEOPLE)[number]['id'];

// ---------------------------------------------------------------------
// Estructura
// ---------------------------------------------------------------------

/**
 * Una persona sirviendo en un departamento.
 * `roles` es una lista porque alguien puede acumular funciones en el mismo
 * sitio — el responsable del coro es además uno de sus directores — y
 * repetir su nombre en la tarjeta parecería un error de datos.
 */
export interface Assignment {
  readonly person: PersonId;
  readonly roles?: readonly ServiceRole[];
}

/** Departamento. `i18nKey` apunta a `leadership.departments.*`. */
export interface Department {
  readonly id: string;
  readonly i18nKey: string;
  /**
   * Cargo permanente que el propio rótulo del departamento ya anuncia.
   * Sólo lo usan los cargos de gobierno: sirve para no pintar la etiqueta
   * «Cenzor» debajo de un nombre en la tarjeta titulada «Cenzori».
   */
  readonly impliedTitle?: PersonTitle;
  readonly members: readonly Assignment[];
}

/**
 * Área de servicio: agrupa departamentos afines.
 *
 * Veintisiete departamentos en una sola lista son un muro. Agrupados en
 * siete áreas, la página se recorre por bloques y cada uno responde a una
 * pregunta distinta («¿quién cuida?», «¿quién enseña a mis hijos?»…).
 * `i18nKey` apunta a `leadership.areas.*` (name + description).
 */
export interface ServiceArea {
  readonly id: string;
  readonly i18nKey: string;
  readonly icon: IconName;
  readonly departments: readonly Department[];
}

/**
 * Cargos de gobierno. Se pintan aparte, arriba del todo: son las puertas a
 * las que llama alguien de fuera.
 *
 * El orden es jerárquico y deliberado: primero el liderazgo espiritual
 * (pastor, pastor asistente, presbiterio, diaconado) y después los cargos
 * administrativos (secretario, tesorero, censores). No se reordena
 * alfabéticamente ni por número de miembros.
 *
 * Cada entrada declara su `impliedTitle` para que el rótulo de la tarjeta
 * no se repita como etiqueta debajo de cada nombre. Ojo al efecto útil que
 * eso tiene con quien acumula cargos: Samuel Bogdan sale en «Secretario»
 * etiquetado como diácono y en «Diáconos» etiquetado como secretario.
 */
export const LEADERSHIP_OFFICES: readonly Department[] = [
  {
    id: 'pastor',
    i18nKey: 'pastor',
    impliedTitle: 'pastor',
    members: [{ person: 'pavel-negrusier' }],
  },
  {
    id: 'assistant-pastor',
    i18nKey: 'assistant_pastor',
    impliedTitle: 'assistant_pastor',
    members: [{ person: 'grigore-tomoiaga' }],
  },
  {
    id: 'elders',
    i18nKey: 'elders',
    impliedTitle: 'elder',
    members: [
      { person: 'ioan-andor' },
      { person: 'petrica-halas' },
      { person: 'ionel-sidor' },
    ],
  },
  {
    id: 'deacons',
    i18nKey: 'deacons',
    impliedTitle: 'deacon',
    members: [{ person: 'samuel-bogdan' }],
  },
  {
    id: 'secretary',
    i18nKey: 'secretary',
    impliedTitle: 'secretary',
    members: [{ person: 'samuel-bogdan' }],
  },
  {
    id: 'treasurer',
    i18nKey: 'treasurer',
    impliedTitle: 'treasurer',
    members: [{ person: 'pavel-santa' }],
  },
  {
    id: 'censors',
    i18nKey: 'censors',
    impliedTitle: 'censor',
    members: [{ person: 'gabriel-daniel-cifor' }, { person: 'vali-roman' }],
  },
];

/**
 * Comitetul Bisericii — el comité de la iglesia.
 *
 * Es una **nómina**, no una estructura: el documento oficial lista a los
 * nueve miembros sin asignarles función dentro del comité, así que aquí
 * tampoco se inventa ninguna. El cargo que se ve bajo cada nombre en la
 * web es su `title` permanente, que ya vive en `PEOPLE`.
 *
 * Sólo guarda `PersonId`, como todo lo demás en este fichero: el comité y
 * el organigrama no se pueden desincronizar porque el nombre está escrito
 * en un único sitio. Referenciar a alguien que no existe no compila.
 *
 * El orden es el del documento; no se reordena alfabéticamente.
 */
export const CHURCH_COMMITTEE: readonly PersonId[] = [
  'pavel-negrusier',
  'grigore-tomoiaga',
  'petrica-halas',
  'ionel-sidor',
  'samuel-bogdan',
  'ilie-petrescu',
  'pavel-santa',
  'sebastian-birle',
  'iosif-negru',
];

/** Departamentos agrupados por área. El orden es el de lectura de la web. */
export const SERVICE_AREAS: readonly ServiceArea[] = [
  {
    id: 'pastoral',
    i18nKey: 'pastoral',
    icon: 'church',
    departments: [
      {
        id: 'restoration',
        i18nKey: 'restoration',
        members: [
          { person: 'pavel-negrusier' },
          { person: 'ioan-andor' },
          { person: 'petrica-halas' },
          { person: 'ionel-sidor' },
        ],
      },
      {
        id: 'recovery',
        i18nKey: 'recovery',
        members: [{ person: 'sebastian-birle' }, { person: 'iosif-negru' }],
      },
      {
        id: 'intercession',
        i18nKey: 'intercession',
        members: [{ person: 'ionel-sidor' }, { person: 'otniel-birle' }],
      },
      {
        id: 'teaching',
        i18nKey: 'teaching',
        members: [{ person: 'ilie-petrescu' }, { person: 'ioan-lauran' }],
      },
      {
        id: 'spiritual_gifts',
        i18nKey: 'spiritual_gifts',
        members: [{ person: 'ioan-andor' }],
      },
    ],
  },
  {
    id: 'generations',
    i18nKey: 'generations',
    icon: 'sparkles',
    departments: [
      {
        id: 'youth',
        i18nKey: 'youth',
        // Coordinan los dos por igual: sin «Responsabil» (14/10/2026).
        members: [{ person: 'samuel-bogdan' }, { person: 'gabriel-daniel-cifor' }],
      },
      {
        id: 'teens',
        i18nKey: 'teens',
        members: [{ person: 'daniel-motrescu' }, { person: 'adriana-gherasim' }],
      },
      {
        id: 'children',
        i18nKey: 'children',
        // Responsable de todo el departamento; cada grupo lleva sus profesoras.
        members: [{ person: 'petrica-halas', roles: ['lead'] }],
      },
      {
        id: 'children_small',
        i18nKey: 'children_small',
        members: [
          { person: 'cristina-bucurici' },
          { person: 'marta-stuleanec' },
          { person: 'manu-mic' },
          { person: 'sara-bolfa' },
          { person: 'sara-stuleanec' },
          { person: 'nerea-marc' },
          { person: 'melisa-marc' },
        ],
      },
      {
        id: 'children_middle',
        i18nKey: 'children_middle',
        members: [
          { person: 'simona-pintilei' },
          { person: 'monica-barz' },
          { person: 'ierasmina' },
          { person: 'naomi-creta' },
          { person: 'dina-istratoaie' },
          { person: 'sara-toth' },
          { person: 'denisa-naros' },
        ],
      },
      {
        id: 'children_big',
        i18nKey: 'children_big',
        members: [
          { person: 'marinela-dobre' },
          { person: 'elena-valean' },
          { person: 'naomi-valean' },
          { person: 'noemi-toader' },
          { person: 'cristina-circu' },
        ],
      },
    ],
  },
  {
    id: 'worship',
    i18nKey: 'worship',
    icon: 'music',
    departments: [
      {
        id: 'worship_groups',
        i18nKey: 'worship_groups',
        // Responsable de todos los grupos; cada grupo, con quien lo conduce
        // (12/12/2026), como Copii: una fila por grupo, en el orden de la
        // lista de la iglesia. Quien conduce varios sale en cada uno.
        members: [{ person: 'beni-galambicza', roles: ['lead'] }],
      },
      { id: 'worship_eben_ezer', i18nKey: 'worship_eben_ezer', members: [{ person: 'beni-galambicza' }] },
      { id: 'worship_eklesia', i18nKey: 'worship_eklesia', members: [{ person: 'paul-negrusier' }] },
      { id: 'worship_adonai', i18nKey: 'worship_adonai', members: [{ person: 'beni-galambicza' }] },
      { id: 'worship_maranata', i18nKey: 'worship_maranata', members: [{ person: 'zoltan-toth' }] },
      { id: 'worship_men_1', i18nKey: 'worship_men_1', members: [{ person: 'sebastian-birle' }] },
      { id: 'worship_men_2', i18nKey: 'worship_men_2', members: [{ person: 'beni-galambicza' }] },
      { id: 'worship_metanoya', i18nKey: 'worship_metanoya', members: [{ person: 'timo-halas' }] },
      { id: 'worship_elohim', i18nKey: 'worship_elohim', members: [{ person: 'kevin-mitoseriu' }] },
      { id: 'worship_agape', i18nKey: 'worship_agape', members: [{ person: 'eunice-rahela-tomoiaga' }] },
      { id: 'worship_credinta', i18nKey: 'worship_credinta', members: [{ person: 'alina-les' }] },
      {
        id: 'choir',
        i18nKey: 'choir',
        members: [
          { person: 'sebastian-birle', roles: ['lead', 'conductor'] },
          { person: 'kevin-mitoseriu', roles: ['conductor'] },
          { person: 'luigi-halas', roles: ['conductor'] },
        ],
      },
      {
        id: 'brass_band',
        i18nKey: 'brass_band',
        members: [
          { person: 'samuel-bogdan' },
          { person: 'gabriel-daniel-cifor' },
          { person: 'alin-negrusier' },
          { person: 'emanuel-marcu' },
        ],
      },
    ],
  },
  {
    id: 'media',
    i18nKey: 'media',
    icon: 'image',
    departments: [
      {
        id: 'sound',
        i18nKey: 'sound',
        members: [
          { person: 'daniel-motrescu', roles: ['lead'] },
          { person: 'daniel-dulca' },
          { person: 'kevin-mitoseriu' },
          { person: 'matias-zagrean' },
          { person: 'david-dobre' },
          { person: 'samuel-baleanu' },
          { person: 'fineas-les' },
        ],
      },
      {
        id: 'projection',
        i18nKey: 'projection',
        members: [
          { person: 'natanael-beniamin-cioarba', roles: ['lead'] },
          { person: 'andrei-stanus' },
          { person: 'david-pintilei' },
          { person: 'vlad-valean' },
          { person: 'samuel-baleanu' },
          { person: 'david-dulca' },
          { person: 'samuel-apalaghiei' },
        ],
      },
      {
        id: 'live_stream',
        i18nKey: 'live_stream',
        members: [
          { person: 'mihai-zagrean' },
          { person: 'ionut-strugaru' },
          { person: 'elias-zagrean' },
          { person: 'ionut-hadarau' },
          { person: 'emanuel-retevoescu' },
          { person: 'denis-mic' },
          { person: 'david-dulca' },
          { person: 'sara-biris' },
        ],
      },
      // Ramas de digitalización (08/11/2026). Rețele sociale, partida
      // por cuenta/público como «Copii · grupa …»: una rama por cada red
      // (Elim y Tineret), en Media y no en Generații para compartir marca,
      // calendario y plantillas. Biserică primero: lo general antes.
      {
        id: 'communication_church',
        i18nKey: 'communication_church',
        members: [
          { person: 'natanael-beniamin-cioarba' },
          { person: 'naomi-muresan' },
          { person: 'david-dulca' },
          { person: 'ruben-istratoaie' },
          { person: 'ionut-strugaru' },
        ],
      },
      {
        id: 'communication_youth',
        i18nKey: 'communication_youth',
        members: [{ person: 'eunice-rahela-tomoiaga' }, { person: 'timeea-noemi-halas' }],
      },
      {
        id: 'digital_platforms',
        i18nKey: 'digital_platforms',
        members: [{ person: 'natanael-beniamin-cioarba' }],
      },
      {
        id: 'archive_photo',
        i18nKey: 'archive_photo',
        members: [
          { person: 'ruben-istratoaie' },
          { person: 'naomi-muresan' },
          { person: 'mihai-zagrean' },
          { person: 'natanael-beniamin-cioarba' },
        ],
      },
    ],
  },
  {
    id: 'relations',
    i18nKey: 'relations',
    icon: 'share',
    departments: [
      {
        id: 'other_churches',
        i18nKey: 'other_churches',
        members: [{ person: 'pavel-negrusier' }, { person: 'grigore-tomoiaga' }],
      },
      {
        id: 'san_martin',
        i18nKey: 'san_martin',
        members: [{ person: 'grigore-tomoiaga', roles: ['delegate'] }],
      },
      {
        id: 'authorities',
        i18nKey: 'authorities',
        members: [{ person: 'ramona-fluerariu' }],
      },
    ],
  },
  {
    id: 'hospitality',
    i18nKey: 'hospitality',
    icon: 'users',
    departments: [
      {
        id: 'welcome',
        i18nKey: 'welcome',
        members: [
          { person: 'ioan-lauran', roles: ['lead'] },
          { person: 'aron-suciu' },
          { person: 'gicu-tomoiaga' },
          { person: 'dumitru-ivascu' },
          { person: 'valentin-pintilei' },
          { person: 'ioan-vit' },
          { person: 'stefan-stuleanec' },
          { person: 'silviu-dobre' },
          { person: 'vali-roman' },
          { person: 'doru-marcu' },
          { person: 'vasile-rus' },
          { person: 'florin-biris' },
          { person: 'nicu-teglas' },
          { person: 'oleg-ciobanu' },
        ],
      },
      { id: 'guests', i18nKey: 'guests', members: [{ person: 'ionut-mitoseriu', roles: ['lead'] }] },
    ],
  },
  {
    id: 'facilities',
    i18nKey: 'facilities',
    icon: 'home',
    departments: [
      {
        id: 'administration',
        i18nKey: 'administration',
        members: [
          { person: 'vasile-valean' },
          { person: 'silviu-dobre' },
          { person: 'aurel-burdet' },
        ],
      },
      { id: 'design', i18nKey: 'design', members: [{ person: 'silviu-dobre' }] },
      { id: 'cleaning', i18nKey: 'cleaning', members: [{ person: 'maria-copran' }] },
    ],
  },
];

// ---------------------------------------------------------------------
// Índice derivado — «¿qué hace esta persona en la iglesia?»
// ---------------------------------------------------------------------

/** Un puesto concreto de una persona, ya resuelto para pintarlo. */
export interface PersonPosting {
  /** Clave i18n del departamento (`leadership.departments.*`). */
  readonly departmentKey: string;
  /** Clave i18n del área, o `null` si es un cargo de gobierno. */
  readonly areaKey: string | null;
  readonly roles?: readonly ServiceRole[];
}

/** Persona con todos sus puestos ya reunidos. */
export interface PersonProfile extends Person {
  readonly postings: readonly PersonPosting[];
}

/**
 * Se construye una sola vez al cargar el módulo recorriendo la estructura.
 * Es O(n) sobre datos que caben en una pantalla, así que no merece ni
 * memoización ni un servicio: es una constante más.
 */
export const PEOPLE_INDEX: ReadonlyMap<PersonId, PersonProfile> = (() => {
  const index = new Map<PersonId, { -readonly [K in keyof PersonProfile]: PersonProfile[K] }>();

  for (const person of PEOPLE) {
    index.set(person.id, { ...person, postings: [] });
  }

  const collect = (departments: readonly Department[], areaKey: string | null): void => {
    for (const department of departments) {
      for (const { person, roles } of department.members) {
        const profile = index.get(person);
        if (!profile) continue;
        profile.postings = [
          ...profile.postings,
          { departmentKey: department.i18nKey, areaKey, roles },
        ];
      }
    }
  };

  collect(LEADERSHIP_OFFICES, null);
  for (const area of SERVICE_AREAS) collect(area.departments, area.i18nKey);

  return index;
})();


// ---------------------------------------------------------------------
// Rango visual y orden de lectura
// ---------------------------------------------------------------------

/**
 * Peso visual de una persona en la web. **No es una jerarquía de rango**
 * (la confesión lo niega: art. 17), sino el orden en que alguien de fuera
 * busca a quién dirigirse: primero el pastor, después el pastor asistente,
 * después el resto de cargos de gobierno y, por último, quien sirve en un
 * departamento.
 */
export type PersonTier = 'pastor' | 'assistant' | 'leader' | 'member';

export function personTier(person: Pick<PersonProfile, 'titles' | 'postings'>): PersonTier {
  if (person.titles?.includes('pastor')) return 'pastor';
  if (person.titles?.includes('assistant_pastor')) return 'assistant';
  return person.postings.some((posting) => posting.areaKey === null) ? 'leader' : 'member';
}

/**
 * Todas las personas, cada una una vez, en orden de lectura de la página:
 * cargos de gobierno (en su orden), comité y después el directorio por
 * áreas. Es el orden de «anterior / siguiente» de los perfiles.
 */
export const PEOPLE_IN_ORDER: readonly PersonProfile[] = (() => {
  const ids = new Set<PersonId>([
    ...LEADERSHIP_OFFICES.flatMap((office) => office.members.map((m) => m.person)),
    ...CHURCH_COMMITTEE,
    ...SERVICE_AREAS.flatMap((area) => area.departments.flatMap((d) => d.members.map((m) => m.person))),
    ...PEOPLE.map((person) => person.id),
  ]);
  return [...ids].map((id) => PEOPLE_INDEX.get(id) as PersonProfile);
})();

/**
 * Con quién comparte departamento una persona (sin ella misma), en orden de
 * lectura. Responde a «¿con quién trabaja?» en su perfil.
 */
export function coServants(id: PersonId): readonly PersonProfile[] {
  const peers = new Set<PersonId>();
  for (const area of SERVICE_AREAS) {
    for (const department of area.departments) {
      if (!department.members.some((m) => m.person === id)) continue;
      for (const { person } of department.members) if (person !== id) peers.add(person);
    }
  }
  return PEOPLE_IN_ORDER.filter((person) => peers.has(person.id as PersonId));
}

/** ¿Es un `PersonId` válido? Para validar el parámetro de la ruta del perfil. */
export function isPersonId(value: string): value is PersonId {
  return PEOPLE_INDEX.has(value as PersonId);
}
