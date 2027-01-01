import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { Observable, catchError, finalize, of } from 'rxjs';
import { pageSettled, whenIdle } from '../util/idle';

/** Tope de espera al reposo del navegador antes de precargar igualmente. */
const IDLE_TIMEOUT_MS = 4_000;

/** `navigator.connection` no está en los tipos del DOM (sólo Chromium lo trae). */
interface NetworkHint {
  readonly saveData?: boolean;
  readonly effectiveType?: string;
}

/**
 * Precarga de rutas perezosas **de una en una**, cuando la página ya está.
 *
 * Sustituye a `PreloadAllModules` con cuatro diferencias:
 *
 *  1. **Las herramientas del operador no se precargan** (`data.preload: false`
 *     en la ruta: panel de control, ventana de proyección, hojas de imprimir,
 *     guía de estilos). Un visitante no las abre nunca. Siguen llegando a la
 *     caché con el service worker, que precachea la app entera, así que en el
 *     templo abren igual sin red.
 *  2. **Espera a que la página termine** (`load` y un respiro): lo que se está
 *     mirando va primero.
 *  3. **En cola, no en ráfaga.** Todas a la vez eran más de cien ficheros
 *     compitiendo con el contenido que faltaba: con red y teléfono modestos,
 *     `/media/evenimente` tardaba unos segundos de más en enseñar los eventos.
 *     Con una cada vez, lo que pida la página siempre encuentra sitio.
 *  4. **Respeta «Ahorro de datos»** y las redes muy lentas (2G): ahí sólo se
 *     descargan las páginas que se abren.
 *
 * Por qué se sigue precargando lo demás: con el portátil del templo la
 * navegación tiene que ser instantánea, y un chunk ya descargado no puede
 * fallar a mitad de culto.
 */
@Injectable({ providedIn: 'root' })
export class PublicPreloadingStrategy implements PreloadingStrategy {
  private readonly view = inject(DOCUMENT).defaultView;
  private readonly queue = new Set<() => void>();
  private busy = false;

  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    if (route.data?.['preload'] === false || !this.view || this.frugal()) return of(null);
    return new Observable((subscriber) => {
      const start = () =>
        load()
          .pipe(
            // Una descarga que falla (red floja, publicación a mitad) no puede
            // cortar las demás: esa página se pedirá de nuevo al abrirla.
            catchError(() => of(null)),
            finalize(() => {
              this.busy = false;
              this.next();
            }),
          )
          .subscribe(subscriber);
      this.queue.add(start);
      void pageSettled(this.view!).then(() => this.next());
      return () => this.queue.delete(start);
    });
  }

  /** La siguiente de la cola, en reposo y sólo si no hay otra en marcha. */
  private next(): void {
    if (this.busy) return;
    const [start] = this.queue;
    if (!start) return;
    this.queue.delete(start);
    this.busy = true;
    whenIdle(this.view!, start, IDLE_TIMEOUT_MS);
  }

  private frugal(): boolean {
    const connection = (this.view?.navigator as (Navigator & { connection?: NetworkHint }) | undefined)?.connection;
    return connection?.saveData === true || /2g$/.test(connection?.effectiveType ?? '');
  }
}
