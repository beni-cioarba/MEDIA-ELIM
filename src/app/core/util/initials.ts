/**
 * Iniciales para el monograma de una persona sin foto: la del nombre y la del
 * último apellido («Ioan Lauran» → «IL»). Con una sola palabra, su inicial.
 */
export function personInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (words[0][0] + last).toLocaleUpperCase('ro');
}
