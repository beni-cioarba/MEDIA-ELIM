import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { CHURCH_CONFIG, DEFAULT_CHURCH_CONFIG } from '../church.config';
import { ClockService } from '../services/clock.service';
import { IMPREUNA_WP_API, IMPREUNA_YOUTUBE_UPLOADS, YOUTUBE_PLAYLIST_ITEMS_API } from './impreuna.config';
import { ImpreunaService } from './impreuna.service';
import { ImpreunaPlanStore } from './impreuna-plan.store';
import { provideDailyEdition, provideEdition2026 } from './impreuna.testing';

const KEY = 'elim.impreuna.2026.read';

/** Reloj fijo: el servicio sólo lee `now()`. */
class FixedClock {
  readonly now = signal(new Date(2026, 10, 11, 9).getTime());
  readonly pageVisible = signal(true);
}

function setup(date: Date, edition = provideEdition2026()): { service: ImpreunaService; http: HttpTestingController; clock: FixedClock } {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideTranslateService(),
      edition,
      { provide: ClockService, useClass: FixedClock },
      { provide: CHURCH_CONFIG, useValue: { ...DEFAULT_CHURCH_CONFIG, youtubeApiKey: 'test-key' } },
    ],
  });
  const clock = TestBed.inject(ClockService) as unknown as FixedClock;
  clock.now.set(date.getTime());
  return { service: TestBed.inject(ImpreunaService), http: TestBed.inject(HttpTestingController), clock };
}

/** Entrada de la web del proyecto («Ziua 317 – … – 13 Noiembrie 2026»). */
const wpPost = (day: number, video: string) => ({
  id: 90000 + day,
  title: { rendered: `Ziua ${day} &#8211; Nume Prenume &#8211; ${day - 304} Noiembrie 2026` },
  content: { rendered: `<p>Iacov</p><iframe src="https://www.youtube.com/embed/${video}?feature=oembed"></iframe>` },
});

/** Subida del canal del Cult («Ziua 317 Nume Prenume», a las 22:15 UTC de la víspera). */
const upload = (day: number, video: string) => ({
  snippet: {
    title: `Ziua ${day} Nume Prenume`,
    publishedAt: new Date(Date.UTC(2026, 0, day - 1, 22, 15)).toISOString(),
    resourceId: { videoId: video },
  },
});

const isYoutube = (r: { url: string }) => r.url === YOUTUBE_PLAYLIST_ITEMS_API;
const isWordpress = (r: { url: string }) => r.url === IMPREUNA_WP_API;

describe('ImpreunaService', () => {
  beforeEach(() => localStorage.removeItem(KEY));
  afterEach(() => TestBed.resetTestingModule());

  it('sabe qué día es y compone el día en el idioma activo', () => {
    const { service } = setup(new Date(2026, 10, 11, 9));
    expect(service.todayDay()).toBe(315);
    const today = service.view(315)!;
    expect(today.isToday).toBe(true);
    expect(today.reading).toBe('Iacov 1');
    expect(today.media?.video).toBe('91WVKzPoQ-4');
    expect(service.view(316)?.isFuture).toBe(true);
    expect(service.view(400)).toBeNull();
  });

  it('marca, cuenta y recuerda lo leído', () => {
    const { service } = setup(new Date(2026, 10, 11, 9));
    service.toggleRead(315);
    expect(service.readCount()).toBe(1);
    expect(service.streak()).toBe(1);
    expect(service.behind()).toBe(314);
    expect(localStorage.getItem(KEY)).toBe('[315]');

    service.markThrough(315);
    expect(service.behind()).toBe(0);
    expect(service.streak()).toBe(315);

    TestBed.resetTestingModule();
    expect(setup(new Date(2026, 10, 11, 9)).service.readCount()).toBe(315);
  });

  it('marcar todo hasta hoy se puede deshacer', () => {
    const { service } = setup(new Date(2026, 10, 11, 9));
    service.toggleRead(300);
    const previous = service.markThrough(315);
    expect(service.readCount()).toBe(315);
    expect([...previous]).toEqual([300]);
    service.restoreRead(previous);
    expect(service.readCount()).toBe(1);
    expect(localStorage.getItem(KEY)).toBe('[300]');
  });

  it('un almacenamiento corrupto no rompe la página', () => {
    localStorage.setItem(KEY, '{no es json');
    expect(setup(new Date(2026, 10, 11, 9)).service.readCount()).toBe(0);
  });

  it('no consulta nada si ya tiene el vídeo y la entrada de hoy', () => {
    const { service, http } = setup(new Date(2026, 10, 11, 9));
    service.refresh();
    http.expectNone(() => true);
  });

  it('el vídeo llega de YouTube en cuanto se sube, antes que la web del proyecto', () => {
    const { service, http } = setup(new Date(2026, 10, 13, 0, 20)); // día 317, 00:20
    service.refresh();
    const yt = http.expectOne(isYoutube);
    expect(yt.request.params.get('playlistId')).toBe(IMPREUNA_YOUTUBE_UPLOADS);
    expect(yt.request.params.get('key')).toBe('test-key');
    yt.flush({ items: [upload(317, 'abcdefghijk'), upload(316, 'bcdefghijkl'), { snippet: { title: 'Gala Credo TV' } }] });
    http.expectOne(isWordpress).flush([]); // la web aún no ha publicado

    expect(service.view(317)?.media).toEqual({ video: 'abcdefghijk', speaker: 'Nume Prenume', postId: null });
    expect(service.view(316)?.media?.video).toBe('bcdefghijkl');
  });

  it('la entrada de la web llega después y no borra el vídeo; YouTube ya no se consulta', () => {
    const { service, http, clock } = setup(new Date(2026, 10, 13, 0, 20));
    service.refresh();
    http.expectOne(isYoutube).flush({ items: [upload(317, 'abcdefghijk')] });
    http.expectOne(isWordpress).flush([]);

    clock.now.set(new Date(2026, 10, 13, 0, 40).getTime());
    service.refresh(); // antes de 30 min: nada
    http.expectNone(() => true);

    clock.now.set(new Date(2026, 10, 13, 1, 0).getTime());
    service.refresh();
    http.expectNone(isYoutube); // ya tiene el vídeo
    http.expectOne(isWordpress).flush([{ ...wpPost(317, 'abcdefghijk') }]);
    expect(service.view(317)?.media).toEqual({ video: 'abcdefghijk', speaker: 'Nume Prenume', postId: 90317 });

    clock.now.set(new Date(2026, 10, 13, 9, 0).getTime());
    service.refresh(); // completo: no pregunta más
    http.expectNone(() => true);
  });

  it('si YouTube falla, el vídeo llega igual por la web del proyecto', () => {
    const { service, http } = setup(new Date(2026, 10, 13, 9));
    service.refresh();
    http.expectOne(isYoutube).flush('cuota', { status: 403, statusText: 'Forbidden' });
    http.expectOne(isWordpress).flush([wpPost(317, 'abcdefghijk')]);
    expect(service.view(317)?.media?.video).toBe('abcdefghijk');
  });

  it('descarta subidas que no son del proyecto o de otra edición', () => {
    const { service } = setup(new Date(2026, 10, 13, 9));
    service.mergeYoutube([
      { snippet: { title: 'Conferința Națională', publishedAt: '2026-11-12T10:00:00Z', resourceId: { videoId: 'aaaaaaaaaaa' } } },
      // «Ziua 2» subida en noviembre: de otra edición o un error, no del día 2.
      { snippet: { title: 'Ziua 2 Alguien', publishedAt: '2026-11-12T22:15:00Z', resourceId: { videoId: 'bbbbbbbbbbb' } } },
    ]);
    expect(service.view(2)?.media?.video).toBe('sNNr5Gm_lGY'); // el de la instantánea, intacto
  });

  it('si nada responde, sigue con la instantánea y no reintenta en bucle', () => {
    const { service, http } = setup(new Date(2026, 10, 13, 9));
    service.refresh();
    http.expectOne(isYoutube).flush('caída', { status: 503, statusText: 'Service Unavailable' });
    http.expectOne(isWordpress).flush('caída', { status: 503, statusText: 'Service Unavailable' });
    expect(service.view(315)?.media?.video).toBe('91WVKzPoQ-4');
    expect(service.view(317)?.media).toBeNull();
    service.refresh();
    http.expectNone(() => true);
  });
});

describe('ImpreunaService · edición día a día (2027)', () => {
  beforeEach(() => localStorage.removeItem('elim.impreuna.2027.read'));
  afterEach(() => TestBed.resetTestingModule());

  /** Lo que sube el Cult: la lectura, en la primera línea de la descripción. */
  const daily = (day: number, reading: string) => ({
    snippet: {
      title: `Ziua ${day} Nume Prenume`,
      description: `Ziua 00${day} – ${day} ianuarie 2027 – ${reading}\n\nMotive de rugăciune: …`,
      publishedAt: new Date(Date.UTC(2027, 0, day - 1, 22, 15)).toISOString(),
      resourceId: { videoId: `abcdefghij${day}` },
    },
  });
  const first = () => provideDailyEdition(['GEN.1;GEN.2;GEN.3;MAT.1'], [['rnoMOvtmKfo', 'Ioan Filip', 12562]]);

  it('la lectura de hoy llega con el vídeo: cargando → lista, y nadie tiene que tocar nada', () => {
    const { service, http } = setup(new Date(2027, 0, 2, 8), first());
    expect(service.complete()).toBe(false);
    service.refresh();
    expect(service.view(2)?.state).toBe('loading');
    http.expectOne(isYoutube).flush({ items: [daily(2, 'Geneza 4-6; Matei 2')] });
    http.expectOne(isWordpress).flush([]);

    expect(service.view(2)).toMatchObject({ state: 'ready', kind: 'mixed', reading: 'Geneza 4–6; Matei 2' });
    expect(service.view(2)?.media?.speaker).toBe('Nume Prenume');
    expect(TestBed.inject(ImpreunaPlanStore).day(2)?.refs.length).toBe(4); // también la ven el menú y la proyección
    expect(service.view(3)?.state).toBe('pending');
  });

  it('si nadie responde lo dice, y «Încearcă din nou» vuelve a preguntar en el acto', () => {
    const { service, http } = setup(new Date(2027, 0, 2, 8), first());
    service.refresh();
    http.expectOne(isYoutube).error(new ProgressEvent('error'));
    http.expectOne(isWordpress).error(new ProgressEvent('error'));
    expect(service.view(2)?.state).toBe('missing');

    service.retry();
    http.expectOne(isYoutube).error(new ProgressEvent('error'));
    http.expectOne(isWordpress).flush([
      {
        id: 12570,
        title: { rendered: 'Ziua 2 &#8211; Ana Pop (Tema zilei) &#8211; 2 Ianuarie 2027' },
        content: { rendered: '<p>Geneza 4-6; Matei 2</p>' },
      },
    ]);
    expect(service.view(2)).toMatchObject({ state: 'ready', reading: 'Geneza 4–6; Matei 2' });
    expect(service.view(2)?.media?.speaker).toBe('Ana Pop');
  });

  it('por la noche busca ya la de mañana; antes de las 23:00, no', () => {
    const { service, http, clock } = setup(new Date(2027, 0, 1, 22, 30), first());
    service.refresh();
    http.expectNone(() => true);

    clock.now.set(new Date(2027, 0, 1, 23, 20).getTime());
    service.refresh();
    http.expectNone(isWordpress); // lo de hoy está completo
    http.expectOne(isYoutube).flush({ items: [daily(2, 'Geneza 4-6; Matei 2')] });
    expect(service.view(2)?.reading).toBe('Geneza 4–6; Matei 2');
  });

  it('lo corregido a mano en el repositorio manda sobre lo que llega en vivo', () => {
    const { service } = setup(new Date(2027, 0, 1, 9), first());
    service.mergeYoutube([daily(1, 'Geneza 11')]);
    expect(service.view(1)?.reading).toBe('Geneza 1–3; Matei 1');
  });

  it('una lectura que no se entiende no se enseña a medias', () => {
    const { service } = setup(new Date(2027, 0, 2, 9), first());
    service.mergeYoutube([daily(2, 'Geneza 4-6 și un gând')]);
    expect(service.view(2)?.state).toBe('missing');
    expect(service.view(2)?.media?.video).toBe('abcdefghij2'); // el vídeo sí: en su descripción está el texto
  });
});
