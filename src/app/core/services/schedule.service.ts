import { Injectable, computed, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CHURCH_CONFIG, UpcomingEvent, WeeklyProgram } from '../church.config';
import { DAY_MS, parseIsoDate, startOfDay } from '../util/iso-date';
import { MonthlyRule, monthlyOccurrence, nextMonthlyDates } from '../util/recurrence';
import { ClockService } from './clock.service';
import { dateTimeFormat } from '../util/date-format';

/** Valor de orden usado cuando una hora no se puede interpretar: va al final. */
const UNPARSEABLE_TIME_ORDER = 24 * 60;

/**
 * La ventana de culto abre 15 minutos antes de la hora anunciada: la
 * retransmisión se enciende antes de que empiece el servicio.
 */
const MINUTOS_ANTES = 15;

/**
 * Y dura dos horas, que es lo que dura un culto con holgura. Pasadas, si la
 * emisión sigue, el JSON estático la recoge igual: lo que se pierde es
 * inmediatez, no la detección.
 */
const MINUTOS_VENTANA = 120;

/** `YYYY-MM-DD` de una fecha en hora **local** (no UTC: los cultos son de aquí). */
function isoDeFecha(f: Date): string {
  const mes = String(f.getMonth() + 1).padStart(2, '0');
  const dia = String(f.getDate()).padStart(2, '0');
  return `${f.getFullYear()}-${mes}-${dia}`;
}

/**
 * Evento futuro enriquecido con los metadatos que necesita la vista.
 */
export interface UpcomingEventView extends UpcomingEvent {
  /** Días naturales que faltan (0 = hoy). */
  readonly daysLeft: number;
  readonly isToday: boolean;
  readonly isPast: boolean;
  /**
   * Generado de una regla mensual del programa (Cina Domnului, Seară de
   * tineret): el programa semanal ya lo dice en su día, así que no se cuelga
   * de la semana (`eventsByDate`).
   */
  readonly auto?: boolean;
}

/** Una sesión concreta (una hora) de un culto en una fecha. */
export interface WeeklySessionView {
  readonly time: string;
  readonly title: string;
  /** Es la excepción mensual (Cina Domnului el primer domingo…). */
  readonly special: boolean;
  /**
   * Eventos (evenimente) que caen a esta hora ese día: se pintan en la línea
   * de la sesión, sin repetir la hora. Sólo en `week()`.
   */
  readonly events?: readonly UpcomingEventView[];
}

/**
 * La regla mensual de un culto, para anunciarla los días en que **no** toca:
 * «Prima duminică din lună · 6 dec.: 10:00 Cina Domnului, 18:00 Seară de
 * tineret». Así se sabe de un vistazo cualquier semana del mes.
 */
export interface MonthlyNoteView {
  readonly rule: MonthlyRule;
  /** `YYYY-MM-DD` de la próxima vez que toca. */
  readonly iso: string;
  readonly sessions: readonly { readonly time: string; readonly title: string }[];
}

/** Un culto del programa semanal con sus horas ya separadas («10:00 & 18:00» → dos). */
export interface WeeklyServiceView {
  readonly id: string;
  /** Título de ese día: el de siempre o, si cambia, los de sus sesiones («A · B»). */
  readonly title: string;
  readonly description: string;
  readonly times: readonly string[];
  /** Una por hora, con su título de ese día. */
  readonly sessions: readonly WeeklySessionView[];
  /** Ese día alguna sesión es la excepción mensual. */
  readonly special: boolean;
  /** La regla que se cumple ese día (para rotularlo), o `null`. */
  readonly specialRule: MonthlyRule | null;
  /** La regla mensual, cuando ese día no toca (para anunciarla). */
  readonly monthlyNote: MonthlyNoteView | null;
  /** Alguna sesión lleva eventos: se pinta sesión a sesión. Sólo en `week()`. */
  readonly merged?: boolean;
  /** Lo ocupa un evento que sustituye al programa del día (`replacesProgram`). */
  readonly replaced?: boolean;
  /**
   * Título del culto como contexto («Închinare și învățătură») cuando todas
   * sus sesiones las ocupan eventos y si no no se leería. Sólo en `week()`.
   */
  readonly contextTitle?: string | null;
}

/**
 * Un día de la semana en curso (lunes → domingo), con o sin cultos. Los días
 * sin programa también existen: la semana se lee como un calendario, y un
 * hueco visible («sábado: sin culto») informa tanto como una fila.
 */
export interface WeekDayView {
  readonly day: WeekDayIndex;
  /** `YYYY-MM-DD` local de ese día en la semana actual. */
  readonly iso: string;
  readonly isToday: boolean;
  readonly isPast: boolean;
  readonly services: readonly WeeklyServiceView[];
  /** Eventos de ese día que no caen a la hora de un culto (o sin hora). */
  readonly events: readonly UpcomingEventView[];
}

/** El culto que toca destacar: el que está en curso o, si no, el siguiente. */
export interface NextServiceView {
  readonly service: WeeklyServiceView;
  readonly day: WeekDayIndex;
  /** Hora concreta de esta sesión (de un domingo con dos, la que toca). */
  readonly time: string;
  /** Minutos que faltan para empezar (negativo: minutos desde que empezó). */
  readonly minutesUntil: number;
  /** Dentro de la ventana del culto (desde la hora anunciada hasta +2 h). */
  readonly isLive: boolean;
  /** Días naturales hasta ese culto (0 = hoy, 1 = mañana…). */
  readonly daysAway: number;
  /** `YYYY-MM-DD` local del día de esa sesión. */
  readonly iso: string;
}

type WeekDayIndex = WeeklyProgram['day'];

/**
 * Única fuente de verdad para los datos temporales de la iglesia:
 * programa semanal reordenado y eventos futuros con contadores.
 *
 * Extraído de `HomeComponent` para que:
 *  - los bloques de presentación lo consuman sin duplicar lógica,
 *  - `PresentationBlocksService` pueda decidir automáticamente si el bloque
 *    "Evenimente viitoare" tiene contenido que mostrar,
 *  - sea testeable de forma aislada.
 */
@Injectable({ providedIn: 'root' })
export class ScheduleService {
  private readonly config = inject(CHURCH_CONFIG);
  private readonly clock = inject(ClockService);
  private readonly translate = inject(TranslateService);

  /** Día de la semana actual (0=Domingo … 6=Sábado). */
  readonly currentWeekDay = computed<number>(() => new Date(this.clock.now()).getDay());

  /**
   * Programa semanal rotado para que el primer elemento sea el de hoy.
   * Así la proyección siempre empieza por lo que ocurre hoy.
   */
  readonly weeklyProgram = computed<readonly WeeklyProgram[]>(() => {
    const today = startOfDay(new Date(this.clock.now()));
    // Cada culto con el título de su próxima fecha: el primer domingo del
    // mes, «Cina Domnului · Seară de tineret» en vez de «Închinare și
    // învățătură». Quien lea `title` (portada, proyección, menú) ya lo dice.
    return Array.from({ length: 7 }, (_, offset) => {
      const date = new Date(today);
      date.setDate(today.getDate() + offset);
      return this.programOn(date).map((p) => resolveOn(p, date));
    }).flat();
  });

  /** ¿Ese día un evento ocupa el lugar del programa de siempre? */
  isReplaced(iso: string): boolean {
    return this.config.upcomingEvents.some((ev) => ev.replacesProgram && ev.date === iso);
  }

  /**
   * Los cultos de una fecha: los del programa semanal o, si ese día un evento
   * los sustituye (`replacesProgram`), el evento con su hora y su título. Con
   * el id del evento, para que nadie lo tome por el culto de siempre (el
   * viernes de Navidad no hay reunión de tineret).
   */
  private programOn(date: Date): readonly WeeklyProgram[] {
    const usual = this.config.weeklyProgram.filter((p) => p.day === date.getDay());
    if (!usual.length) return usual;
    const iso = isoDeFecha(date);
    const special = this.config.upcomingEvents.filter((ev) => ev.replacesProgram && ev.date === iso);
    if (!special.length) return usual;
    const { day, dayLabel } = usual[0];
    return special.map(({ id, time, title }) => ({ id, day, dayLabel, time, title, description: '' }));
  }

  /** Servicio de hoy, si existe (para el badge "HOY"), con el título de hoy. */
  readonly todayProgram = computed<WeeklyProgram | null>(
    () => this.weeklyProgram().find((p) => p.day === this.currentWeekDay()) ?? null,
  );

  /**
   * El servicio que toca anunciar en portada: el de hoy si lo hay y, si no,
   * el del siguiente día que tenga culto.
   *
   * Anunciar «hoy no hay culto» y nada más era un callejón sin salida: quien
   * entra un martes quiere saber cuándo es el próximo, no que hoy no toca.
   * Quien consulta el rótulo para saber cuál de los dos casos está viendo
   * tiene `todayProgram()`, que sigue siendo la respuesta a «¿hay hoy?».
   *
   * Sale de `nextService`, el mismo cálculo que la portada y la página de
   * invitados: con el de hoy ya terminado, el que se anuncia es el siguiente.
   * Sólo es `null` si no hay ningún servicio configurado.
   */
  readonly featuredProgram = computed<WeeklyProgram | null>(() => {
    const next = this.nextService();
    if (!next) return null;
    const sameDay = this.weeklyProgram().filter((p) => p.day === next.day);
    return sameDay.find((p) => p.id === next.service.id) ?? sameDay[0] ?? null;
  });

  /**
   * La semana en curso como calendario: siete días de lunes a domingo (la
   * semana empieza el lunes en ro y es), cada uno con su fecha y sus cultos.
   * Sale de los datos, no del marcado: si mañana hay culto el sábado, basta
   * con añadirlo a `weeklyProgram`.
   */
  readonly week = computed<readonly WeekDayView[]>(() => {
    const today = startOfDay(new Date(this.clock.now()));
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const day = date.getDay() as WeekDayIndex;
      const iso = isoDeFecha(date);
      const replaced = this.isReplaced(iso);
      const services = this.programOn(date).map((p) => ({ ...toServiceView(p, date), replaced }));
      const merged = mergeEvents(services, this.eventsByDate().get(iso) ?? []);
      return {
        day,
        iso,
        isToday: date.getTime() === today.getTime(),
        isPast: date.getTime() < today.getTime(),
        services: merged.services,
        events: merged.loose,
      };
    });
  });

  /**
   * El culto en curso o, si no hay ninguno, el siguiente (hasta siete días
   * vista). Cada hora de un día con varias («10:00 & 18:00») es una sesión
   * propia: el domingo a mediodía el siguiente es el de las 18:00.
   */
  readonly nextService = computed<NextServiceView | null>(() => {
    const now = this.clock.now();
    const today = startOfDay(new Date(now));

    for (let offset = 0; offset <= 7; offset++) {
      const date = new Date(today);
      date.setDate(today.getDate() + offset);
      const day = date.getDay() as WeekDayIndex;

      const sessions = this.programOn(date)
        .flatMap((p) => {
          const view = toServiceView(p, date);
          // La sesión lleva su propio título: el primer domingo a las 10:00
          // es «Cina Domnului», no «Cina Domnului · Seară de tineret».
          return view.sessions.map((session) => ({
            view: { ...view, title: session.title },
            time: session.time,
            // Con la hora del reloj, no sumando minutos desde medianoche: los
            // dos domingos del cambio de hora el día no tiene 24 h.
            start: new Date(date).setHours(0, parseTimeToMinutes(session.time)),
          }));
        })
        .filter((s) => now < s.start + MINUTOS_VENTANA * 60_000)
        .sort((a, b) => a.start - b.start);

      const first = sessions[0];
      if (first) {
        const minutesUntil = Math.ceil((first.start - now) / 60_000);
        return {
          service: first.view,
          day,
          time: first.time,
          minutesUntil,
          isLive: minutesUntil <= 0,
          daysAway: offset,
          iso: isoDeFecha(date),
        };
      }
    }
    return null;
  });

  /**
   * Minutos de comienzo de **todo lo que hoy reúne a la iglesia**: los cultos
   * del programa semanal que caen hoy y los eventos con fecha de hoy.
   *
   * Los dos orígenes y no sólo el programa: así, anotar un evento un sábado
   * —o cualquier otro día— basta para que la app lo trate como lo que es, sin
   * tocar código. «Cuando se indique» es, literalmente, añadir el evento.
   */
  private readonly comienzosDeHoy = computed<readonly number[]>(() => {
    const ahora = new Date(this.clock.now());
    const hoyIso = isoDeFecha(ahora);

    const delPrograma = this.programOn(ahora).flatMap((p) => parseAllTimesToMinutes(p.time));

    const deEventos = this.config.upcomingEvents
      .filter((e) => e.date === hoyIso)
      .flatMap((e) => parseAllTimesToMinutes(e.time));

    return [...new Set([...delPrograma, ...deEventos])].sort((a, b) => a - b);
  });

  /**
   * Horas de comienzo de hoy (minutos desde medianoche, ordenadas): las del
   * programa semanal y las de los eventos con fecha de hoy. Fuente de la
   * cuenta atrás de la proyección (`ServiceCountdownService`).
   */
  readonly todayStarts = this.comienzosDeHoy;

  /**
   * ¿Estamos ahora dentro de una ventana de culto o evento?
   *
   * Abre `MINUTOS_ANTES` antes de la hora anunciada —la retransmisión se
   * enciende un poco antes— y dura `MINUTOS_VENTANA`.
   *
   * Lo consume `YouTubeService` para dos cosas: apretar el ritmo justo cuando
   * puede haber directo y, sobre todo, **no llamar a la API el resto del
   * día**, que es lo que de verdad protege la cuota.
   */
  readonly enVentanaDeCulto = computed<boolean>(() => {
    const ahora = new Date(this.clock.now());
    const minutoActual = ahora.getHours() * 60 + ahora.getMinutes();
    return this.comienzosDeHoy().some(
      (inicio) =>
        minutoActual >= inicio - MINUTOS_ANTES && minutoActual < inicio + MINUTOS_VENTANA,
    );
  });

  /**
   * Eventos de las reglas mensuales del programa (primer domingo: Cina
   * Domnului, Seară de tineret): **la próxima vez que toca**, generado. Así
   * siempre está el siguiente en «Evenimente viitoare» sin cargarlo a mano.
   * Si ya hay un evento manual ese día a esa hora (con predicador, cartel…),
   * manda el manual.
   */
  private readonly monthlyEvents = computed<readonly UpcomingEvent[]>(() => {
    const today = new Date(this.clock.now());
    const manual = new Set(this.config.upcomingEvents.map((ev) => `${ev.date} ${ev.time}`));
    return this.config.weeklyProgram.flatMap((p) =>
      (p.monthly ?? []).flatMap((m) => {
        const [date] = nextMonthlyDates(m.rule, today, 1);
        if (!date || manual.has(`${date} ${m.time}`) || this.isReplaced(date)) return [];
        return [
          {
            id: `auto_${p.id}_${m.time.replace(':', '')}`,
            departments: m.departments,
            date,
            time: m.time,
            title: m.title,
            description: '',
            verse: '',
            preacher: '',
            worshipLead: '',
          },
        ];
      }),
    );
  });

  /** Todos los eventos (configuración + generados) con sus días respecto a hoy. */
  private readonly eventViews = computed<readonly UpcomingEventView[]>(() => {
    const today = startOfDay(new Date(this.clock.now()));
    const auto = new Set(this.monthlyEvents().map((ev) => ev.id));
    return [...this.config.upcomingEvents, ...this.monthlyEvents()].map<UpcomingEventView>((ev) => {
      const eventDay = startOfDay(parseIsoDate(ev.date));
      const daysLeft = Math.round((eventDay.getTime() - today.getTime()) / DAY_MS);
      return {
        ...ev,
        daysLeft,
        isToday: daysLeft === 0,
        isPast: daysLeft < 0,
        auto: auto.has(ev.id),
      };
    });
  });

  /**
   * Eventos futuros: descarta los pasados y ordena por día y hora de inicio.
   */
  readonly upcomingEvents = computed<readonly UpcomingEventView[]>(() =>
    this.eventViews()
      .filter((ev) => !ev.isPast)
      .sort((a, b) =>
        a.daysLeft !== b.daysLeft
          ? a.daysLeft - b.daysLeft
          : parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time),
      ),
  );

  /**
   * Histórico: los eventos ya celebrados, del más reciente al más antiguo.
   * Sólo la web los enseña (desplegable «Evenimente trecute»).
   */
  readonly pastEvents = computed<readonly UpcomingEventView[]>(() =>
    this.eventViews()
      .filter((ev) => ev.isPast)
      .sort((a, b) =>
        a.daysLeft !== b.daysLeft
          ? b.daysLeft - a.daysLeft
          : parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time),
      ),
  );

  /**
   * Eventos por fecha (`YYYY-MM-DD`), pasados incluidos, ordenados por hora.
   * Para anotar los días del programa semanal.
   */
  readonly eventsByDate = computed<ReadonlyMap<string, readonly UpcomingEventView[]>>(() => {
    const map = new Map<string, UpcomingEventView[]>();
    for (const ev of this.eventViews()) {
      // Los generados de la regla mensual ya los dice el programa en su día.
      if (ev.auto) continue;
      const list = map.get(ev.date);
      if (list) list.push(ev);
      else map.set(ev.date, [ev]);
    }
    for (const list of map.values()) {
      list.sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time));
    }
    return map;
  });

  /** `true` si queda al menos un evento futuro por celebrar. */
  readonly hasUpcomingEvents = computed<boolean>(() => this.upcomingEvents().length > 0);

  /** Fecha larga localizada (ej: "domingo, 21 de junio de 2026"). */
  formatEventDate(iso: string): string {
    const lang = this.translate.getCurrentLang() ?? this.translate.getFallbackLang() ?? 'ro';
    try {
      return dateTimeFormat(lang, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(parseIsoDate(iso));
    } catch {
      return iso;
    }
  }

  /**
   * Día y mes por separado (ej: `{ day: '26', month: 'SEP' }`), para las
   * pastillas de fecha: el número grande y el mes debajo en versalitas se
   * alinean entre filas y se leen antes que una fecha corrida.
   */
  formatDayParts(iso: string): { readonly day: string; readonly month: string } {
    const lang = this.translate.getCurrentLang() ?? this.translate.getFallbackLang() ?? 'ro';
    try {
      const fecha = parseIsoDate(iso);
      const mes = dateTimeFormat(lang, { month: 'short' })
        .format(fecha)
        .replace('.', '')
        .toUpperCase();
      return { day: dateTimeFormat(lang, { day: 'numeric' }).format(fecha), month: mes };
    } catch {
      return { day: '', month: '' };
    }
  }

  /**
   * Día de la semana abreviado (ej: «lun»). Para listas donde lo que sitúa al
   * lector no es la fecha sino el día: un plan de lectura se sigue por «hoy es
   * miércoles», no por «hoy es 24».
   */
  formatWeekdayShort(iso: string): string {
    const lang = this.translate.getCurrentLang() ?? this.translate.getFallbackLang() ?? 'ro';
    try {
      return dateTimeFormat(lang, { weekday: 'short' }).format(parseIsoDate(iso));
    } catch {
      return iso;
    }
  }

  /**
   * Día de la semana completo (ej: «marți»). Para rótulos que conviven con
   * los del programa semanal, que escriben el día entero: «MARȚI · 20:30» al
   * lado de «MAR. · CITIREA BIBLIEI» parecían dos sistemas distintos.
   */
  formatWeekdayLong(iso: string): string {
    const lang = this.translate.getCurrentLang() ?? this.translate.getFallbackLang() ?? 'ro';
    try {
      return dateTimeFormat(lang, { weekday: 'long' }).format(parseIsoDate(iso));
    } catch {
      return iso;
    }
  }

  /**
   * Nombre del día de un culto en el idioma de la web («Joi», «Jueves»). El
   * `dayLabel` de los datos está siempre en rumano: es el de la proyección.
   */
  dayName(day: number): string {
    const lang = this.translate.getCurrentLang() ?? this.translate.getFallbackLang() ?? 'ro';
    // El 1/11/2026 es domingo: sumando el día de la semana sale su nombre.
    const name = dateTimeFormat(lang, { weekday: 'long' }).format(new Date(2026, 10, 1 + day));
    return name.charAt(0).toLocaleUpperCase(lang) + name.slice(1);
  }

  /** Horas de siempre de un día de la semana, en prosa: «10:00 și 18:00». Vacío si no hay culto. */
  usualTime(day: number): string {
    const time = this.config.weeklyProgram.find((p) => p.day === day)?.time ?? '';
    return time.replace('&', this.translate.getCurrentLang() === 'es' ? 'y' : 'și');
  }

  /** Un día o un tramo de la semana: «Miercuri», «Luni – Vineri». */
  dayRange(from: number, to?: number): string {
    return to === undefined ? this.dayName(from) : `${this.dayName(from)} – ${this.dayName(to)}`;
  }

  /**
   * Fecha corta localizada (ej: «26 sept.»). Para listas de columna estrecha,
   * donde la fecha larga se come el ancho del título y lo deja truncado a
   * tres letras: ahí el dato que importa es el título, y la fecha sólo tiene
   * que situarlo. El año se omite a propósito — en una lista de «próximos»
   * siempre es el actual o el siguiente.
   */
  formatEventDateShort(iso: string): string {
    const lang = this.translate.getCurrentLang() ?? this.translate.getFallbackLang() ?? 'ro';
    try {
      return dateTimeFormat(lang, { day: 'numeric', month: 'short' }).format(
        parseIsoDate(iso),
      );
    } catch {
      return iso;
    }
  }
}

/** Horas de un culto en el orden en que se escriben («10:00 & 18:00» → dos). */
function splitTimes(time: string): readonly string[] {
  const times = [...time.matchAll(/\d{1,2}:\d{2}/g)].map((m) => m[0]);
  return times.length ? times : [time];
}

/** Sesiones de un culto en una fecha, con la excepción mensual aplicada. */
function sessionsOn(p: WeeklyProgram, date: Date): readonly WeeklySessionView[] {
  const hoy = monthlyOn(p, date);
  return splitTimes(p.time).map((time) => {
    const special = hoy.find((m) => m.time === time);
    return { time, title: special?.title ?? p.title, special: !!special };
  });
}

/** Las excepciones mensuales del culto que se cumplen en esa fecha. */
function monthlyOn(p: WeeklyProgram, date: Date): NonNullable<WeeklyProgram['monthly']> {
  const day = startOfDay(date).getTime();
  return (p.monthly ?? []).filter(
    (m) => monthlyOccurrence(m.rule, date.getFullYear(), date.getMonth()).getTime() === day,
  );
}

/** Títulos distintos de las sesiones, en orden: «A» o «A · B». */
/** Horas de un evento («10:00 & 18:00» → dos); vacío si no tiene. */
function eventTimes(ev: UpcomingEventView): string[] {
  return [...ev.time.matchAll(/\d{1,2}:\d{2}/g)].map((m) => m[0].padStart(5, '0'));
}

/**
 * Cuelga cada evento del día de la sesión a cuya hora cae, para no repetir la
 * hora (el chip del culto ya la dice). Un evento con varias horas va en cada
 * una; si alguna no es de culto, o no tiene hora, va suelto con su hora.
 */
function mergeEvents(
  services: readonly WeeklyServiceView[],
  events: readonly UpcomingEventView[],
): { services: readonly WeeklyServiceView[]; loose: readonly UpcomingEventView[] } {
  const sessionTimes = new Set(services.flatMap((s) => s.sessions.map((x) => x.time.padStart(5, '0'))));
  const attached = new Map<string, UpcomingEventView[]>();
  const loose: UpcomingEventView[] = [];
  for (const ev of events) {
    const times = eventTimes(ev);
    if (times.length && times.every((t) => sessionTimes.has(t))) {
      for (const t of times) {
        const list = attached.get(t);
        if (list) list.push(ev);
        else attached.set(t, [ev]);
      }
    } else {
      loose.push(ev);
    }
  }
  return {
    loose,
    services: services.map((s) => {
      const sessions = s.sessions.map((x) => ({ ...x, events: attached.get(x.time.padStart(5, '0')) ?? [] }));
      const merged = sessions.some((x) => x.events.length > 0);
      return {
        ...s,
        sessions,
        merged,
        contextTitle:
          merged && !s.special && !s.replaced && sessions.every((x) => x.events.length > 0) ? s.title : null,
      };
    }),
  };
}

function joinTitles(sessions: readonly WeeklySessionView[], fallback: string): string {
  return [...new Set(sessions.map((s) => s.title))].join(' · ') || fallback;
}

/** El culto con el título que tiene en esa fecha. */
function resolveOn(p: WeeklyProgram, date: Date): WeeklyProgram {
  return { ...p, title: joinTitles(sessionsOn(p, date), p.title) };
}

/**
 * La regla mensual de un culto a partir de `date` (la próxima vez que toca),
 * o `null` si no tiene. Si hay varias reglas, la primera: hoy sólo existe la
 * del primer domingo.
 */
function monthlyNoteFrom(p: WeeklyProgram, date: Date): MonthlyNoteView | null {
  const first = p.monthly?.[0];
  if (!first) return null;
  const same = p.monthly!.filter((m) => m.rule.nth === first.rule.nth && m.rule.weekday === first.rule.weekday);
  const [iso] = nextMonthlyDates(first.rule, date, 1);
  return {
    rule: first.rule,
    iso,
    sessions: same.map(({ time, title }) => ({ time, title })),
  };
}

/** Culto del programa en una fecha: horas, sesiones con su título y la regla mensual. */
function toServiceView(p: WeeklyProgram, date: Date): WeeklyServiceView {
  const sessions = sessionsOn(p, date);
  const special = sessions.some((s) => s.special);
  return {
    id: p.id,
    title: joinTitles(sessions, p.title),
    description: p.description,
    times: sessions.map((s) => s.time),
    sessions,
    special,
    specialRule: monthlyOn(p, date)[0]?.rule ?? null,
    monthlyNote: special ? null : monthlyNoteFrom(p, date),
  };
}

/**
 * Todas las horas de comienzo que contiene una cadena de hora.
 *
 * El domingo figura como «10:00 & 18:00»: son **dos** cultos, no uno, y cada
 * uno abre su propia ventana. Devolver sólo la primera dejaría la tarde sin
 * cubrir, que es justo uno de los dos momentos que importan.
 */
function parseAllTimesToMinutes(time: string | undefined): readonly number[] {
  if (!time) return [];
  const minutos: number[] = [];
  for (const m of time.matchAll(/(\d{1,2}):(\d{2})/g)) {
    const h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    if (!Number.isNaN(h) && !Number.isNaN(min)) minutos.push(h * 60 + min);
  }
  return minutos;
}

/** Convierte "10:00" / "18:30" en minutos desde medianoche (para ordenar). */
function parseTimeToMinutes(time: string | undefined): number {
  if (!time) return UNPARSEABLE_TIME_ORDER;
  const match = time.match(/(\d{1,2}):(\d{2})/);
  if (!match) return UNPARSEABLE_TIME_ORDER;
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return UNPARSEABLE_TIME_ORDER;
  return hours * 60 + minutes;
}
