import { yearsSince } from './iso-date';

describe('yearsSince (años cumplidos)', () => {
  it('cambia el día del aniversario, no el 1 de enero', () => {
    const at = (y: number, m: number, d: number) => yearsSince(2001, '10-18', new Date(y, m - 1, d, 12));
    expect(at(2026, 10, 17)).toBe(24);
    expect(at(2026, 10, 18)).toBe(25);
    expect(at(2027, 1, 1)).toBe(25);
    expect(at(2027, 10, 17)).toBe(25);
    expect(at(2027, 10, 18)).toBe(26);
  });
});
