import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { fakeClock } from '../testing/fake-clock';
import { PresentationDisplayService } from './presentation-display.service';
import { ScheduleService } from './schedule.service';
import { ServiceCountdownService } from './service-countdown.service';

/** Un domingo con los dos cultos de siempre (10:00 y 18:00). */
function setup(now: string, prefs: { leadSeconds?: number | null; manual?: { time: string } | null } = {}) {
  TestBed.configureTestingModule({
    providers: [
      fakeClock(now).provider,
      { provide: ScheduleService, useValue: { todayStarts: signal([600, 1080]) } },
      {
        provide: PresentationDisplayService,
        useValue: { countdown: signal({ enabled: true, leadSeconds: 90, manual: null, ...prefs }) },
      },
    ],
  });
  return TestBed.inject(ServiceCountdownService).target();
}

const at = (iso: string) => new Date(iso).getTime();

/** Un domingo normal y los dos de 2027 en los que cambia la hora en España. */
const SUNDAYS = ['2027-03-21', '2027-03-28', '2027-10-31'];

describe('ServiceCountdownService', () => {
  afterEach(() => TestBed.resetTestingModule());

  for (const day of SUNDAYS) {
    it(`${day}: apunta a la hora anunciada, no a los minutos desde medianoche`, () => {
      const target = setup(`${day}T09:30:00`);
      expect(target).toMatchObject({ time: '10:00', source: 'schedule', at: at(`${day}T10:00:00`) });
      expect(target?.showFrom).toBe(at(`${day}T09:58:30`));
    });

    it(`${day}: terminada la mañana, anuncia el culto de la tarde`, () => {
      expect(setup(`${day}T10:02:00`)?.at).toBe(at(`${day}T18:00:00`));
    });

    it(`${day}: en «siempre», el de la tarde espera a que acabe el de la mañana`, () => {
      expect(setup(`${day}T10:30:00`, { leadSeconds: null })?.showFrom).toBe(at(`${day}T12:00:00`));
    });

    it(`${day}: la hora puesta a mano manda y también es la del reloj`, () => {
      const target = setup(`${day}T09:30:00`, { manual: { time: '11:15' } });
      expect(target).toMatchObject({ source: 'manual', at: at(`${day}T11:15:00`) });
    });
  }

  it('pasados todos los cultos no hay cuenta atrás', () => {
    expect(setup('2027-03-28T18:02:00')).toBeNull();
  });
});
