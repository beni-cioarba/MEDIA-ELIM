import { embedAspect, embedUrl, youtubeIdOf } from './viewer-document.model';

describe('embedUrl', () => {
  it('reconoce todas las formas de enlace de YouTube', () => {
    for (const url of [
      'https://www.youtube.com/watch?v=tlwCPbza3gs',
      'https://youtu.be/tlwCPbza3gs',
      'https://m.youtube.com/watch?v=tlwCPbza3gs&feature=share',
      'https://www.youtube.com/live/tlwCPbza3gs?si=abc',
      'https://www.youtube.com/shorts/tlwCPbza3gs',
      'https://www.youtube.com/embed/tlwCPbza3gs',
    ]) {
      expect(youtubeIdOf(url)).toBe('tlwCPbza3gs');
      expect(embedUrl(url)).toContain('youtube-nocookie.com/embed/tlwCPbza3gs?');
    }
  });

  it('respeta el minuto del enlace (t=) y el recorte que se le pase', () => {
    expect(embedUrl('https://youtu.be/tlwCPbza3gs?t=4954')).toContain('&start=4954');
    expect(embedUrl('https://www.youtube.com/watch?v=tlwCPbza3gs&t=1h22m34s')).toContain('&start=4954');
    const cut = embedUrl('https://www.youtube.com/watch?v=tlwCPbza3gs&t=10', { start: 386, end: 1005 });
    expect(cut).toContain('&start=386&end=1005');
  });

  it('Facebook va por su reproductor oficial; lo demás no se incrusta', () => {
    expect(embedUrl('https://www.facebook.com/reel/1383276349942447')).toBe(
      'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1383276349942447&show_text=false&autoplay=true',
    );
    expect(embedUrl('https://vimeo.com/123')).toBeNull();
    expect(embedUrl('https://evil.example/youtube.com/watch?v=tlwCPbza3gs')).toBeNull();
    expect(embedUrl('no es una url')).toBeNull();
  });

  it('reels y shorts son verticales', () => {
    expect(embedAspect('https://www.facebook.com/reel/1')).toBeCloseTo(9 / 16);
    expect(embedAspect('https://www.youtube.com/shorts/tlwCPbza3gs')).toBeCloseTo(9 / 16);
    expect(embedAspect('https://youtu.be/tlwCPbza3gs')).toBeCloseTo(16 / 9);
  });
});
