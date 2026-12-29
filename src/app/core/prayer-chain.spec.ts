import { DEPARTMENTS, DepartmentPrayerChain } from './departments.config';
import { prayerChainDay, prayerChainEditions, prayerChainState } from './prayer-chain';

const chain = DEPARTMENTS.find((d) => d.id === 'missions')!.modules.find(
  (m): m is DepartmentPrayerChain => m.kind === 'prayer-chain',
)!.chain;

const next = (now: Date) => prayerChainEditions(chain, now, 1)[0];

describe('cadena de oración por la misión', () => {
  it('coincide con las ediciones que ha publicado la agencia', () => {
    expect(next(new Date(2026, 11, 1)).days).toEqual(['2026-12-18', '2026-12-19']);
    const january = next(new Date(2026, 11, 29));
    expect(january.days).toEqual(['2027-01-15', '2027-01-16']);
    expect(january.opensOn).toBe('2027-01-13');
  });

  it('el segundo día es el siguiente al viernes, también si el mes empieza en sábado', () => {
    expect(next(new Date(2027, 4, 1)).days).toEqual(['2027-05-21', '2027-05-22']);
  });

  it('sigue siendo la edición en curso hasta que acaba el sábado', () => {
    expect(next(new Date(2027, 0, 16, 16, 59)).days[1]).toBe('2027-01-16');
    expect(next(new Date(2027, 0, 16, 17, 0)).days[0]).toBe('2027-02-19');
  });

  it('distingue lista cerrada, abierta y cadena en marcha', () => {
    const state = (day: number, h: number) => {
      const now = new Date(2027, 0, day, h);
      return prayerChainState(chain, next(now), now);
    };
    expect(state(12, 20)).toBe('soon');
    expect(state(13, 0)).toBe('open');
    expect(state(15, 5)).toBe('live');
    expect(state(15, 17)).toBe('open');
    expect(state(16, 10)).toBe('live');
  });

  it('pasa al sábado cuando termina el viernes', () => {
    const day = (h: number) => {
      const now = new Date(2027, 0, 15, h);
      return prayerChainDay(chain, next(now), now);
    };
    expect(day(16)).toBe('2027-01-15');
    expect(day(17)).toBe('2027-01-16');
  });

  it('da varias ediciones seguidas, una por mes', () => {
    const editions = prayerChainEditions(chain, new Date(2026, 11, 29), 3);
    expect(editions.map((e) => e.days[0])).toEqual(['2027-01-15', '2027-02-19', '2027-03-19']);
  });
});
