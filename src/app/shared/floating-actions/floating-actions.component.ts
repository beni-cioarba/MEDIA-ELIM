import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  NgZone,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ShareButtonComponent } from '../share-button/share-button.component';
import { PresentationService } from '../../core/presentation.service';
import { NavigationEnd, Router } from '@angular/router';
import { NavActiveService } from '../../core/navigation/nav-active.service';
import { APP_PATHS } from '../../core/navigation/app-paths';
import { DockActionsService } from './dock-actions.service';
import { DockOverlapService } from './dock-overlap.service';

/**
 * Dock flotante fijo en la esquina inferior derecha con los controles de
 * acción rápida. Sólo aparece cuando tiene algo que ofrecer:
 *
 *  - Botón de modo presentación, **sólo en el panel completo** (`/media`).
 *  - Acciones de la página (`DockActionsService`).
 *  - Compartir, sólo sobre la foto de portada (inicio y departamentos). En el
 *    resto está en la franja de la migaja: flotando siempre, tapaba texto y
 *    botones en el teléfono.
 *  - Botón de volver arriba, que aparece tras un scroll considerable.
 *
 * Pensado tanto para el portátil que controla la proyección en la iglesia
 * (acceso inmediato a "Presentar" / "Salir") como para el visitante en la
 * web pública (compartir la página por WhatsApp / redes).
 *
 * En modo presentación el dock se oculta y se revela al pasar el ratón o
 * enfocarlo, para no ensuciar la proyección pero seguir a mano. Fuera de
 * presentación se retira entero mientras el pie está en pantalla: el pie
 * repite estas acciones en su franja inferior (`DockOverlapService`).
 */
@Component({
    selector: 'app-floating-actions',
    imports: [TranslatePipe, ShareButtonComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div
      class="dock"
      [class.dock--visible]="hasContent() && !footerVisible()"
      [class.dock--compact]="onlyCompact()"
      [class.dock--present]="presentation.isFullscreen()"
      [class.dock--on-photo]="onPhoto()"
      [attr.inert]="footerVisible() || !hasContent() ? '' : null"
    >
      @if (canPresent()) {
        <button
          type="button"
          class="dock__btn dock__btn--present"
          (click)="togglePresentation()"
          [attr.aria-pressed]="presentation.isFullscreen()"
          [attr.aria-label]="
            (presentation.isFullscreen()
              ? 'presentation.tooltip_exit'
              : 'presentation.open_control'
            ) | translate
          "
          [title]="
            (presentation.isFullscreen()
              ? 'presentation.tooltip_exit'
              : 'presentation.open_control'
            ) | translate
          "
        >
          @if (!presentation.isFullscreen()) {
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              />
            </svg>
          } @else {
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              />
            </svg>
          }
        </button>
      }

      @for (accion of dockActions.actions(); track accion.id) {
        <button
          type="button"
          class="dock__btn dock__btn--page"
          [class.dock__btn--compact]="accion.compactOnly"
          [class.is-pressed]="accion.pressed?.()"
          [attr.aria-pressed]="accion.pressed ? accion.pressed() : null"
          [attr.aria-label]="accion.labelKey | translate"
          [title]="accion.labelKey | translate"
          (click)="accion.run()"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              [attr.d]="accion.svgPath"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      }

      @if (canShare()) {
        <app-share-button class="dock__share" />
      }

      @if (showTop()) {
        <button
          type="button"
          class="dock__btn dock__btn--top"
          (click)="backToTop()"
          [attr.aria-label]="'common.back_to_top' | translate"
          [title]="'common.back_to_top' | translate"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 19V5M5 12l7-7 7 7"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      }
    </div>
  `,
    styles: [
        `
      :host {
        display: contents;
      }

      .dock {
        position: fixed;
        /*
         * La variable --dock-offset es el contrato con las páginas que ponen
         * una barra fija abajo (la confesión de fe en el móvil): la página
         * declara cuánto ocupa y el dock se aparta esa cantidad. Sin él, el
         * dock se sentaba encima de la barra y tapaba sus controles.
         * --app-tab-bar-h es lo mismo para la barra de pestañas del movil
         * (se declara en el body, ver _base.scss).
         *
         * OJO: estos estilos van en una plantilla literal, así que aquí no
         * puede haber acentos graves ni siquiera dentro de un comentario.
         */
        bottom: calc(
          var(--app-tab-bar-h, 0px) + var(--dock-offset, 0px) + clamp(0.85rem, 2.5vh, 1.5rem)
        );
        right: clamp(0.85rem, 2.5vw, 1.5rem);
        z-index: 900;
        display: inline-flex;
        flex-direction: row-reverse;
        align-items: center;
        gap: 0.35rem;
        padding: 0.25rem;
        /*
         * Cristal fino (material translucido, como las barras de iOS): poco
         * relleno blanco (46 %) y mucho desenfoque con saturacion, para que
         * se vea a traves sin perder lectura; el icono contrasta con lo
         * desenfocado, no con el relleno. Borde blanco por dentro (brillo del
         * canto) + anillo navy de medio pixel y sombra corta: lo separan del
         * fondo blanco de la web sin bulto. Antes: 72 % y blur 14 px, se leia
         * como una pastilla blanca opaca.
         */
        background: rgba(255, 255, 255, 0.46);
        border: 1px solid rgba(255, 255, 255, 0.55);
        border-radius: 999px;
        backdrop-filter: blur(20px) saturate(180%);
        -webkit-backdrop-filter: blur(20px) saturate(180%);
        box-shadow:
          0 0 0 0.5px rgba(26, 54, 93, 0.1),
          0 4px 14px rgba(26, 54, 93, 0.1);
        opacity: 0;
        transform: translateY(16px) scale(0.95);
        pointer-events: none;
        transition:
          opacity 0.3s cubic-bezier(0.2, 0.8, 0.2, 1),
          transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1),
          background 0.3s ease,
          border-color 0.3s ease,
          box-shadow 0.3s ease;

        &--visible {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: auto;
        }

        /* Sin desenfoque (navegadores viejos) el 46 % dejaria el icono sobre
           el texto de debajo: vuelve el relleno casi opaco. */
        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          background: rgba(255, 255, 255, 0.9);
        }

        // En presentación el dock desaparece del todo: dos botones flotando
        // en la esquina de la pantalla del templo se leen como suciedad. Sigue
        // ahí para el operador (aparece al acercar el ratón o al enfocarlo con
        // el teclado), igual que la barra del carrusel, y las teclas F / Esc
        // funcionan siempre.
        &--present.dock--visible {
          opacity: 0;

          &:hover,
          &:focus-within {
            opacity: 1;
          }
        }

        &--hidden-by-footer {
          opacity: 0 !important;
          transform: translateY(16px) scale(0.95) !important;
          pointer-events: none !important;
        }

        @media (prefers-reduced-motion: reduce) {
          transition: opacity 0.2s ease;
          transform: none;

          &--visible {
            transform: none;
          }
          &--hidden-by-footer {
            transform: none !important;
          }
        }
      }

      /* Conmutador activo: relleno de acento, para que se vea de un vistazo
         si el panel de la página está abierto. */
      .dock__btn--page.is-pressed {
        background: var(--c-primary);
        border-color: var(--c-primary);
        color: var(--c-on-primary);
      }

      .dock__btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 38px;
        height: 38px;
        border-radius: 50%;
        background: transparent;
        border: 1px solid transparent;
        color: var(--c-text);
        cursor: pointer;
        padding: 0;
        transition: background 0.2s ease, transform 0.2s ease, color 0.2s ease;

        svg {
          width: 18px;
          height: 18px;
        }

        &:hover {
          background: rgba(212, 175, 55, 0.18);
          color: var(--c-gold-deep);
          transform: scale(1.06);
        }
        &:active {
          transform: scale(0.95);
        }
        &:focus-visible {
          outline: 2px solid var(--c-gold-deep);
          outline-offset: 3px;
        }
      }

      // El share button reutilizado dentro del dock se restila para
      // ser un botón redondo idéntico a los demás del dock.
      .dock__share ::ng-deep .share-btn {
        width: 38px;
        height: 38px;
        padding: 0;
        border-radius: 50%;
        justify-content: center;
        background: transparent;
        border-color: transparent;
        color: var(--c-text);
        box-shadow: none;
      }
      .dock__share ::ng-deep .share-btn:hover {
        background: rgba(212, 175, 55, 0.18);
      }
      .dock__share ::ng-deep .share-btn__icon {
        width: 18px;
        height: 18px;
      }

      /* Sobre la foto de portada: cristal oscuro casi transparente. El cristal
         blanco era la mancha más clara de la pantalla y le robaba la mirada a
         la foto; así se ve que está ahí (borde fino e icono claro) sin pesar.
         Contraste del icono: blanco al 88 % sobre el navy translúcido, >= 3:1
         que pide un control no textual. Al bajar de la portada vuelve el
         cristal claro, que es el que funciona sobre el fondo de la web. */
      .dock--on-photo {
        background: rgba(9, 20, 36, 0.22);
        border-color: rgba(247, 250, 252, 0.2);
        box-shadow: none;
      }
      .dock--on-photo .dock__btn,
      .dock--on-photo .dock__share ::ng-deep .share-btn {
        color: rgba(247, 250, 252, 0.88);
      }
      .dock--on-photo .dock__btn:hover,
      .dock--on-photo .dock__share ::ng-deep .share-btn:hover {
        background: rgba(247, 250, 252, 0.14);
        color: #fff;
      }
      .dock--on-photo .dock__btn:focus-visible {
        outline-color: var(--c-gold);
      }
      .dock__share ::ng-deep .share-btn__label {
        display: none;
      }

      /* Acción aportada por la página, sólo mientras la página no puede
         enseñar sus propios controles. El corte (1280) es aquel en el que la
         confesión de fe pierde su columna lateral: por encima, sus controles
         están a la vista y un botón más aquí sería ruido.

         **Va al final del bloque a propósito**: con la encapsulación, este
         selector y el de .dock__btn acaban con la misma especificidad
         (una clase + el atributo del componente), así que gana el último que
         se declara. Puesto arriba, el display de .dock__btn lo pisaba. */
      @media (min-width: 1280px) {
        .dock__btn--compact,
        .dock--compact {
          display: none;
        }
      }
    `,
    ]
})
export class FloatingActionsComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly navActive = inject(NavActiveService);
  private readonly router = inject(Router);
  protected readonly dockActions = inject(DockActionsService);
  protected readonly presentation = inject(PresentationService);

  /**
   * Proyectar sólo tiene sentido en el panel completo: es la única página
   * pensada para la pantalla del templo (carrusel de bloques a pantalla
   * completa). En el resto sería un control sin destino. Se mantiene visible
   * mientras la presentación esté activa para poder salir siempre.
   */
  protected readonly canPresent = computed(
    () => this.navActive.url() === `/${APP_PATHS.media}` || this.presentation.isFullscreen(),
  );

  /**
   * Compartir va en la franja de la migaja; aquí sólo queda donde no la hay y
   * hay foto de portada debajo (inicio y departamentos), y proyectando.
   */
  protected readonly canShare = computed(
    () => this.presentation.isFullscreen() || (this.onPhoto() && !this.navActive.hasBreadcrumb()),
  );

  /** Sin nada que ofrecer no se pinta: una pastilla vacía es un fallo. */
  protected readonly hasContent = computed(
    () => this.canPresent() || this.canShare() || this.showTop() || this.dockActions.actions().length > 0,
  );

  /** Sólo quedan acciones de pantalla estrecha: en la ancha, fuera entero. */
  protected readonly onlyCompact = computed(
    () =>
      !this.canPresent() &&
      !this.canShare() &&
      !this.showTop() &&
      this.dockActions.actions().every((a) => a.compactOnly),
  );

  /**
   * El pie está en pantalla: repite estas acciones en su franja inferior,
   * así que el dock se retira entero (antes se quedaba «volver arriba»
   * flotando encima del pie).
   */
  protected readonly footerVisible = inject(DockOverlapService).duplicateVisible;

  /**
   * «Volver arriba» sólo aparece cuando el usuario ya se ha alejado del
   * principio: antes de eso es ruido. El umbral es una pantalla y media, no
   * un número de píxeles fijo, para que se comporte igual en el móvil y en
   * la pantalla del templo. En presentación no aplica (no hay scroll).
   */
  protected readonly showTop = computed(
    () => this.scrolledFar() && !this.presentation.isFullscreen(),
  );

  private readonly scrolledFar = signal(false);

  /**
   * El dock está encima de la foto de portada (la de cualquier página que
   * monte un app-hero-carousel). Se mide la posición real, no la ruta: así
   * vale para cualquier portada futura y para cualquier alto de pantalla.
   */
  protected readonly onPhoto = signal(false);

  constructor() {
    if (typeof window === 'undefined') return;

    // El listener vive fuera de la zona de Angular: el scroll dispara cientos
    // de eventos y ninguno debe provocar detección de cambios. Sólo se vuelve
    // a entrar cuando el umbral se cruza de verdad, es decir, dos veces por
    // recorrido de página.
    const zone = inject(NgZone);
    const onScroll = () => {
      const far = window.scrollY > window.innerHeight * 1.5;
      // La foto queda detrás del dock mientras su borde inferior esté por
      // debajo del dock (unos 64 px sobre el pie de la ventana).
      const hero = document.querySelector('app-hero-carousel');
      const photo = !!hero && hero.getBoundingClientRect().bottom > window.innerHeight - 64;
      if (far === this.scrolledFar() && photo === this.onPhoto()) return;
      zone.run(() => {
        this.scrolledFar.set(far);
        this.onPhoto.set(photo);
      });
    };

    zone.runOutsideAngular(() => window.addEventListener('scroll', onScroll, { passive: true }));
    this.destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));

    // Al cambiar de página la portada aparece o desaparece sin scroll: se
    // vuelve a medir cuando la vista nueva ya está pintada.
    const sub = this.router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) requestAnimationFrame(() => requestAnimationFrame(onScroll));
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
    requestAnimationFrame(onScroll);
  }

  /**
   * Presentando (pantalla completa en esta pestaña) → salir. Si no, abrir el
   * **panel de control**, desde donde se lanza la ventana de proyección; la
   * tecla `F` sigue ofreciendo la pantalla completa rápida en esta pestaña.
   */
  protected togglePresentation(): void {
    if (this.presentation.isFullscreen()) {
      void this.presentation.toggle();
      return;
    }
    void this.router.navigate(['/', APP_PATHS.media, APP_PATHS.control]);
  }

  /** Sube al principio sin recargar ni ensuciar el historial con un `#`. */
  protected backToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
