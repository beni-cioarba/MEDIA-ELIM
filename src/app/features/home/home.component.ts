import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NOW_WINDOW_MIN, formatIn } from '../../core/util/countdown';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { CHURCH_CONFIG, UpcomingEvent, WeeklyProgram } from '../../core/church.config';
import { APP_PATHS, blockPath } from '../../core/navigation/app-paths';
import { AnnouncementsService } from '../../core/services/announcements.service';
import { BibleReadingService } from '../../core/services/bible-reading.service';
import { CalendarService } from '../../core/services/calendar.service';
import { ClockService } from '../../core/services/clock.service';
import { LanguageService } from '../../core/services/language.service';
import { ScheduleService } from '../../core/services/schedule.service';
import { YouTubeService } from '../../core/youtube.service';
import { youtubeThumb, youtubeThumbFallback } from '../../core/youtube-thumb';
import type { StreamGroup } from '../../core/youtube-parts';
import { StreamExtrasComponent } from '../../shared/stream-extras/stream-extras.component';
import { partirTitulo } from '../../core/youtube-title';
import { CardCarouselComponent } from '../../shared/card-carousel/card-carousel.component';
import { HeroCarouselComponent } from '../../shared/hero-carousel/hero-carousel.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { IconName } from '../../core/ui/icon-name';
import { FamilyPrayerService, PrayerFamilyView } from '../../core/services/family-prayer.service';
import { FamilyPhotoComponent } from '../../shared/family-photo/family-photo.component';
import { FaqTeaserComponent } from '../faq/public/faq-teaser/faq-teaser.component';
import { ContestTeaserComponent } from '../talent-contest/public/contest-teaser/contest-teaser.component';
import { ImpreunaTeaserComponent } from './impreuna-teaser/impreuna-teaser.component';
import { BibleWeekComponent } from './bible-week/bible-week.component';
import { WeekScheduleComponent } from '../../shared/week-schedule/week-schedule.component';
import { pluralRules, withPlural } from '../../core/util/plural';
import { yearsSince } from '../../core/util/iso-date';



/**
 * Tarjeta de promoción del tablero de portada.
 *
 * La anatomía está calcada del carrusel de `play.google.com/store/apps`:
 * portada con foto, insignia superpuesta arriba a la izquierda, titular
 * grande sobre el fondo tonal de la tarjeta y barra inferior con el icono de
 * la sección, su nombre y el botón. Lo que cambia es el contenido: donde
 * Play pone el reclamo de una app, aquí va **un evento** —su cartel o, sin
 * él, sus datos—. Desde el 12/11/2026 el tablero es sólo de eventos (ver
 * `boardCards`).
 */
/** Tono de las tarjetas de evento, por turno: se distinguen antes de leerlas. */
const TONOS_EVENTO = ['is-blue', 'is-plum', 'is-slate', 'is-clay'] as const;

/**
 * Tope de emisiones en la franja de la portada. Cinco llenan la fila a
 * 1512 px sin que la miniatura baje de los ~190 px en que un fotograma
 * todavía se reconoce.
 */
const MAX_EMISIONES = 5;

/**
 * Una línea de la franja de avisos. Cabe en 40 px de alto y lleva cinco datos:
 * día, mes, título, resumen y hora/lugar. La densidad sale de repartirlos en
 * columnas alineadas, no de encoger la letra.
 */
interface NoticeRow {
  readonly id: string;
  readonly day: string;
  readonly month: string;
  readonly title: string;
  /** Segunda línea de la ficha: hora y lugar o, si el aviso no los tiene, su resumen. */
  readonly detail: string;
  /** `detail` es hora/lugar (va en oro) y no el resumen. */
  readonly isWhen: boolean;
}

/**
 * Una emisión ya lista para pintar: el título de YouTube viene en una sola
 * cadena y aquí sale partido en tipo, titular y fecha (`core/youtube-title`).
 */
interface BroadcastCard {
  readonly id: string;
  readonly url: string;
  readonly thumb: string;
  readonly tipo: string;
  readonly titulo: string;
  readonly meta: string;
  /** Número de partes si el directo se partió (0 = entero). */
  readonly parts: number;
  /** El grupo, para sus partes y apuntes (`app-stream-extras`). */
  readonly group: StreamGroup;
}

/** Una línea de la agenda comprimida que llevan las tarjetas de datos. */
interface BoardAgendaRow {
  readonly id: string;
  /** El cuándo (día de la semana). */
  readonly when: string;
  /** El qué (título del culto, pasaje del día). */
  readonly what: string;
  /** La hora, si el dato la tiene. */
  readonly time: string;
}

interface BoardCard {
  readonly id: string;
  /**
   * Qué enseña la portada:
   *  · `photo` — una foto de la vida de la iglesia (anuncios, eventos).
   *  · `data`  — el tono de la tarjeta con trama y **la agenda de la semana
   *    comprimida**. Se usa cuando el contenido de la sección ES una agenda:
   *    una foto de archivo no explica qué se estudia el miércoles, y el dato
   *    bien puesto informa más que cualquier imagen de relleno.
   */
  readonly cover: 'photo' | 'data' | 'poster';
  readonly icon: IconName;
  /** Tono de la tarjeta. Cada sección tiene el suyo, como en la referencia. */
  readonly tone: string;
  readonly thumb: string;
  readonly image: string;
  /** Cartel del evento, si lo tiene. Manda sobre la foto. */
  readonly poster: string;
  readonly titleKey: string;
  readonly link: string;
  /** Insignia sobre la foto (`null` si no hay nada que destacar). */
  readonly badge: string | null;
  /** Titular: el elemento más importante de la sección. */
  readonly headline: string;
  /**
   * Segunda línea sobre la foto (18 px en la referencia): la descripción del
   * elemento. Es la que convierte un título suelto en información —«Seară de
   * tineret» no dice nada; «Studiu biblic pentru tineri, sala mare» sí—.
   */
  readonly description: string;
  /**
   * Segunda línea del pie: el dato del titular (día y hora, fecha, cuenta
   * atrás). Va ahí y no bajo el titular porque es donde la referencia pone el
   * «editor · información», y porque deja el titular respirando.
   */
  readonly meta: string;
  /** Rótulo de la agenda (sólo en las portadas de datos). */
  readonly agendaKey: string;
  /** Agenda comprimida: los datos del evento (fecha, predicador, închinare). */
  readonly agenda: readonly BoardAgendaRow[];
  /**
   * Avance de 0 a 1 que pinta la barra fina del pie: cuánto queda para el
   * evento (último mes). Refuerza `meta`, que lo dice con palabras.
   */
  readonly progress: number;
  /** La insignia lleva el punto vivo: es hoy o está pasando ahora. */
  readonly pulse: boolean;
  /** Evento de origen (sólo tarjetas de evento): lo que descarga «Calendar». */
  readonly event: UpcomingEvent | null;
  /** Fecha partida para el panel lateral del cartel (`null` si no hay panel). */
  readonly date: { readonly day: string; readonly month: string; readonly weekday: string } | null;
}

/** Ventana que llena la barra de avance de las tarjetas de evento. */
const DIAS_CUENTA_ATRAS = 30;

/** Minutos que un culto cuenta como «en marcha» desde su hora de inicio. */
const HERO_NOW_WINDOW_MIN = NOW_WINDOW_MIN;

interface HeroNext {
  readonly program: WeeklyProgram;
  readonly state: 'now' | 'today' | 'later';
  /** «2 h 15 min» hasta que empiece; sólo en `today`. */
  readonly inLabel: string | null;
}

/**
 * Portada pública de la iglesia.
 *
 * Es la primera impresión para quien llega desde el QR o desde una búsqueda:
 * presenta la iglesia, dice cuándo nos reunimos y ofrece accesos claros al
 * resto de módulos. **No** contiene lógica de negocio: consume
 * `ScheduleService` y `CHURCH_CONFIG` y delega la presentación en componentes
 * reutilizables (`app-hero-carousel`, `app-page-section`).
 */
@Component({
    selector: 'app-home',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        RouterLink,
        TranslatePipe,
        CardCarouselComponent,
        HeroCarouselComponent,
        IconComponent,
        FamilyPhotoComponent,
        ContestTeaserComponent,
        ImpreunaTeaserComponent,
        FaqTeaserComponent,
        BibleWeekComponent,
        WeekScheduleComponent,
        StreamExtrasComponent,
    ],
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss'
})
export class HomeComponent {
  protected readonly config = inject(CHURCH_CONFIG);
  protected readonly schedule = inject(ScheduleService);
  protected readonly announcements = inject(AnnouncementsService);
  /** Sólo para saber si hay semana de lectura (la franja `app-bible-week` va diferida). */
  protected readonly bible = inject(BibleReadingService);
  private readonly translate = inject(TranslateService);
  private readonly language = inject(LanguageService);
  private readonly clock = inject(ClockService);
  private readonly calendar = inject(CalendarService);

  /**
   * Estado del culto que anuncia la portada, con la hora a la vista:
   *  - `now`: está en marcha (de la hora anunciada a dos horas después).
   *  - `today`: es hoy y aún no ha empezado; lleva la cuenta atrás.
   *  - `later`: otro día. También cuando el de hoy ya terminó: anunciar un
   *    culto que acabó hace una hora no le sirve a nadie, se pasa al siguiente.
   * Se recalcula con el reloj compartido (cada minuto), sin temporizador propio.
   */
  protected readonly heroNext = computed<HeroNext | null>(() => {
    const today = this.schedule.todayProgram();
    if (today) {
      const ahora = new Date(this.clock.now());
      const minuto = ahora.getHours() * 60 + ahora.getMinutes();
      const inicios = [...today.time.matchAll(/(\d{1,2}):(\d{2})/g)].map(
        (m) => Number(m[1]) * 60 + Number(m[2]),
      );
      if (inicios.some((i) => minuto >= i && minuto < i + HERO_NOW_WINDOW_MIN)) {
        return { program: today, state: 'now', inLabel: null };
      }
      const siguiente = inicios.find((i) => i > minuto);
      if (siguiente !== undefined) {
        return { program: today, state: 'today', inLabel: formatIn(siguiente - minuto) };
      }
    }
    const program =
      this.schedule.weeklyProgram().find((p) => p.id !== today?.id) ?? today ?? null;
    return program ? { program, state: 'later', inLabel: null } : null;
  });

  /** Rutas usadas en la plantilla — nunca literales sueltos. */
  protected readonly links = {
    about: `/${APP_PATHS.about}`,
    credo: `/${APP_PATHS.credo}`,
    leadership: `/${APP_PATHS.leadership}`,
    media: `/${APP_PATHS.media}`,
    announcements: `/${APP_PATHS.announcements}`,
    weekly: blockPath('weekly'),
    upcoming: blockPath('upcoming'),
    gallery: blockPath('gallery'),
    streams: blockPath('streams'),
    socials: blockPath('socials'),
    location: blockPath('location'),
    familyPrayer: `/${APP_PATHS.familyPrayer}`,
  } as const;

  protected readonly prayer = inject(FamilyPrayerService);

  /**
   * Familias por las que se ora esta semana (sección de la portada, sólo si
   * hay semana vigente). Mismo dato que la página y el menú.
   */
  protected readonly prayerWeek = this.prayer.current;

  /**
   * Motivo de oración en una frase para la tarjeta: el primer párrafo del
   * mensaje o, si la familia sólo dejó un versículo, el versículo. Si el
   * mensaje es sólo la entrada de una lista («Dorința noastră este ca:»),
   * va con el primer deseo. La ficha completa está a un clic.
   */
  protected prayerExcerpt(family: PrayerFamilyView): string {
    const first = family.message[0];
    if (first?.endsWith(':') && family.wishes.length > 0) {
      return `${first} ${family.wishes[0]}`;
    }
    return first ?? family.wishes[0] ?? family.verses[0]?.text ?? '';
  }

  /** Primeros ministerios a modo de aperitivo de la página de liderazgo. */
  protected readonly featuredMinistries = computed(() =>
    this.config.ministries.slice(0, 6),
  );

  /**
   * Las tarjetas del **tablero de portada** («Ce urmează»): **sólo eventos**,
   * una por evento futuro, en orden cronológico.
   *
   * Hasta el 12/11/2026 también iban aquí el programa semanal y la lectura
   * bíblica (tarjetas de datos). Salieron a petición del usuario porque ya
   * tienen su sitio fijo justo encima, a la vista y sin deslizar: el
   * programa en «Când ne întâlnim» (y la cuenta atrás en el hero), la lectura
   * en su franja propia (`app-bible-week`) y las semanas de oración, que la
   * tarjeta del programa enseñaba como «Toată săptămâna», en la franja de
   * avisos. El carrusel queda para lo que de verdad es un carrusel: elementos
   * equivalentes que no caben (docs/ai/48-carousel-cards.md).
   *
   * Se construyen aquí y no en la plantilla a propósito: con un modelo común
   * la plantilla es un único bucle.
   */
  protected readonly boardCards = computed<readonly BoardCard[]>(() => {
    // Se lee el idioma activo para que el cálculo se rehaga al cambiarlo: los
    // textos de aquí se resuelven con `instant`, que por sí solo no reacciona.
    this.language.current();
    // Un evento, una tarjeta: no un carrusel dentro de otro —dos zonas de
    // deslizamiento anidadas se pelean por el gesto y son un problema de
    // accesibilidad—, sino una tarjeta por elemento real, cada una con su tono.
    return this.eventCards();
  });

  private eventCards(): readonly BoardCard[] {
    // Todos los eventos futuros, en orden cronológico. Con cartel, manda el
    // cartel; sin cartel, tarjeta de datos (título, fecha, hora, quién):
    // nunca una foto de archivo, que haría creer que es de ese evento
    // (decisión del usuario, 08/11/2026).
    return this.schedule.upcomingEvents().map((evento, indice) => {
      const tone = TONOS_EVENTO[indice % TONOS_EVENTO.length];
      // La cuenta atrás encabeza el pie y la fecha va en la insignia: así no
      // se repite el dato y «3 zile rămase» no tiene que caber en 32 px.
      const datos = [this.daysLeftLabel(evento), evento.time, evento.preacher ?? null].filter(
        Boolean,
      );
      const agenda: BoardAgendaRow[] = evento.poster
        ? []
        : [
            {
              id: 'date',
              when: this.schedule.formatWeekdayShort(evento.date).replace('.', ''),
              what: this.schedule.formatEventDateShort(evento.date),
              time: evento.time,
            },
            ...(evento.preacher
              ? [{ id: 'preacher', when: this.translate.instant('upcoming.preacher'), what: evento.preacher, time: '' }]
              : []),
            ...(evento.worshipLead
              ? [{ id: 'worship', when: this.translate.instant('upcoming.worship'), what: evento.worshipLead, time: '' }]
              : []),
          ];
      return {
        id: `event-${evento.id}`,
        cover: evento.poster ? ('poster' as const) : ('data' as const),
        // Marca de agua de la tarjeta de datos: calendario, sobrio (el
        // destello parecía infantil, 13/11/2026).
        icon: 'calendar' as const,
        tone,
        poster: evento.poster ?? '',
        thumb: '',
        image: '',
        titleKey: 'nav.upcoming',
        link: this.links.upcoming,
        badge: evento.isToday
          ? this.translate.instant('upcoming.today')
          : this.schedule.formatEventDateShort(evento.date),
        pulse: evento.isToday,
        headline: evento.title,
        description: evento.description,
        meta: datos.join(' · '),
        progress: Math.min(1, Math.max(0.04, 1 - evento.daysLeft / DIAS_CUENTA_ATRAS)),
        event: evento,
        date: {
          ...this.schedule.formatDayParts(evento.date),
          weekday: this.schedule.formatWeekdayLong(evento.date),
        },
        agendaKey: 'home.board.event_details',
        agenda,
      };
    });
  }

  /**
   * Franja de avisos: los anuncios vigentes, arriba del todo.
   *
   * Por qué salen del carrusel y suben aquí: un anuncio es lo único de la
   * portada con **fecha de caducidad**. Lo demás (el programa, el plan de
   * lectura) sigue ahí la semana que viene; un aviso o se ve hoy o no sirve.
   * Dentro del carrusel se podía pasar de largo sin verlo.
   *
   * Todos los vigentes: la franja es un carrusel (dos a la vista) que avanza
   * solo cuando hay más de los que caben, así que no hace falta recortar.
   */
  protected readonly noticeItems = computed<readonly NoticeRow[]>(() =>
    this.announcements
      .active()
      .map((aviso) => {
        const fecha = aviso.date ? this.schedule.formatDayParts(aviso.date) : null;
        // Un solo dato bajo el título: cuándo y dónde (lo que se viene a
        // buscar) o, si el aviso no tiene hora ni lugar, su resumen. Antes
        // iban los dos en columnas y los tres textos salían cortados.
        const when = [aviso.time ?? null, aviso.place ?? null].filter(Boolean).join(' · ');
        return {
          id: aviso.id,
          day: fecha?.day ?? '',
          month: fecha?.month ?? '',
          title: aviso.title,
          detail: when || aviso.lead,
          isWhen: when !== '',
        };
      }),
  );

  /**
   * Carteles que no han podido cargarse. Mientras el fichero no esté en
   * `assets/posters/`, la tarjeta cae a su portada de foto en vez de enseñar
   * una imagen rota. Vale para el hueco de ahora y para una ruta mal escrita
   * mañana: un cartel que falta nunca debe estropear la portada.
   */
  private readonly postersCaidos = signal<ReadonlySet<string>>(new Set());

  /** Portada real de una tarjeta, ya descontados los carteles que fallaron. */
  protected coverFor(card: BoardCard): BoardCard['cover'] {
    if (card.cover !== 'poster') return card.cover;
    // Cartel roto: tarjeta de datos, nunca una foto que no es del evento.
    return this.postersCaidos().has(card.id) ? 'data' : 'poster';
  }

  /** «Calendar» del panel del cartel: el evento como `.ics`. */
  protected addToCalendar(card: BoardCard): void {
    if (card.event) this.calendar.downloadEvent(card.event);
  }

  protected onPosterError(card: BoardCard): void {
    this.postersCaidos.update((previos) => new Set(previos).add(card.id));
  }

  /** «Hoy» o «faltan N días», que es como se mide un evento próximo. */
  private daysLeftLabel(event: { readonly isToday: boolean; readonly daysLeft: number }): string {
    if (event.isToday) return this.translate.instant('upcoming.today');
    const unit = withPlural('upcoming.days_left', pluralRules(this.language.current()), event.daysLeft);
    return `${event.daysLeft} ${this.translate.instant(unit)}`;
  }

  /** Próximo evento (o `null` si no queda ninguno). */
  protected readonly nextEvent = computed(() => this.schedule.upcomingEvents()[0] ?? null);

  /** Años de historia de la congregación, calculados en tiempo real. */
  protected readonly years = computed(
    () => yearsSince(this.config.foundedYear, this.config.anniversary, new Date(this.clock.now())),
  );

  // ====================================================================
  // Emisiones del canal
  //
  // Dos bloques distintos con dos vidas distintas, y por eso van en dos
  // sitios distintos de la página:
  //
  //  · **El directo** caduca en horas. Es lo más perecedero de toda la web
  //    —más que un aviso, que dura días— así que va en una franja pegada al
  //    hero, por delante de los avisos, y sólo existe mientras se emite.
  //  · **Las últimas emisiones** no caducan. Van detrás de «quiénes somos»,
  //    porque responden en imágenes a lo que ese bloque cuenta en prosa:
  //    cómo es un culto aquí. Además rompen el ritmo entre un bloque de
  //    texto y uno de cifras.
  //
  // Todo el sondeo (JSON estático + comprobación directa del directo cada
  // dos minutos) vive en `YouTubeService`; aquí sólo se pinta.
  // ====================================================================

  private readonly youtube = inject(YouTubeService);

  /** El directo, si lo hay ahora mismo. */
  protected readonly liveStream = this.youtube.liveStream;

  /** Miniatura en 16:9 real y su respaldo. Ver `core/youtube-thumb.ts`. */
  protected readonly thumb = youtubeThumb;
  protected readonly onThumbError = youtubeThumbFallback;

  /** El directo, ya partido, para la franja. */
  protected readonly liveParts = computed(() => {
    const live = this.liveStream();
    return live ? partirTitulo(live.title) : null;
  });

  /**
   * Las últimas emisiones, con el título ya partido.
   *
   * Cinco: es lo que llena la fila a 1512 px sin que las miniaturas bajen de
   * los ~190 px en que un fotograma todavía se reconoce. El resto está en su
   * sección, a un clic.
   */
  protected readonly broadcasts = computed<readonly BroadcastCard[]>(() =>
    // Un directo partido en dos es **una** tarjeta con sus partes (`core/youtube-parts.ts`).
    this.youtube.recentGroups().slice(0, MAX_EMISIONES).map((group) => {
      const partes = partirTitulo(group.title);
      return {
        id: group.id,
        url: group.url,
        thumb: youtubeThumb(group.thumbnail),
        tipo: partes.tipo,
        titulo: partes.titulo,
        meta: partes.meta,
        parts: group.parts.length > 1 ? group.parts.length : 0,
        group,
      } satisfies BroadcastCard;
    }),
  );

  constructor() {
    /*
     * Modo **ligero**: la portada se sirve sólo del JSON estático (el CDN de
     * GitHub), así que **no gasta ni una unidad** de la cuota de la API de
     * YouTube.
     *
     * Es la página con más visitas y la que la gente deja abierta: con el
     * sondeo directo puesto aquí, cien personas con la web abierta durante un
     * culto se comían 6.000 de las 10.000 unidades diarias, y se quedaba sin
     * cuota justo el domingo por la mañana.
     *
     * La tira de emisiones sale igual —viene en ese mismo JSON— y el aviso de
     * directo también, con el retraso del JSON. La detección al minuto se
     * reserva para la página de transmisiones, que es donde importa.
     */
    this.youtube.start('ligero');
  }
}
