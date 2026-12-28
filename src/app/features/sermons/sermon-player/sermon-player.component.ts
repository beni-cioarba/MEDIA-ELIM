import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TranslatePipe } from '@ngx-translate/core';
import { durationMinutes, formatClock, youtubeAt, youtubeEmbed } from '../../../core/sermons/sermon.model';
import { embedUrl } from '../../../shared/viewer/core/viewer-document.model';
import { GalleryViewerService } from '../../../shared/viewer/gallery/gallery-viewer.service';
import { IconComponent } from '../../../shared/icon/icon.component';

const YT_ORIGIN = 'https://www.youtube-nocookie.com';

/**
 * Reproductor de un mensaje: **fachada** (miniatura + botón) hasta que se
 * pulsa, y entonces el iframe sin cookies recortado a `start`–`end`.
 *
 *  · Nada habla con YouTube hasta el primer clic (privacidad y peso: el iframe
 *    son ~1 MB de JavaScript).
 *  · `seek(t)` salta a un apartado: si el iframe no existe lo crea empezando
 *    ahí; si existe, le manda `seekTo` por `postMessage` (API de iframes de
 *    YouTube sin cargar su script).
 *  · Escucha `infoDelivery` y emite el segundo actual (`time`): así la página
 *    marca el apartado que está sonando.
 */
@Component({
  selector: 'app-sermon-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, IconComponent],
  template: `
    <div class="player" [class.player--on]="src()">
      @if (src(); as url) {
        <iframe
          #frame
          class="player__frame"
          [src]="url"
          [title]="'sermons.player_label' | translate: { title: title() }"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowfullscreen
          (load)="listen()"
        ></iframe>
      } @else {
        <button type="button" class="player__facade" (click)="seek(from() ?? start())">
          @if (cover()) {
            <!-- Portada propia (mensaje que no es el principal del programa):
                 la miniatura del vídeo es la de la predicación y confundiría. -->
            <ng-content select="[playerCover]" />
          } @else {
          <img
            class="player__thumb"
            [src]="thumb()"
            alt=""
            width="1280"
            height="720"
            decoding="async"
            fetchpriority="high"
            (error)="thumbFailed.set(true)"
          />
          }
          <span class="player__shade" aria-hidden="true"></span>
          <span class="player__cta">
            <span class="player__icon"><app-icon name="play" /></span>
            <span class="player__label">
              @if (from(); as f) {
                <strong>{{ 'sermons.play_at' | translate: { time: clock(f) } }}</strong>
              } @else {
                <strong>{{ 'sermons.play' | translate }}</strong>
              }
              <span class="u-sr-only">: {{ title() }}. </span>
              <span>{{ clock(start()) }} – {{ clock(end()) }} · {{ 'sermons.minutes' | translate: { n: minutes() } }}</span>
            </span>
          </span>
        </button>
      }
    </div>
    <!-- Ver en grande dentro de la web: no depende de la pantalla completa del
         sistema, que algunos navegadores bloquean (los de dentro de otras apps,
         el iPhone, la vista previa de escritorio). -->
    <div class="player__bar">
      <!-- A la izquierda, lo que ponga la página (las partes de un directo partido). -->
      <ng-content select="[playerBar]" />
      <button type="button" class="player__expand" (click)="expand()" [title]="'sermons.expand_title' | translate">
        <app-icon name="maximize" />{{ 'sermons.expand' | translate }}
      </button>
    </div>
  `,
  styleUrl: './sermon-player.component.scss',
})
export class SermonPlayerComponent {
  readonly youtubeId = input.required<string>();
  readonly start = input.required<number>();
  readonly end = input.required<number>();
  readonly title = input.required<string>();
  /**
   * Portada propia en vez de la miniatura de YouTube (`[playerCover]`). La
   * miniatura de un programa la diseña la iglesia para su mensaje principal;
   * en los demás (îndemnuri) mostraría a otra persona y otro título.
   */
  readonly cover = input(false);
  /** Arranque pedido por el enlace (`?t=`): la fachada dice «desde 1:36:16» y empieza ahí. */
  readonly from = input<number | null>(null);
  /** Segundo actual del vídeo mientras suena. */
  readonly time = output<number>();
  /** Empieza a sonar (`true`) o se para: pausa o final (`false`). */
  readonly playing = output<boolean>();

  private readonly sanitizer = inject(DomSanitizer);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly frame = viewChild<ElementRef<HTMLIFrameElement>>('frame');

  protected readonly src = signal<SafeResourceUrl | null>(null);
  protected readonly thumbFailed = signal(false);
  protected readonly thumb = computed(
    () => `https://i.ytimg.com/vi/${this.youtubeId()}/${this.thumbFailed() ? 'mqdefault' : 'hq720'}.jpg`,
  );
  protected readonly minutes = computed(() => durationMinutes(this.start(), this.end()));
  protected readonly clock = formatClock;

  /** El reproductor ya contestó (acepta órdenes por `postMessage`). */
  private ready = false;
  /** Último segundo que informó YouTube (para seguir en grande desde ahí). */
  private lastTime: number | null = null;
  private readonly gallery = inject(GalleryViewerService);

  constructor() {
    // Mensaje nuevo (otro vídeo u otro tramo del mismo): fuera el iframe
    // anterior. Angular **reutiliza** la página al ir de un mensaje a otro
    // (misma ruta, otro `:id`), así que sin esto seguía el vídeo viejo, con
    // su minuto y su `end`.
    effect(() => {
      this.youtubeId();
      this.start();
      this.end();
      untracked(() => {
        this.src.set(null);
        this.thumbFailed.set(false);
        this.ready = false;
        this.lastTime = null;
      });
    });

    if (!this.browser) return;
    const onMessage = (event: MessageEvent) => {
      // Sólo el iframe de este reproductor (no otro de la página ni uno ya quitado).
      if (event.origin !== YT_ORIGIN || typeof event.data !== 'string') return;
      if (event.source !== this.frame()?.nativeElement.contentWindow) return;
      try {
        const data = JSON.parse(event.data) as { event?: string; info?: { currentTime?: number; playerState?: number } | null };
        if (data.event === 'onReady' || data.event === 'initialDelivery') this.ready = true;
        // 1 = suena, 3 = cargando (no es una pausa), 2 y 0 = parado.
        const state = data.info?.playerState;
        if (state === 1) this.playing.emit(true);
        else if (state === 2 || state === 0) this.playing.emit(false);
        const t = data.info?.currentTime;
        if (data.event === 'infoDelivery' && typeof t === 'number') {
          this.ready = true;
          this.lastTime = t;
          this.time.emit(t);
        }
      } catch {
        /* mensajes que no son JSON: se ignoran */
      }
    };
    window.addEventListener('message', onMessage);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('message', onMessage));
  }

  /**
   * Reproduce desde el segundo `t`. Con el reproductor listo, salta sin
   * recargar; si aún carga (o no existe), monta el iframe empezando en `t`
   * (una orden enviada antes de que YouTube escuche se perdería).
   */
  seek(t: number): void {
    const at = Math.min(Math.max(t, this.start()), this.end() - 1);
    if (this.ready && this.frame()?.nativeElement.contentWindow) {
      this.command('seekTo', [at, true]);
      this.command('playVideo');
      return;
    }
    const origin = this.browser ? window.location.origin : '';
    this.ready = false;
    this.src.set(this.sanitizer.bypassSecurityTrustResourceUrl(youtubeEmbed(this.youtubeId(), at, this.end(), origin)));
  }

  /**
   * En grande, en la galería de la web (fondo negro, a toda la ventana, con
   * su botón de pantalla completa del sistema): sigue desde donde iba y
   * respeta el final del mensaje. El de la página se pausa.
   */
  expand(): void {
    const t = this.lastTime;
    const at = t !== null && t >= this.start() && t < this.end() - 1 ? Math.floor(t) : this.start();
    this.pause();
    const watch = youtubeAt(this.youtubeId(), at);
    void this.gallery.open([
      {
        src: watch,
        name: this.title(),
        category: 'embed',
        embed: embedUrl(watch, { start: at, end: this.end() }) ?? undefined,
        aspect: 16 / 9,
        thumb: `https://i.ytimg.com/vi/${this.youtubeId()}/mqdefault.jpg`,
      },
    ]);
  }

  /** Pausa (al abrir otro vídeo encima, no suenan los dos). */
  pause(): void {
    if (this.ready) this.command('pauseVideo');
  }

  /** Pide a YouTube que informe del tiempo (`infoDelivery`). */
  protected listen(): void {
    this.frame()?.nativeElement.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), YT_ORIGIN);
  }

  private command(func: string, args: unknown[] = []): void {
    this.frame()?.nativeElement.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), YT_ORIGIN);
  }
}
