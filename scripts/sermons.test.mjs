import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { entriesOf, loadPrograms, renderIndex, toBlocks, vttToLines } from './sermons.mjs';

test('los programas de predici son válidos', () => {
  const { errors } = loadPrograms();
  assert.deepEqual(errors, []);
});

test('el índice generado está al día', () => {
  const { programs } = loadPrograms();
  const current = readFileSync('src/app/core/sermons/sermons.index.ts', 'utf8').replace(/\r\n/g, '\n');
  assert.equal(current, renderIndex(programs), 'ejecuta `npm run predici:index`');
});

test('la lista pone la predicación delante de los îndemnuri del mismo día', () => {
  const entries = entriesOf([
    {
      id: '2026-01-04-seara', date: '2026-01-04', service: 'seara', youtubeId: 'aaaaaaaaaaa',
      messages: [
        { slug: 'b', kind: 'indemn', speaker: { name: 'B' }, startS: 10, endS: 20, outline: [{}] },
        { slug: 'a', kind: 'predica', speaker: { name: 'A' }, startS: 100, endS: 200, outline: [{}] },
      ],
    },
    { id: '2026-01-11-seara', date: '2026-01-11', service: 'seara', youtubeId: 'bbbbbbbbbbb', messages: [{ slug: 'c', kind: 'predica', speaker: { name: 'C' }, startS: 0, endS: 9, outline: [] }] },
  ]);
  assert.deepEqual(entries.map((e) => e.id), ['2026-01-11-c', '2026-01-04-a', '2026-01-04-b']);
});

test('los subtítulos automáticos se limpian: sin karaoke, sin repeticiones', () => {
  const vtt = [
    'WEBVTT', '',
    '01:22:34.100 --> 01:22:36.000 align:start position:0%',
    'Preamărit<00:00:01.000><c> să</c><c> fie</c>',
    '',
    '01:22:34.100 --> 01:22:36.000',
    'Preamărit să fie Domnul!',
    '',
    '01:22:36.000 --> 01:22:38.000',
    'Preamărit să fie Domnul!',
    '&gt;&gt; Scumpii mei',
  ].join('\n');
  const lines = vttToLines(vtt);
  assert.deepEqual(lines, [
    { t: 4954, text: 'Preamărit să fie Domnul!' },
    { t: 4956, text: '>> Scumpii mei' },
  ]);
  assert.deepEqual(toBlocks(lines), ['[1:22:34] Preamărit să fie Domnul! >> Scumpii mei']);
});
