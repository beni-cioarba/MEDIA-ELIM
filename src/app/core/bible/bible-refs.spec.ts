import {
  androidIntentUrl,
  bibleAudioUrl,
  bibleUrl,
  formatReading,
  groupRefs,
  localizePassage,
  parseReading,
  parseRef,
  parseRomanianPassage,
  parseWholePassage,
  refLabel,
} from './bible-refs';
import { BIBLE_READING_PLAN } from '../bible-reading.config';

describe('Referencias bíblicas', () => {
  it('lee una referencia con y sin versículos', () => {
    expect(parseRef('JAS.1')).toEqual({ code: 'JAS.1', book: 'JAS', chapter: 1 });
    expect(parseRef('PRO.26.17-21')).toEqual({ code: 'PRO.26.17-21', book: 'PRO', chapter: 26, from: 17, to: 21 });
    expect(parseRef('PRO.26.5')).toEqual({ code: 'PRO.26.5', book: 'PRO', chapter: 26, from: 5, to: 5 });
  });

  it('agrupa capítulos seguidos del mismo libro y escribe cada idioma', () => {
    const refs = parseReading('PSA.124;PSA.125;PRO.26.17-21');
    expect(formatReading(refs, 'ro')).toBe('Psalmii 124–125; Proverbe 26:17–21');
    expect(formatReading(refs, 'es')).toBe('Salmos 124–125; Proverbios 26:17–21');
    expect(groupRefs(refs, 'ro').map((g) => g.refs.length)).toEqual([2, 1]);
  });

  it('los capítulos seguidos van como tramo; los sueltos, con comas', () => {
    expect(formatReading(parseReading('GEN.1;GEN.2;GEN.3;MAT.1'), 'ro')).toBe('Geneza 1–3; Matei 1');
    expect(formatReading(parseReading('PSA.1;PSA.3;PSA.4'), 'es')).toBe('Salmos 1, 3–4');
  });

  it('un solo salmo va en singular y un libro de un capítulo sin número', () => {
    expect(formatReading(parseReading('PSA.36;PRO.8.32-36'), 'ro')).toBe('Psalmul 36; Proverbe 8:32–36');
    expect(refLabel(parseRef('PSA.36'), 'es')).toBe('Salmo 36');
    expect(formatReading(parseReading('PHM.1'), 'ro')).toBe('Filimon');
    expect(formatReading(parseReading('JUD.1'), 'es')).toBe('Judas');
    expect(formatReading(parseReading('ACT.13'), 'ro')).toBe('Faptele apostolilor 13');
  });

  it('enlaza a bible.com en Cornilescu o en Reina-Valera 1960', () => {
    expect(bibleUrl(parseRef('JAS.1'), 'ro')).toBe('https://www.bible.com/bible/191/JAS.1.VDC');
    expect(bibleUrl(parseRef('PRO.26.17-21'), 'es')).toBe('https://www.bible.com/bible/149/PRO.26.17-21.RVR1960');
  });

  it('el audio del pasaje y el intent de Android que abre la app o vuelve aquí', () => {
    expect(bibleAudioUrl(parseRef('JAS.2'), 'ro')).toBe('https://www.bible.com/audio-bible/191/JAS.2.VDC');
    expect(bibleAudioUrl(parseRef('JAS.2'), 'es')).toBe('https://www.bible.com/audio-bible/149/JAS.2.RVR1960');
    expect(
      androidIntentUrl(
        'https://www.bible.com/bible/191/JAS.2.VDC',
        'com.sirma.mobile.bible.android',
        'https://elimarganda.com/impreuna/ziua/316?biblia=lipsa&text=JAS.2',
      ),
    ).toBe(
      'intent://www.bible.com/bible/191/JAS.2.VDC#Intent;scheme=https;package=com.sirma.mobile.bible.android;' +
        'S.browser_fallback_url=https%3A%2F%2Felimarganda.com%2Fimpreuna%2Fziua%2F316%3Fbiblia%3Dlipsa%26text%3DJAS.2;end',
    );
  });

});

describe('Referencias bíblicas · textos en rumano (planes de lectura)', () => {
  const codes = (text: string) => parseRomanianPassage(text).map((r) => r.code);

  it('un tramo de capítulos se abre en un capítulo por referencia', () => {
    expect(codes('Isaia 43-44')).toEqual(['ISA.43', 'ISA.44']);
    expect(codes('Ezechiel 1')).toEqual(['EZK.1']);
    expect(codes('Iona 1–4')).toEqual(['JON.1', 'JON.2', 'JON.3', 'JON.4']);
  });

  it('varios libros, diacríticos de cualquier forma y nombres de varias palabras', () => {
    expect(codes('Plângerile lui Ieremia 5, Ezechiel 1')).toEqual(['LAM.5', 'EZK.1']);
    expect(codes('Ţefania 1-3')).toEqual(['ZEP.1', 'ZEP.2', 'ZEP.3']); // cedilla
    expect(codes('Țefania 1')).toEqual(['ZEP.1']); // coma
    expect(codes('1 Samuel 3-4; Psalmul 23')).toEqual(['1SA.3', '1SA.4', 'PSA.23']);
    expect(codes('Obadia 1')).toEqual(['OBA.1']);
  });

  it('versículos sueltos y el texto ya compuesto (raya y WORD JOINER)', () => {
    expect(codes('Proverbe 26:22-28')).toEqual(['PRO.26.22-28']);
    expect(codes('Isaia 5–⁠6')).toEqual(['ISA.5', 'ISA.6']);
  });

  it('lo que no reconoce lo descarta, sin inventar', () => {
    expect(codes('Septembrie 2026')).toEqual([]);
    expect(codes('Libro inventado 3')).toEqual([]);
    expect(codes('')).toEqual([]);
  });

  const whole = (text: string) => parseWholePassage(text)?.map((r) => r.code) ?? null;

  it('la lectura que publica el Cult cada día: sus abreviaturas, «și» y los tramos', () => {
    expect(whole('Geneza 1-3; Matei 1')).toEqual(['GEN.1', 'GEN.2', 'GEN.3', 'MAT.1']);
    expect(whole('Psalmul 64, Psalmul 65 și Proverbe 14:17-24')).toEqual(['PSA.64', 'PSA.65', 'PRO.14.17-24']);
    expect(whole('Exod 1-2; Fapte 14')).toEqual(['EXO.1', 'EXO.2', 'ACT.14']);
    expect(whole('Faptele Apostolilor 14')).toEqual(['ACT.14']);
    expect(whole('Filimon')).toEqual(['PHM.1']);
    expect(whole('Geneza 1:1-2:25')).toEqual(['GEN.1', 'GEN.2.1-25']);
  });

  it('o se entiende entera o no vale: nunca media lectura', () => {
    expect(whole('Geneza 4-6; Motive de rugăciune')).toBeNull();
    expect(whole('Geneza 13:5-15:21')).toBeNull(); // empieza a mitad de capítulo
    expect(whole('Ziua de astăzi')).toBeNull();
    expect(whole('')).toBeNull();
  });

  it('todas las lecturas del plan de la iglesia se entienden', () => {
    const texts = BIBLE_READING_PLAN.months.flatMap((m) =>
      m.weeks.flatMap((w) => [w.summary, ...w.readings, ...(w.newTestament ?? [])]),
    );
    const unread = texts.flatMap((t) => t.split(/[,;]/)).filter((part) => parseRomanianPassage(part).length === 0);
    expect(unread).toEqual([]);
  });

  it('el texto del plan se lee en el idioma de la web, sin tocar los tramos', () => {
    expect(localizePassage('Zaharia 7–14, Maleahi 1–4', 'es')).toBe('Zacarías 7–14, Malaquías 1–4');
    expect(localizePassage('Psalmul 23; Plângerile lui Ieremia 1-5', 'es')).toBe('Salmo 23; Lamentaciones 1-5');
    expect(localizePassage('Zaharia 7–14', 'ro')).toBe('Zaharia 7–14');
    expect(localizePassage('Pauză', 'es')).toBe('Pauză');
  });

  it('todos los libros del plan de la iglesia tienen nombre en español', () => {
    const summaries = BIBLE_READING_PLAN.months.flatMap((m) => m.weeks.map((w) => w.summary));
    for (const text of summaries) {
      const back = localizePassage(text, 'es').split(/[;,]/);
      expect(back).toHaveLength(text.split(/[;,]/).length);
      expect(localizePassage(text, 'es')).not.toMatch(/Isaia |Ieremia|Ezechiel|Osea |Țefania|Zaharia|Maleahi/);
    }
  });
});
