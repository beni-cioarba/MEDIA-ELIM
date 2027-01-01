import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnInit,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { PAGE_PREVIEW } from '../../core/navigation/page-preview';
import { BaptismsService } from '../../core/services/baptisms.service';
import { FamilyPrayerService } from '../../core/services/family-prayer.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { CHURCH_CONFIG } from '../../core/church.config';
import { PRESENTATION_BLOCKS } from '../../core/presentation/blocks';
import { PresentationService } from '../../core/presentation.service';
import { YouTubeService } from '../../core/youtube.service';
import { CarouselService } from '../../core/services/carousel.service';
import { AnnouncementsService, announcementParts } from '../../core/services/announcements.service';
import { PresentationSyncService } from '../../core/services/presentation-sync.service';
import { SlideProgressDirective } from '../../shared/slide-progress/slide-progress.directive';
import { ServiceCountdownComponent } from '../../shared/service-countdown/service-countdown.component';
import { StageClockComponent } from '../../shared/stage-clock/stage-clock.component';
import { PresentationDisplayService } from '../../core/services/presentation-display.service';
import {
  PresentationBlocksService,
  PresentationSlide,
} from '../../core/services/presentation-blocks.service';
import { StageBlockId, blockIdFromSlug } from '../../core/navigation/app-paths';
import { PresentationSettingsComponent } from '../../shared/presentation-settings/presentation-settings.component';
import { AnnouncementBlockComponent } from './blocks/announcement-block/announcement-block.component';
import { SocialsBlockComponent } from './blocks/socials-block/socials-block.component';
import { StreamsBlockComponent } from './blocks/streams-block/streams-block.component';
import { GalleryBlockComponent } from './blocks/gallery-block/gallery-block.component';
import { WeeklyBlockComponent } from './blocks/weekly-block/weekly-block.component';
import { UpcomingBlockComponent } from './blocks/upcoming-block/upcoming-block.component';
import { BibleBlockComponent } from './blocks/bible-block/bible-block.component';
import { BreadcrumbTailService } from '../../core/navigation/breadcrumb-tail.service';
import { LocationBlockComponent } from './blocks/location-block/location-block.component';
import { BaptismBlockComponent } from './blocks/baptism-block/baptism-block.component';
import { FamilyBlockComponent } from './blocks/family-block/family-block.component';
import { CausesBlockComponent } from './blocks/causes-block/causes-block.component';
import { TalentBlockComponent } from './blocks/talent-block/talent-block.component';
import { ImpreunaBlockComponent } from './blocks/impreuna-block/impreuna-block.component';
import { WebsiteBlockComponent } from './blocks/website-block/website-block.component';

/**
 * Bloques que en la web tienen sección propia y por eso **no** entran en el
 * panel completo (`/media`): los anuncios viven en `/anunturi`, la oración por
 * las familias en `/rugaciune-pentru-familii`, las causas en
 * `/cauze-de-rugaciune` y la lectura bíblica en
 * `/media/citirea-bibliei`. En la proyección siguen entrando.
 */
/** Título de la página del panel completo (`/media`): el mismo que su `<title>`. */
const PANEL_TITLE_KEY = 'seo.media.title';

const WEB_PANEL_EXCLUDED: ReadonlySet<StageBlockId> = new Set<StageBlockId>([
  'announcements',
  'families',
  'baptism',
  'causes',
  'talent',
  'impreuna',
  'bible',
  'website',
]);

/**
 * Diapositiva del escenario: las del carrusel más `location`, que sólo
 * existe en la web pública.
 */
interface StageSlide extends Omit<PresentationSlide, 'block'> {
  readonly block: StageBlockId;
}

/**
 * Escenario multimedia (`.stage`) — el módulo que se proyecta en el templo.
 *
 * Sirve **tres** modos con un único componente (y por tanto un único chunk y
 * una única hoja de estilos):
 *  - `/media`          → todos los bloques, uno debajo de otro.
 *  - `/media/:blockId` → un bloque como página propia (enlaces del menú).
 *  - pantalla completa → carrusel con las diapositivas activas.
 *
 * El contenido vive en `./blocks/*` y el estado en `core/services`:
 *  - `CarouselService`             → diapositiva activa, pausa, progreso.
 *  - `PresentationBlocksService`   → qué bloques entran y cómo se expanden
 *                                    en diapositivas (un anuncio = una).
 *  - `PresentationDisplayService`  → QR visible y su tamaño.
 *  - `ScheduleService` / `ClockService` → datos temporales compartidos.
 *
 * `ViewEncapsulation.None`: `stage.component.scss` es la hoja del escenario
 * completo y necesita alcanzar el DOM de los bloques hijos (todas las clases
 * usan BEM namespaced, así que no hay riesgo de colisión).
 */
@Component({
    selector: 'app-stage',
    imports: [
        NgTemplateOutlet,
        TranslatePipe,
        SlideProgressDirective,
        ServiceCountdownComponent,
        StageClockComponent,
        PresentationSettingsComponent,
        AnnouncementBlockComponent,
        SocialsBlockComponent,
        StreamsBlockComponent,
        GalleryBlockComponent,
        WeeklyBlockComponent,
        UpcomingBlockComponent,
        BibleBlockComponent,
        FamilyBlockComponent,
        BaptismBlockComponent,
        CausesBlockComponent,
        TalentBlockComponent,
        ImpreunaBlockComponent,
        WebsiteBlockComponent,
        LocationBlockComponent,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    templateUrl: './stage.component.html',
    styleUrl: './stage.component.scss'
})
export class StageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly pagePreview = inject(PAGE_PREVIEW);
  private readonly familyPrayer = inject(FamilyPrayerService);
  private readonly baptisms = inject(BaptismsService);

  /**
   * Páginas de la vista `solo` de familias o de un botez (resumen + una por
   * familia o candidato), para quien la recorre o imprime: así no tiene que
   * conocer los datos. `null` fuera de ella.
   */
  protected readonly soloPages = computed<number | null>(() => {
    if (!this.presentation.isSolo()) return null;
    const params = this.queryParams();
    const week = this.familyPrayer.anyByDate(params?.get('familii'));
    if (week) return week.families.length + 1;
    const baptism = this.baptisms.byDate(params?.get('botez'));
    return baptism ? baptism.candidates.length + 1 : null;
  });
  private readonly youtube = inject(YouTubeService);
  private readonly announcements = inject(AnnouncementsService);
  private readonly sync = inject(PresentationSyncService);

  protected readonly config = inject(CHURCH_CONFIG);
  protected readonly presentation = inject(PresentationService);
  protected readonly carousel = inject(CarouselService);
  protected readonly blocks = inject(PresentationBlocksService);
  protected readonly display = inject(PresentationDisplayService);

  protected readonly fullscreen = this.presentation.isFullscreen;

  /** Clave del título de cada bloque, para el hueco de carga de la web. */
  protected readonly blockTitles: Readonly<Record<string, string>> = {
    ...Object.fromEntries(PRESENTATION_BLOCKS.map((block) => [block.id, block.titleKey])),
    location: 'location.title',
  };

  /**
   * Bloques del panel completo de la web (`/media`): los proyectables en su
   * orden más la ubicación, **menos** los que ya tienen sección propia en la
   * web (`WEB_PANEL_EXCLUDED`), que en la web sólo se ven allí y en la proyección.
   */
  private readonly allBlocks = computed<readonly StageBlockId[]>(() => [
    ...this.blocks.allBlockIds().filter((id) => !WEB_PANEL_EXCLUDED.has(id)),
    'location',
  ]);

  /**
   * El escenario es **el** contenido principal del documento: sólo en la
   * ventana de proyección, donde va sin maqueta. En la web ya está dentro del
   * `main` de `MainLayoutComponent`.
   */
  readonly landmark = input(false, { transform: booleanAttribute });

  private readonly params = toSignal(this.route.paramMap);

  /** Bloque pedido por la URL (`/media/galerie`), o `null` para verlos todos. */
  protected readonly selectedBlock = computed<StageBlockId | null>(() =>
    blockIdFromSlug(this.params()?.get('blockId')),
  );

  /**
   * Clave del título de la página (`h1`) en la web: el del bloque pedido por
   * la URL o, en el panel completo, el de la sección. `null` al proyectar:
   * una diapositiva no es una página.
   */
  protected readonly pageTitleKey = computed<string | null>(() => {
    if (this.fullscreen()) return null;
    if (!this.selectedBlock()) return PANEL_TITLE_KEY;
    return this.renderedSlides()[0]?.titleKey ?? PANEL_TITLE_KEY;
  });

  /**
   * Diapositivas que se renderizan:
   *  - en proyección → sólo las activas, en el orden del carrusel;
   *  - con un bloque en la URL → sólo las de ese bloque;
   *  - si no → todas (el filtro de bloques sólo afecta al Play).
   * En los tres casos el bloque de anuncios va expandido: una por anuncio.
   */
  protected readonly renderedSlides = computed<readonly StageSlide[]>(() => {
    const solo = this.soloSlide();
    if (solo) return [solo];
    if (this.fullscreen()) return this.carousel.slides();
    const selected = this.selectedBlock();
    const ids = selected ? [selected] : this.allBlocks();
    return ids.flatMap((id) => this.expand(id));
  });

  /**
   * Diapositiva **a sangre**: sin margen de área segura, a toda la pantalla.
   * Los bloques de oración, que se proyectan mientras se ora:
   *   · `families` (collage y fichas): como el PowerPoint de la iglesia, la
   *     foto llega al borde.
   *   · `causes`: navy entero, para que la pantalla no ilumine la sala
   *     mientras se ora.
   *   · `talent`: el cartel de Talantul în Negoț, superficie oscura entera.
   *   · `impreuna`: la semana de Proiectul Împreună, navy entero con el QR.
   *   · `baptism`: el retrato del candidato llega al borde, como las familias.
   *   · `upcoming` con cartel: un evento con cartel va solo en su diapositiva
   *     y el cartel ocupa todo el alto de la pantalla.
   * El texto conserva su propio aire dentro de cada panel.
   */
  protected readonly bleed = computed<boolean>(() => {
    const slide = this.soloSlide() ?? this.carousel.currentSlide();
    const block = slide?.block;
    return (
      this.fullscreen() &&
      (block === 'families' ||
        (block === 'upcoming' && slide?.events?.length === 1 && !!slide.events[0].poster) ||
        block === 'baptism' ||
        block === 'causes' ||
        block === 'talent' ||
        block === 'impreuna')
    );
  });

  private readonly queryParams = toSignal(this.route.queryParamMap);

  /**
   * Vista de prueba (`?rol=solo&…`): UNA diapositiva fija, con el mismo
   * renderizador que la proyección.
   *  - `&anunt=<id>[&parte=2]`: el anuncio pedido aunque aún no esté
   *    publicado (el panel deja ver y probar un anuncio programado).
   *  - `&familii=<domingo>&pagina=<n>`: la página n de esa semana de
   *    familias (0 = resumen, 1… = fichas en orden), aunque aún no le toque.
   *    Es la fuente del **PDF de la semana** (`scripts/generate-family-pdfs.mjs`
   *    imprime una a una); el total va en `data-solo-pages` del escenario.
   *  - `&botez=<fecha>&pagina=<n>`: la página n de ese botez (0 = los
   *    candidatos juntos, 1… = cada candidato), para revisarlo antes del día.
   *  - `&evenimente=<n>`: la página n de «Evenimente viitoare» tal como se
   *    proyecta (0 = la primera; un evento con cartel es su propia página).
   */
  protected readonly soloSlide = computed<StageSlide | null>(() => {
    if (!this.presentation.isSolo()) return null;
    const params = this.queryParams();
    const familyWeek = this.familyPrayer.anyByDate(params?.get('familii'));
    if (familyWeek) {
      const slides = this.blocks.familyWeekSlides(familyWeek);
      return slides[Math.min(slides.length - 1, Math.max(0, Number(params?.get('pagina')) || 0))] ?? null;
    }
    const baptism = this.baptisms.byDate(params?.get('botez'));
    if (baptism) {
      const slides = this.blocks.baptismSlides(baptism);
      return slides[Math.min(slides.length - 1, Math.max(0, Number(params?.get('pagina')) || 0))] ?? null;
    }
    const eventsPage = params?.get('evenimente');
    if (eventsPage !== null && eventsPage !== undefined) {
      const slides = this.blocks.expand('upcoming');
      return slides[Math.min(slides.length - 1, Math.max(0, Number(eventsPage) || 0))] ?? null;
    }
    const announcement = this.announcements.anyById(params?.get('anunt'));
    if (!announcement) return null;
    // Anuncio en varias diapositivas: la parte pedida (`&parte=2`), o la 1.
    const total = announcementParts(announcement);
    const index = Math.min(total, Math.max(1, Number(params?.get('parte')) || 1)) - 1;
    return {
      key: `announcements:${announcement.id}`,
      block: 'announcements',
      titleKey: 'announcements.title',
      announcement,
      ...(total > 1 ? { page: { index, total } } : {}),
    };
  });

  /**
   * Claves montadas en proyección: la diapositiva en curso, la siguiente
   * (precarga sus fotos para que entre sin parpadeo) y la anterior (hace el
   * fundido de salida). Antes se montaban todas a la vez —17 diapositivas, 29
   * imágenes, varios desenfoques— en cada pantalla y en la vista previa.
   */
  private readonly mountedKeys = computed<ReadonlySet<string>>(() => {
    const slides = this.carousel.slides();
    const total = slides.length;
    if (total === 0) return new Set();
    const index = this.carousel.currentIndex();
    return new Set(
      [index - 1, index, index + 1].map((i) => slides[(i + total) % total].key),
    );
  });

  /** Número de esta pantalla mientras dura «Identificar» (4 s), o `null`. */
  protected readonly identifyNumber = signal<number | null>(null);

  /** Aviso «hoy también en directo» activo y proyectando. */
  protected readonly liveNotice = computed<boolean>(() => this.fullscreen() && this.display.liveNotice());

  constructor() {
    // «Cum ajungi» no está en el menú: sin esto la migaja la llamaba «Panou complet».
    if (!this.pagePreview) {
      inject(BreadcrumbTailService).follow(
        computed(() => (!this.fullscreen() && this.selectedBlock() === 'location' ? 'location.title' : null)),
      );
    }
    effect((onCleanup) => {
      const at = this.sync.identifyAt();
      const numero = this.sync.outputNumber();
      if (at === 0 || numero === null) return;
      this.identifyNumber.set(numero);
      const timer = setTimeout(() => this.identifyNumber.set(null), 4_000);
      onCleanup(() => clearTimeout(timer));
    });
  }

  ngOnInit(): void {
    /*
     * Modo **completo**: aquí sí se sondea el directo cada dos minutos.
     *
     * Es la página de las transmisiones y la que se proyecta en el templo, o
     * sea donde el «estamos emitiendo» tiene que aparecer al momento. Y es la
     * que menos gente deja abierta, así que la cuota da de sobra. La portada
     * va en modo ligero por el motivo contrario (ver `YouTubeService.start`).
     */
    // La vista previa del panel y la de prueba no necesitan el sondeo: con
    // varias pantallas abiertas, multiplicaría las consultas a YouTube.
    // Tampoco la vista previa del arrastre entre pestañas (`PAGE_PREVIEW`).
    this.youtube.start(this.presentation.isPreview() || this.pagePreview ? 'ligero' : 'completo');
  }

  /** ¿Se monta el contenido de esta diapositiva? (en la web, todas) */
  protected isMounted(slide: StageSlide): boolean {
    if (!this.fullscreen() || this.soloSlide()) return true;
    return this.mountedKeys().has(slide.key);
  }

  /** ¿Debe verse esta diapositiva ahora mismo? */
  protected isSlideVisible(slide: StageSlide): boolean {
    if (this.soloSlide()) return true;
    if (!this.fullscreen()) return true;
    // `location` nunca entra en la proyección.
    return slide.block !== 'location' && this.carousel.isActive(slide.key);
  }

  /**
   * Atajos de teclado del portátil que controla la proyección:
   *  - `F`         → alterna pantalla completa.
   *  - `Esc`       → sale del modo simulado.
   *  - `←` / `→`   → navega entre diapositivas.
   *  - `Espacio`   → pausa / reanuda el auto-avance.
   *  - `Q`         → muestra / oculta el código QR.
   *  - `1`…`9`     → salta a la diapositiva n-ésima *de las activas*.
   */
  @HostListener('window:keydown', ['$event'])
  handleKey(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.presentation.isSimulated()) {
      event.preventDefault();
      this.presentation.exitSimulatedIfActive();
      return;
    }
    if (event.key === 'f' || event.key === 'F') {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      void this.presentation.toggle();
      return;
    }
    // El resto de atajos sólo aplica en proyección, para no entorpecer la
    // navegación normal del visitante en la web pública.
    if (!this.fullscreen()) return;

    if (event.key >= '1' && event.key <= '9') {
      event.preventDefault();
      this.carousel.setIndex(Number(event.key) - 1);
      return;
    }

    switch (event.key) {
      case 'ArrowRight':
      case 'PageDown':
        event.preventDefault();
        this.carousel.next();
        break;
      case 'ArrowLeft':
      case 'PageUp':
        event.preventDefault();
        this.carousel.prev();
        break;
      case ' ':
      case 'Spacebar':
        event.preventDefault();
        // En modo manual no hay nada que pausar: Espacio avanza, como en
        // cualquier programa de diapositivas.
        if (this.carousel.autoAdvance()) this.carousel.togglePause();
        else this.carousel.next();
        break;
    }
  }

  /**
   * Expansión para la web pública: `location` no es un bloque del carrusel y
   * los anuncios ocultos por el operador sí se publican (`projection = false`).
   */
  private expand(id: StageBlockId): readonly StageSlide[] {
    if (id === 'location') return [{ key: id, block: id, titleKey: 'location.title' }];
    return this.blocks.expand(id, 'web');
  }
}
