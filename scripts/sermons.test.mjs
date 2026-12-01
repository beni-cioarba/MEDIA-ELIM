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
      id: '2026-01-04-seara', date: '2026-01-04', service: 'seara', videos: [{ youtubeId: 'aaaaaaaaaaa', durationS: 900 }],
      messages: [
        { slug: 'b', kind: 'indemn', speaker: { name: 'B' }, startS: 10, endS: 20, outline: [{}] },
        { slug: 'a', kind: 'predica', speaker: { name: 'A' }, startS: 100, endS: 200, outline: [{}] },
      ],
    },
    { id: '2026-01-11-seara', date: '2026-01-11', service: 'seara', videos: [{ youtubeId: 'bbbbbbbbbbb', durationS: 900 }], messages: [{ slug: 'c', kind: 'predica', speaker: { name: 'C' }, startS: 0, endS: 9, outline: [] }] },
  ]);
  assert.deepEqual(entries.map((e) => e.id), ['2026-01-11-c', '2026-01-04-a', '2026-01-04-b']);
});

test('directo partido: cada mensaje apunta al vídeo de su parte', () => {
  const [late, early] = entriesOf([
    {
      id: '2026-01-04-dimineata', date: '2026-01-04', service: 'dimineata',
      videos: [{ youtubeId: 'aaaaaaaaaaa', durationS: 900 }, { youtubeId: 'bbbbbbbbbbb', durationS: 7000 }],
      messages: [
        { slug: 'p', kind: 'predica', video: 1, speaker: { name: 'P' }, startS: 100, endS: 200, outline: [{}] },
        { slug: 'i', kind: 'indemn', speaker: { name: 'I' }, startS: 10, endS: 20, outline: [{}] },
      ],
    },
  ]);
  assert.equal(late.youtubeId, 'bbbbbbbbbbb');
  assert.deepEqual(late.part, { n: 2, of: 2 });
  assert.equal(early.youtubeId, 'aaaaaaaaaaa');
  assert.deepEqual(early.part, { n: 1, of: 2 });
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

test('el validador rechaza caracteres de control y comillas «» en rumano', async () => {
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { tmpdir } = await import('node:os');
  const dir = mkdtempSync(join(tmpdir(), 'predici-'));
  const L = (ro, es = 'x') => ({ ro, es });
  const program = {
    id: '2026-01-04-seara', date: '2026-01-04', service: 'seara', sourceTitle: 'x',
    videos: [{ youtubeId: 'aaaaaaaaaaa', durationS: 900 }],
    messages: [{
      slug: 'a', kind: 'predica', speaker: { name: 'A' }, startS: 10, endS: 100,
      title: L('Titlu'), passages: ['JAS.3.1-10'], bigIdea: L('Idee «greșită»'),
      summary: L(['Paragraf cu \u0001 rupt'], ['x']),
      outline: [{ t: 10, title: L('Lectura'), refs: [], points: L(['p'], ['p']) }],
    }],
  };
  writeFileSync(join(dir, `${program.id}.json`), JSON.stringify(program));
  try {
    const { errors } = loadPrograms(dir);
    assert.ok(errors.some((e) => e.includes('bigIdea') && e.includes('„…”')), errors.join('\n'));
    assert.ok(errors.some((e) => e.includes('summary') && e.includes('control')), errors.join('\n'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
