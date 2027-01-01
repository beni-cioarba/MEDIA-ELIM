import { describe, expect, it } from 'vitest';
import { personInitials } from './initials';

describe('personInitials', () => {
  it('la del nombre y la del último apellido, en mayúscula y sin contar espacios', () => {
    expect(personInitials('Ioan Lauran')).toBe('IL');
    expect(personInitials('  gabriel  daniel cifor ')).toBe('GC');
    expect(personInitials('Ștefan Țurcanu')).toBe('ȘȚ');
  });

  it('con una sola palabra, su inicial; sin nombre, nada', () => {
    expect(personInitials('Ierasmina')).toBe('I');
    expect(personInitials('  ')).toBe('');
  });
});
