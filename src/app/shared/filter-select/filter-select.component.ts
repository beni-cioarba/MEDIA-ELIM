import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { CdkListbox, CdkOption } from '@angular/cdk/listbox';
import { ConnectedPosition, OverlayModule } from '@angular/cdk/overlay';
import type { IconName } from '../../core/ui/icon-name';
import { IconComponent } from '../icon/icon.component';

/** Una opción del filtro. `group` agrupa (con rótulo) las que lo comparten, en el orden en que llegan. */
export interface FilterOption {
  readonly value: string;
  readonly label: string;
  /** Cuántos resultados deja (se pinta a la derecha). */
  readonly count?: number;
  readonly group?: string;
}

interface OptionGroup {
  readonly label: string | null;
  readonly options: readonly FilterOption[];
}

/** Con más opciones que esto, el panel trae buscador. */
const SEARCH_FROM = 8;

const fold = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();

/**
 * Filtro de una sola elección con panel propio: sustituye al `<select>`
 * nativo, que pinta la lista del sistema (sin marca, sin recuentos, sin
 * grupos con jerarquía y, en Windows, recuadros azules a ras de borde).
 *
 *  · Disparador en píldora: «Toate cărțile» en reposo; con algo elegido,
 *    resaltado y con el valor («Iacov») y un botón para quitarlo.
 *  · Panel (CDK Overlay) bajo el disparador, al menos tan ancho como él:
 *    «todos» arriba, grupos con rótulo, una marca en el elegido y el
 *    recuento de cada opción en columna. Buscador a partir de 8 opciones.
 *  · Teclado y lectores: `cdkListbox` (flechas, inicio/fin, búsqueda por
 *    letra, Intro), Escape o clic fuera cierran y el foco vuelve al botón.
 *
 * Uso: `<app-filter-select [(value)]="book" [options]="…" allLabel="…" icon="book-open" />`.
 */
@Component({
  selector: 'app-filter-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [OverlayModule, CdkListbox, CdkOption, IconComponent],
  templateUrl: './filter-select.component.html',
  styleUrl: './filter-select.component.scss',
})
export class FilterSelectComponent {
  readonly options = input.required<readonly FilterOption[]>();
  /** Valor elegido; `''` = todos. */
  readonly value = model('');
  /** Rótulo de «todos» (también el del botón en reposo). */
  readonly allLabel = input.required<string>();
  /** Nombre accesible del filtro («Carte», «Predicator»). */
  readonly label = input.required<string>();
  readonly icon = input<IconName | null>(null);
  /** Recuento de «todos» (si se da, se pinta como el de cada opción). */
  readonly allCount = input<number | null>(null);
  readonly searchPlaceholder = input('');
  readonly emptyLabel = input('');
  readonly clearLabel = input('');

  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly listbox = viewChild(CdkListbox);
  private readonly search = viewChild<ElementRef<HTMLInputElement>>('search');

  protected readonly open = signal(false);
  protected readonly query = signal('');
  protected readonly width = signal(0);

  protected readonly selected = computed(() => this.options().find((o) => o.value === this.value()) ?? null);
  protected readonly searchable = computed(() => this.options().length > SEARCH_FROM);

  protected readonly groups = computed<readonly OptionGroup[]>(() => {
    const q = fold(this.query().trim());
    const groups: { label: string | null; options: FilterOption[] }[] = [];
    for (const option of this.options()) {
      if (q && !fold(option.label).includes(q)) continue;
      const label = option.group ?? null;
      const last = groups.at(-1);
      if (last && last.label === label) last.options.push(option);
      else groups.push({ label, options: [option] });
    }
    return groups;
  });

  /**
   * Lo que se le da a `cdkListbox`: sólo si la opción está a la vista (el
   * buscador puede ocultarla y la lista no admite un valor sin opción).
   */
  protected readonly listValue = computed(() => {
    const v = this.value();
    if (!v) return [''];
    return this.groups().some((g) => g.options.some((o) => o.value === v)) ? [v] : [];
  });

  protected readonly positions: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 6 },
    { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 6 },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -6 },
  ];

  protected toggle(): void {
    if (this.open()) return this.close();
    this.width.set(this.trigger().nativeElement.getBoundingClientRect().width);
    this.query.set('');
    this.open.set(true);
  }

  /** Al abrirse: el foco al buscador si lo hay; si no, a la lista (en la opción elegida). */
  protected attached(): void {
    queueMicrotask(() => {
      const search = this.search()?.nativeElement;
      if (search) search.focus();
      else this.listbox()?.focus();
    });
  }

  protected pick(values: readonly unknown[]): void {
    this.value.set(String(values[0] ?? ''));
    this.close();
  }

  protected clear(event: Event): void {
    event.stopPropagation();
    this.value.set('');
    this.trigger().nativeElement.focus();
  }

  protected close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.trigger().nativeElement.focus();
  }

  /** Flecha abajo en el buscador → a la lista. */
  protected toList(event: Event): void {
    event.preventDefault();
    this.listbox()?.focus();
  }
}
