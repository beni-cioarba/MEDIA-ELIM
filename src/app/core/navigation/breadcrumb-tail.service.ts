import { DestroyRef, Injectable, Signal, effect, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { Observable, of, switchMap } from 'rxjs';

/**
 * Último eslabón de la migaja de pan que la ruta no conoce.
 *
 * El rastro sale de `MAIN_NAV` (`NavActiveService.trail`), que sólo sabe de
 * secciones. Una página de detalle (`/conducere/<id>`) pone aquí su nombre ya
 * resuelto («Pavel Negrușier») y la migaja lo añade al final, con la sección
 * convertida en enlace. La página lo quita al destruirse.
 */
@Injectable({ providedIn: 'root' })
export class BreadcrumbTailService {
  private readonly _label = signal<string | null>(null);
  readonly label = this._label.asReadonly();

  set(label: string | null): void {
    this._label.set(label);
  }

  /**
   * El eslabón de una página cuyo nombre es un texto de la interfaz: sigue al
   * idioma y se quita al salir. Con `null`, no hay eslabón. En un constructor.
   */
  follow(labelKey: Signal<string | null>): void {
    const translate = inject(TranslateService);
    const text = toSignal(
      toObservable(labelKey).pipe(switchMap((key) => (key ? (translate.stream(key) as Observable<string>) : of(null)))),
      { initialValue: null },
    );
    effect(() => this.set(text()));
    inject(DestroyRef).onDestroy(() => this.set(null));
  }
}
