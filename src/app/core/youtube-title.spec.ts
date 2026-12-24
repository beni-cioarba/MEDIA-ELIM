import { partirTitulo } from './youtube-title';

describe('partirTitulo', () => {
  // Títulos reales del canal (dic. 2026), escritos a mano.
  it.each([
    ['Slujbă de Seară - (Pilda robului nemilos) Duminică 20 Septembrie 2026', ['Slujbă de Seară', 'Pilda robului nemilos', 'Duminică 20 Septembrie 2026']],
    ['Slujbă de Seară - Duminică 13 Decembrie 2026', ['Slujbă de Seară', 'Duminică 13 Decembrie 2026', '']],
    ['Slujbă de Dimineață - (Halas Petrica)-Duminică 20 Decembrie 2026', ['Slujbă de Dimineață', 'Halas Petrica', 'Duminică 20 Decembrie 2026']],
    ['Concert de Colinde- Duminică 20 Decembrie 2026', ['Concert de Colinde', 'Duminică 20 Decembrie 2026', '']],
    ['Binecuvântare de copii (Romulus Ganea) - Duminică 13 Decembrie 2026', ['Binecuvântare de copii', 'Romulus Ganea', 'Duminică 13 Decembrie 2026']],
    ['Slujbă de Seară -Duminică 6 Septembrie2026', ['Slujbă de Seară', 'Duminică 6 Septembrie 2026', '']],
  ])('%s', (titulo, [tipo, tema, meta]) => {
    expect(partirTitulo(titulo)).toEqual({ tipo, titulo: tema, meta });
  });

  it('un guion sin espacios, o pegado a una cifra, no separa', () => {
    expect(partirTitulo('Cuvântul s-a făcut trup')).toEqual({ tipo: '', titulo: 'Cuvântul s-a făcut trup', meta: '' });
    expect(partirTitulo('Isaia 53:2 -3').tipo).toBe('');
  });

  it('sin patrón, el título entero; vacío, vacío', () => {
    expect(partirTitulo('Înainte Să Spui Da').titulo).toBe('Înainte Să Spui Da');
    expect(partirTitulo('  ')).toEqual({ tipo: '', titulo: '', meta: '' });
  });
});
