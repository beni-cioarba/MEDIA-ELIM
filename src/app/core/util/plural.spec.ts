import { pluralRules, withPlural } from './plural';

describe('withPlural', () => {
  const key = (lang: string, n: number) => withPlural('x', pluralRules(lang), n);
  it('rumano: «19 zile», «20 de zile», «101 zile», «120 de zile»', () => {
    expect([1, 2, 19, 20, 100, 101, 119, 120].map((n) => key('ro', n))).toEqual([
      'x_one', 'x_few', 'x_few', 'x_other', 'x_other', 'x_few', 'x_few', 'x_other',
    ]);
  });
  it('español: uno o varios', () => {
    expect([1, 2, 26].map((n) => key('es', n))).toEqual(['x_one', 'x_other', 'x_other']);
  });
});
