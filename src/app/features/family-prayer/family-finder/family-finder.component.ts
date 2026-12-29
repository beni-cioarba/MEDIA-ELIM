import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, model, output, viewChild } from '@angular/core';
import { PlatformLocation } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { FamilyPrayerService, PrayerWeekView } from '../../../core/services/family-prayer.service';
import { IconComponent } from '../../../shared/icon/icon.component';
import { PluralPipe } from '../../../shared/plural.pipe';
import { findFamilies } from './family-search';

/**
 * Buscador de familias: se escribe un nombre y salen sus fichas, con la semana
 * en que se oró por ellas. Al elegir una avisa a la página, que salta a ella.
 *
 * No filtra el feed: cada semana es un bloque (resumen, PDF, enlace) y dejarla
 * con una sola familia contaría otra cosa. Da una lista de enlaces, como el
 * índice, y en escritorio ocupa su sitio mientras hay algo escrito.
 */
@Component({
  selector: 'app-family-finder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, PluralPipe, IconComponent],
  templateUrl: './family-finder.component.html',
  styleUrl: './family-finder.component.scss',
})
export class FamilyFinderComponent {
  protected readonly prayer = inject(FamilyPrayerService);
  private readonly location = inject(PlatformLocation);
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  /** Semanas en las que se busca, en el orden en que salen los resultados. */
  readonly weeks = input.required<readonly PrayerWeekView[]>();

  /** Lo escrito. La página lo lee (esconde el índice) y lo vacía al saltar. */
  readonly query = model('');

  /** Ancla de la ficha elegida. */
  readonly pick = output<string>();

  protected readonly searching = computed(() => this.query().trim().length > 0);
  protected readonly hits = computed(() => findFamilies(this.weeks(), this.query()));

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected clear(): void {
    this.query.set('');
    this.field().nativeElement.focus();
  }

  /** Intro va a la primera, sin tener que pasar por la lista. */
  protected onEnter(event: Event): void {
    event.preventDefault();
    const first = this.hits()[0];
    if (first) this.pick.emit(first.family.anchor);
  }

  protected onPick(event: MouseEvent, anchor: string): void {
    // Con Ctrl, Mayús… es un enlace normal: se abre en otra pestaña.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    this.pick.emit(anchor);
  }

  /** Con la ruta delante: `#ancla` a secas iría contra el `<base href="/">`. */
  protected href(anchor: string): string {
    return `${this.location.pathname}${this.location.search}#${anchor}`;
  }
}
