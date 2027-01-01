import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { YoutubeThumbDirective } from './youtube-thumb.directive';

@Component({
  imports: [YoutubeThumbDirective],
  template: `<img [appYoutubeThumb]="video()" alt="" />`,
})
class HostComponent {
  readonly video = signal('dQw4w9WgXcQ');
}

describe('YoutubeThumbDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let img: HTMLImageElement;

  /** La imagen «carga» con ese ancho (jsdom no descarga nada). */
  async function carga(ancho: number): Promise<void> {
    Object.defineProperty(img, 'naturalWidth', { value: ancho, configurable: true });
    img.dispatchEvent(new Event('load'));
    await fixture.whenStable();
  }

  async function falla(): Promise<void> {
    img.dispatchEvent(new Event('error'));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    img = (fixture.nativeElement as HTMLElement).querySelector('img')!;
  });

  it('pide primero la grande y se queda con ella si existe', async () => {
    expect(img.src).toBe('https://i.ytimg.com/vi/dQw4w9WgXcQ/hq720.jpg');
    await carga(1280);
    expect(img.src).toContain('hq720');
    expect(img.style.visibility).toBe('');
  });

  it('con la imagen gris de 120 px (no existe) pasa a la pequeña', async () => {
    await carga(120);
    expect(img.src).toBe('https://i.ytimg.com/vi/dQw4w9WgXcQ/mqdefault.jpg');
  });

  it('si no queda ninguna, se oculta en vez de enseñar la imagen rota', async () => {
    await falla();
    await falla();
    expect(img.style.visibility).toBe('hidden');
  });

  it('al cambiar de vídeo empieza otra vez', async () => {
    await falla();
    await falla();
    fixture.componentInstance.video.set('https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg');
    await fixture.whenStable();
    expect(img.src).toBe('https://i.ytimg.com/vi/abcdefghijk/hq720.jpg');
    expect(img.style.visibility).toBe('');
  });

  it('una imagen que no es de YouTube se pinta tal cual', async () => {
    fixture.componentInstance.video.set('https://example.org/foto.jpg');
    await fixture.whenStable();
    await carga(100);
    expect(img.src).toBe('https://example.org/foto.jpg');
  });
});
