import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { SermonPlayerComponent } from './sermon-player.component';

function render(start: number, end: number) {
  TestBed.configureTestingModule({ imports: [SermonPlayerComponent], providers: [provideTranslateService()] });
  const fixture = TestBed.createComponent(SermonPlayerComponent);
  fixture.componentRef.setInput('youtubeId', 'tlwCPbza3gs');
  fixture.componentRef.setInput('start', start);
  fixture.componentRef.setInput('end', end);
  fixture.componentRef.setInput('title', 'Predică');
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('SermonPlayerComponent', () => {
  it('no carga YouTube hasta que se pulsa, y entonces empieza y acaba en el mensaje', () => {
    const { fixture, el } = render(4954, 6590);
    expect(el.querySelector('iframe')).toBeNull();
    el.querySelector<HTMLButtonElement>('.player__facade')!.click();
    fixture.detectChanges();
    const src = el.querySelector('iframe')!.getAttribute('src')!;
    expect(src).toContain('youtube-nocookie.com/embed/tlwCPbza3gs');
    expect(src).toContain('start=4954&end=6590');
  });

  it('al cambiar de mensaje (la página se reutiliza) quita el vídeo anterior y arranca en el nuevo inicio', () => {
    const { fixture, el } = render(4954, 6590);
    fixture.componentInstance.seek(5776);
    fixture.detectChanges();
    expect(el.querySelector('iframe')!.getAttribute('src')).toContain('start=5776');

    fixture.componentRef.setInput('start', 386);
    fixture.componentRef.setInput('end', 1005);
    fixture.detectChanges();
    expect(el.querySelector('iframe')).toBeNull();
    expect(el.querySelector('.player__facade')).not.toBeNull();

    el.querySelector<HTMLButtonElement>('.player__facade')!.click();
    fixture.detectChanges();
    expect(el.querySelector('iframe')!.getAttribute('src')).toContain('start=386&end=1005');
  });

  it('un salto fuera del mensaje se queda dentro de sus límites', () => {
    const { fixture, el } = render(386, 1005);
    fixture.componentInstance.seek(5000);
    fixture.detectChanges();
    expect(el.querySelector('iframe')!.getAttribute('src')).toContain('start=1004&end=1005');
  });
});
