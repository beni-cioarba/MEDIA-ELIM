import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { CHURCH_CONFIG, DEFAULT_CHURCH_CONFIG, UpcomingEvent } from '../church.config';
import { CalendarService } from './calendar.service';

describe('CalendarService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  it('la descripción lleva saltos de línea del formato, no la barra escrita', async () => {
    TestBed.configureTestingModule({
      providers: [provideTranslateService(), { provide: CHURCH_CONFIG, useValue: DEFAULT_CHURCH_CONFIG }],
    });
    let file: Blob | null = null;
    URL.createObjectURL = vi.fn((blob: Blob) => {
      file = blob;
      return 'blob:prueba';
    });
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);

    TestBed.inject(CalendarService).downloadEvent({
      id: 'prueba',
      date: '2027-01-10',
      time: '18:00',
      title: 'Prueba',
      description: 'Primera línea',
      verse: 'Psalmul 1',
    } as UpcomingEvent);

    // Plegado a 75 octetos: se une antes de mirar.
    const text = (await file!.text()).replace(/\r\n /g, '');
    expect(text).toContain('DESCRIPTION:Primera línea\\n\\nPsalmul 1');
    expect(text).not.toContain('\\\\n');
  });
});
