import { Directive, computed, input, linkedSignal } from '@angular/core';
import { YOUTUBE_THUMB_SIZES, YoutubeThumbSize, youtubeThumbUrl, youtubeVideoId } from '../../core/youtube-thumb';

/** Ancho de la imagen gris con la que YouTube contesta cuando no hay miniatura. */
const ANCHO_SIN_MINIATURA = 120;

/**
 * `img[appYoutubeThumb]`: miniatura de un vídeo de YouTube, por su id o por la
 * dirección que da la API.
 *
 *   <img [appYoutubeThumb]="video.id" alt="" loading="lazy" />
 *
 * Prueba los tamaños de mejor a peor y, si no queda ninguno, **oculta la
 * imagen**: se ve el fondo del marco y no el icono de imagen rota.
 *
 * El «no existe» de YouTube no es un error para el navegador: contesta 404 con
 * una imagen gris de 120 × 90 que se pinta como si fuera buena (sin conexión,
 * en cambio, sí salta `error`). Por eso se mira también el ancho al cargar.
 */
@Directive({
  selector: 'img[appYoutubeThumb]',
  host: {
    '[src]': 'src()',
    '[style.visibility]': "agotada() ? 'hidden' : null",
    '(error)': 'siguiente()',
    '(load)': 'comprobar($event)',
  },
})
export class YoutubeThumbDirective {
  readonly appYoutubeThumb = input.required<string>();
  /** Tamaños que se prueban, por orden. */
  readonly thumbSizes = input<readonly YoutubeThumbSize[]>(YOUTUBE_THUMB_SIZES);

  private readonly candidatas = computed<readonly string[]>(() => {
    const video = this.appYoutubeThumb();
    const id = youtubeVideoId(video);
    // Una imagen que no es de YouTube se pinta tal cual.
    return id ? this.thumbSizes().map((size) => youtubeThumbUrl(id, size)) : [video];
  });

  /** Vuelve a empezar al cambiar de vídeo. */
  private readonly paso = linkedSignal({ source: this.candidatas, computation: () => 0 });

  protected readonly agotada = computed(() => this.paso() >= this.candidatas().length);
  protected readonly src = computed(() => this.candidatas()[Math.min(this.paso(), this.candidatas().length - 1)]);

  protected siguiente(): void {
    if (!this.agotada()) this.paso.update((n) => n + 1);
  }

  protected comprobar(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (youtubeVideoId(img.src) && img.naturalWidth <= ANCHO_SIN_MINIATURA) this.siguiente();
  }
}
