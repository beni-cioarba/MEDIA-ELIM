/**
 * Integridad de los datos generados por `npm run impreuna:sync` y del
 * cableado del módulo (rutas, menú, textos). Si el script o una edición
 * nueva rompen algo, falla aquí y no en la pantalla de alguien.
 */
import { APP_ROUTES } from '../../app.routes';
import { DEFAULT_CHURCH_CONFIG } from '../church.config';
import { APP_PATHS, STAGE_BLOCK_SLUGS } from '../navigation/app-paths';
import { MAIN_NAV } from '../navigation/navigation.config';
import { NavItem } from '../navigation/nav.model';
import booksJson from '../bible/bible-books.json';
import media2026 from './data/2026.media.json';
import plan2026 from './data/2026.plan.json';
import media2027 from './data/2027.media.json';
import { IMPREUNA_EDITION, buildEdition, editionToday } from './impreuna-edition';
import { EDITION_2026 } from './impreuna.testing';
import { EditionMediaJson } from './impreuna.service';
import { daysInYear } from './impreuna-plan';
import packEs from '../../../assets/i18n/impreuna.es.json';
import packRo from '../../../assets/i18n/impreuna.ro.json';
import mainEs from '../../../assets/i18n/es.json';
import mainRo from '../../../assets/i18n/ro.json';

function lookup(dictionary: unknown, key: string): unknown {
  return key.split('.').reduce<unknown>(
    (node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined),
    dictionary,
  );
}

const flatNav = (items: readonly NavItem[]): NavItem[] => items.flatMap((i) => [i, ...flatNav(i.children ?? [])]);

describe('Proiectul Împreună · plan generado', () => {
  const books = Object.keys(booksJson.books);

  for (const edition of [EDITION_2026, IMPREUNA_EDITION]) {
    it(`${edition.year}: un día por cada día del año y todos sus libros existen`, () => {
      expect(edition.total).toBe(daysInYear(edition.year));
      expect(edition.days.length).toBe(edition.total);
      for (const ref of edition.days.flatMap((d) => d.refs)) {
        expect(books).toContain(ref.book);
        expect(ref.chapter).toBeGreaterThan(0);
        if (ref.from) expect(ref.to).toBeGreaterThanOrEqual(ref.from);
      }
    });
  }

  it('una edición con plan conocido lo tiene entero', () => {
    expect(EDITION_2026.days.every((d) => d.refs.length > 0 && d.kind !== null)).toBe(true);
    if (IMPREUNA_EDITION.youversionPlan) expect(IMPREUNA_EDITION.days.every((d) => d.refs.length > 0)).toBe(true);
  });

  it('2027 empieza por Geneza 1-3 y Matei 1, como lo anunció el Cult', () => {
    if (IMPREUNA_EDITION.year !== 2027) return;
    expect(IMPREUNA_EDITION.days[0]).toMatchObject({ day: 1, kind: 'mixed', youversionDay: null });
    expect(IMPREUNA_EDITION.days[0].refs.map((r) => r.code)).toEqual(['GEN.1', 'GEN.2', 'GEN.3', 'MAT.1']);
  });

  it('respeta lo auditado en 2026: salto en el día 82 y días de referencia', () => {
    const codes = (day: number) => EDITION_2026.days[day - 1].refs.map((r) => r.code);
    expect(codes(1)).toEqual(['MAT.1']);
    expect(codes(82)).toEqual(['PSA.35', 'PRO.8.22-31']);
    expect(codes(314)).toEqual(['PSA.124', 'PSA.125', 'PRO.26.17-21']);
    expect(codes(315)).toEqual(['JAS.1']);
    expect(EDITION_2026.days[314].youversionDay).toBe(316);
    expect(codes(365)).toEqual(['REV.22']);
  });

  it('un día sin lectura publicada existe igual: sin textos y sin tipo', () => {
    const daily = buildEdition({ year: 2027, source: null, readings: ['GEN.1', null, 'GEN.3'] });
    expect(daily.days.length).toBe(365);
    expect(daily.days[1]).toMatchObject({ day: 2, refs: [], kind: null, youversionDay: null });
    expect(daily.days[2].refs.length).toBe(1);
    expect(daily.days[364].refs).toEqual([]);
  });

  it('sitúa una fecha antes, durante y después de la edición', () => {
    expect(editionToday(new Date(2025, 11, 31, 12), EDITION_2026)).toEqual({ status: 'before', day: 1 });
    expect(editionToday(new Date(2026, 10, 11, 9), EDITION_2026)).toEqual({ status: 'running', day: 315 });
    expect(editionToday(new Date(2027, 0, 2, 9), EDITION_2026)).toEqual({ status: 'ended', day: 365 });
  });
});

describe('Proiectul Împreună · vídeos generados', () => {
  const medias = [media2026, media2027] as unknown as readonly EditionMediaJson[];

  it('cada fila es [id de YouTube, ponente, id de la entrada] y no pasa del año', () => {
    expect(medias.some((m) => m.year === IMPREUNA_EDITION.year)).toBe(true);
    expect(medias[0].year).toBe(plan2026.year);
    for (const media of medias) {
      expect(media.days.length).toBeLessThanOrEqual(daysInYear(media.year));
      for (const row of media.days) {
        if (!row) continue;
        if (row[0] !== null) expect(row[0]).toMatch(/^[\w-]{11}$/);
        if (row[2] !== null) expect(Number.isInteger(row[2])).toBe(true);
      }
    }
  });

  it('los nombres de los ponentes van compuestos (NFC): se pintan y se buscan bien', () => {
    const speakers = medias.flatMap((m) => m.days.map((row) => row?.[1])).filter((s): s is string => !!s);
    expect(speakers.filter((s) => s !== s.normalize('NFC'))).toEqual([]);
  });
});

describe('Proiectul Împreună · cableado', () => {
  const layout = APP_ROUTES.find((r) => r.path === '' && r.children);
  const child = (path: string) => layout?.children?.find((r) => r.path === path);

  it('hoy, un día y el plan cuelgan del shell con su paquete de textos', () => {
    for (const path of [
      APP_PATHS.impreuna,
      `${APP_PATHS.impreuna}/${APP_PATHS.impreunaDay}/:day`,
      `${APP_PATHS.impreuna}/${APP_PATHS.impreunaPlan}`,
    ]) {
      expect(child(path)?.resolve?.['i18n']).toBeDefined();
    }
  });

  it('la hoja imprimible va antes del shell y fuera de los buscadores', () => {
    const print = APP_ROUTES.find((r) => r.path === `${APP_PATHS.impreuna}/${APP_PATHS.impreunaPrint}`);
    expect(print).toBeDefined();
    expect(APP_ROUTES.indexOf(print!)).toBeLessThan(APP_ROUTES.indexOf(layout!));
    expect((print?.data?.['seo'] as { noindex?: boolean }).noindex).toBe(true);
  });

  it('está en el menú, dentro de Program', () => {
    const program = MAIN_NAV.find((i) => i.id === 'program');
    expect(flatNav(program?.children ?? []).some((i) => i.path === `/${APP_PATHS.impreuna}`)).toBe(true);
  });

  it('las claves del menú y del SEO existen en los dos idiomas', () => {
    for (const key of [
      'nav.impreuna',
      'nav.impreuna_desc',
      'nav_hub.impreuna_day',
      'seo.impreuna.title',
      'seo.impreuna.description',
      'seo.impreuna_plan.title',
      'seo.impreuna_plan.description',
      'seo.impreuna_print.title',
    ]) {
      expect(typeof lookup(mainRo, key)).toBe('string');
      expect(typeof lookup(mainEs, key)).toBe('string');
    }
  });

  it('la diapositiva existe en la proyección y su URL web lleva a la página', () => {
    expect(STAGE_BLOCK_SLUGS.impreuna).toBe(APP_PATHS.impreuna);
    const redirect = child(`${APP_PATHS.media}/${APP_PATHS.impreuna}`);
    expect(redirect?.redirectTo).toBe(APP_PATHS.impreuna);
    // Va antes del comodín `media/:blockId`, que la capturaría como bloque.
    const wildcard = layout?.children?.findIndex((r) => r.path === `${APP_PATHS.media}/:blockId`) ?? -1;
    expect(layout?.children?.indexOf(redirect!)).toBeLessThan(wildcard);
    for (const key of ['impreuna_slide.title', 'impreuna_slide.qr', 'impreuna_slide.fast', 'impreuna_slide.starts_tomorrow', 'impreuna_slide.pending']) {
      expect(typeof lookup(mainRo, key)).toBe('string');
      expect(typeof lookup(mainEs, key)).toBe('string');
    }
  });

  it('el paquete del módulo tiene los mismos textos en rumano y en español', () => {
    const keys = (o: unknown, prefix = ''): string[] =>
      Object.entries(o as Record<string, unknown>).flatMap(([k, v]) =>
        v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
      );
    expect(keys(packEs).sort()).toEqual(keys(packRo).sort());
  });
});

describe('Proiectul Împreună · anuncio de lanzamiento', () => {
  const launch = DEFAULT_CHURCH_CONFIG.announcements.find((a) => a.id === 'proiectul_impreuna');

  it('existe, lleva a la página y caduca después de dos domingos', () => {
    expect(launch).toBeDefined();
    expect(launch!.lead).toContain(`elimarganda.com/${APP_PATHS.impreuna}`);
    expect(launch!.expiresOn).toBe('2026-11-22');
  });

  it('cabe en el cartel: límites de redacción de 35-announcements.md', () => {
    const a = launch!;
    expect(a.title.length).toBeLessThanOrEqual(56);
    expect(a.lead.length).toBeLessThanOrEqual(130);
    expect(a.sections.length).toBeLessThanOrEqual(2);
    for (const section of a.sections) {
      expect(section.items.length).toBeLessThanOrEqual(6);
      for (const item of section.items) expect(item.label.length).toBeLessThanOrEqual(40);
    }
    expect(a.footnote?.length ?? 0).toBeLessThanOrEqual(85);
    expect(a.verse?.text.length ?? 0).toBeLessThanOrEqual(60);
  });
});
