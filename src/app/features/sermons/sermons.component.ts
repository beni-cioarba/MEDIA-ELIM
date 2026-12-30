import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { BIBLE_BOOK_ORDER, bookName, isNewTestament, parseRef, refLabel } from '../../core/bible/bible-refs';
import { APP_PATHS } from '../../core/navigation/app-paths';
import { LanguageService } from '../../core/services/language.service';
import { SermonEntry, SermonKind, durationMinutes, formatClock, speakerInitials } from '../../core/sermons/sermon.model';
import { SERMON_ENTRIES } from '../../core/sermons/sermons.index';
import { FilterOption, FilterSelectComponent } from '../../shared/filter-select/filter-select.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { dateParts, formatSermonDate } from './sermons.format';
import { PluralPipe } from '../../shared/plural.pipe';

/** Mensajes del mismo programa (un culto), en el orden del índice. */
interface ProgramGroup {
  readonly programId: string;
  readonly date: string;
  readonly service: SermonEntry['service'];
  readonly entries: readonly SermonEntry[];
}

type Facet = 'kind' | 'speaker' | 'book' | 'query';

/**
 * Cultos por tanda. Con todos a la vez la lista medía 16.000 px en el
 * teléfono y crece unos tres cultos por semana (30/12/2026).
 */
const PROGRAMS_PER_PAGE = 6;

/** Quita diacríticos y mayúsculas: «Stăpânește» se encuentra escribiendo «stapaneste». */
const fold = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();

/**
 * Predici — `/predici`.
 *
 * Una fila por **culto** (fecha en columna fija a la izquierda) y, dentro, la
 * predicación en grande y los îndemnuri en compacto. Los filtros salen de los
 * datos y sólo aparecen cuando separan algo (con un único predicador no hay
 * selector de predicador). Diseño: `docs/ai/82-predici.md`.
 */
@Component({
  selector: 'app-sermons',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, PluralPipe, RouterLink, IconComponent, FilterSelectComponent],
  templateUrl: './sermons.component.html',
  styleUrl: './sermons.component.scss',
})
export class SermonsComponent {
  protected readonly lang = inject(LanguageService).current;
  protected readonly base = `/${APP_PATHS.sermons}`;
  protected readonly clock = formatClock;
  protected readonly initials = speakerInitials;

  protected readonly query = signal('');
  protected readonly kind = signal<SermonKind | null>(null);
  protected readonly speaker = signal('');
  protected readonly book = signal('');

  /** Tandas abiertas. Con otro filtro se vuelve a la primera. */
  private readonly page = linkedSignal<string, number>({
    source: () => this.filterString(),
    computation: () => 1,
  });

  constructor() {
    // Los filtros viven en la dirección: al volver de un mensaje, al recargar o
    // al pasar el enlace se ve la misma lista. `?predicator=` admite la persona
    // (llega así desde su perfil) o el nombre de quien no tiene perfil.
    const params = inject(ActivatedRoute).snapshot.queryParamMap;
    const speaker = params.get('predicator');
    const entry = SERMON_ENTRIES.find((e) => speaker && (e.speaker.personId === speaker || e.speaker.name === speaker));
    if (entry) this.speaker.set(entry.speaker.name);
    this.kind.set(this.kinds.find((k) => k === params.get('tip')) ?? null);
    const book = params.get('carte');
    if (book && SERMON_ENTRIES.some((e) => e.passages.some((p) => parseRef(p).book === book))) this.book.set(book);
    this.query.set(params.get('q') ?? '');
    this.page.set(Math.max(1, Math.trunc(Number(params.get('pagina'))) || 1));

    let first = true;
    effect(() => {
      const query = this.queryString();
      // En la primera pasada la dirección ya es la que se acaba de leer.
      if (first) {
        first = false;
        return;
      }
      // Con el estado del router: sin él, «atrás» perdía la altura de la página.
      this.location.replaceState(this.base, query, this.location.getState());
    });
  }

  private readonly location = inject(Location);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  /** Filtros y tandas abiertas, como `?…` de la dirección. */
  private readonly queryString = computed(() => {
    const params = new URLSearchParams(this.filterString());
    if (this.page() > 1) params.set('pagina', String(this.page()));
    return params.toString();
  });

  private readonly filterString = computed(() => {
    const params = new URLSearchParams();
    const q = this.query().trim();
    const kind = this.kind();
    const name = this.speaker();
    if (q) params.set('q', q);
    if (kind) params.set('tip', kind);
    if (name) params.set('predicator', SERMON_ENTRIES.find((e) => e.speaker.name === name)?.speaker.personId ?? name);
    if (this.book()) params.set('carte', this.book());
    return params.toString();
  });

  protected readonly total = SERMON_ENTRIES.length;
  protected readonly kinds = (['predica', 'indemn'] as const).filter((k) => SERMON_ENTRIES.some((e) => e.kind === k));
  private readonly translate = inject(TranslateService);

  /** ¿Pasa `e` todos los filtros salvo `except`? (los recuentos de un filtro no dependen de sí mismo). */
  private matches(e: SermonEntry, except?: Facet): boolean {
    if (except !== 'kind' && this.kind() && e.kind !== this.kind()) return false;
    if (except !== 'speaker' && this.speaker() && e.speaker.name !== this.speaker()) return false;
    if (except !== 'book' && this.book() && !e.passages.some((p) => parseRef(p).book === this.book())) return false;
    const q = except === 'query' ? '' : fold(this.query().trim());
    if (!q) return true;
    const lang = this.lang();
    const haystack = fold(
      [e.title.ro, e.title.es, e.bigIdea[lang], e.speaker.name, ...e.passages.map((p) => refLabel(parseRef(p), lang))].join(' '),
    );
    return q.split(/\s+/).every((word) => haystack.includes(word));
  }

  /** Mensajes que deja cada filtro con los demás aplicados (el número de «todos»). */
  protected facetTotal(facet: Facet): number {
    return SERMON_ENTRIES.filter((e) => this.matches(e, facet)).length;
  }

  /** Predicadores, por nombre, con cuántos mensajes quedan de cada uno. */
  protected readonly speakerOptions = computed<readonly FilterOption[]>(() => {
    const names = [...new Set(SERMON_ENTRIES.map((e) => e.speaker.name).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const pool = SERMON_ENTRIES.filter((e) => this.matches(e, 'speaker'));
    return names.map((name) => ({ value: name, label: name, count: pool.filter((e) => e.speaker.name === name).length }));
  });

  /** Libros en el orden del canon, agrupados por Testamento, con su recuento. */
  protected readonly bookOptions = computed<readonly FilterOption[]>(() => {
    const lang = this.lang();
    const pool = SERMON_ENTRIES.filter((e) => this.matches(e, 'book'));
    const used = new Set(SERMON_ENTRIES.flatMap((e) => e.passages.map((p) => parseRef(p).book)));
    const old = this.translate.instant('sermons.old_testament') as string;
    const nt = this.translate.instant('sermons.new_testament') as string;
    return BIBLE_BOOK_ORDER.filter((b) => used.has(b)).map((code) => ({
      value: code,
      label: bookName(code, lang),
      group: isNewTestament(code) ? nt : old,
      count: pool.filter((e) => e.passages.some((p) => parseRef(p).book === code)).length,
    }));
  });

  protected readonly filtered = computed(() => SERMON_ENTRIES.filter((e) => this.matches(e)));

  protected readonly groups = computed<readonly ProgramGroup[]>(() => {
    const groups: { programId: string; date: string; service: SermonEntry['service']; entries: SermonEntry[] }[] = [];
    for (const e of this.filtered()) {
      const last = groups.at(-1);
      if (last?.programId === e.programId) last.entries.push(e);
      else groups.push({ programId: e.programId, date: e.date, service: e.service, entries: [e] });
    }
    return groups;
  });

  protected readonly visibleGroups = computed(() => this.groups().slice(0, this.page() * PROGRAMS_PER_PAGE));

  /** Mensajes que quedan por enseñar. */
  protected readonly remaining = computed(() =>
    this.groups()
      .slice(this.page() * PROGRAMS_PER_PAGE)
      .reduce((n, g) => n + g.entries.length, 0),
  );

  /**
   * Abre la tanda siguiente y pasa el foco a su primer mensaje: el botón baja
   * con la lista (o desaparece) y quien va con teclado se quedaría sin sitio.
   */
  protected showMore(): void {
    const from = this.visibleGroups().length;
    this.page.update((n) => n + 1);
    afterNextRender(
      () => {
        const program = this.host.querySelectorAll<HTMLElement>('.sl__program')[from];
        program?.querySelector<HTMLElement>('.sl__link')?.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  protected readonly filtering = computed(() => !!(this.query() || this.kind() || this.speaker() || this.book()));

  protected clear(): void {
    this.query.set('');
    this.kind.set(null);
    this.speaker.set('');
    this.book.set('');
  }

  protected parts(iso: string) {
    return dateParts(iso, this.lang());
  }

  protected longDate(iso: string): string {
    return formatSermonDate(iso, this.lang());
  }

  protected passages(e: SermonEntry): string {
    return e.passages.map((p) => refLabel(parseRef(p), this.lang())).join('; ');
  }

  protected minutes(e: SermonEntry): number {
    return durationMinutes(e.startS, e.endS);
  }

  protected thumb(e: SermonEntry, fallback = false): string {
    return `https://i.ytimg.com/vi/${e.youtubeId}/${fallback ? 'mqdefault' : 'hq720'}.jpg`;
  }

  protected thumbError(event: Event, e: SermonEntry): void {
    const img = event.target as HTMLImageElement;
    const fallback = this.thumb(e, true);
    if (img.src !== fallback) img.src = fallback;
  }

  protected value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
