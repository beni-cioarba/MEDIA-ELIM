import type { SermonMessage } from '../../core/sermons/sermon.model';
import { sermonText } from './sermon-text';

const message: SermonMessage = {
  slug: 'x',
  kind: 'predica',
  speaker: { name: 'Pavel Negrușier' },
  startS: 4954,
  endS: 6590,
  title: { ro: 'Stăpânește-ți limba', es: 'Domina tu lengua' },
  passages: ['JAS.3.1-10'],
  bigIdea: { ro: 'Idee.', es: 'Idea.' },
  summary: { ro: ['P1', 'P2'], es: ['P1', 'P2'] },
  outline: [
    { t: 4954, title: { ro: 'Lectura', es: 'Lectura' }, refs: ['JAS.3.1-10'], points: { ro: ['a'], es: ['a'] } },
    { t: 5652, title: { ro: 'Veghează', es: 'Vigila' }, refs: [], points: { ro: ['b', 'c'], es: ['b', 'c'] } },
  ],
  questions: { ro: ['Î1?'], es: ['P1?'] },
};

const ctx = {
  lang: 'ro' as const,
  when: 'Duminică, 29 noiembrie 2026 · Slujba de seară',
  ref: (code: string) => (code === 'JAS.3.1-10' ? 'Iacov 3:1–10' : code),
  labels: { bigIdea: 'Ideea centrală', summary: 'Rezumat', outline: 'Schița', takeaways: 'Aplicații', questions: 'Întrebări' },
  url: 'https://elimarganda.com/predici/2026-11-29-x',
};

describe('sermonText', () => {
  it('copia los apuntes enteros en formato de WhatsApp, con minutos y enlace', () => {
    const text = sermonText(message, ctx);
    expect(text.startsWith('*Stăpânește-ți limba* — Pavel Negrușier\nDuminică, 29 noiembrie 2026 · Slujba de seară\nIacov 3:1–10')).toBe(true);
    expect(text).toContain('*Ideea centrală*\nIdee.');
    expect(text).toContain('1:22:34 — *Lectura* (Iacov 3:1–10)\n• a');
    expect(text).toContain('1:34:12 — *Veghează*\n• b\n• c');
    expect(text).toContain('*Întrebări*\n1. Î1?');
    expect(text.endsWith('\nhttps://elimarganda.com/predici/2026-11-29-x')).toBe(true);
  });

  it('sólo el esquema: sin idea central, resumen ni preguntas', () => {
    const text = sermonText(message, ctx, true);
    expect(text).not.toContain('Ideea centrală');
    expect(text).not.toContain('Întrebări');
    expect(text).toContain('*Schița*\n1:22:34 — *Lectura*');
  });
});
