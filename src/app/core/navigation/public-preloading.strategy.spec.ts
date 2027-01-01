import { DOCUMENT, Injector } from '@angular/core';
import { Observable, Subject, firstValueFrom, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PublicPreloadingStrategy } from './public-preloading.strategy';

/** Una descarga que termina cuando la prueba lo dice. */
function download() {
  const done = new Subject<unknown>();
  const load = vi.fn((): Observable<unknown> => done);
  return { load, finish: () => (done.next(null), done.complete()) };
}

/**
 * Una ventana recién abierta. Cada prueba lleva la suya: «la página ya está» se
 * recuerda por ventana, y con la compartida dependía de lo que corriera antes.
 */
function openWindow(): Window {
  return {
    document: { readyState: 'complete' },
    navigator: {},
    setTimeout: (run: () => void, ms: number) => setTimeout(run, ms),
    clearTimeout: (id: number) => clearTimeout(id),
  } as unknown as Window;
}

describe('PublicPreloadingStrategy', () => {
  let strategy: PublicPreloadingStrategy;
  const settle = async () => {
    await vi.advanceTimersByTimeAsync(10_000);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    strategy = Injector.create({
      providers: [
        { provide: DOCUMENT, useValue: { defaultView: openWindow() } },
        { provide: PublicPreloadingStrategy },
      ],
    }).get(PublicPreloadingStrategy);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('no pide nada hasta que la página se asienta', async () => {
    const page = download();
    strategy.preload({ path: 'a' }, page.load).subscribe();
    await vi.advanceTimersByTimeAsync(500);
    expect(page.load).not.toHaveBeenCalled();
    await settle();
    expect(page.load).toHaveBeenCalledOnce();
  });

  it('descarga de una en una, en el orden de las rutas', async () => {
    const [first, second] = [download(), download()];
    strategy.preload({ path: 'a' }, first.load).subscribe();
    strategy.preload({ path: 'b' }, second.load).subscribe();
    await settle();
    expect(first.load).toHaveBeenCalledOnce();
    expect(second.load).not.toHaveBeenCalled();
    first.finish();
    await settle();
    expect(second.load).toHaveBeenCalledOnce();
  });

  it('una que falla no corta las demás', async () => {
    const second = download();
    strategy.preload({ path: 'a' }, () => throwError(() => new Error('sin red'))).subscribe();
    strategy.preload({ path: 'b' }, second.load).subscribe();
    await settle();
    expect(second.load).toHaveBeenCalledOnce();
  });

  it('las herramientas del operador no se precargan', async () => {
    const tool = download();
    await expect(firstValueFrom(strategy.preload({ path: 'control', data: { preload: false } }, tool.load))).resolves.toBeNull();
    await settle();
    expect(tool.load).not.toHaveBeenCalled();
  });
});
