/**
 * Predici — herramienta del módulo `/predici` (receta: `docs/ai/82-predici.md`).
 *
 *   npm run predici:extract -- <url | id de YouTube>
 *       Descarga los subtítulos automáticos en rumano y los datos del directo
 *       con yt-dlp y deja en `.cache/predici/<id>/` (fuera de git):
 *         · `transcript.txt`  una línea por frase: `1:22:34 texto`
 *         · `blocks.txt`      bloques de 30 s, para leerlo de corrido
 *         · `meta.json`       título, fecha, duración
 *       Es el material para redactar `src/app/core/sermons/data/<id>.json`.
 *       yt-dlp: el del PATH, o la ruta en la variable `YTDLP`.
 *
 *   npm run predici:index
 *       Valida todos los programas y regenera `sermons.index.ts` (lo que la
 *       lista necesita + un `import()` perezoso por programa).
 *
 *   npm run predici:check
 *       Sólo valida y comprueba que el índice está al día (va en `npm run check`).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTsModule } from './lib/load-ts-module.mjs';

const DATA_DIR = 'src/app/core/sermons/data';
const INDEX_FILE = 'src/app/core/sermons/sermons.index.ts';
const VIDEOS_FILE = 'src/app/core/sermons/sermon-videos.ts';
const CACHE_DIR = '.cache/predici';
const SERVICES = ['dimineata', 'seara', 'saptamana', 'conferinta', 'special'];
const KINDS = ['predica', 'indemn'];

// ── Validación ────────────────────────────────────────────────────────────

/** Carga y valida todos los programas. Devuelve `{ programs, errors }`. */
export function loadPrograms(dir = DATA_DIR) {
  const { USFM_REF } = loadTsModule('src/app/core/sermons/sermon.model.ts');
  const { PEOPLE_INDEX } = loadTsModule('src/app/core/leadership.config.ts');
  const { embedUrl } = loadTsModule('src/app/shared/viewer/core/viewer-document.model.ts');
  const books = JSON.parse(readFileSync('src/app/core/bible/bible-books.json', 'utf8')).books;

  const errors = [];
  const programs = [];
  const seen = new Set();
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : [];

  for (const file of files) {
    const where = (path) => `${file}${path ? ` › ${path}` : ''}`;
    const fail = (path, msg) => errors.push(`${where(path)}: ${msg}`);
    let p;
    try {
      p = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    } catch (e) {
      fail('', `JSON no válido (${e.message})`);
      continue;
    }
    if (p.id !== file.replace(/\.json$/, '')) fail('id', `debe ser el nombre del fichero («${file.replace(/\.json$/, '')}»)`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date ?? '')) fail('date', 'formato YYYY-MM-DD');
    if (p.id && p.date && !p.id.startsWith(p.date)) fail('id', 'empieza por la fecha');
    if (!SERVICES.includes(p.service)) fail('service', `uno de ${SERVICES.join(', ')}`);
    if (!Array.isArray(p.videos) || !p.videos.length) fail('videos', 'al menos un vídeo ({ youtubeId, durationS })');
    for (const [k, v] of (p.videos ?? []).entries()) {
      if (!/^[\w-]{11}$/.test(v.youtubeId ?? '')) fail(`videos[${k}].youtubeId`, '11 caracteres');
      if (!(v.durationS > 0)) fail(`videos[${k}].durationS`, 'segundos del vídeo (> 0)');
    }
    if (!Array.isArray(p.messages) || !p.messages.length) fail('messages', 'al menos un mensaje');

    const ref = (path, code) => {
      if (!USFM_REF.test(code)) return fail(path, `referencia «${code}» no es USFM (JAS.3.1-10)`);
      const [book, , verses] = code.split('.');
      if (!books[book]) fail(path, `libro «${book}» no existe en bible-books.json`);
      const [from, to] = (verses ?? '').split('-').map(Number);
      if (to && to < from) fail(path, `«${code}»: el rango va al revés`);
    };
    // Tipografía: ni caracteres de control (un reemplazo fallido dejó U+0001
    // en lugar de las citas el 01/12/2026) ni comillas «» en rumano („…”).
    const typo = (path, lang, s) => {
      if (/[\u0000-\u0008\u000b-\u001f]/.test(s)) fail(`${path}.${lang}`, 'carácter de control en el texto');
      if (lang === 'ro' && /[«»]/.test(s)) fail(`${path}.${lang}`, 'en rumano las comillas son „…”, no «…»');
    };
    const text = (path, value) => {
      for (const lang of ['ro', 'es']) {
        if (typeof value?.[lang] !== 'string' || !value[lang].trim()) fail(`${path}.${lang}`, 'texto vacío');
        else typo(path, lang, value[lang]);
      }
    };
    const list = (path, value, { optional = false } = {}) => {
      if (value === undefined && optional) return;
      for (const lang of ['ro', 'es']) {
        const items = value?.[lang];
        if (!Array.isArray(items) || !items.length || items.some((s) => typeof s !== 'string' || !s.trim())) {
          fail(`${path}.${lang}`, 'lista vacía o con textos vacíos');
        } else items.forEach((s, i) => typo(`${path}[${i}]`, lang, s));
      }
      if (value?.ro?.length !== value?.es?.length) fail(path, `ro tiene ${value?.ro?.length} y es ${value?.es?.length}: deben coincidir`);
    };

    for (const [i, m] of (p.messages ?? []).entries()) {
      const at = `messages[${i}]`;
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(m.slug ?? '')) fail(`${at}.slug`, 'kebab-case sin diacríticos');
      const id = `${p.date}-${m.slug}`;
      if (seen.has(id)) fail(`${at}.slug`, `id repetido «${id}»`);
      seen.add(id);
      if (!KINDS.includes(m.kind)) fail(`${at}.kind`, `uno de ${KINDS.join(', ')}`);
      if (m.speaker?.anonymous) {
        if (m.speaker.name || m.speaker.personId || m.speaker.role) fail(`${at}.speaker`, 'anónimo: name vacío, sin personId ni role');
      } else if (!m.speaker?.name?.trim()) fail(`${at}.speaker.name`, 'obligatorio (o `anonymous: true` si pidió no aparecer)');
      if (m.speaker?.personId && !PEOPLE_INDEX.has(m.speaker.personId)) {
        fail(`${at}.speaker.personId`, `«${m.speaker.personId}» no está en leadership.config.ts`);
      }
      if (!(m.startS >= 0 && m.endS > m.startS)) fail(`${at}.startS/endS`, 'startS < endS');
      const video = p.videos?.[m.video ?? 0];
      if (!video) fail(`${at}.video`, `índice de una parte de \`videos\` (0–${(p.videos?.length ?? 1) - 1})`);
      else if (m.endS > video.durationS) fail(`${at}.endS`, `pasa del final de su vídeo (${video.durationS} s)`);
      if (m.speaker?.role) text(`${at}.speaker.role`, m.speaker.role);
      text(`${at}.title`, m.title);
      text(`${at}.bigIdea`, m.bigIdea);
      list(`${at}.summary`, m.summary);
      (m.passages ?? []).forEach((c, j) => ref(`${at}.passages[${j}]`, c));
      if (!m.passages?.length) fail(`${at}.passages`, 'al menos el texto base');

      const inRange = (path, t) => {
        if (!(t >= m.startS && t < m.endS)) fail(path, `t=${t} fuera del mensaje (${m.startS}–${m.endS})`);
      };
      if (!Array.isArray(m.outline) || !m.outline.length) fail(`${at}.outline`, 'al menos un apartado');
      let last = -1;
      for (const [j, s] of (m.outline ?? []).entries()) {
        const sp = `${at}.outline[${j}]`;
        inRange(`${sp}.t`, s.t);
        if (s.t <= last) fail(`${sp}.t`, 'los apartados van en orden de tiempo');
        last = s.t;
        text(`${sp}.title`, s.title);
        list(`${sp}.points`, s.points);
        if (!Array.isArray(s.refs)) fail(`${sp}.refs`, 'lista (vacía si no cita)');
        (s.refs ?? []).forEach((c, k) => ref(`${sp}.refs[${k}]`, c));
        for (const [k, md] of (s.media ?? []).entries()) {
          const mp = `${sp}.media[${k}]`;
          if (!embedUrl(md.url ?? '')) fail(`${mp}.url`, 'sólo vídeos públicos de Facebook o YouTube');
          if (!(Number.isInteger(md.point) && md.point >= 0 && md.point < (s.points?.ro?.length ?? 0))) {
            fail(`${mp}.point`, `índice de un punto del apartado (0–${(s.points?.ro?.length ?? 1) - 1})`);
          }
          if (md.format && !['vertical', 'horizontal'].includes(md.format)) fail(`${mp}.format`, 'vertical u horizontal');
          text(`${mp}.label`, md.label);
        }
      }
      if (m.outline?.[0] && m.outline[0].t !== m.startS) fail(`${at}.outline[0].t`, 'el primer apartado empieza con el mensaje');
      for (const [j, q] of (m.quotes ?? []).entries()) {
        inRange(`${at}.quotes[${j}].t`, q.t);
        text(`${at}.quotes[${j}]`, q);
      }
      list(`${at}.takeaways`, m.takeaways, { optional: true });
      list(`${at}.questions`, m.questions, { optional: true });
    }
    programs.push(p);
  }
  return { programs, errors };
}

// ── Índice ────────────────────────────────────────────────────────────────

const KIND_ORDER = { predica: 0, indemn: 1 };
/** Mismo día, lo último primero: la seară va delante de la dimineața. */
const SERVICE_ORDER = { seara: 0, special: 1, conferinta: 1, saptamana: 1, dimineata: 2 };

/** Entradas de la lista: más recientes primero; en un programa, la predicación delante. */
export function entriesOf(programs, profiles = new Set()) {
  return programs
    .flatMap((p) =>
      p.messages.map((m) => ({
        id: `${p.date}-${m.slug}`,
        programId: p.id,
        date: p.date,
        service: p.service,
        youtubeId: p.videos[m.video ?? 0].youtubeId,
        part: p.videos.length > 1 ? { n: (m.video ?? 0) + 1, of: p.videos.length } : null,
        kind: m.kind,
        speaker: profiles.has(m.speaker.personId) ? { ...m.speaker, profile: true } : m.speaker,
        startS: m.startS,
        endS: m.endS,
        title: m.title,
        passages: m.passages,
        bigIdea: m.bigIdea,
        sections: m.outline.length,
      })),
    )
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        SERVICE_ORDER[a.service] - SERVICE_ORDER[b.service] ||
        KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
        a.startS - b.startS,
    );
}

/** Ids con perfil propio (`/conducere/<id>`): el nombre del predicador enlaza a él. */
export function profileIds() {
  return new Set(Object.keys(loadTsModule('src/app/core/leadership-profiles.config.ts').PERSON_PROFILES));
}

export function renderIndex(programs, profiles = profileIds()) {
  const entries = entriesOf(programs, profiles);
  const loaders = [...programs]
    .sort((a, b) => b.id.localeCompare(a.id))
    .map((p) => `  '${p.id}': () => import('./data/${p.id}.json').then((m) => m.default as unknown as SermonProgram),`)
    .join('\n');
  return `// GENERADO por \`npm run predici:index\` (scripts/sermons.mjs). No editar a mano:
// se edita \`data/<programa>.json\` y se regenera. Receta: docs/ai/82-predici.md.
import type { SermonEntry, SermonProgram } from './sermon.model';

/** Todos los mensajes, más recientes primero (lo que pinta la lista, sin esquemas). */
export const SERMON_ENTRIES: readonly SermonEntry[] = ${JSON.stringify(entries, null, 2)};

/** Un \`import()\` literal por programa: el bundler hace un trozo por fichero y sólo se baja al abrirlo. */
export const SERMON_PROGRAMS: Readonly<Record<string, () => Promise<SermonProgram>>> = {
${loaders}
};
`;
}

/**
 * Vídeo → sus apuntes, en lo mínimo (lo leen las tarjetas de transmisiones de
 * la portada, que no deben cargar el índice entero): el mensaje principal
 * (la predicación, o el primero) y cuántos hay.
 */
export function renderVideos(programs) {
  const videos = {};
  for (const p of [...programs].sort((a, b) => b.id.localeCompare(a.id))) {
    const main = p.messages.find((m) => m.kind === 'predica') ?? p.messages[0];
    // Todas las partes llevan a los apuntes: la tarjeta del directo partido
    // los encuentra por cualquiera de ellas.
    for (const v of p.videos) {
      videos[v.youtubeId] = { id: `${p.date}-${main.slug}`, title: main.title, count: p.messages.length };
    }
  }
  return `// GENERADO por \`npm run predici:index\` (scripts/sermons.mjs). No editar a mano.
// Vídeo de YouTube → sus apuntes en /predici (docs/ai/82-predici.md). Lo usan
// las tarjetas de transmisiones: un enlace «Notițe» cuando el programa está procesado.
import type { Localized } from './sermon.model';

export interface SermonVideo {
  /** Id del mensaje principal (\`/predici/<id>\`). */
  readonly id: string;
  readonly title: Localized;
  /** Mensajes procesados en ese vídeo. */
  readonly count: number;
}

export const SERMON_VIDEOS: Readonly<Record<string, SermonVideo>> = ${JSON.stringify(videos, null, 2)};
`;
}

// ── Extracción ────────────────────────────────────────────────────────────

const clock = (s) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/** VTT automático de YouTube → líneas `h:mm:ss texto` sin repeticiones ni marcas. */
export function vttToLines(vtt) {
  const out = [];
  let t = null;
  let last = '';
  for (const line of vtt.split(/\r?\n/)) {
    const cue = /^(\d+):(\d+):(\d+)\.\d+ -->/.exec(line);
    if (cue) {
      t = Number(cue[1]) * 3600 + Number(cue[2]) * 60 + Number(cue[3]);
      continue;
    }
    // Las líneas con `<c>` son el «karaoke» palabra a palabra: repiten la frase.
    if (t === null || !line.trim() || line.includes('<c>')) continue;
    const txt = line.replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
    if (!txt || txt === last) continue;
    last = txt;
    out.push({ t, text: txt });
  }
  return out;
}

/** Bloques de 30 s en una línea: se lee de corrido y conserva el minuto. */
export function toBlocks(lines, size = 30) {
  const blocks = [];
  for (const { t, text } of lines) {
    const key = Math.floor(t / size);
    const prev = blocks.at(-1);
    if (prev && prev.key === key) prev.parts.push(text);
    else blocks.push({ key, t, parts: [text] });
  }
  return blocks
    .map((b) => `[${clock(b.t)}] ${b.parts.join(' ').replace(/\[(muzică|cântat|cântare)\]/g, '♪')}`)
    .filter((l) => !/^\[[\d:]+\][\s♪]*$/.test(l));
}

function ytdlp() {
  return process.env.YTDLP || 'yt-dlp';
}

function extract(input) {
  const id = /^[\w-]{11}$/.test(input) ? input : /(?:v=|youtu\.be\/|live\/)([\w-]{11})/.exec(input)?.[1];
  if (!id) throw new Error(`No reconozco el vídeo: ${input}`);
  const dir = join(CACHE_DIR, id);
  mkdirSync(dir, { recursive: true });
  execFileSync(
    ytdlp(),
    [
      '--no-update', '--skip-download', '--write-auto-subs', '--write-subs',
      '--sub-langs', 'ro-orig,ro', '--sub-format', 'vtt', '--write-info-json',
      '-o', join(dir, 'video.%(ext)s'), `https://www.youtube.com/watch?v=${id}`,
    ],
    { stdio: 'inherit' },
  );
  const vttFile = ['video.ro-orig.vtt', 'video.ro.vtt'].map((f) => join(dir, f)).find(existsSync);
  if (!vttFile) throw new Error('El vídeo no tiene subtítulos en rumano (aún): YouTube los genera horas después del directo.');
  const info = JSON.parse(readFileSync(join(dir, 'video.info.json'), 'utf8'));
  const lines = vttToLines(readFileSync(vttFile, 'utf8'));
  writeFileSync(join(dir, 'transcript.txt'), lines.map((l) => `${clock(l.t)} ${l.text}`).join('\n'));
  writeFileSync(join(dir, 'blocks.txt'), toBlocks(lines).join('\n'));
  const meta = {
    youtubeId: id,
    sourceTitle: info.title,
    durationS: info.duration,
    date: info.release_date ?? info.upload_date,
    chapters: info.chapters ?? null,
  };
  writeFileSync(join(dir, 'meta.json'), JSON.stringify(meta, null, 2));
  console.log(`\n✓ ${meta.sourceTitle} (${clock(meta.durationS)}) → ${dir}`);
  console.log(`  ${lines.length} frases · lee blocks.txt y localiza los mensajes (docs/ai/82-predici.md).`);
}

// ── CLI ───────────────────────────────────────────────────────────────────

function validateOrExit() {
  const { programs, errors } = loadPrograms();
  if (errors.length) {
    console.error(`✗ Predici: ${errors.length} error(es)\n  ${errors.join('\n  ')}`);
    process.exit(1);
  }
  return programs;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [command, arg] = process.argv.slice(2);
  if (command === 'extract') {
    if (!arg) throw new Error('Uso: npm run predici:extract -- <url de YouTube>');
    extract(arg);
  } else if (command === 'index') {
    const programs = validateOrExit();
    writeFileSync(INDEX_FILE, renderIndex(programs));
    writeFileSync(VIDEOS_FILE, renderVideos(programs));
    const n = programs.reduce((sum, p) => sum + p.messages.length, 0);
    console.log(`✓ Predici: ${programs.length} programa(s), ${n} mensaje(s) → ${INDEX_FILE}`);
  } else if (command === 'check') {
    const programs = validateOrExit();
    const current = existsSync(INDEX_FILE) ? readFileSync(INDEX_FILE, 'utf8').replace(/\r\n/g, '\n') : '';
    const videos = existsSync(VIDEOS_FILE) ? readFileSync(VIDEOS_FILE, 'utf8').replace(/\r\n/g, '\n') : '';
    if (current !== renderIndex(programs) || videos !== renderVideos(programs)) {
      console.error('✗ Predici: sermons.index.ts no está al día. Ejecuta `npm run predici:index`.');
      process.exit(1);
    }
    console.log(`✓ Predici: ${programs.length} programa(s) válidos e índice al día.`);
  } else {
    console.error('Uso: node scripts/sermons.mjs <extract <url> | index | check>');
    process.exit(1);
  }
}
