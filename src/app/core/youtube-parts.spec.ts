import { groupStreamParts } from './youtube-parts';
import type { YouTubeVideo } from './youtube.service';

const v = (id: string, publishedAt: string, title: string): YouTubeVideo => ({
  id,
  publishedAt,
  title,
  thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  url: `https://www.youtube.com/watch?v=${id}`,
});

describe('groupStreamParts', () => {
  // Los datos reales del canal (30/11/2026): dos cultos partidos en dos.
  const recent = [
    v('tlwCPbza3gs', '2026-11-30T07:24:18Z', 'Slujbă de Seară - Duminică 29 Noiembrie 2026'),
    v('LrXOuMtzRX8', '2026-11-29T12:01:14Z', 'Slujbă de Dimineață (Fanfara Eben Ezer Castellón) - Duminică 29 Noiembrie 2026'),
    v('_yYfJLJifGU', '2026-11-29T09:19:37Z', 'Slujbă de Dimineață (Fanfara Eben\nEzer Castellón) - Duminică 29 Noiembrie 2026'),
    v('7_H6nV93s1w', '2026-11-23T07:22:28Z', 'Conferinta de familii (Sesiunea III) - 22 Noiembrie 2026'),
    v('tPfhGtGMVwk', '2026-11-23T06:17:50Z', 'Conferinta de familii (Sesiunea III) - 22 Noiembrie 2026'),
  ];

  it('une las partes de un mismo directo (también con saltos de línea en el título)', () => {
    const groups = groupStreamParts(recent);
    expect(groups.map((g) => g.parts.length)).toEqual([1, 2, 2]);
    expect(groups[1].title).toBe('Slujbă de Dimineață (Fanfara Eben Ezer Castellón) - Duminică 29 Noiembrie 2026');
  });

  it('ordena las partes por emisión: la más antigua abre el grupo; la última pone la portada', () => {
    const [, morning, conference] = groupStreamParts(recent);
    expect(morning.parts.map((p) => p.id)).toEqual(['_yYfJLJifGU', 'LrXOuMtzRX8']);
    expect(morning.id).toBe('_yYfJLJifGU');
    expect(morning.url).toContain('_yYfJLJifGU');
    // La portada, de la última parte (la que lleva título y pasaje).
    expect(morning.thumbnail).toContain('LrXOuMtzRX8');
    expect(conference.parts.map((p) => p.id)).toEqual(['tPfhGtGMVwk', '7_H6nV93s1w']);
  });

  it('conserva el orden de la lista y deja intactos los directos enteros', () => {
    const groups = groupStreamParts(recent);
    expect(groups.map((g) => g.title.slice(0, 12))).toEqual(['Slujbă de Se', 'Slujbă de Di', 'Conferinta d']);
    expect(groups[0].parts[0].id).toBe('tlwCPbza3gs');
  });
});
