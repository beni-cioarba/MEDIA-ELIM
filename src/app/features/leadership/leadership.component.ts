import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { skip } from 'rxjs/operators';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { APP_PATHS, blockPath } from '../../core/navigation/app-paths';
import { LanguageService } from '../../core/services/language.service';
import { fold } from '../../core/search/search-text';
import { storyOf } from '../../core/leadership-profiles.config';
import { citarArticulo } from '../credo/public/credo.data';
import { HighlightPipe } from './highlight.pipe';
import {
  COMMITTEE_CARDS,
  DIRECTORY,
  DirectoryArea,
  FEATURED_CARDS,
  LEADERSHIP_STATS,
  LEADER_CARDS,
  PEOPLE_VIEW_PARAM,
  PERSON_CARDS,
  PersonCard,
  photoGallery,
  splitInTwo,
} from './public/leadership.view';
import { ViewableDirective } from '../../shared/viewer/viewable.directive';
import { ViewerDocument } from '../../shared/viewer/core/viewer-document.model';
import { PersonAvatarComponent } from './public/person-avatar.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { PluralPipe } from '../../shared/plural.pipe';

/** Vista del directorio: por departamentos (índice) o por personas (tarjetas). */
type DirectoryView = 'areas' | 'people';

/**
 * «Conducere» — índice del organigrama.
 *
 * Revisión del 05/10/2026 (tercera): diseño sobrio y compacto (superficies
 * claras, navy como único acento, fotos a sangre en las tarjetas) y una
 * arquitectura más limpia:
 *
 *  · **Modelos de vista constantes** (`leadership.view.ts`): las plantillas
 *    sólo leen campos ya calculados.
 *  · **Estado del directorio en la URL** (`?vista=persoane&q=…`): se puede
 *    compartir una búsqueda y, al volver de un perfil con «atrás», la página
 *    sale como se dejó. Se escribe con `Location.replaceState` (no con el
 *    router): así no se navega ni se salta al principio en cada tecla.
 *  · **Índice de búsqueda por idioma**: los nombres traducidos de los
 *    departamentos se normalizan una vez por idioma, no en cada tecla.
 *  · Los enlaces antiguos `/conducere#<id>` los resuelve una guarda
 *    (`leadership.guards.ts`) antes de pintar.
 */
@Component({
  selector: 'app-leadership',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe, PluralPipe, IconComponent, PersonAvatarComponent, HighlightPipe, ViewableDirective],
  templateUrl: './leadership.component.html',
  styleUrl: './leadership.component.scss',
  host: { '(document:keydown)': 'onShortcut($event)' },
})
export class LeadershipComponent {
  private readonly translate = inject(TranslateService);
  private readonly language = inject(LanguageService);
  private readonly location = inject(Location);

  /** Pastor y pastor asistente, con su resumen si lo han entregado. */
  protected readonly featured = FEATURED_CARDS.map((card) => ({
    card,
    summary: storyOf(card.id)?.summary ?? null,
  }));

  protected readonly leaders = LEADER_CARDS;
  protected readonly committee = COMMITTEE_CARDS;

  /** Foto de grupo del comité (25 aniversario, 2026). Original de 6469 px. */
  protected readonly committeePhoto: ViewerDocument = {
    src: 'assets/groups/comitetul_bisericii_2026-1600.webp',
    srcset:
      'assets/groups/comitetul_bisericii_2026-960.webp 960w, ' +
      'assets/groups/comitetul_bisericii_2026-1600.webp 1600w, ' +
      'assets/groups/comitetul_bisericii_2026-2560.webp 2560w',
    thumb: 'assets/groups/comitetul_bisericii_2026-960.webp',
    name: 'Comitetul Bisericii',
    alt: 'Comitetul Bisericii',
  };

  /**
   * ¿Hay en el bloque alguien con perfil? Sólo entonces se explica la marca
   * «Vezi profilul» (si nadie la lleva, la nota sobra).
   */
  protected readonly leadersHaveProfiles = LEADER_CARDS.some((card) => card.link);

  /**
   * Fotos de cada bloque como galería del visor. Cualquier foto real se
   * amplía al pulsarla, tenga la persona perfil o no; dentro del visor se
   * pasa a las demás del mismo bloque.
   */
  protected readonly galleries = {
    featured: photoGallery(FEATURED_CARDS),
    leaders: photoGallery(LEADER_CARDS),
    committee: photoGallery(COMMITTEE_CARDS),
  } as const;
  protected readonly stats = LEADERSHIP_STATS;

  // ------------------------------------------------------------------
  // Directorio: estado (sale de la URL al entrar)
  // ------------------------------------------------------------------

  private readonly route = inject(ActivatedRoute);
  private readonly initial = this.route.snapshot.queryParamMap;

  protected readonly view = signal<DirectoryView>(
    this.initial.get('vista') === PEOPLE_VIEW_PARAM ? 'people' : 'areas',
  );

  /** Texto del buscador. */
  protected readonly query = signal(this.initial.get('q') ?? '');

  /** Búsqueda normalizada (sin diacríticos), o `''`. */
  protected readonly needle = computed(() => fold(this.query().trim()));

  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  /**
   * Nombres traducidos y normalizados de áreas y departamentos. Se rehace
   * sólo al cambiar de idioma.
   */
  private readonly labels = computed(() => {
    this.language.current();
    const text = (key: string): string => fold(this.translate.instant(key) as string);
    const map = new Map<string, string>();
    for (const area of DIRECTORY) {
      map.set(`area:${area.i18nKey}`, text(`leadership.areas.${area.i18nKey}.name`));
      for (const department of area.departments) {
        map.set(department.i18nKey, text(`leadership.departments.${department.i18nKey}`));
      }
    }
    return map;
  });

  /**
   * Directorio por departamentos: entra un departamento si coincide su
   * nombre o el de alguien que sirve en él; un área entera, si coincide su
   * nombre.
   */
  protected readonly directory = computed<readonly DirectoryArea[]>(() => {
    const q = this.needle();
    if (!q) return DIRECTORY;
    const labels = this.labels();
    return DIRECTORY.map((area) =>
      labels.get(`area:${area.i18nKey}`)?.includes(q)
        ? area
        : {
            ...area,
            departments: area.departments.filter(
              (d) =>
                labels.get(d.i18nKey)?.includes(q) || d.members.some((m) => m.card.searchName.includes(q)),
            ),
          },
    ).filter((area) => area.departments.length > 0);
  });

  /** Áreas en dos columnas parejas, en orden de lectura (ver `splitInTwo`). */
  protected readonly areaColumns = computed(() => splitInTwo(this.directory()).filter((col) => col.length > 0));

  /** Directorio por personas: por nombre o por cualquiera de sus departamentos. */
  protected readonly people = computed<readonly PersonCard[]>(() => {
    const q = this.needle();
    if (!q) return PERSON_CARDS;
    const labels = this.labels();
    return PERSON_CARDS.filter(
      (card) => card.searchName.includes(q) || card.departmentKeys.some((key) => labels.get(key)?.includes(q)),
    );
  });

  /** Galería de la vista por personas: sigue al filtro de búsqueda. */
  protected readonly peopleGallery = computed(() => photoGallery(this.people()));

  /**
   * Galería de la vista por departamentos, en orden de lectura y sin
   * repetir a quien sirve en varios: cada foto sale una vez en el visor.
   */
  protected readonly directoryGallery = computed(() => {
    const cards = new Map<PersonCard['id'], PersonCard>();
    for (const area of this.directory()) {
      for (const department of area.departments) {
        for (const { card } of department.members) cards.set(card.id, card);
      }
    }
    return photoGallery([...cards.values()]);
  });

  /** Resultados de la vista activa (aviso de resultados y vacío). */
  protected readonly resultCount = computed(() =>
    this.view() === 'people'
      ? this.people().length
      : this.directory().reduce((sum, area) => sum + area.departments.length, 0),
  );

  constructor() {
    // Un enlace a otra búsqueda estando ya aquí (el buscador de la web abre
    // `?vista=persoane&q=…`): el router reutiliza el componente, así que el
    // estado se vuelve a leer. Lo que se escribe en la página no pasa por aquí
    // (`Location.replaceState` no navega).
    this.route.queryParamMap.pipe(skip(1), takeUntilDestroyed()).subscribe((params) => {
      this.view.set(params.get('vista') === PEOPLE_VIEW_PARAM ? 'people' : 'areas');
      this.query.set(params.get('q') ?? '');
    });
  }

  protected setView(view: DirectoryView): void {
    this.view.set(view);
    this.syncUrl();
  }

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.syncUrl();
  }

  protected clearSearch(): void {
    this.query.set('');
    this.syncUrl();
    this.searchInput()?.nativeElement.focus();
  }

  /** `/` enfoca el buscador (como en GitHub o MDN), salvo si ya se escribe. */
  protected onShortcut(event: KeyboardEvent): void {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
    event.preventDefault();
    this.searchInput()?.nativeElement.focus();
  }

  /** Refleja vista y búsqueda en la URL sin navegar (ni mover el scroll). */
  private syncUrl(): void {
    const params = new URLSearchParams();
    if (this.view() === 'people') params.set('vista', PEOPLE_VIEW_PARAM);
    const q = this.query().trim();
    if (q) params.set('q', q);
    // Con el estado del router: sin él, «atrás» perdía la altura de la página.
    this.location.replaceState(`/${APP_PATHS.leadership}`, params.toString(), this.location.getState());
  }

  protected readonly links = {
    contact: `/${APP_PATHS.contact}`,
    location: blockPath('location'),
    credo: `/${APP_PATHS.credo}`,
  } as const;

  /**
   * Artículo de la confesión que sostiene el organigrama (sacerdocio
   * universal; los oficios son gobierno espiritual, no rango).
   */
  protected readonly sacerdocio = citarArticulo('ministers');
}
