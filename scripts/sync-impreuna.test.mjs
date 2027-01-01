// Pruebas de scripts/sync-impreuna.mjs (sin red): `npm run test:scripts`.
// Cómo se lee un título, una descripción o un pasaje se prueba en la app
// (`impreuna-plan.spec.ts`, `bible-refs.spec.ts`): el script usa ese código.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  applySkips,
  buildIcs,
  foldLine,
  mergePublished,
  missingReadings,
  parseYouVersionRefs,
  toJson,
} from './sync-impreuna.mjs';

test('parseYouVersionRefs: referencias en orden y sin repetir', () => {
  const html =
    '<a href="/bible/111/PSA.124.NIV">x</a><a href="/bible/111/PSA.125.NIV">y</a><a href="/bible/111/PRO.26.17-21.NIV?x=1">z</a><a href="/bible/111/PSA.124.NIV">x</a>';
  assert.deepEqual(parseYouVersionRefs(html), ['PSA.124', 'PSA.125', 'PRO.26.17-21']);
});

test('applySkips: el día 82 de YouVersion desaparece y el resto corre uno', () => {
  const yv = Array.from({ length: 366 }, (_, i) => [`D${i + 1}`]);
  const out = applySkips(yv, [82]);
  assert.equal(out.length, 365);
  assert.deepEqual(out[80], ['D81']);
  assert.deepEqual(out[81], ['D83']);
  assert.deepEqual(out[364], ['D366']);
});

const daily = (readings = []) => ({ year: 2027, source: null, readings });
const up = (day, reading, video = 'aaaaaaaaaaa', speaker = 'De YouTube') => ({ day, video, speaker, postId: null, reading });
const post = (day, reading, video = 'bbbbbbbbbbb', speaker = 'De la web') => ({ day, video, speaker, postId: day, reading });

test('mergePublished: edición día a día, la lectura y el ponente de YouTube; la web completa lo que falte', () => {
  const { readings, days, warnings } = mergePublished({
    plan: daily(),
    rows: [],
    uploads: [up(1, 'Geneza 1-3; Matei 1'), up(3, null)],
    posts: [post(1, 'Geneza 1-3, Matei 1'), post(3, 'Geneza 7-9, Matei 3')],
  });
  assert.deepEqual(readings, ['GEN.1;GEN.2;GEN.3;MAT.1', null, 'GEN.7;GEN.8;GEN.9;MAT.3']);
  assert.deepEqual(days, [['aaaaaaaaaaa', 'De YouTube', 1], null, ['aaaaaaaaaaa', 'De YouTube', 3]]);
  assert.deepEqual(warnings, []);
});

test('mergePublished: lo que ya está en el fichero manda (así se corrige una errata) y la diferencia se avisa', () => {
  const { readings, warnings } = mergePublished({
    plan: daily(['GEN.1']),
    rows: [],
    uploads: [up(1, 'Geneza 11')],
    posts: [],
  });
  assert.deepEqual(readings, ['GEN.1']);
  assert.match(warnings[0], /ziua 1: YouTube dice «Geneza 11»/);
});

test('mergePublished: si no responde ninguna fuente, lo que había se queda como estaba', () => {
  const rows = [['ccccccccccc', 'Ioan Filip', 12562]];
  const merged = mergePublished({ plan: daily(['GEN.1']), rows, uploads: [], posts: [] });
  assert.deepEqual(merged, { readings: ['GEN.1'], days: rows, warnings: [] });
});

test('mergePublished: una lectura que no se entiende entera no se guarda a medias', () => {
  const { readings } = mergePublished({ plan: daily(), rows: [], uploads: [up(2, 'Geneza 4-6 și un gând')], posts: [] });
  assert.equal(readings[1] ?? null, null);
  assert.deepEqual(missingReadings(readings, 2), [1, 2]);
});

test('mergePublished: una edición con plan no toca sus lecturas', () => {
  const plan = { year: 2026, source: { youversion: 43657, skipped: [82] }, readings: ['MAT.1'] };
  const { readings } = mergePublished({ plan, rows: [], uploads: [up(2, 'Matei 2')], posts: [] });
  assert.deepEqual(readings, ['MAT.1']);
});

test('foldLine: ninguna línea pasa de 75 octetos ni parte un carácter', () => {
  const line = `SUMMARY:${'Împreună · '.repeat(20)}`;
  const folded = foldLine(line).split('\r\n');
  for (const part of folded) assert.ok(Buffer.byteLength(part) <= 75, part);
  assert.equal(folded.map((p, i) => (i ? p.slice(1) : p)).join(''), line);
});

const eventOf = (ics, day) => ics.split('BEGIN:VEVENT')[day];

test('buildIcs: un evento de día completo por cada día del año, con aviso a las 07:00', () => {
  const ics = buildIcs({ year: 2026, readings: ['MAT.1', 'PSA.1;PSA.2;PRO.1.1-7'], lang: 'ro' });
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, 365);
  assert.match(eventOf(ics, 2), /DTSTART;VALUE=DATE:20260102\r\nDTEND;VALUE=DATE:20260103/);
  assert.match(eventOf(ics, 2), /SUMMARY:Ziua 2 · Psalmii 1–2\\; Proverbe 1:1–7/);
  assert.match(eventOf(ics, 2), /TRIGGER:PT7H/);
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
});

test('buildIcs: el día sin lectura lleva a su página, y el sello cambia cuando llega', () => {
  const before = buildIcs({ year: 2027, readings: ['GEN.1'], lang: 'es' });
  assert.match(eventOf(before, 2), /SUMMARY:Día 2 · Proiectul Împreună\r\n/);
  assert.match(eventOf(before, 2).replace(/\r\n /g, ''), /DESCRIPTION:Lectura y meditación del día: https:\/\/elimarganda\.com\/impreuna\/ziua\/2/);
  assert.match(eventOf(before, 2), /DTSTAMP:20270101T000000Z/);
  assert.match(before, /REFRESH-INTERVAL;VALUE=DURATION:P1D/);

  const after = buildIcs({ year: 2027, readings: ['GEN.1', 'GEN.4'], lang: 'es' });
  assert.match(eventOf(after, 2), /DTSTAMP:20270101T221500Z/);
  assert.equal(eventOf(after, 1), eventOf(before, 1));

  const full = buildIcs({ year: 2027, readings: Array.from({ length: 365 }, () => 'GEN.1'), lang: 'es' });
  assert.match(full, /REFRESH-INTERVAL;VALUE=DURATION:P1W/);
});

test('el primer jueves es día de post și rugăciune y el calendario lo dice', () => {
  const readings = Array.from({ length: 309 }, () => 'HEB.10');
  const ics = buildIcs({ year: 2026, readings, lang: 'ro' });
  assert.match(ics, /SUMMARY:Ziua 309 · Evrei 10 · Post și rugăciune/);
  assert.match(ics, /DESCRIPTION:Prima joi din lună: zi de post și rugăciune/);
  assert.doesNotMatch(ics, /SUMMARY:Ziua 308 · Evrei 10 · Post/);
});

test('toJson: un día por línea y las filas de vídeo en una sola', () => {
  const json = toJson({ readings: ['MAT.1', 'MAT.2'], days: [['a', 'B', 1], null] });
  assert.match(json, /"readings": \[\n {4}"MAT.1",\n {4}"MAT.2"\n {2}\]/);
  assert.match(json, /\["a", "B", 1\]/);
  assert.deepEqual(JSON.parse(json), { readings: ['MAT.1', 'MAT.2'], days: [['a', 'B', 1], null] });
});
