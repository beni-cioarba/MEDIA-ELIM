import { DestroyRef, Injectable, Signal, WritableSignal, computed, inject, signal } from '@angular/core';
import { Announcement, CHURCH_CONFIG } from '../church.config';
import { AnnouncementsService, announcementParts } from './announcements.service';
import { BibleReadingService } from './bible-reading.service';
import { BaptismView, BaptismsService, CandidateView } from './baptisms.service';
import { FamilyPrayerService, PrayerFamilyView, PrayerWeekView } from './family-prayer.service';
import { ClockService } from './clock.service';
import { PrayerCausesService } from './prayer-causes.service';
import { TalentContestService } from './talent-contest.service';
import { toIsoDate } from '../util/iso-date';
import { PresentationDisplayService } from './presentation-display.service';
import { ScheduleService, UpcomingEventView } from './schedule.service';
import { LoggerService } from './logger.service';
import { BlockSources, PRESENTATION_BLOCKS, PresentationBlockId } from '../presentation/blocks';

export type { PresentationBlockId } from '../presentation/blocks';


/** Preferencia manual del operador. `null` ⇒ decide la regla automática. */
export type PresentationBlockOverride = boolean | null;

/** Definición estática de un bloque (orden de proyección incluido). */
export interface PresentationBlockDef {
  readonly id: PresentationBlockId;
  /** Clave i18n del título mostrado en los dots y en el panel de ajustes. */
  readonly titleKey: string;
}

/** Estado resuelto de un bloque, listo para pintar en la UI de ajustes. */
export interface PresentationBlockState extends PresentationBlockDef {
  /** Resultado de la regla automática (¿hay contenido que mostrar?). */
  readonly autoAvailable: boolean;
  /** Preferencia manual guardada (o `null` si está en modo automático). */
  readonly override: PresentationBlockOverride;
  /** `true` cuando nadie ha tocado el interruptor: manda la regla automática. */
  readonly isAuto: boolean;
  /** Decisión final: ¿se proyecta este bloque? */
  readonly enabled: boolean;
}

/** Posición de una diapositiva dentro de un bloque paginado. */
export interface SlidePage {
  readonly index: number;
  readonly total: number;
}

/**
 * Una **diapositiva** del carrusel. Casi siempre coincide con un bloque, pero
 * algunos bloques se expanden en varias:
 *  - `announcements` → una diapositiva por anuncio vigente (y visible).
 *  - `upcoming`      → páginas de hasta `UPCOMING_PER_SLIDE` eventos,
 *                      repartidos por igual (`balancedPages`), para que
 *                      ninguno se corte y cada página tenga su tiempo.
 *  - `families`      → el resumen de la semana y, detrás, una ficha por
 *                      familia (como el PowerPoint del domingo).
 *  - `baptism`       → los candidatos juntos y, detrás, uno por diapositiva.
 */
export interface PresentationSlide {
  /** Clave estable: el id del bloque, `announcements:<id>` o `upcoming:<n>`. */
  readonly key: string;
  readonly block: PresentationBlockId;
  /** Clave i18n del bloque (rótulo de los dots cuando no hay anuncio). */
  readonly titleKey: string;
  /** Sólo en las diapositivas de anuncio. */
  readonly announcement?: Announcement;
  /** Sólo en las páginas de eventos: los eventos de esta página. */
  readonly events?: readonly UpcomingEventView[];
  /** Sólo en bloques paginados. */
  readonly page?: SlidePage;
  /** Sólo en `families`: la semana (resumen y fichas). */
  readonly prayerWeek?: PrayerWeekView;
  /** Sólo en las fichas de `families`: la familia de la diapositiva. */
  readonly family?: PrayerFamilyView;
  /**
   * Ficha de una familia de una **semana anterior**, añadida a mano para
   * hoy (ver `PresentationBlocksService.setPastFamilyShown`).
   */
  readonly pastFamily?: boolean;
  /**
   * Ficha de una familia de la **semana siguiente**, añadida a mano para hoy
   * (ver `PresentationBlocksService.setNextFamilyShown`).
   */
  readonly nextFamily?: boolean;
  /** Sólo en `baptism`: el botez que se presenta. */
  readonly baptism?: BaptismView;
  /** Sólo en las diapositivas de un candidato: el candidato. */
  readonly candidate?: CandidateView;
  /** Sólo en el resumen de `baptism`: todos sus candidatos, con retrato. */
  readonly candidates?: readonly CandidateView[];
  /**
   * Diapositiva de **otro botez** (uno anterior o uno siguiente al que toca),
   * añadida a mano para hoy (ver `PresentationBlocksService.setOtherCandidateShown`).
   */
  readonly otherBaptism?: OtherBaptismKind;
}

/** Botez distinto del que toca presentar: uno ya celebrado o uno por venir. */
export type OtherBaptismKind = 'past' | 'next';

/** Un elemento elegible de otro botez: sus candidatos juntos o uno. */
export interface OtherBaptismItem {
  /** `<fecha>/<candidato>` o `<fecha>/summary` (ver `otherCandidateId`). */
  readonly id: string;
  /** `null` ⇒ los candidatos juntos. */
  readonly candidate: CandidateView | null;
}

/** Otro botez con lo que aún se puede añadir de él, para los desplegables del panel. */
export interface OtherBaptismOption {
  readonly baptism: BaptismView;
  readonly items: readonly OtherBaptismItem[];
}

/** Una familia de una semana anterior, para el desplegable del panel. */
export interface PastFamilyOption {
  readonly week: PrayerWeekView;
  readonly family: PrayerFamilyView;
}

/**
 * Bloques del momento de oración (atajo «Rugăciune» del panel): las familias
 * por las que se ora esta semana y las causas de la iglesia.
 */
const PRAYER_BLOCKS: readonly PresentationBlockId[] = ['families', 'causes'];

/**
 * Bloques del cierre del culto (atajo «Terminare» del panel): los anuncios
 * enteros, el resumen de las familias, la lectura bíblica, el programa
 * semanal y los eventos próximos. Sus tiempos los fija
 * `PresentationDisplayService.SHORTCUT_DURATIONS_S`.
 */
const ENDING_BLOCKS: readonly PresentationBlockId[] = [
  'announcements',
  'families',
  'bible',
  'weekly',
  'upcoming',
];

/** Quién va a pintar las diapositivas que devuelve `expand()`. */
export type ExpandView = 'projection' | 'panel' | 'web';

/** Estado de un anuncio en el panel de ajustes: vigente y ¿se proyecta? */
export interface AnnouncementSlideState {
  readonly announcement: Announcement;
  readonly visible: boolean;
}

/** Un evento próximo con su interruptor de proyección, para el panel. */
export interface UpcomingSlideState {
  readonly event: UpcomingEventView;
  readonly visible: boolean;
}

/**
 * Eventos por diapositiva, como mucho: tres caben legibles en filas
 * compactas (titular y una línea de resumen; el detalle, en la web).
 */
export const UPCOMING_PER_SLIDE = 3;

/**
 * Reparte `count` elementos en el mínimo de páginas de hasta `max`, todas
 * con casi los mismos: 4 → 2 + 2 y 5 → 3 + 2, nunca 3 + 1 ni 4 + 1. Una
 * página con un solo evento detrás de otras llenas dejaba media diapositiva
 * en blanco. Devuelve el tamaño de cada página, en orden.
 */
export function balancedPages(count: number, max: number): number[] {
  if (count <= 0) return [];
  const total = Math.ceil(count / max);
  const base = Math.floor(count / total);
  const extra = count % total;
  return Array.from({ length: total }, (_, index) => base + (index < extra ? 1 : 0));
}

/**
 * Páginas de eventos para la proyección, en orden de fecha. Un evento con
 * **cartel** va solo, a pantalla completa: el cartel es lo que la gente
 * reconoce y en una tarjeta compartida quedaba en sello. Los demás (sólo la
 * información básica) se agrupan en páginas compactas de hasta `max`, con
 * `balancedPages` por cada tramo seguido entre carteles.
 */
export function upcomingPages<T extends { readonly poster?: string }>(events: readonly T[], max: number): T[][] {
  const pages: T[][] = [];
  let run: T[] = [];
  const flush = () => {
    let start = 0;
    for (const size of balancedPages(run.length, max)) {
      pages.push(run.slice(start, start + size));
      start += size;
    }
    run = [];
  };
  for (const event of events) {
    if (event.poster) {
      flush();
      pages.push([event]);
    } else {
      run.push(event);
    }
  }
  flush();
  return pages;
}

const STORAGE_KEY = 'iglesia-redes.presentation.blocks';
const HIDDEN_ANNOUNCEMENTS_KEY = 'iglesia-redes.presentation.announcements.hidden';
const HIDDEN_EVENTS_KEY = 'iglesia-redes.presentation.events.hidden';
const HIDDEN_FAMILIES_KEY = 'iglesia-redes.presentation.families.hidden';
const PAST_FAMILIES_KEY = 'iglesia-redes.presentation.families.past';
const NEXT_FAMILY_WEEK_KEY = 'iglesia-redes.presentation.families.next';
const NEXT_FAMILIES_KEY = 'iglesia-redes.presentation.families.upcoming';
const HIDDEN_CANDIDATES_KEY = 'iglesia-redes.presentation.baptism.hidden.today';
const PAST_CANDIDATES_KEY = 'iglesia-redes.presentation.baptism.past';
const NEXT_CANDIDATES_KEY = 'iglesia-redes.presentation.baptism.upcoming';

/** Id de la diapositiva de resumen dentro de la selección de `families`. */
export const FAMILY_SUMMARY_ID = 'summary';

/** Clave de la diapositiva de resumen de las familias (la primera del bloque). */
export const FAMILY_SUMMARY_SLIDE_KEY = 'families';

/** Id de la diapositiva con todos los candidatos dentro de la selección de `baptism`. */
export const BAPTISM_SUMMARY_ID = 'summary';

/** Clave de esa diapositiva (la primera del bloque). */
export const BAPTISM_SUMMARY_SLIDE_KEY = 'baptism';

/** Bloques cuyas diapositivas se eligen una a una en el panel. */
export type SelectableBlockId = 'announcements' | 'upcoming' | 'families' | 'baptism';

/** Estado de la selección de un bloque, para los atajos «Doar primul» / «Toate». */
export interface BlockSelection {
  /** Elementos elegibles (anuncios, eventos, resumen + fichas). */
  readonly total: number;
  /** Cuántos se proyectan. */
  readonly visible: number;
  /** Sólo el primero está marcado. */
  readonly onlyFirst: boolean;
}

/** Bloques con selección elemento a elemento, en el orden del panel. */
const SELECTABLE_BLOCKS: readonly SelectableBlockId[] = ['announcements', 'upcoming', 'families', 'baptism'];
const ORDER_KEY = 'iglesia-redes.presentation.order';

/**
 * Orden de proyección por defecto y títulos: del registro de bloques
 * (`core/presentation/blocks.ts`), el único sitio donde se declaran.
 */
const BLOCK_DEFS: readonly PresentationBlockDef[] = PRESENTATION_BLOCKS.map(({ id, titleKey }) => ({ id, titleKey }));

/**
 * Controla **qué se proyecta** cuando se pulsa "Presentar".
 *
 * Modelo de decisión por bloque (en este orden):
 *  1. Si el operador ha fijado el interruptor manualmente → manda su elección.
 *  2. Si no → manda la *regla automática*, que comprueba si el bloque tiene
 *     contenido real que mostrar.
 *
 * Los casos principales son «Anunțuri» y «Evenimente viitoare»: cuando no
 * queda ningún anuncio vigente o ningún evento futuro, el bloque se descarta
 * solo (para no proyectar una pantalla vacía), pero el operador puede forzarlo
 * a visible si de verdad lo necesita.
 *
 * Dentro del bloque de anuncios, además, cada anuncio vigente tiene su propio
 * interruptor: un aviso que hoy no toca leer se oculta sin retirarlo de la
 * web ni tocar su fecha de caducidad.
 *
 * Las preferencias manuales se guardan en `localStorage`, de modo que el
 * portátil de la iglesia recuerda su configuración entre sesiones.
 */
@Injectable({ providedIn: 'root' })
export class PresentationBlocksService {
  private readonly config = inject(CHURCH_CONFIG);
  private readonly schedule = inject(ScheduleService);
  private readonly announcements = inject(AnnouncementsService);
  private readonly bible = inject(BibleReadingService);
  private readonly familyPrayer = inject(FamilyPrayerService);
  private readonly baptisms = inject(BaptismsService);
  private readonly prayerCauses = inject(PrayerCausesService);
  private readonly talentContest = inject(TalentContestService);
  private readonly display = inject(PresentationDisplayService);
  private readonly clock = inject(ClockService);
  private readonly log = inject(LoggerService).prefix('proiectie');

  /** Preferencias manuales persistidas (ausente ⇒ modo automático). */
  private readonly overrides = signal<Partial<Record<PresentationBlockId, boolean>>>(
    readStoredOverrides(),
  );

  /** Anuncios que el operador ha decidido no proyectar (por id). */
  private readonly hiddenAnnouncementIds = signal<ReadonlySet<string>>(readHiddenAnnouncements());

  /** Eventos que el operador ha decidido no proyectar (por id). */
  private readonly hiddenEventIds = signal<ReadonlySet<string>>(readHiddenIds(HIDDEN_EVENTS_KEY));

  /**
   * Diapositivas de familias que no se proyectan: el resumen
   * (`FAMILY_SUMMARY_ID`) o una ficha (id de la familia). Con cinco o seis
   * familias por semana no siempre se proyectan todas.
   */
  private readonly hiddenFamilyIds = signal<ReadonlySet<string>>(readHiddenIds(HIDDEN_FAMILIES_KEY));

  /**
   * Diapositivas del botez que no se proyectan (el resumen o un candidato),
   * tal como las dejó el operador **hoy**. Caduca a medianoche.
   */
  private readonly candidatePick = signal<PastFamilyPick>(readPastFamilyPick(HIDDEN_CANDIDATES_KEY));

  /**
   * Ocultas en el botez. **Por defecto sólo se proyecta el resumen** (los
   * candidatos juntos): las fichas una a una son para el culto del botez y
   * las enciende el atajo «Botez» (o el operador, una a una). Lo que se
   * marque vale para ese día; al siguiente, vuelve al resumen solo.
   */
  private readonly hiddenCandidateIds = computed<ReadonlySet<string>>(() => {
    const pick = this.candidatePick();
    if (pick.date === this.today()) return new Set(pick.ids);
    return new Set(this.baptisms.presented()?.candidates.map((c) => c.id) ?? []);
  });

  private writeHiddenCandidates(ids: ReadonlySet<string>): void {
    const next: PastFamilyPick = { date: this.today(), ids: [...ids] };
    this.candidatePick.set(next);
    // Se guarda SIEMPRE, también vacía: «hoy, ninguna oculta» (todas las
    // fichas) no es lo mismo que «sin elegir» (sólo el resumen). Si se
    // borrase la clave, las demás ventanas —la que lleva el carrusel—
    // volverían al resumen solo y no dejarían pasar a ninguna ficha.
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(HIDDEN_CANDIDATES_KEY, JSON.stringify(next));
    } catch {
      /* almacenamiento no disponible (modo privado): la sesión sigue funcionando */
    }
  }

  /**
   * Familias de semanas anteriores que el operador ha añadido **para hoy**.
   * Es la excepción (una familia que pidió oración otra vez, un domingo con
   * pocas fichas): por eso se añade a mano, nunca entra con «Toate» y caduca
   * sola a medianoche, como el aviso de directo.
   */
  private readonly pastFamilyPick = signal<PastFamilyPick>(readPastFamilyPick(PAST_FAMILIES_KEY));

  /**
   * Familias de la semana siguiente que el operador ha añadido **para hoy**
   * (una que hay que presentar ya). Misma regla que las anteriores: caduca a
   * medianoche y ningún «Toate» la añade.
   */
  private readonly nextFamilyPick = signal<PastFamilyPick>(readPastFamilyPick(NEXT_FAMILIES_KEY));

  private readonly today = computed<string>(() => toIsoDate(new Date(this.clock.now())));

  /**
   * Día en que el operador ha pedido proyectar **la semana siguiente** (ya
   * cargada) en lugar de la que toca, para probarla antes del domingo.
   * Caduca sola a medianoche: el domingo no puede quedarse olvidada.
   */
  private readonly nextFamilyWeekDate = signal<string | null>(readStoredString(NEXT_FAMILY_WEEK_KEY));

  /** La próxima semana de familias ya cargada (para el interruptor del panel). */
  readonly nextFamilyWeek = this.familyPrayer.next;

  /** ¿Se está proyectando hoy la semana siguiente en lugar de la actual? */
  readonly showingNextFamilyWeek = computed<boolean>(
    () => this.nextFamilyWeek() !== null && this.nextFamilyWeekDate() === this.today(),
  );

  /** Semana que proyecta el bloque `families`: la que toca o, en prueba, la siguiente. */
  readonly familiesWeek = computed<PrayerWeekView | null>(() =>
    this.showingNextFamilyWeek() ? this.nextFamilyWeek() : this.familyPrayer.current(),
  );

  /** Ids de las familias anteriores añadidas hoy (vacío si la marca es de otro día). */
  private readonly pastFamilyIds = computed<ReadonlySet<string>>(() => {
    const pick = this.pastFamilyPick();
    return pick.date === this.today() ? new Set(pick.ids) : new Set();
  });

  /** Ids de las familias de la semana siguiente añadidas hoy. */
  private readonly nextFamilyIds = computed<ReadonlySet<string>>(() => {
    const pick = this.nextFamilyPick();
    return new Set(pick.date === this.today() ? pick.ids : []);
  });

  /**
   * Familias de la semana siguiente que aún se pueden añadir sueltas: ninguna
   * mientras se proyecta la semana entera (ya están todas), y sin las que ya
   * están en la lista.
   */
  readonly nextFamilyOptions = computed<readonly PrayerFamilyView[]>(() => {
    const next = this.nextFamilyWeek();
    if (!next || this.showingNextFamilyWeek()) return [];
    const picked = this.nextFamilyIds();
    return next.families.filter((family) => !picked.has(family.id));
  });

  /** Familias de la semana siguiente añadidas hoy, en su orden. */
  private readonly pickedNextFamilies = computed<readonly PrayerFamilyView[]>(() => {
    const next = this.nextFamilyWeek();
    if (!next || this.showingNextFamilyWeek()) return [];
    const picked = this.nextFamilyIds();
    return next.families.filter((family) => picked.has(family.id));
  });

  /**
   * Familias de las semanas anteriores (la más reciente primero), sin las
   * que también están en la semana en curso.
   */
  readonly pastFamilies = computed<readonly PastFamilyOption[]>(() => {
    // Una familia que se repite en varias semanas sale una vez: la más reciente.
    const seen = new Set(this.familiesWeek()?.families.map((f) => f.id) ?? []);
    const options: PastFamilyOption[] = [];
    for (const week of this.familyPrayer.past()) {
      for (const family of week.families) {
        if (seen.has(family.id)) continue;
        seen.add(family.id);
        options.push({ week, family });
      }
    }
    return options;
  });

  /** Las que todavía no se proyectan: el contenido del desplegable. */
  readonly pastFamilyOptions = computed<readonly PastFamilyOption[]>(() => {
    const picked = this.pastFamilyIds();
    return this.pastFamilies().filter((option) => !picked.has(option.family.id));
  });

  /**
   * Candidatos de otros botezuri que el operador ha añadido **para hoy**:
   * de uno ya celebrado (recordar a quienes se bautizaron, repasar el
   * domingo siguiente) o de uno por venir (presentarlos antes de su semana).
   * Igual que las familias de otras semanas: a mano, ningún «Toate» los
   * añade y caducan solos a medianoche.
   */
  private readonly otherCandidatePicks: Record<OtherBaptismKind, WritableSignal<PastFamilyPick>> = {
    past: signal<PastFamilyPick>(readPastFamilyPick(PAST_CANDIDATES_KEY)),
    next: signal<PastFamilyPick>(readPastFamilyPick(NEXT_CANDIDATES_KEY)),
  };

  /** Ids añadidos hoy (vacío si la marca es de otro día). */
  private otherCandidateIds(kind: OtherBaptismKind): ReadonlySet<string> {
    const pick = this.otherCandidatePicks[kind]();
    return new Set(pick.date === this.today() ? pick.ids : []);
  }

  /**
   * Otros botezuri con candidatos, en el orden en que se leen: los
   * anteriores del más reciente al más antiguo; los siguientes, del más
   * cercano al más lejano. Nunca el que ya presenta el bloque.
   */
  readonly otherBaptisms = computed<Record<OtherBaptismKind, readonly BaptismView[]>>(() => {
    const presented = this.baptisms.presented()?.date;
    const withCandidates = this.baptisms.all().filter((b) => b.candidates.length > 0 && b.date !== presented);
    return {
      past: withCandidates.filter((b) => b.status === 'past').reverse(),
      next: withCandidates.filter((b) => b.status !== 'past'),
    };
  });

  /** Lo que aún se puede añadir de los otros botezuri (el contenido de los desplegables). */
  readonly otherBaptismOptions = computed<Record<OtherBaptismKind, readonly OtherBaptismOption[]>>(() => {
    const options = (kind: OtherBaptismKind): OtherBaptismOption[] => {
      const picked = this.otherCandidateIds(kind);
      return this.otherBaptisms()
        [kind].map((baptism) => ({
          baptism,
          items: this.otherBaptismItems(baptism).filter((item) => !picked.has(item.id)),
        }))
        .filter((option) => option.items.length > 0);
    };
    return { past: options('past'), next: options('next') };
  });

  /** Los elementos de un botez: los candidatos juntos y, detrás, uno a uno. */
  private otherBaptismItems(baptism: BaptismView): OtherBaptismItem[] {
    return [
      { id: otherCandidateId(baptism.date, null), candidate: null },
      ...this.baptisms
        .candidatesOf(baptism)
        .map((candidate) => ({ id: otherCandidateId(baptism.date, candidate.id), candidate })),
    ];
  }

  /** Diapositivas de los otros botezuri añadidas hoy, en el orden de los desplegables. */
  private otherBaptismSlides(kind: OtherBaptismKind): PresentationSlide[] {
    const picked = this.otherCandidateIds(kind);
    if (picked.size === 0) return [];
    const id: PresentationBlockId = 'baptism';
    const titleKey = this.titleKeyOf(id);
    return this.otherBaptisms()[kind].flatMap((baptism) =>
      this.otherBaptismItems(baptism)
        .filter((item) => picked.has(item.id))
        .map(({ id: itemId, candidate }) => ({
          key: `${id}:${kind}:${itemId}`,
          block: id,
          titleKey,
          baptism,
          otherBaptism: kind,
          ...(candidate ? { candidate } : { candidates: this.baptisms.candidatesOf(baptism) }),
        })),
    );
  }

  /** Orden elegido por el operador (ids). Vacío ⇒ el orden de `BLOCK_DEFS`. */
  private readonly customOrder = signal<readonly PresentationBlockId[]>(readStoredOrder());

  /**
   * Definiciones en el **orden de proyección efectivo**: el guardado por el
   * operador, con los bloques que no conozca (nuevos en el código) al final
   * en su orden por defecto. Todo lo demás (estados, diapositivas, dots)
   * deriva de aquí.
   */
  readonly definitions = computed<readonly PresentationBlockDef[]>(() => {
    const order = this.customOrder();
    if (order.length === 0) return BLOCK_DEFS;
    const byId = new Map(BLOCK_DEFS.map((d) => [d.id, d] as const));
    const ordered = order.map((id) => byId.get(id)).filter((d): d is PresentationBlockDef => !!d);
    const rest = BLOCK_DEFS.filter((d) => !order.includes(d.id));
    return [...ordered, ...rest];
  });

  /** `true` si el operador ha cambiado el orden por defecto. */
  readonly hasCustomOrder = computed<boolean>(() => this.customOrder().length > 0);

  constructor() {
    // Otra ventana de la misma máquina (panel de control ↔ proyección) ha
    // cambiado los ajustes: `storage` sólo salta en las demás ventanas, así
    // que basta con releer para que ambas vean lo mismo al instante.
    if (typeof window === 'undefined') return;
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === STORAGE_KEY) {
        this.overrides.set(readStoredOverrides());
      }
      if (event.key === null || event.key === HIDDEN_ANNOUNCEMENTS_KEY) {
        this.hiddenAnnouncementIds.set(readHiddenAnnouncements());
      }
      if (event.key === null || event.key === HIDDEN_EVENTS_KEY) {
        this.hiddenEventIds.set(readHiddenIds(HIDDEN_EVENTS_KEY));
      }
      if (event.key === null || event.key === HIDDEN_FAMILIES_KEY) {
        this.hiddenFamilyIds.set(readHiddenIds(HIDDEN_FAMILIES_KEY));
      }
      if (event.key === null || event.key === HIDDEN_CANDIDATES_KEY) {
        this.candidatePick.set(readPastFamilyPick(HIDDEN_CANDIDATES_KEY));
      }
      if (event.key === null || event.key === PAST_CANDIDATES_KEY) {
        this.otherCandidatePicks.past.set(readPastFamilyPick(PAST_CANDIDATES_KEY));
      }
      if (event.key === null || event.key === NEXT_CANDIDATES_KEY) {
        this.otherCandidatePicks.next.set(readPastFamilyPick(NEXT_CANDIDATES_KEY));
      }
      if (event.key === null || event.key === PAST_FAMILIES_KEY) {
        this.pastFamilyPick.set(readPastFamilyPick(PAST_FAMILIES_KEY));
      }
      if (event.key === null || event.key === NEXT_FAMILIES_KEY) {
        this.nextFamilyPick.set(readPastFamilyPick(NEXT_FAMILIES_KEY));
      }
      if (event.key === null || event.key === NEXT_FAMILY_WEEK_KEY) {
        this.nextFamilyWeekDate.set(readStoredString(NEXT_FAMILY_WEEK_KEY));
      }
      if (event.key === null || event.key === ORDER_KEY) {
        this.customOrder.set(readStoredOrder());
      }
    };
    window.addEventListener('storage', onStorage);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('storage', onStorage));
  }

  /** Lo que consultan las reglas automáticas del registro. */
  private readonly sources: BlockSources = {
    config: this.config,
    announcements: this.announcements,
    schedule: this.schedule,
    bible: this.bible,
    prayerCauses: this.prayerCauses,
    talentContest: this.talentContest,
    hasFamiliesWeek: () => this.familiesWeek() !== null,
    hasBaptismSoon: () => this.baptisms.presentedSoon(),
  };

  /**
   * Reglas automáticas (del registro): un bloque sólo se auto-proyecta si
   * tiene contenido. **Cada una protegida**: si una lanza una excepción, ese
   * bloque cuenta como «sin contenido» y los demás siguen.
   */
  private readonly autoAvailability: Signal<Record<PresentationBlockId, boolean>> = computed(
    () =>
      Object.fromEntries(
        PRESENTATION_BLOCKS.map((block) => {
          try {
            return [block.id, block.auto(this.sources)];
          } catch (error) {
            this.log.error(`Regla automática del bloque «${block.id}» rota: queda fuera`, error);
            return [block.id, false];
          }
        }),
      ) as Record<PresentationBlockId, boolean>,
  );

  /** Estado resuelto de todos los bloques (para el panel de ajustes). */
  readonly states = computed<readonly PresentationBlockState[]>(() => {
    const auto = this.autoAvailability();
    const overrides = this.overrides();
    return this.definitions().map((def) => {
      const override = overrides[def.id] ?? null;
      const autoAvailable = auto[def.id];
      return {
        ...def,
        autoAvailable,
        override,
        isAuto: override === null,
        enabled: override ?? autoAvailable,
      };
    });
  });

  /**
   * Bloques que se proyectan, en orden. Nunca devuelve una lista vacía:
   * si todo quedara desactivado se conserva el primer bloque **con
   * contenido** para no dejar la pantalla de la iglesia en negro.
   */
  readonly activeBlockIds = computed<readonly PresentationBlockId[]>(() => {
    const enabled = this.states()
      .filter((s) => s.enabled)
      .map((s) => s.id);
    if (enabled.length > 0) return enabled;
    const fallback = this.states().find((s) => s.autoAvailable) ?? this.states()[0];
    return [fallback.id];
  });

  /** Anuncios vigentes con su interruptor, para el panel de ajustes. */
  readonly announcementStates = computed<readonly AnnouncementSlideState[]>(() => {
    const hidden = this.hiddenAnnouncementIds();
    return this.announcements
      .projectable()
      .map((announcement) => ({ announcement, visible: !hidden.has(announcement.id) }));
  });

  /** Anuncios vigentes que sí se proyectan. */
  readonly visibleAnnouncements = computed<readonly Announcement[]>(() =>
    this.announcementStates()
      .filter((s) => s.visible)
      .map((s) => s.announcement),
  );

  /** Eventos próximos con su interruptor, para el panel de ajustes. */
  readonly upcomingStates = computed<readonly UpcomingSlideState[]>(() => {
    const hidden = this.hiddenEventIds();
    return this.schedule.upcomingEvents().map((event) => ({ event, visible: !hidden.has(event.id) }));
  });

  /** Eventos próximos que sí se proyectan. */
  readonly visibleEvents = computed<readonly UpcomingEventView[]>(() =>
    this.upcomingStates()
      .filter((s) => s.visible)
      .map((s) => s.event),
  );

  /**
   * Diapositivas del carrusel, en orden: los bloques activos expandidos
   * (`announcements` → una por anuncio visible; `upcoming` → páginas).
   *
   * Si el operador oculta todos los anuncios y ése era el único bloque
   * activo, se recurre al primer bloque con contenido: la pantalla nunca se
   * queda vacía.
   */
  readonly activeSlides = computed<readonly PresentationSlide[]>(() => {
    const slides = this.activeBlockIds().flatMap((id) => this.expand(id));
    if (slides.length > 0) return slides;
    const fallback = this.states().find((s) => s.autoAvailable && s.id !== 'announcements');
    return fallback ? this.expand(fallback.id) : this.emptySlide('announcements');
  });

  /** Número de bloques activos (útil para deshabilitar el último toggle). */
  readonly activeCount = computed<number>(() => this.states().filter((s) => s.enabled).length);

  /** Todos los identificadores, en orden de proyección. */
  readonly allBlockIds = computed<readonly PresentationBlockId[]>(() =>
    this.definitions().map((d) => d.id),
  );

  /** `true` si alguna preferencia manual difiere del automático. */
  readonly hasManualOverrides = computed<boolean>(
    () =>
      this.states().some((s) => !s.isAuto) ||
      this.hiddenAnnouncementIds().size > 0 ||
      this.hiddenEventIds().size > 0 ||
      this.hiddenFamilyIds().size > 0 ||
      this.candidatePick().date === this.today() ||
      this.pastFamilyIds().size > 0 ||
      this.nextFamilyIds().size > 0 ||
      this.showingNextFamilyWeek(),
  );

  /**
   * Expande un bloque en sus diapositivas, según quién las va a pintar:
   *
   *  - `projection` (por defecto): lo que se proyecta. **Un anuncio = una
   *    diapositiva** (entero, de un vistazo: la tarjeta se autoajusta), sólo
   *    los visibles; eventos de dos en dos.
   *  - `panel`: la lista del panel de control. Todos los anuncios vigentes
   *    (también los ocultos, para poder volver a marcarlos); eventos con sus
   *    páginas, para poder ir a cada una.
   *  - `web`: la web pública. Todo entero y sin páginas. Ocultar un anuncio
   *    es una decisión de proyección, no de publicación.
   *
   * Sin contenido (bloque forzado a visible): una diapositiva vacía con su
   * mensaje, para que el operador entienda la pantalla en blanco.
   */
  expand(id: PresentationBlockId, view: ExpandView = 'projection'): readonly PresentationSlide[] {
    // Frontera de error por bloque: un dato roto en uno no deja la proyección
    // en blanco; ese bloque se queda sin diapositivas y los demás siguen.
    try {
      return this.expandBlock(id, view);
    } catch (error) {
      this.log.error(`No se pudieron preparar las diapositivas de «${id}»: queda fuera`, error);
      return [];
    }
  }

  private expandBlock(id: PresentationBlockId, view: ExpandView): readonly PresentationSlide[] {
    const titleKey = this.titleKeyOf(id);
    const projection = view === 'projection';
    const paginate = view !== 'web';

    if (id === 'announcements') {
      const active = this.announcements.projectable();
      if (active.length === 0) return this.emptySlide(id);
      const shown = projection ? this.visibleAnnouncements() : active;
      // Un anuncio en varias partes (`AnnouncementSection.part`) da una
      // diapositiva por parte; la primera conserva la clave de siempre.
      return shown.flatMap((announcement) => {
        const total = paginate ? announcementParts(announcement) : 1;
        return Array.from({ length: total }, (_, index) => ({
          key: index === 0 ? `${id}:${announcement.id}` : `${id}:${announcement.id}:${index + 1}`,
          block: id,
          titleKey,
          announcement,
          ...(total > 1 ? { page: { index, total } } : {}),
        }));
      });
    }

    if (id === 'upcoming') {
      // Igual que con los anuncios: el panel los lista todos (para poder
      // volver a marcarlos) y la proyección sólo pinta los elegidos.
      const todos = this.schedule.upcomingEvents();
      // Sin eventos en el calendario: diapositiva vacía con su mensaje, para
      // que el operador entienda por qué la pantalla está en blanco.
      if (todos.length === 0) return this.emptySlide(id);
      const events = projection ? this.visibleEvents() : todos;
      // Los ha ocultado todos a mano: eso no es «no hay nada que contar»,
      // es «hoy no los proyectes», así que el bloque no aporta diapositivas.
      if (events.length === 0) return [];
      if (!paginate) return [{ key: id, block: id, titleKey, events }];

      /*
       * En el panel, **una fila por evento** y no por página.
       *
       * La página es un detalle de la proyección —cambia sola al encender el
       * QR, que reparte los eventos de otra forma— y el operador no decide
       * sobre páginas: decide sobre eventos. Con una fila por evento, la
       * casilla corresponde a uno concreto, el rótulo es su título y pulsar
       * la fila salta a la diapositiva donde ese evento se proyecta
       * (`PresenterComponent.indexOf` resuelve la correspondencia).
       */
      if (view === 'panel') {
        return events.map((event) => ({
          key: `${id}:${event.id}`,
          block: id,
          titleKey,
          events: [event],
        }));
      }
      const pages = upcomingPages(events, UPCOMING_PER_SLIDE);
      return pages.map((page, index) => ({
        key: `${id}:${index}`,
        block: id,
        titleKey,
        events: page,
        page: { index, total: pages.length },
      }));
    }

    if (id === 'families') {
      // Resumen primero y, detrás, una ficha por familia en el orden del
      // resumen: se proyecta igual que el PowerPoint del domingo. En la web
      // no pasa por aquí (tiene página propia).
      const week = this.familiesWeek();
      if (!week) return this.emptySlide(id);
      // Familias anteriores añadidas hoy: detrás de las de la semana, en el
      // orden del desplegable. Se listan en el panel (para quitarlas o darles
      // tiempo) y se proyectan; no cuentan en la selección de la semana.
      const picked = this.pastFamilyIds();
      const past: PresentationSlide[] = this.pastFamilies()
        .filter((option) => picked.has(option.family.id))
        .map(({ week: pastWeek, family }) => ({
          key: `${id}:past:${family.id}`,
          block: id,
          titleKey,
          prayerWeek: pastWeek,
          family,
          pastFamily: true,
        }));
      // Familias de la semana siguiente añadidas hoy: justo detrás de las de
      // la semana (antes que las anteriores).
      const nextWeek = this.nextFamilyWeek();
      const upcoming: PresentationSlide[] = nextWeek
        ? this.pickedNextFamilies().map((family) => ({
            key: `${id}:next:${family.id}`,
            block: id,
            titleKey,
            prayerWeek: nextWeek,
            family,
            nextFamily: true,
          }))
        : [];
      const all = this.familyWeekSlides(week);
      // El panel las lista todas (para poder volver a marcarlas); la
      // proyección, sólo las elegidas. Si se desmarcan todas, el bloque no
      // aporta diapositivas (como los eventos).
      if (!projection) return [...all, ...upcoming, ...past];
      const hidden = this.hiddenFamilyIds();
      return [...all.filter((slide) => !hidden.has(familySelectionId(slide))), ...upcoming, ...past];
    }

    if (id === 'baptism') {
      // Los candidatos juntos y, detrás, uno a uno en el orden de la
      // presentación. El panel los lista todos; la proyección, los marcados.
      // Detrás, lo añadido hoy de otros botezuri: primero los siguientes y
      // después los anteriores (como las familias de otras semanas).
      const extra = [...this.otherBaptismSlides('next'), ...this.otherBaptismSlides('past')];
      const baptism = this.baptisms.presented();
      if (!baptism) return extra.length > 0 ? extra : this.emptySlide(id);
      const all = this.baptismSlides(baptism);
      if (!projection) return [...all, ...extra];
      const hidden = this.hiddenCandidateIds();
      return [...all.filter((slide) => !hidden.has(candidateSelectionId(slide))), ...extra];
    }

    return [{ key: id, block: id, titleKey }];
  }

  /**
   * Las diapositivas de un botez: sus candidatos juntos y uno por diapositiva.
   * Única fuente: la proyección (`expand`) y la vista fija `?botez=<fecha>`.
   */
  baptismSlides(baptism: BaptismView): PresentationSlide[] {
    const id: PresentationBlockId = 'baptism';
    const titleKey = this.titleKeyOf(id);
    const candidates = this.baptisms.candidatesOf(baptism);
    return [
      { key: BAPTISM_SUMMARY_SLIDE_KEY, block: id, titleKey, baptism, candidates },
      ...candidates.map((candidate) => ({ key: `${id}:${candidate.id}`, block: id, titleKey, baptism, candidate })),
    ];
  }

  /**
   * Las diapositivas de una semana de familias, en el orden del PowerPoint
   * del domingo: el resumen y, detrás, una ficha por familia. Única fuente:
   * la usan la proyección (`expand`) y el PDF de la semana (vista `solo` del
   * escenario, `?familii=<domingo>&pagina=<n>`).
   */
  familyWeekSlides(week: PrayerWeekView): PresentationSlide[] {
    const id: PresentationBlockId = 'families';
    const titleKey = 'family_prayer.title';
    return [
      { key: FAMILY_SUMMARY_SLIDE_KEY, block: id, titleKey, prayerWeek: week },
      ...week.families.map((family) => ({
        key: `${id}:${family.id}`,
        block: id,
        titleKey,
        prayerWeek: week,
        family,
      })),
    ];
  }

  /** Fija manualmente si un bloque se proyecta o no. */
  setEnabled(id: PresentationBlockId, enabled: boolean): void {
    this.overrides.update((current) => {
      const next = { ...current, [id]: enabled };
      persistOverrides(next);
      return next;
    });
  }

  /** Alterna el estado actual del bloque (pasa a modo manual). */
  toggle(id: PresentationBlockId): void {
    const state = this.states().find((s) => s.id === id);
    if (!state) return;
    this.setEnabled(id, !state.enabled);
  }

  /** Devuelve un bloque al modo automático. */
  resetToAuto(id: PresentationBlockId): void {
    this.overrides.update((current) => {
      const next = { ...current };
      delete next[id];
      persistOverrides(next);
      return next;
    });
  }

  /** Devuelve todos los bloques al modo automático y muestra todos los anuncios. */
  resetAll(): void {
    persistOverrides({});
    this.overrides.set({});
    this.hiddenAnnouncementIds.set(new Set());
    persistHiddenAnnouncements(new Set());
    this.hiddenEventIds.set(new Set());
    persistHiddenIds(HIDDEN_EVENTS_KEY, new Set());
    this.hiddenFamilyIds.set(new Set());
    persistHiddenIds(HIDDEN_FAMILIES_KEY, new Set());
    this.candidatePick.set({ date: null, ids: [] });
    persistPastFamilyPick(HIDDEN_CANDIDATES_KEY, { date: null, ids: [] });
    this.clearPastFamilies();
    this.clearNextFamilies();
    this.clearOtherCandidates();
    this.setNextFamilyWeekShown(false);
  }

  /**
   * Mueve un bloque de una posición a otra del orden de proyección (índices
   * sobre `definitions()`), al estilo de arrastrar en una lista.
   */
  moveBlock(from: number, to: number): void {
    const ids = [...this.allBlockIds()];
    if (from === to || from < 0 || to < 0 || from >= ids.length || to >= ids.length) return;
    const [moved] = ids.splice(from, 1);
    ids.splice(to, 0, moved);
    this.setOrder(ids);
  }

  /** Fija el orden completo (ids desconocidos se ignoran; los que falten van al final). */
  setOrder(ids: readonly PresentationBlockId[]): void {
    const valid = new Set<PresentationBlockId>(BLOCK_DEFS.map((d) => d.id));
    const order = ids.filter((id, index) => valid.has(id) && ids.indexOf(id) === index);
    // Igual que el orden por defecto ⇒ no hay nada que recordar.
    const next = isDefaultOrder(order) ? [] : order;
    this.customOrder.set(next);
    persistOrder(next);
  }

  /** Vuelve al orden por defecto de `BLOCK_DEFS`. */
  resetOrder(): void {
    this.customOrder.set([]);
    persistOrder([]);
  }

  /** Muestra u oculta un anuncio concreto en la proyección. */
  setAnnouncementVisible(id: string, visible: boolean): void {
    this.hiddenAnnouncementIds.update((current) => {
      const next = new Set(current);
      if (visible) next.delete(id);
      else next.add(id);
      persistHiddenAnnouncements(next);
      return next;
    });
  }

  /** Muestra u oculta una diapositiva de familias (resumen o ficha). */
  setFamilyVisible(id: string, visible: boolean): void {
    this.updateHidden(this.hiddenFamilyIds, HIDDEN_FAMILIES_KEY, id, visible);
  }

  /** ¿Se proyecta esta diapositiva de familias? */
  isFamilyVisible(id: string): boolean {
    return !this.hiddenFamilyIds().has(id);
  }

  /** Muestra u oculta una diapositiva del botez (los candidatos juntos o uno). */
  setCandidateVisible(id: string, visible: boolean): void {
    const next = new Set(this.hiddenCandidateIds());
    if (visible) next.delete(id);
    else next.add(id);
    this.writeHiddenCandidates(next);
  }

  /** ¿Se proyecta esta diapositiva del botez? */
  isCandidateVisible(id: string): boolean {
    return !this.hiddenCandidateIds().has(id);
  }

  /** Añade (para hoy) o quita una familia de una semana anterior. */
  setPastFamilyShown(id: string, shown: boolean): void {
    const ids = new Set(this.pastFamilyIds());
    if (shown) ids.add(id);
    else ids.delete(id);
    const next: PastFamilyPick = { date: this.today(), ids: [...ids] };
    this.pastFamilyPick.set(next);
    persistPastFamilyPick(PAST_FAMILIES_KEY, next);
  }

  /** Añade (para hoy) o quita una familia de la semana siguiente. */
  setNextFamilyShown(id: string, shown: boolean): void {
    const ids = new Set(this.nextFamilyIds());
    if (shown) ids.add(id);
    else ids.delete(id);
    const next: PastFamilyPick = { date: this.today(), ids: [...ids] };
    this.nextFamilyPick.set(next);
    persistPastFamilyPick(NEXT_FAMILIES_KEY, next);
  }

  /**
   * Proyecta (sólo hoy) la semana siguiente en lugar de la que toca, o
   * vuelve a la que toca. Para probar una semana cargada por adelantado.
   */
  setNextFamilyWeekShown(shown: boolean): void {
    const date = shown ? this.today() : null;
    this.nextFamilyWeekDate.set(date);
    persistStoredString(NEXT_FAMILY_WEEK_KEY, date);
  }

  /** Añade (para hoy) o quita un elemento de otro botez (`otherCandidateId`). */
  setOtherCandidateShown(kind: OtherBaptismKind, id: string, shown: boolean): void {
    const ids = new Set(this.otherCandidateIds(kind));
    if (shown) ids.add(id);
    else ids.delete(id);
    this.writeOtherCandidates(kind, { date: this.today(), ids: [...ids] });
  }

  private clearOtherCandidates(): void {
    this.writeOtherCandidates('past', { date: null, ids: [] });
    this.writeOtherCandidates('next', { date: null, ids: [] });
  }

  private writeOtherCandidates(kind: OtherBaptismKind, pick: PastFamilyPick): void {
    this.otherCandidatePicks[kind].set(pick);
    persistPastFamilyPick(kind === 'past' ? PAST_CANDIDATES_KEY : NEXT_CANDIDATES_KEY, pick);
  }

  private clearPastFamilies(): void {
    const empty: PastFamilyPick = { date: null, ids: [] };
    this.pastFamilyPick.set(empty);
    persistPastFamilyPick(PAST_FAMILIES_KEY, empty);
  }

  private clearNextFamilies(): void {
    const empty: PastFamilyPick = { date: null, ids: [] };
    this.nextFamilyPick.set(empty);
    persistPastFamilyPick(NEXT_FAMILIES_KEY, empty);
  }

  // ---- Selección rápida ---------------------------------------------------
  //
  // Con muchos anuncios, eventos o familias no siempre se proyectan todos:
  // «Doar primul» deja marcado sólo el primero (para ir marcando después los
  // que se quieran) y «Toate» los vuelve a marcar todos. Un solo mecanismo
  // para los tres bloques: la lista de ids elegibles y su conjunto de ocultos.

  /** Estado de la selección de un bloque (para pintar los atajos). */
  selection(block: SelectableBlockId): BlockSelection {
    const { ids, hidden } = this.selectable(block);
    const set = hidden();
    const visible = ids.filter((id) => !set.has(id)).length;
    return {
      total: ids.length,
      visible,
      onlyFirst: ids.length > 0 && visible === 1 && !set.has(ids[0]),
    };
  }

  /**
   * Deja marcado sólo el primer elemento del bloque. En familias y en el
   * botez también retira lo añadido de otras semanas u otros botezuri:
   * «todo menos el primero» es todo.
   */
  selectOnlyFirst(block: SelectableBlockId): void {
    const { ids, write } = this.selectable(block);
    write(new Set(ids.slice(1)));
    this.clearExtras(block);
  }

  /** Retira lo añadido a mano de otras semanas (familias) u otros botezuri. */
  private clearExtras(block: SelectableBlockId): void {
    if (block === 'families') {
      this.clearPastFamilies();
      this.clearNextFamilies();
    } else if (block === 'baptism') {
      this.clearOtherCandidates();
    }
  }

  /**
   * Vuelve a marcar todos los elementos del bloque. Las familias de semanas
   * anteriores **no**: son una excepción que se añade a mano, una a una.
   */
  selectAll(block: SelectableBlockId): void {
    this.selectable(block).write(new Set());
  }

  /**
   * Marcar un elemento de un bloque **apagado**: el bloque se enciende sólo
   * con ese elemento (el resto queda sin marcar), para proyectarlo ya. Con
   * `id` nulo, el bloque se enciende vacío (lo usa quien añade después una
   * familia de otra semana).
   */
  showOnly(block: SelectableBlockId, id: string | null): void {
    const { ids, write } = this.selectable(block);
    write(new Set(ids.filter((x) => x !== id)));
    this.clearExtras(block);
    this.setEnabled(block, true);
  }

  // ---- Selección global (bloques) -----------------------------------------
  //
  // Los mismos dos atajos, un nivel más arriba: sobre los **bloques**.
  //  - «Doar primul»: sólo el primer bloque con contenido (en el orden de
  //    proyección) queda encendido; el resto, apagados a mano.
  //  - «Toate»: todos los bloques con contenido encendidos (vuelven a su
  //    modo automático) y, dentro, todos sus elementos marcados. Las
  //    familias de semanas anteriores, no: son una excepción a mano.
  // Un bloque sin contenido no se enciende: sólo proyectaría una pantalla
  // vacía.

  /** Bloques con contenido y cuántos se proyectan (para el contador global). */
  readonly globalSelection = computed<BlockSelection & { readonly allSelected: boolean }>(() => {
    const conContenido = this.states().filter((s) => s.autoAvailable);
    const visible = conContenido.filter((s) => s.enabled).length;
    const primero = conContenido[0];
    const elementosCompletos = SELECTABLE_BLOCKS.every((block) => {
      const sel = this.selection(block);
      // El botez cuenta como completo con su resumen (lo que deja «Toate»).
      return block === 'baptism' ? sel.total === 0 || sel.onlyFirst : sel.visible === sel.total;
    });
    return {
      total: conContenido.length,
      visible,
      onlyFirst: !!primero && primero.enabled && this.states().every((s) => s === primero || !s.enabled),
      allSelected: visible === conContenido.length && elementosCompletos,
    };
  });

  /**
   * Atajo «Rugăciune»: el momento de oración del culto. Sólo quedan
   * encendidos los bloques de oración (`PRAYER_BLOCKS`: rugăciune pentru
   * familii y cauzele bisericii) y, de las familias, **sólo el resumen** (la
   * primera diapositiva, todas a la vez); las fichas una a una, no.
   */
  selectPrayerBlocks(): void {
    if (!this.hasPrayerBlocks()) return;
    const next: Partial<Record<PresentationBlockId, boolean>> = {};
    for (const state of this.states()) {
      next[state.id] = state.autoAvailable && PRAYER_BLOCKS.includes(state.id);
    }
    this.overrides.set(next);
    persistOverrides(next);
    this.selectOnlyFirst('families');
  }

  /** Hay algún bloque de oración con contenido (si no, el atajo no aplica). */
  readonly hasPrayerBlocks = computed<boolean>(() =>
    this.states().some((s) => s.autoAvailable && PRAYER_BLOCKS.includes(s.id)),
  );

  /** Está aplicado el atajo «Rugăciune» (para pintarlo como activo). */
  readonly prayerOnly = computed<boolean>(() => {
    if (!this.hasPrayerBlocks()) return false;
    const ok = this.states().every(
      (s) => s.enabled === (s.autoAvailable && PRAYER_BLOCKS.includes(s.id)),
    );
    const familias = this.states().find((s) => s.id === 'families');
    return ok && (!familias?.enabled || this.selection('families').onlyFirst);
  });

  /**
   * Atajo «Familii»: la **presentación de las familias en el culto**. Sólo
   * queda encendido el bloque de familias, con **todas** las de la semana en
   * curso (resumen + una ficha por familia, en su orden); fuera las de
   * semanas anteriores, la prueba de la semana siguiente y todo lo demás.
   * Quien está en el panel las va pasando a mano mientras se presentan (el
   * panel pone además el avance en manual y salta al resumen).
   */
  selectFamilyPresentation(): void {
    if (!this.hasFamilyWeek()) return;
    const next: Partial<Record<PresentationBlockId, boolean>> = {};
    for (const state of this.states()) next[state.id] = state.id === 'families';
    this.overrides.set(next);
    persistOverrides(next);
    this.setNextFamilyWeekShown(false);
    this.clearPastFamilies();
    this.clearNextFamilies();
    this.selectAll('families');
  }

  /** Hay semana de familias en curso (si no, el atajo no aplica). */
  readonly hasFamilyWeek = computed<boolean>(() => this.familyPrayer.current() !== null);

  /** Está aplicado el atajo «Familii» (para pintarlo como activo). */
  readonly familiesOnly = computed<boolean>(() => {
    if (!this.hasFamilyWeek()) return false;
    const sel = this.selection('families');
    return (
      this.states().every((s) => s.enabled === (s.id === 'families')) &&
      sel.visible === sel.total &&
      this.pastFamilyIds().size === 0 &&
      this.nextFamilyIds().size === 0 &&
      !this.showingNextFamilyWeek()
    );
  });

  /**
   * Atajo «Botez»: la **presentación de los candidatos en el culto**. Sólo
   * queda encendido el bloque del botez, con todos sus candidatos (juntos y,
   * detrás, uno a uno). Como «Familii», el panel pone el avance en manual y
   * salta a la primera: se pasan al ritmo en que cada uno da su mărturie.
   */
  selectBaptismPresentation(): void {
    if (!this.hasBaptism()) return;
    const next: Partial<Record<PresentationBlockId, boolean>> = {};
    for (const state of this.states()) next[state.id] = state.id === 'baptism';
    this.overrides.set(next);
    persistOverrides(next);
    this.clearOtherCandidates();
    this.selectAll('baptism');
  }

  /** Hay un botez con candidatos por delante (si no, el atajo no aplica). */
  readonly hasBaptism = computed<boolean>(() => this.baptisms.presented() !== null);

  /** Está aplicado el atajo «Botez» (para pintarlo como activo). */
  readonly baptismOnly = computed<boolean>(() => {
    if (!this.hasBaptism()) return false;
    const sel = this.selection('baptism');
    return (
      this.states().every((s) => s.enabled === (s.id === 'baptism')) &&
      sel.visible === sel.total &&
      this.otherCandidateIds('past').size === 0 &&
      this.otherCandidateIds('next').size === 0
    );
  });

  /**
   * Atajo «Terminare»: lo que se deja pasando al acabar el culto. Sólo
   * quedan encendidos los bloques de `ENDING_BLOCKS` que tienen contenido:
   * todos los anuncios y todos los eventos próximos y, de las familias, **sólo
   * el resumen** (fuera las de semanas anteriores y la prueba de la
   * siguiente). Avance y tiempos, en el panel (`presentEnding`).
   */
  selectEndingBlocks(): void {
    if (!this.hasEndingBlocks()) return;
    const next: Partial<Record<PresentationBlockId, boolean>> = {};
    for (const state of this.states()) {
      next[state.id] = state.autoAvailable && ENDING_BLOCKS.includes(state.id);
    }
    this.overrides.set(next);
    persistOverrides(next);
    this.setNextFamilyWeekShown(false);
    this.clearNextFamilies();
    this.selectAll('announcements');
    this.selectAll('upcoming');
    this.selectOnlyFirst('families');
  }

  /** Hay algún bloque del cierre con contenido (si no, el atajo no aplica). */
  readonly hasEndingBlocks = computed<boolean>(() =>
    this.states().some((s) => s.autoAvailable && ENDING_BLOCKS.includes(s.id)),
  );

  /** La selección de bloques es la del atajo «Terminare» (sin mirar tiempos). */
  readonly endingOnly = computed<boolean>(() => {
    if (!this.hasEndingBlocks()) return false;
    const states = this.states();
    if (!states.every((s) => s.enabled === (s.autoAvailable && ENDING_BLOCKS.includes(s.id)))) return false;
    const on = (id: PresentationBlockId) => states.find((s) => s.id === id)?.enabled ?? false;
    const full = (id: SelectableBlockId) => {
      const sel = this.selection(id);
      return sel.visible === sel.total;
    };
    return (
      (!on('announcements') || full('announcements')) &&
      (!on('upcoming') || full('upcoming')) &&
      (!on('families') ||
        (this.selection('families').onlyFirst &&
          this.pastFamilyIds().size === 0 &&
          this.nextFamilyIds().size === 0 &&
          !this.showingNextFamilyWeek()))
    );
  });

  /** Sólo el primer bloque con contenido queda encendido. */
  selectOnlyFirstBlock(): void {
    const primero = this.states().find((s) => s.autoAvailable);
    if (!primero) return;
    const next: Partial<Record<PresentationBlockId, boolean>> = {};
    for (const state of this.states()) next[state.id] = state.id === primero.id;
    this.overrides.set(next);
    persistOverrides(next);
  }

  /** Todos los bloques con contenido encendidos y todos sus elementos marcados. */
  selectAllBlocks(): void {
    this.overrides.set({});
    persistOverrides({});
    // El botez, no: con «Toate» sólo su resumen (las fichas, con «Botez»).
    for (const block of SELECTABLE_BLOCKS) {
      if (block === 'baptism') this.selectOnlyFirst(block);
      else this.selectAll(block);
    }
  }

  /** Ids elegibles de un bloque, en orden de proyección, y dónde se guardan. */
  private selectable(block: SelectableBlockId): {
    readonly ids: readonly string[];
    readonly hidden: Signal<ReadonlySet<string>>;
    readonly write: (hidden: ReadonlySet<string>) => void;
  } {
    const stored = (signal: WritableSignal<ReadonlySet<string>>, key: string) => (next: ReadonlySet<string>) => {
      signal.set(next);
      persistHiddenIds(key, next);
    };
    switch (block) {
      case 'announcements':
        return {
          ids: this.announcements.projectable().map((a) => a.id),
          hidden: this.hiddenAnnouncementIds,
          write: stored(this.hiddenAnnouncementIds, HIDDEN_ANNOUNCEMENTS_KEY),
        };
      case 'upcoming':
        return {
          ids: this.schedule.upcomingEvents().map((e) => e.id),
          hidden: this.hiddenEventIds,
          write: stored(this.hiddenEventIds, HIDDEN_EVENTS_KEY),
        };
      case 'families': {
        const week = this.familiesWeek();
        return {
          ids: week ? [FAMILY_SUMMARY_ID, ...week.families.map((f) => f.id)] : [],
          hidden: this.hiddenFamilyIds,
          write: stored(this.hiddenFamilyIds, HIDDEN_FAMILIES_KEY),
        };
      }
      case 'baptism': {
        const baptism = this.baptisms.presented();
        return {
          ids: baptism ? [BAPTISM_SUMMARY_ID, ...baptism.candidates.map((c) => c.id)] : [],
          hidden: this.hiddenCandidateIds,
          write: (next) => this.writeHiddenCandidates(next),
        };
      }
    }
  }

  private updateHidden(
    hidden: WritableSignal<ReadonlySet<string>>,
    key: string,
    id: string,
    visible: boolean,
  ): void {
    hidden.update((current) => {
      const next = new Set(current);
      if (visible) next.delete(id);
      else next.add(id);
      persistHiddenIds(key, next);
      return next;
    });
  }

  /** Muestra u oculta un evento concreto en la proyección. */
  setEventVisible(id: string, visible: boolean): void {
    this.hiddenEventIds.update((current) => {
      const next = new Set(current);
      if (visible) next.delete(id);
      else next.add(id);
      persistHiddenIds(HIDDEN_EVENTS_KEY, next);
      return next;
    });
  }

  private emptySlide(id: PresentationBlockId): readonly PresentationSlide[] {
    return [{ key: id, block: id, titleKey: this.titleKeyOf(id) }];
  }

  private titleKeyOf(id: PresentationBlockId): string {
    return BLOCK_DEFS.find((d) => d.id === id)?.titleKey ?? '';
  }
}

function readStoredOverrides(): Partial<Record<PresentationBlockId, boolean>> {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const valid = new Set<string>(BLOCK_DEFS.map((d) => d.id));
    const out: Partial<Record<PresentationBlockId, boolean>> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (valid.has(key) && typeof value === 'boolean') {
        out[key as PresentationBlockId] = value;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function persistOverrides(overrides: Partial<Record<PresentationBlockId, boolean>>): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    /* almacenamiento no disponible (modo privado): la sesión sigue funcionando */
  }
}

/**
 * Ids ocultos. Los de anuncios ya caducados se quedan en la lista sin
 * consecuencias (no coinciden con nada) y se limpian con «Restablecer».
 */
function readHiddenAnnouncements(): ReadonlySet<string> {
  return readHiddenIds(HIDDEN_ANNOUNCEMENTS_KEY);
}

/** Ids ocultos guardados bajo una clave. Mismo trato para anuncios y eventos. */
function readHiddenIds(key: string): ReadonlySet<string> {
  if (typeof localStorage === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((v): v is string => typeof v === 'string'));
  } catch {
    return new Set();
  }
}

function isDefaultOrder(order: readonly PresentationBlockId[]): boolean {
  return order.length === BLOCK_DEFS.length && order.every((id, index) => id === BLOCK_DEFS[index].id);
}

/** Orden guardado (ids de bloque válidos, sin repetidos). */
function readStoredOrder(): readonly PresentationBlockId[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = new Set<string>(BLOCK_DEFS.map((d) => d.id));
    const order = parsed.filter(
      (v, index): v is PresentationBlockId =>
        typeof v === 'string' && valid.has(v) && parsed.indexOf(v) === index,
    );
    // Quien ya lo tenía así a mano pasa a seguir el orden por defecto.
    return isDefaultOrder(order) ? [] : order;
  } catch {
    return [];
  }
}

function persistOrder(ids: readonly PresentationBlockId[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (ids.length === 0) localStorage.removeItem(ORDER_KEY);
    else localStorage.setItem(ORDER_KEY, JSON.stringify(ids));
  } catch {
    /* almacenamiento no disponible (modo privado): la sesión sigue funcionando */
  }
}

function persistHiddenAnnouncements(ids: ReadonlySet<string>): void {
  persistHiddenIds(HIDDEN_ANNOUNCEMENTS_KEY, ids);
}

function persistHiddenIds(key: string, ids: ReadonlySet<string>): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify([...ids]));
  } catch {
    /* almacenamiento no disponible (modo privado): la sesión sigue funcionando */
  }
}

function readStoredString(key: string): string | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function persistStoredString(key: string, value: string | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* almacenamiento no disponible (modo privado): la sesión sigue funcionando */
  }
}

/** Familias anteriores añadidas: el día en que se añadieron y sus ids. */
interface PastFamilyPick {
  readonly date: string | null;
  readonly ids: readonly string[];
}

/** Familias añadidas a mano para hoy (anteriores o de la semana siguiente). */
function readPastFamilyPick(key: string): PastFamilyPick {
  const empty: PastFamilyPick = { date: null, ids: [] };
  if (typeof localStorage === 'undefined') return empty;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<Record<keyof PastFamilyPick, unknown>>;
    const date = typeof parsed.date === 'string' ? parsed.date : null;
    const ids = Array.isArray(parsed.ids) ? parsed.ids.filter((v): v is string => typeof v === 'string') : [];
    return { date, ids };
  } catch {
    return empty;
  }
}

function persistPastFamilyPick(key: string, pick: PastFamilyPick): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (pick.ids.length === 0) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(pick));
  } catch {
    /* almacenamiento no disponible (modo privado): la sesión sigue funcionando */
  }
}

/** Id de selección de una diapositiva de familias: el resumen o la familia. */
export function familySelectionId(slide: PresentationSlide): string {
  return slide.family?.id ?? FAMILY_SUMMARY_ID;
}

/** Id de selección de una diapositiva del botez: el resumen o el candidato. */
export function candidateSelectionId(slide: PresentationSlide): string {
  return slide.candidate?.id ?? BAPTISM_SUMMARY_ID;
}

/**
 * Id de un elemento de otro botez: la fecha delante, porque el mismo
 * candidato (o el resumen) puede estar en varios desplegables.
 */
export function otherCandidateId(date: string, candidateId: string | null): string {
  return `${date}/${candidateId ?? BAPTISM_SUMMARY_ID}`;
}
