#!/usr/bin/env node
/**
 * Proiectul Împreună — datos del módulo `/impreuna` (docs/ai/32-impreuna.md).
 *
 *   node scripts/sync-impreuna.mjs            Lecturas, vídeos y ponentes ya publicados
 *                                             (YouTube + proiectulimpreuna.ro) y calendarios .ics
 *   node scripts/sync-impreuna.mjs --plan     Además baja el plan entero de YouVersion
 *                                             (ediciones que siguen uno; una vez por edición)
 *   node scripts/sync-impreuna.mjs --offline  Sólo regenera los .ics desde los JSON
 *   node scripts/sync-impreuna.mjs --year 2027
 *
 * Qué escribe:
 *   src/app/core/impreuna/data/<año>.plan.json   lecturas día a día (códigos USFM)
 *   src/app/core/impreuna/data/<año>.media.json  [vídeo, ponente, id del post] por día
 *   src/assets/calendars/impreuna-{ro,es}.ics    suscripción de calendario
 *
 * ── De dónde sale la lectura ─────────────────────────────────────────────
 *  · **Edición con plan de YouVersion** (2026: 43657, con el día 82 saltado):
 *    del plan. Lo que publica el Cult cada día sólo se compara, y las
 *    diferencias se avisan por consola (su web tuvo 8 erratas en 2026).
 *  · **Edición día a día** (2027: no han publicado el plan): de la primera
 *    línea de la descripción de cada vídeo y, si falta, del primer párrafo de
 *    su web. Medido con los 365 vídeos de 2026: 364 bien y uno (el 306, con la
 *    línea de otro día) descartado. Una lectura que ya está en el fichero no
 *    se toca: así se corrige a mano una errata.
 *
 * Cómo se interpreta un título, una descripción o un pasaje lo dice la app
 * (`impreuna-plan.ts`, `bible-refs.ts`, cargados aquí): una sola regla.
 *
 * Los resúmenes y motivos de oración de cada día **no** se copian: son texto
 * suyo; la web enlaza a su entrada.
 */

import { existsSync } from 'node:fs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadTsModule } from './lib/load-ts-module.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = resolve(ROOT, 'src/app/core/impreuna/data');
const ICS_DIR = resolve(ROOT, 'src/assets/calendars');

/** Origen público de la web (enlaces de los eventos del calendario). */
export const SITE = 'https://elimarganda.com';
const WP = 'https://proiectulimpreuna.ro';
const CONFIG_FILE = resolve(ROOT, 'src/app/core/church.config.ts');
/** La clave de la web está restringida por dominio: se manda su `Referer`. */
const YT_REFERER = 'https://elimarganda.com/';

const core = (file) => loadTsModule(resolve(ROOT, 'src/app/core', file));
const { bibleUrl, formatReading, parseReading, parseWholePassage } = core('bible/bible-refs.ts');
const { daysInYear, isFastingDay, isoDateOfDay, parseWpPost, parseYoutubeUpload } = core('impreuna/impreuna-plan.ts');
const { IMPREUNA_YOUTUBE_FIELDS, IMPREUNA_YOUTUBE_UPLOADS, YOUTUBE_PLAYLIST_ITEMS_API, impreunaCalendarFile } = core(
  'impreuna/impreuna.config.ts',
);

/**
 * Ediciones, una por año: la categoría de WordPress donde publican cada día y,
 * si siguen un plan de YouVersion, cuál y qué días de él se saltaron. Sin plan,
 * la edición se completa día a día.
 */
export const EDITIONS = {
  2026: { youversionPlan: 43657, youversionSkipped: [82], wpCategory: 'proiectul-impreuna-2026' },
  2027: { wpCategory: 'proiectul-impreuna-2027' },
};

/**
 * Nombres con los que se publica el calendario. El primero es el que enlaza la
 * web; el de 2026 sigue vivo para quien se suscribió entonces: recibe la
 * edición nueva sin hacer nada.
 */
const calendarFiles = (lang) => [impreunaCalendarFile(lang), `impreuna-2026-${lang}.ics`];

const ICS_TEXT = {
  ro: {
    calendar: 'Proiectul Împreună',
    description: (y) =>
      `Citirea zilnică a Bibliei din Proiectul Împreună ${y} (Cultul Creștin Penticostal), cu meditația video a zilei. Biserica Elim Arganda.`,
    day: 'Ziua',
    read: 'Citește',
    more: 'Meditația video și motivele de rugăciune',
    pending: 'Citirea și meditația zilei',
    fast: 'Post și rugăciune',
    fastLine: 'Prima joi din lună: zi de post și rugăciune, împreună cu tot Cultul Penticostal.',
  },
  es: {
    calendar: 'Proiectul Împreună · Lectura diaria',
    description: (y) =>
      `Lectura diaria de la Biblia del Proiectul Împreună ${y} (Cultul Creștin Penticostal, la Iglesia Pentecostal de Rumanía), con la meditación en vídeo del día. Iglesia Elim Arganda.`,
    day: 'Día',
    read: 'Lee',
    more: 'Meditación en vídeo y motivos de oración',
    pending: 'Lectura y meditación del día',
    fast: 'Ayuno y oración',
    fastLine: 'Primer jueves del mes: día de ayuno y oración con toda la Iglesia Pentecostal de Rumanía.',
  },
};

// ─────────────────────────────────────────────────────────────────────────
// Funciones puras (probadas en sync-impreuna.test.mjs)
// ─────────────────────────────────────────────────────────────────────────

/**
 * Referencias de un día de un plan de bible.com, en orden y sin repetir:
 * `/bible/111/PRO.26.17-21.NIV` → `PRO.26.17-21`.
 */
export function parseYouVersionRefs(html) {
  const refs = [];
  for (const m of html.matchAll(/\/bible\/\d+\/([1-3A-Z]{3}\.\d+(?:\.\d+(?:-\d+)?)?)\.[A-Z0-9-]+["?#]/g)) {
    if (!refs.includes(m[1])) refs.push(m[1]);
  }
  return refs;
}

/**
 * Del plan de YouVersion (índice 0 = día 1) a los días de la edición:
 * quita los días saltados. `skipped` son números de día de YouVersion.
 */
export function applySkips(youversionDays, skipped) {
  return youversionDays.filter((_, i) => !skipped.includes(i + 1));
}

/** Escapa un TEXT de iCalendar (RFC 5545 §3.3.11). */
export function escapeIcs(text) {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Pliega una línea a 75 octetos sin partir caracteres UTF-8 (RFC 5545 §3.1). */
export function foldLine(line) {
  const out = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const size = Buffer.byteLength(ch);
    const limit = out.length === 0 ? 75 : 74; // las continuaciones llevan un espacio delante
    if (bytes + size > limit) {
      out.push(current);
      current = '';
      bytes = 0;
    }
    current += ch;
    bytes += size;
  }
  out.push(current);
  return out.join('\r\n ');
}

/**
 * Calendario de la edición en un idioma: un evento de día completo por cada
 * día del año, con la lectura en el título y aviso a las 07:00. El día sin
 * lectura publicada lleva el nombre del proyecto y el enlace a su página.
 */
export function buildIcs({ year, readings, lang }) {
  const t = ICS_TEXT[lang];
  const total = daysInYear(year);
  // Mientras falten lecturas, quien esté suscrito lo relee cada día.
  const refresh = Array.from({ length: total }, (_, i) => readings[i]).every(Boolean) ? 'P1W' : 'P1D';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//Biserica Elim Arganda//Proiectul Impreuna ${year}//${lang.toUpperCase()}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcs(t.calendar)}`,
    `X-WR-CALDESC:${escapeIcs(t.description(year))}`,
    'X-WR-TIMEZONE:Europe/Madrid',
    `REFRESH-INTERVAL;VALUE=DURATION:${refresh}`,
    `X-PUBLISHED-TTL:${refresh}`,
  ];
  for (let day = 1; day <= total; day++) {
    const refs = parseReading(readings[day - 1] ?? '');
    const date = isoDateOfDay(year, day).replace(/-/g, '');
    const next = isoDateOfDay(year, day + 1).replace(/-/g, '');
    const reading = formatReading(refs, lang);
    // El sello sólo cambia cuando llega la lectura (la víspera, a las 22:15
    // UTC): con el mismo, algunas agendas darían el evento por ya leído.
    const stamp = reading ? `${isoDateOfDay(year, day - 1).replace(/-/g, '')}T221500Z` : `${year}0101T000000Z`;
    const fasting = isFastingDay(year, day);
    const summary = `${t.day} ${day} · ${reading || 'Proiectul Împreună'}${fasting ? ` · ${t.fast}` : ''}`;
    const page = `${SITE}/impreuna/ziua/${day}${lang === 'es' ? '?lang=es' : ''}`;
    const description = [
      ...(fasting ? [t.fastLine, ''] : []),
      ...(reading
        ? [`${t.read}: ${reading}`, ...refs.map((ref) => bibleUrl(ref, lang)), '', `${t.more}: ${page}`]
        : [`${t.pending}: ${page}`]),
    ].join('\n');
    lines.push(
      'BEGIN:VEVENT',
      `UID:impreuna-${year}-${day}-${lang}@elimarganda.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${date}`,
      `DTEND;VALUE=DATE:${next}`,
      `SUMMARY:${escapeIcs(summary)}`,
      `DESCRIPTION:${escapeIcs(description)}`,
      `URL:${page}`,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcs(summary)}`,
      'TRIGGER:PT7H',
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

/** Los capítulos de una lectura (`PRO.26.17-21` → `PRO.26`), para comparar sin contar versículos. */
const chaptersOf = (refs) => refs.map((ref) => `${ref.book}.${ref.chapter}`).join(' ');
const codeOf = (refs) => refs.map((ref) => ref.code).join(';');

/**
 * Junta lo que ya había con lo que se ha publicado: los vídeos y, en una
 * edición día a día, las lecturas. Nada de lo que ya estaba se pierde.
 *
 * @param plan `<año>.plan.json`
 * @param rows `days` de `<año>.media.json`
 * @param uploads subidas de YouTube ya interpretadas (`parseYoutubeUpload`)
 * @param posts entradas de la web del proyecto ya interpretadas (`parseWpPost`)
 */
export function mergePublished({ plan, rows, uploads, posts }) {
  const total = daysInYear(plan.year);
  const days = [...rows];
  const readings = [...plan.readings];
  const warnings = [];
  const inYear = (item) => item && item.day >= 1 && item.day <= total;

  const read = (item, source) => {
    const i = item.day - 1;
    const refs = item.reading ? parseWholePassage(item.reading) : null;
    if (readings[i]) {
      if (refs && chaptersOf(refs) !== chaptersOf(parseReading(readings[i]))) {
        warnings.push(`ziua ${item.day}: ${source} dice «${item.reading}»; se queda ${readings[i]}`);
      }
    } else if (refs && !plan.source) {
      readings[i] = codeOf(refs);
    }
  };
  // YouTube primero: sale antes, trae menos erratas y el nombre sin el tema.
  for (const up of uploads.filter(inYear)) {
    const [video, , postId] = days[up.day - 1] ?? [];
    days[up.day - 1] = [video ?? up.video, up.speaker, postId ?? null];
    read(up, 'YouTube');
  }
  for (const post of posts.filter(inYear)) {
    const [video, speaker] = days[post.day - 1] ?? [];
    days[post.day - 1] = [video ?? post.video, speaker ?? post.speaker, post.postId];
    read(post, 'su web');
  }

  const fill = (list) => Array.from(list, (value) => value ?? null);
  return { readings: fill(readings), days: fill(days), warnings };
}

/** Días hasta `today` (1-based) que siguen sin lectura: hay que escribirlos a mano. */
export const missingReadings = (readings, today) =>
  Array.from({ length: Math.max(0, today) }, (_, i) => i + 1).filter((day) => !readings[day - 1]);

// ─────────────────────────────────────────────────────────────────────────
// Red y ficheros
// ─────────────────────────────────────────────────────────────────────────

async function getText(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'elim-arganda-sync/1.0' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { body: await res.text(), headers: res.headers };
    } catch (err) {
      if (attempt >= 3) throw new Error(`${url}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

async function fetchYouVersionPlan(planId) {
  const days = [];
  for (let day = 1; ; day += 40) {
    const batch = Array.from({ length: 40 }, (_, i) => day + i);
    const refs = await mapLimit(batch, 8, async (d) => {
      try {
        return parseYouVersionRefs((await getText(`https://www.bible.com/reading-plans/${planId}/day/${d}`)).body);
      } catch {
        return null;
      }
    });
    const end = refs.findIndex((r) => !r || r.length === 0);
    days.push(...(end === -1 ? refs : refs.slice(0, end)));
    if (end !== -1) return days;
  }
}

/**
 * JSON de la API de WordPress. Si su web responde con una página HTML (un
 * bloqueo antibots a las IP de los servidores de GitHub, mantenimiento), el
 * error lo dice así y no como «Unexpected token '<'» (20/11/2026).
 */
function parseWpJson(body, url) {
  if (/^\s*</.test(body)) throw new Error(`${url}: su web devolvió HTML en vez de JSON (bloqueo o mantenimiento)`);
  return JSON.parse(body);
}

async function fetchWpPosts(categorySlug) {
  const categoriesUrl = `${WP}/wp-json/wp/v2/categories?slug=${categorySlug}&_fields=id`;
  const { body } = await getText(categoriesUrl);
  const category = parseWpJson(body, categoriesUrl)[0]?.id;
  if (!category) throw new Error(`Categoría ${categorySlug} no encontrada`);
  const posts = [];
  for (let page = 1; ; page++) {
    const url = `${WP}/wp-json/wp/v2/posts?categories=${category}&per_page=100&page=${page}&orderby=date&order=asc&_fields=id,date,title,content`;
    const { body: json, headers } = await getText(url);
    posts.push(...parseWpJson(json, url));
    if (page >= Number(headers.get('x-wp-totalpages') ?? 1)) return { category, posts };
  }
}

/** Clave de la YouTube Data API: `YOUTUBE_API_KEY` o la de `church.config.ts`. */
async function youtubeKey() {
  if (process.env.YOUTUBE_API_KEY) return process.env.YOUTUBE_API_KEY;
  const config = await readFile(CONFIG_FILE, 'utf8');
  return /youtubeApiKey:\s*'([^']+)'/.exec(config)?.[1] ?? null;
}

/** Subidas del canal desde el principio de la edición (páginas de 50, más recientes primero). */
async function fetchYoutubeUploads(year) {
  const key = await youtubeKey();
  if (!key) throw new Error('sin clave de YouTube');
  const since = Date.UTC(year - 1, 11, 30);
  const items = [];
  let pageToken = '';
  for (let page = 0; page < 12; page++) {
    const url =
      `${YOUTUBE_PLAYLIST_ITEMS_API}?part=snippet&maxResults=50&playlistId=${IMPREUNA_YOUTUBE_UPLOADS}` +
      `&fields=nextPageToken,items(${IMPREUNA_YOUTUBE_FIELDS})&key=${key}` +
      (pageToken ? `&pageToken=${pageToken}` : '');
    const res = await fetch(url, { headers: { Referer: YT_REFERER } });
    if (!res.ok) throw new Error(`YouTube HTTP ${res.status}`);
    const json = await res.json();
    items.push(...(json.items ?? []));
    const oldest = Date.parse(json.items?.at(-1)?.snippet?.publishedAt ?? '');
    if (!json.nextPageToken || oldest < since) break;
    pageToken = json.nextPageToken;
  }
  return items;
}

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
/**
 * JSON legible y con diffs limpios: un día por línea. Las listas anidadas
 * (`[vídeo, ponente, id]`) van en una sola línea.
 */
export function toJson(data) {
  return (
    JSON.stringify(data, null, 2).replace(/\[\n {6,}([^[\]{}]*?)\n {4,}\]/g, (_, inner) => `[${inner.replace(/,\n\s+/g, ', ')}]`) +
    '\n'
  );
}
const writeJson = (file, data) => writeFile(file, toJson(data));

/** El resultado de una fuente, o `null` si no responde: la otra y lo que ya había bastan para seguir. */
async function attempt(name, load) {
  try {
    return await load();
  } catch (err) {
    console.log(`⚠ ${name} no disponible (${err.message}).`);
    return null;
  }
}

async function main() {
  const argv = process.argv.slice(2);
  const year = Number(argv[argv.indexOf('--year') + 1]) || Number(Object.keys(EDITIONS).at(-1));
  const edition = EDITIONS[year];
  if (!edition) throw new Error(`No hay edición ${year} en EDITIONS`);
  const offline = argv.includes('--offline');
  await mkdir(DATA_DIR, { recursive: true });
  const planFile = resolve(DATA_DIR, `${year}.plan.json`);
  const mediaFile = resolve(DATA_DIR, `${year}.media.json`);

  // 1 · El plan entero (YouVersion), sólo con --plan.
  if (argv.includes('--plan') && !offline) {
    if (!edition.youversionPlan) throw new Error(`La edición ${year} no sigue un plan de YouVersion conocido`);
    console.log(`YouVersion ${edition.youversionPlan}: descargando días…`);
    const yv = await fetchYouVersionPlan(edition.youversionPlan);
    const readings = applySkips(yv, edition.youversionSkipped).map((refs) => refs.join(';'));
    if (readings.length !== daysInYear(year)) {
      throw new Error(`El plan da ${readings.length} días y ${year} tiene ${daysInYear(year)}: revisa youversionSkipped`);
    }
    await writeJson(planFile, {
      year,
      source: { youversion: edition.youversionPlan, skipped: edition.youversionSkipped },
      readings,
    });
    console.log(`✓ ${planFile} (${readings.length} días)`);
  }
  let plan = existsSync(planFile) ? await readJson(planFile) : { year, source: null, readings: [] };

  // 2 · Lo publicado: YouTube y la web del proyecto, cada una por su lado. Si
  //     una falla (su web bloquea a veces a los servidores de GitHub) vale la otra.
  if (!offline) {
    const [items, wp] = await Promise.all([
      attempt('YouTube', () => fetchYoutubeUploads(year)),
      attempt('La web del proyecto', () => fetchWpPosts(edition.wpCategory)),
    ]);
    const before = existsSync(mediaFile) ? await readJson(mediaFile) : { days: [] };
    const merged = mergePublished({
      plan,
      rows: before.days,
      uploads: (items ?? []).map((item) => parseYoutubeUpload(item, year)),
      posts: (wp?.posts ?? []).map(parseWpPost),
    });
    if (!plan.source) {
      plan = { ...plan, readings: merged.readings };
      await writeJson(planFile, plan);
      console.log(`✓ ${planFile} (${merged.readings.filter(Boolean).length} lecturas de ${daysInYear(year)})`);
    }
    await writeJson(mediaFile, {
      year,
      wpCategory: wp?.category ?? before.wpCategory,
      updated: new Date().toISOString(),
      days: merged.days,
    });
    console.log(`✓ ${mediaFile} (${merged.days.filter((d) => d?.[0]).length} días con vídeo)`);
    if (merged.warnings.length) console.log(`Diferencias con lo publicado:\n  ${merged.warnings.join('\n  ')}`);

    const today = Math.floor((Date.now() - Date.UTC(year, 0, 1)) / 86_400_000) + 1;
    const missing = missingReadings(plan.readings, Math.min(today, daysInYear(year)));
    if (missing.length) {
      const text = `Proiectul Împreună: sin lectura los días ${missing.join(', ')}; escríbelas en ${year}.plan.json`;
      console.log(process.env.GITHUB_ACTIONS ? `::warning::${text}` : `⚠ ${text}`);
    }
  }

  // 3 · Calendarios.
  await mkdir(ICS_DIR, { recursive: true });
  for (const lang of ['ro', 'es']) {
    const ics = buildIcs({ year, readings: plan.readings, lang });
    for (const file of calendarFiles(lang)) await writeFile(resolve(ICS_DIR, file), ics);
    console.log(`✓ ${calendarFiles(lang).join(', ')}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((err) => {
    console.error(`✗ ${err.message}`);
    process.exit(1);
  });
}
