import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  HostListener,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { NgTemplateOutlet } from '@angular/common';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ViewerDocument } from '../../shared/viewer/core/viewer-document.model';
import { CHURCH_CONFIG } from '../../core/church.config';
import { APP_PATHS } from '../../core/navigation/app-paths';
import {
  FamilyPrayerService,
  PrayerFamilyView,
  PrayerWeekView,
} from '../../core/services/family-prayer.service';
import { DocTocComponent, TocEntry } from '../../shared/doc-toc/doc-toc.component';
import { DockActionsService } from '../../shared/floating-actions/dock-actions.service';
import { NearViewportDirective } from '../../shared/near-viewport/near-viewport.directive';
import { PageSectionComponent } from '../../shared/page-section/page-section.component';
import { ShareButtonComponent } from '../../shared/share-button/share-button.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { FamilyCardComponent } from './public/family-card/family-card.component';
import { FamilyFinderComponent } from './family-finder/family-finder.component';
import { FamilyLinkComponent } from './family-link/family-link.component';
import { FamilyPdfComponent } from './family-pdf/family-pdf.component';
import { FamilySummaryComponent } from './family-summary/family-summary.component';
import { PluralPipe } from '../../shared/plural.pipe';

/** Prefijo del `id` de cada semana en el documento (`#saptamana-2026-09-20`). */
const ANCLA_SEMANA = 'saptamana-';

/** Semanas que se ven enteras al bajar: la que se anuncia y la anterior. */
const SEMANAS_DESPLEGADAS = 2;

/**
 * «Rugăciune pentru familii» — las familias por las que ora la iglesia, semana
 * a semana.
 *
 * ── Un feed, no una página y un archivo ───────────────────────────────
 * Arriba la semana que se anuncia y, al seguir bajando, la anterior: resumen
 * (quiénes) + una ficha por familia. Es la misma ficha que se proyecta el
 * domingo. Las demás van plegadas, una fila por semana con sus apellidos:
 * todas abiertas, con 17 semanas, eran 87.000 px en el teléfono (30/12/2026).
 *
 *  - `/rugaciune-pentru-familii`           → empieza arriba, en la actual.
 *  - `/rugaciune-pentru-familii/<domingo>` → el mismo feed, colocado en esa
 *    semana (enlace para compartir). `#<familia>-<domingo>` lleva a una ficha.
 *
 * ── Carga progresiva ──────────────────────────────────────────────────
 * Cada semana son ~5 fichas con foto y una medición de maquetación
 * (`FamilyCardComponent.fitPhotoColumn`); con un año de semanas serían
 * cientos. Por eso **sólo se pinta lo que hace falta**: la semana anterior
 * empieza como un esqueleto con su alto aproximado y se pinta cuando le falta
 * pantalla y media para aparecer (`appNearViewport`); una plegada, al abrirse.
 *
 * Todas están en el documento desde el principio, cada una con su `id`: la
 * barra de desplazamiento dice la verdad, el índice puede saltar a cualquier
 * semana y **el pie de la web sigue siendo alcanzable**.
 *
 * ── Índice ────────────────────────────────────────────────────────────
 * El de la confesión de fe (`app-doc-toc`): columna fija a la derecha desde
 * `xl` y, por debajo, una hoja que se abre desde el dock. Una entrada por
 * semana y, bajo la semana en la que se está, sus familias. Encima va el
 * buscador de familias (`FamilyFinderComponent`): con las familias de las demás
 * semanas plegadas, es la forma de llegar a una sin saber cuándo le tocó.
 */
@Component({
  selector: 'app-family-prayer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    NgTemplateOutlet,
    TranslatePipe, PluralPipe,
    PageSectionComponent,
    ShareButtonComponent,
    IconComponent,
    DocTocComponent,
    NearViewportDirective,
    FamilyCardComponent,
    FamilyFinderComponent,
    FamilyLinkComponent,
    FamilySummaryComponent,
    FamilyPdfComponent,
  ],
  templateUrl: './family-prayer.component.html',
  styleUrl: './family-prayer.component.scss',
})
export class FamilyPrayerComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly config = inject(CHURCH_CONFIG);
  protected readonly prayer = inject(FamilyPrayerService);

  private readonly params = toSignal(this.route.paramMap);
  private readonly toc = viewChild(DocTocComponent);
  private readonly destroyRef = inject(DestroyRef);

  /** Domingo pedido en la URL, o `null` para empezar por la semana en curso. */
  protected readonly requested = computed<string | null>(() => this.params()?.get('week') ?? null);

  /** Todas las semanas publicadas: la actual y, debajo, las anteriores. */
  protected readonly weeks = this.prayer.feed;

  /** Las que se despliegan solas al bajar… */
  protected readonly recientes = computed(() => this.weeks().slice(0, SEMANAS_DESPLEGADAS));

  /** …y las que van plegadas, una fila cada una. */
  protected readonly anteriores = computed(() => this.weeks().slice(SEMANAS_DESPLEGADAS));

  /** «Biru · Cifor · Marc»: por quiénes se oró esa semana, cada apellido una vez. */
  protected apellidos(week: PrayerWeekView): string {
    return [...new Set(week.families.map((family) => family.surname))].join(' · ');
  }

  /**
   * La URL pide una semana que no existe. Una semana prevista sí existe: su
   * enlace abre «Săptămânile următoare» y lleva a ella (se comparte antes de
   * su domingo para que las familias la vean).
   */
  protected readonly notFound = computed<boolean>(() => {
    const date = this.requested();
    return date !== null && this.prayer.byDate(date) === null && !this.esPrevista(date);
  });

  private esPrevista(date: string): boolean {
    return this.prayer.upcoming().some((w) => w.presentedOn === date);
  }

  /**
   * Semanas ya pintadas. Empieza con la primera (lo que se ve al entrar) y
   * la pedida en la URL. De las plegadas dice también cuáles están abiertas.
   */
  private readonly pintadas = signal<ReadonlySet<string>>(
    new Set(
      [this.prayer.feed()[0]?.presentedOn, this.route.snapshot.paramMap.get('week')].filter(
        (d): d is string => !!d,
      ),
    ),
  );

  protected estaPintada(week: PrayerWeekView): boolean {
    return this.pintadas().has(week.presentedOn);
  }

  protected pintar(week: PrayerWeekView): void {
    if (this.estaPintada(week)) return;
    this.pintadas.update((previas) => new Set(previas).add(week.presentedOn));
  }

  /**
   * Abrir o cerrar una semana a mano. Al cerrarla se quita su contenido: sus
   * fichas, escondidas, contarían como «ya leídas» para el índice.
   */
  protected alAlternarSemana(week: PrayerWeekView, event: Event): void {
    if ((event.target as HTMLDetailsElement).open) {
      this.pintar(week);
      return;
    }
    this.pintadas.update((previas) => new Set([...previas].filter((d) => d !== week.presentedOn)));
  }

  // ── Semanas previstas ──────────────────────────────────────────────

  /**
   * Semanas cargadas por adelantado (la más próxima primero). No entran en
   * el feed ni en el índice: van en un desplegable cerrado encima de la
   * semana en curso, para revisarlas antes de su domingo.
   */
  protected readonly previstas = this.prayer.upcoming;

  /**
   * Se pintan al abrir el desplegable por primera vez (y no se despintan).
   * Un enlace a una semana prevista (o a una de sus familias) lo abre ya.
   */
  protected readonly previstasAbiertas = signal(this.enlaceAPrevista());

  protected alAlternarPrevistas(event: Event): void {
    if ((event.target as HTMLDetailsElement).open) this.previstasAbiertas.set(true);
  }

  /**
   * La URL de entrada lleva a una semana prevista o a una de sus familias.
   * Lee la ruta (no `location`): corre al crear la página, también en el
   * prerenderizado, donde no hay `location`.
   */
  private enlaceAPrevista(): boolean {
    const week = this.route.snapshot.paramMap.get('week');
    const hash = this.route.snapshot.fragment ?? '';
    return this.prayer
      .upcoming()
      .some(
        (w) =>
          w.presentedOn === week ||
          (!!hash && w.families.some((f) => f.anchor === hash)),
      );
  }

  // ── Índice ─────────────────────────────────────────────────────────

  /** Semana en la que se está (la que despliega sus familias en el índice). */
  private readonly semanaActiva = signal<string | null>(null);

  /** Ancla (de semana o de familia) → domingo de su semana. */
  private readonly semanaDeAncla = computed(() => {
    const mapa = new Map<string, string>();
    for (const week of [...this.previstas(), ...this.weeks()]) {
      mapa.set(this.weekAnchor(week), week.presentedOn);
      for (const family of week.families) mapa.set(family.anchor, week.presentedOn);
    }
    return mapa;
  });

  /**
   * Una entrada por semana (número + fechas) y, bajo la activa, sus familias.
   * Desplegar sólo la activa mantiene el índice corto aunque haya un año de
   * semanas: el resto de familias está a un toque, al llegar a su semana. Las
   * de una semana plegada no se enseñan: sus fichas aún no están.
   */
  protected readonly tocEntries = computed<readonly TocEntry[]>(() => {
    const activa = this.semanaActiva() ?? this.weeks()[0]?.presentedOn;
    return this.weeks().flatMap((week) => [
      {
        id: this.weekAnchor(week),
        level: 1 as const,
        badge: String(week.number),
        label: this.prayer.formatShortRange(week),
      },
      ...(week.presentedOn === activa && this.estaPintada(week)
        ? week.families.map((family) => ({ id: family.anchor, level: 2 as const, label: family.fullName }))
        : []),
    ]);
  });

  /** Sólo tiene sentido con más de una semana. */
  protected readonly conIndice = computed(() => this.weeks().length > 1);

  protected alCambiarActivo(id: string): void {
    const semana = this.semanaDeAncla().get(id);
    if (semana) this.semanaActiva.set(semana);
  }

  /**
   * Antes de saltar: la semana de destino se pinta ya (con el salto seco no
   * pasaría por el observador hasta después) y el panel del móvil se cierra,
   * que taparía el destino.
   */
  protected alElegirDelIndice(id: string): void {
    this.cerrarPanel(false);
    const semana = this.semanaDeAncla().get(id);
    const week = this.weeks().find((w) => w.presentedOn === semana);
    if (week) this.pintar(week);
  }

  // ── Buscador de familias ───────────────────────────────────────────

  protected readonly busqueda = signal('');

  /** También las previstas: quien se busca quiere saber cuándo le toca. */
  protected readonly semanasParaBuscar = computed(() => [...this.previstas(), ...this.weeks()]);

  /**
   * Se vacía al elegir: vuelve el índice, ya con la familia marcada, y en el
   * móvil se recoge la lista, que está encima del destino y lo movería.
   */
  protected alElegirFamilia(ancla: string): void {
    this.busqueda.set('');
    this.llevarA(ancla, true);
  }

  // ── Panel del teléfono (índice desde el dock) ───────────────────────

  protected readonly panelAbierto = signal(false);

  private alternarPanel(): void {
    const abierto = !this.panelAbierto();
    this.panelAbierto.set(abierto);
    // El dock vive fuera de la página: se aparta por una clase en el `body`.
    document.body.classList.toggle('has-doc-panel', abierto);
    // `setTimeout` y no `rAF`: tiene que llegar después de que Angular quite
    // el `display: none` (un elemento oculto no acepta el foco).
    if (abierto) setTimeout(() => this.toc()?.enfocarCompacto(true));
  }

  @HostListener('document:keydown.escape')
  protected alPulsarEscape(): void {
    this.cerrarPanel(true);
  }

  private cerrarPanel(devolverFoco: boolean): void {
    if (!this.panelAbierto()) return;
    this.panelAbierto.set(false);
    document.body.classList.remove('has-doc-panel');
    if (devolverFoco) document.querySelector<HTMLElement>('.dock__btn--page')?.focus();
  }

  // ── Enlaces ────────────────────────────────────────────────────────

  protected readonly currentLink = `/${APP_PATHS.familyPrayer}`;

  protected weekAnchor(week: PrayerWeekView): string {
    return `${ANCLA_SEMANA}${week.presentedOn}`;
  }

  protected weekLink(week: PrayerWeekView): string {
    return `/${APP_PATHS.familyPrayer}/${week.presentedOn}`;
  }

  /** Enlace público de la semana (siempre con fecha: no cambia de contenido). */
  private readonly translate = inject(TranslateService);

  /**
   * Fotos de una semana para el visor documental (`[appViewable]` de cada
   * ficha): las familias con foto, en su orden, con nombre, hijos, semana y
   * fecha; desde una se pasa a las demás. Se calcula una vez por semana e
   * idioma (la plantilla la pide en cada ficha).
   */
  private readonly media = new WeakMap<PrayerWeekView, { lang: string; items: readonly ViewerDocument[] }>();

  protected weekMedia(week: PrayerWeekView): readonly ViewerDocument[] {
    const lang = this.translate.getCurrentLang() ?? '';
    const cached = this.media.get(week);
    if (cached?.lang === lang) return cached.items;
    const section = this.translate.instant('family_prayer.title') as string;
    const range = this.prayer.formatRange(week);
    const items = week.families.flatMap((family): ViewerDocument[] => {
      const photo = family.photo;
      if (!photo) return [];
      const childrenLabel = this.translate.instant(
        family.children.length === 1 ? 'family_prayer.children_one' : 'family_prayer.children_other',
      ) as string;
      return [
        {
          src: photo.src,
          mimeType: 'image/webp',
          srcset: photo.srcset,
          thumb: photo.thumb,
          name: family.fullName,
          alt: this.translate.instant('family_prayer.photo_alt', { name: family.fullName }) as string,
          date: week.presentedOn,
          meta: [section],
          description: family.children.length ? `${childrenLabel}: ${family.children.join(', ')}` : undefined,
          details: [{ label: this.translate.instant('doc_viewer.field_week') as string, value: range }],
          downloadName: `${family.id}-${week.presentedOn}.webp`,
        },
      ];
    });
    this.media.set(week, { lang, items });
    return items;
  }

  /** Posición de la foto de una familia en la galería de su semana. */
  protected mediaIndex(week: PrayerWeekView, family: PrayerFamilyView): number {
    return this.weekMedia(week).findIndex((item) => item.src === family.photo?.src);
  }

  protected weekUrl(week: PrayerWeekView): string {
    return `${this.config.publicUrl.replace(/\/$/, '')}${this.weekLink(week)}`;
  }

  /** Enlace a la ficha de una familia dentro de su semana. */
  protected familyUrl(week: PrayerWeekView, family: PrayerFamilyView): string {
    return `${this.weekUrl(week)}#${family.anchor}`;
  }

  /** Semanas que han pasado desde la que se anuncia (0 = la actual). */
  protected weeksAgo(index: number): number {
    return this.weeks()[0]?.status === 'current' ? index : index + 1;
  }

  constructor() {
    /*
     * Por debajo de `xl` el índice no ocupa pantalla: un botón del dock abre
     * la hoja (mismo patrón que la confesión de fe). Sólo si hay más de una
     * semana.
     */
    if (this.conIndice()) {
      const dock = inject(DockActionsService);
      const body = inject(DOCUMENT).body;
      dock.set([
        {
          id: 'family-prayer-weeks',
          labelKey: 'family_prayer.toc.panel',
          svgPath: 'M4 7h16M4 12h16M4 17h9',
          pressed: this.panelAbierto,
          compactOnly: true,
          run: () => this.alternarPanel(),
        },
      ]);
      this.destroyRef.onDestroy(() => {
        dock.clear();
        body.classList.remove('has-doc-panel');
      });
    }

    /*
     * Entrada por enlace: `/…/<domingo>` coloca el feed en esa semana y
     * `#<familia>-<domingo>` en la ficha. También se acepta el formato
     * anterior (`#<familia>` a secas), que sigue en enlaces ya compartidos.
     * Se hace aquí y no con el `anchorScrolling` del router: el router busca
     * el ancla antes de que esta página la haya pintado.
     */
    afterNextRender(() => {
      const destino = this.destinoDelEnlace();
      if (destino) this.llevarA(destino);
    });
  }

  /**
   * Salta a una semana o a una ficha que puede no estar pintada todavía: por
   * el enlace de entrada o desde el buscador. `enfocar` pasa el foco a la
   * ficha, para quien venía de un resultado que ya no está en la página.
   */
  private llevarA(destino: string, enfocar = false): void {
    const prevista = this.esAnclaPrevista(destino);
    const week = this.weeks().find((w) => w.presentedOn === this.semanaDeAncla().get(destino));
    if (prevista) this.previstasAbiertas.set(true);
    if (week) this.pintar(week);
    // Una macrotarea: llega después de que Angular pinte la semana.
    setTimeout(() => {
      const toc = this.toc();
      // Pudo abrirse antes y volver a cerrarse a mano: la señal no cambia.
      const plegable = prevista && document.getElementById(destino)?.closest('details');
      if (plegable) plegable.open = true;
      // Las previstas no están en el índice: salto directo.
      if (toc && !prevista) toc.irA(destino);
      else document.getElementById(destino)?.scrollIntoView({ behavior: 'instant' });
      if (enfocar) this.enfocar(destino);
      this.asentar(destino);
    });
  }

  private enfocar(destino: string): void {
    const el = document.getElementById(destino);
    if (!el) return;
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }

  /**
   * Mantiene el destino de un salto en su sitio mientras la página termina de
   * llegar.
   *
   * En una carga en frío, después del salto aún llegan las fuentes y las
   * fotos, y las fichas se remaquetan (`fitPhotoColumn`): el destino acababa
   * medio tapado por la cabecera. Durante un segundo y medio, cada vez que el
   * documento cambia de alto se vuelve a alinear, **salvo que el usuario ya
   * se haya movido**: entonces manda él.
   */
  private asentar(destino: string): void {
    const el = document.getElementById(destino);
    if (!el) return;
    const alinear = () => el.scrollIntoView({ behavior: 'instant', block: 'start' });
    const ro = new ResizeObserver(alinear);
    const soltar = () => {
      ro.disconnect();
      clearTimeout(tope);
      for (const evento of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) {
        removeEventListener(evento, soltar);
      }
    };
    const tope = setTimeout(soltar, 1500);
    for (const evento of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) {
      addEventListener(evento, soltar, { passive: true, once: true });
    }
    ro.observe(document.documentElement);
    this.destroyRef.onDestroy(soltar);
  }

  private esAnclaPrevista(ancla: string): boolean {
    const semana = this.semanaDeAncla().get(ancla);
    return !!semana && this.esPrevista(semana);
  }

  /** Ancla a la que lleva la URL de entrada, o `null` si es arriba del todo. */
  private destinoDelEnlace(): string | null {
    const hash = decodeURIComponent(location.hash.replace(/^#/, ''));
    const anclas = this.semanaDeAncla();
    if (hash && anclas.has(hash)) return hash;

    const prevista = this.previstas().find((w) => w.presentedOn === this.requested());
    if (prevista) {
      return prevista.families.find((f) => f.id === hash)?.anchor ?? this.weekAnchor(prevista);
    }

    const week = this.weeks().find((w) => w.presentedOn === this.requested());
    if (!week) return null;
    const legado = week.families.find((f) => f.id === hash);
    if (legado) return legado.anchor;
    return week === this.weeks()[0] ? null : this.weekAnchor(week);
  }
}
