import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '../../../core/services/language.service';
import { withShareLang } from '../../../core/util/share-lang';

/**
 * Enlace discreto a la ficha de una familia (18/12/2026, pedido del usuario:
 * «un enlace que no destaque casi nada»). Sustituye a la barra «Distribuie»
 * de cada ficha; el «Distribuie» de la semana se queda.
 *
 *  - Es un `<a href>` de verdad: clic derecho → copiar dirección, abrir en
 *    otra pestaña, etc. funcionan sin JS.
 *  - Táctil con hoja del sistema (`navigator.share`): la abre.
 *  - Ratón: copia el enlace y avisa «Link copiat» junto al icono.
 *  - Visibilidad: tenue; más al pasar por la ficha o con el foco; en táctil,
 *    tenue fijo (no hay «pasar por encima»). Estilos en la hoja de la ficha
 *    (`family-card.component.scss` § Enlace discreto), que es global.
 */
@Component({
  selector: 'app-family-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  host: { class: 'flink' },
  template: `
    <a
      class="flink__a"
      [href]="shareUrl()"
      [attr.aria-label]="'family_prayer.link_aria' | translate: { name: name() }"
      [title]="'family_prayer.link_title' | translate"
      (click)="onClick($event)"
    >
      <svg class="flink__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M10 13.5a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1.2 1.2M14 10.5a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1.2-1.2"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </a>
    <span class="flink__toast" [class.flink__toast--on]="copied()" role="status" aria-live="polite">
      @if (copied()) {
        {{ 'family_prayer.link_copied' | translate }}
      }
    </span>
  `,
})
export class FamilyLinkComponent {
  private readonly language = inject(LanguageService);

  /** URL pública de la ficha (`…/<domingo>#<id>-<domingo>`). */
  readonly url = input.required<string>();
  /** Nombre de la familia, para el lector de pantalla y la hoja del sistema. */
  readonly name = input.required<string>();

  protected readonly copied = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** Con el idioma de quien comparte, como «Distribuie» (`withShareLang`). */
  protected shareUrl(): string {
    return withShareLang(this.url(), this.language.current());
  }

  protected onClick(event: MouseEvent): void {
    // Ctrl/Cmd/Mayús + clic o clic central: lo que el usuario pida al navegador.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    void this.share();
  }

  private async share(): Promise<void> {
    const url = this.shareUrl();
    const touch = matchMedia('(hover: none)').matches;
    if (touch && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: this.name(), url });
        return;
      } catch (err) {
        if ((err as DOMException)?.name === 'AbortError') return;
      }
    }
    if ((await copyText(url)) === false) {
      // Sin portapapeles: que al menos la barra de direcciones quede en la
      // ficha (sólo el ancla: sin recargar ni salir de la página).
      const hash = new URL(url).hash;
      if (hash) history.replaceState(history.state, '', hash);
      return;
    }
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), 1800);
  }
}

/**
 * Copia al portapapeles: la API moderna y, si no la hay o la deniegan (página
 * incrustada, permiso), el método clásico con un `<textarea>` temporal.
 */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const focused = document.activeElement as HTMLElement | null;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    focused?.focus({ preventScroll: true });
    return ok;
  }
}
