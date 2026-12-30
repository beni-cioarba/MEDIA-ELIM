import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { SERMON_ENTRIES } from '../../core/sermons/sermons.index';
import { SermonsComponent } from './sermons.component';

const PROGRAMS = new Set(SERMON_ENTRIES.map((e) => e.programId)).size;

async function render(params: Record<string, string> = {}) {
  TestBed.configureTestingModule({
    imports: [SermonsComponent],
    providers: [
      provideTranslateService(),
      provideRouter([]),
      { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(params) } } },
    ],
  });
  const fixture = TestBed.createComponent(SermonsComponent);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    el,
    programs: () => el.querySelectorAll('.sl__program').length,
    more: () => el.querySelector<HTMLButtonElement>('.sl__more button'),
  };
}

describe('SermonsComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('enseña los últimos cultos y abre los demás por tandas, con la tanda en la dirección', async () => {
    const { fixture, programs, more } = await render();
    expect(programs()).toBe(6);
    more()!.click();
    await fixture.whenStable();
    expect(programs()).toBe(Math.min(12, PROGRAMS));
    expect(TestBed.inject(Location).path()).toContain('pagina=2');
  });

  it('al volver con la tanda en la dirección, la lista sale como estaba', async () => {
    const { programs } = await render({ pagina: '2' });
    expect(programs()).toBe(Math.min(12, PROGRAMS));
  });

  it('con otro filtro empieza otra vez por la primera tanda', async () => {
    const { fixture, el, programs } = await render({ pagina: '3' });
    const input = el.querySelector<HTMLInputElement>('.sl__search input')!;
    input.value = 'isus';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(programs()).toBeLessThanOrEqual(6);
  });
});
