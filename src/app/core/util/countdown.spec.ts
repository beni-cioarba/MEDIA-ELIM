import { splitCountdown } from './countdown';

describe('splitCountdown', () => {
  const MIN = 60_000;
  it('redondea el minuto hacia arriba sin perder la hora ni el día', () => {
    expect(splitCountdown(120 * MIN - 30_000)).toEqual({ days: 0, hours: 2, minutes: 0 });
    expect(splitCountdown(1440 * MIN - 1)).toEqual({ days: 1, hours: 0, minutes: 0 });
    expect(splitCountdown(1000)).toEqual({ days: 0, hours: 0, minutes: 1 });
  });
  it('minutos enteros, tal cual; nunca negativo', () => {
    expect(splitCountdown((2 * 1440 + 3 * 60 + 12) * MIN)).toEqual({ days: 2, hours: 3, minutes: 12 });
    expect(splitCountdown(-5)).toEqual({ days: 0, hours: 0, minutes: 0 });
  });
});
