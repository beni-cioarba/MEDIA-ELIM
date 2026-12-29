import type { PrayerFamilyView, PrayerWeekView } from '../../../core/services/family-prayer.service';
import { findFamilies } from './family-search';

const family = (surname: string, names: string, children: readonly string[] = []) =>
  ({ surname, names, children, fullName: `${surname} ${names}` }) as PrayerFamilyView;
const week = (number: number, ...families: PrayerFamilyView[]) => ({ number, families }) as unknown as PrayerWeekView;

const WEEKS = [
  week(17, family('Hădărău', 'Ioan și Georgiana'), family('Iacob', 'Constantin și Valerica', ['Damaris'])),
  week(9, family('Cristea', 'Beni și Cristina'), family('Bîrle', 'Otniel și Cristina')),
  week(3, family('Breban', 'Daniel și Anamaria'), family('Ioan', 'Petru'), family('Bena', 'Iosua')),
];
const names = (query: string) => findFamilies(WEEKS, query).map((hit) => hit.family.fullName);

describe('Buscador de familias', () => {
  it('sin nada escrito (o sólo signos) no hay resultados', () => {
    expect(names('')).toEqual([]);
    expect(names('   ')).toEqual([]);
    expect(names('…')).toEqual([]);
  });

  it('encuentra sin diacríticos ni mayúsculas, desde el principio de la palabra', () => {
    expect(names('hadarau')).toEqual(['Hădărău Ioan și Georgiana']);
    expect(names('BIR')).toEqual(['Bîrle Otniel și Cristina']);
    // «dar» está dentro de «Hădărău», pero nadie busca así un apellido.
    expect(names('dar')).toEqual([]);
  });

  it('apellido y nombre valen en cualquier orden, y tienen que estar los dos', () => {
    expect(names('georgiana hadarau')).toEqual(['Hădărău Ioan și Georgiana']);
    expect(names('ioan și georgiana')).toEqual(['Hădărău Ioan și Georgiana']);
    expect(names('iacob georgiana')).toEqual([]);
  });

  it('quien lo lleva de apellido sale antes; el resto, de la semana más reciente a la más antigua', () => {
    expect(names('ioan')).toEqual(['Ioan Petru', 'Hădărău Ioan și Georgiana']);
    expect(names('cristina')).toEqual(['Cristea Beni și Cristina', 'Bîrle Otniel și Cristina']);
  });

  it('un nombre compuesto sale junto o separado', () => {
    expect(names('ana maria')).toEqual(['Breban Daniel și Anamaria']);
    expect(names('anamaria')).toEqual(['Breban Daniel și Anamaria']);
  });

  it('perdona una errata sólo cuando nadie coincide', () => {
    expect(names('Georgeana')).toEqual(['Hădărău Ioan și Georgiana']);
    expect(names('Georgea')).toEqual(['Hădărău Ioan și Georgiana']); // aún escribiendo
    expect(names('cristena')).toEqual(['Cristea Beni și Cristina', 'Bîrle Otniel și Cristina']);
    // «Cristea» coincide tal cual: no arrastra a las «Cristina».
    expect(names('cristea')).toEqual(['Cristea Beni și Cristina']);
  });

  it('no encuentra a los hijos por su nombre', () => {
    expect(names('damaris')).toEqual([]);
  });

  it('resalta lo escrito sin perder los diacríticos del nombre', () => {
    const [hit] = findFamilies(WEEKS, 'hada');
    expect(hit.name.filter((part) => part.hit).map((part) => part.text)).toEqual(['Hădă']);
    expect(hit.name.map((part) => part.text).join('')).toBe('Hădărău Ioan și Georgiana');
    expect(hit.week.number).toBe(17);
  });
});
