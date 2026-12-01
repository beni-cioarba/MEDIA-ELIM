import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, output, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TranslatePipe } from '@ngx-translate/core';
import { IconComponent } from '../../icon/icon.component';
import { ViewerDocument } from '../core/viewer-document.model';

/** Sólo estos reproductores se incrustan (el `src` del iframe no sale de los datos sin filtrar). */
const ALLOWED = ['https://www.facebook.com/plugins/video.php?', 'https://www.youtube-nocookie.com/embed/'];

/**
 * Motor de vídeo **de otra plataforma** (Facebook, YouTube): el reproductor
 * oficial en un iframe, a la proporción del vídeo (un reel, 9:16) y tan
 * grande como quepa. No se descarga ni se copia nada: el vídeo sigue siendo
 * de su autor, y si lo retira, aquí deja de verse. Se carga al abrir el visor,
 * no antes (la página no habla con esa plataforma si nadie lo mira).
 */
@Component({
  selector: 'app-embed-engine',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, IconComponent],
  template: `
    @if (allowed()) {
      <div class="embed">
        <div class="embed__frame" [style.--ar]="aspect()">
          <span class="embed__spinner" aria-hidden="true"></span>
          @if (url(); as src) {
            <iframe
              [src]="src"
              [title]="document().name ?? ''"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write"
              allowfullscreen
              referrerpolicy="strict-origin-when-cross-origin"
            ></iframe>
          }
        </div>
      </div>
    } @else {
      <div class="state state--error" role="alert">
        <app-icon class="state__icon" name="film" />
        <p>{{ 'doc_viewer.error_embed' | translate }}</p>
        <button type="button" class="action action--primary" (click)="openTab.emit()">
          <app-icon name="external" /> {{ 'doc_viewer.open_original' | translate }}
        </button>
      </div>
    }
  `,
  styles: `
    @use 'engine' as *;
    @include engine-host;
    @include engine-state;

    .embed {
      flex: 1 1 auto;
      min-height: 0;
      display: grid;
      place-items: center;
      padding: 1rem;
      container-type: size;
    }

    // Tan grande como quepa sin deformarse: el lado que manda lo decide el hueco.
    .embed__frame {
      width: min(100cqw, 100cqh * var(--ar));
      aspect-ratio: var(--ar);
      position: relative;
      overflow: hidden;
      border-radius: 12px;
      background: #000;
    }

    // Detrás del iframe: se ve mientras la plataforma carga y queda tapado después.
    .embed__spinner {
      position: absolute;
      inset: 0;
      margin: auto;
      width: 2.25rem;
      height: 2.25rem;
      border: 3px solid rgb(255 255 255 / 0.18);
      border-top-color: rgb(255 255 255 / 0.75);
      border-radius: 50%;

      @media (prefers-reduced-motion: no-preference) {
        animation: embed-spin 0.9s linear infinite;
      }
    }

    @keyframes embed-spin {
      to {
        transform: rotate(360deg);
      }
    }

    iframe {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      border: 0;
    }
  `,
})
export class EmbedEngineComponent {
  readonly document = input.required<ViewerDocument>();
  readonly openTab = output<void>();

  private readonly sanitizer = inject(DomSanitizer);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly aspect = computed(() => this.document().aspect ?? 16 / 9);
  protected readonly allowed = computed(() => {
    const embed = this.document().embed;
    return !!embed && ALLOWED.some((prefix) => embed.startsWith(prefix));
  });
  /** Tamaño real del hueco (px). El reproductor de Facebook no se adapta solo: hay que decírselo. */
  private readonly box = signal<{ w: number; h: number } | null>(null);

  protected readonly url = computed<SafeResourceUrl | null>(() => {
    const embed = this.document().embed;
    const box = this.box();
    if (!embed || !this.allowed() || !box) return null;
    const sized = embed.includes('facebook.com/plugins/') ? `${embed}&width=${box.w}&height=${box.h}` : embed;
    return this.sanitizer.bypassSecurityTrustResourceUrl(sized);
  });

  constructor() {
    // Se mide el marco cuando ya tiene tamaño (el visor se abre con animación)
    // y **una sola vez**: cambiar la URL después recargaría el vídeo.
    afterNextRender(() => {
      const frame = this.host.nativeElement.querySelector<HTMLElement>('.embed__frame');
      if (!frame) return;
      const observer = new ResizeObserver(() => {
        const { width, height } = frame.getBoundingClientRect();
        if (width < 50 || height < 50) return;
        this.box.set({ w: Math.floor(width), h: Math.floor(height) });
        observer.disconnect();
      });
      observer.observe(frame);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
