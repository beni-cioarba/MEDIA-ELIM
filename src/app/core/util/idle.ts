/**
 * Trabajo que puede esperar: precargas, vistas previas, medidas. Dos turnos:
 *
 *  · `whenIdle` → cuando el navegador tenga un hueco libre.
 *  · `pageSettled` → cuando la página que se abrió ya esté servida. Todo lo que
 *    se adelanta «por si acaso» va detrás de esto: antes de tiempo le quita red
 *    y procesador a lo que se está esperando ver.
 */

/** Respiro tras el `load`: lo visible termina de pedir lo suyo (los `@defer`). */
const SETTLE_MS = 2_000;

/** Ejecuta en reposo, o al cabo de `timeout` si no lo hay. Devuelve cómo anularlo. */
export function whenIdle(view: Window, run: () => void, timeout = 2_000): () => void {
  // Safari no tiene `requestIdleCallback`: se cede el hilo un momento.
  if (typeof view.requestIdleCallback !== 'function') {
    const id = view.setTimeout(run, 300);
    return () => view.clearTimeout(id);
  }
  const id = view.requestIdleCallback(run, { timeout });
  return () => view.cancelIdleCallback(id);
}

const settled = new WeakMap<Window, Promise<void>>();

/** Se cumple una sola vez por carga: `load` de la página más un respiro. */
export function pageSettled(view: Window): Promise<void> {
  let promise = settled.get(view);
  if (!promise) {
    promise = new Promise((resolve) => {
      const settle = () => view.setTimeout(resolve, SETTLE_MS);
      if (view.document.readyState === 'complete') settle();
      else view.addEventListener('load', settle, { once: true });
    });
    settled.set(view, promise);
  }
  return promise;
}
