import { describe, expect, it } from 'vitest';
import { fill, pager, top } from './chrome';
import { EPISODES } from './episodes';

describe('parti comuni delle pagine', () => {
  it('barra: link relativi con index.html esplicito (file://) e pagina corrente', () => {
    const t = top('e1830', '../');
    expect(t).toContain('href="../index.html"');
    expect(t).toContain('href="../episodi/1830.html" aria-current="page"');
    expect(t).toContain('href="../fonti.html"');
    expect(t).not.toMatch(/href="\//);
  });

  it('precedente e successivo seguono EPISODES', () => {
    const first = EPISODES[0]?.id as string;
    const p = pager(first, '../');
    expect(p).toContain('Indice degli episodi');
    expect(p).toContain(`href="../episodi/${EPISODES[1]?.file}.html"`);
    expect(pager('home', './')).toBe('');
  });

  it('riempie i segnaposto usando data-page e data-root', () => {
    const html = fill(
      '<html data-root="./"><head><!--pave:head--></head><body data-page="home"><!--pave:top--><!--pave:index--><!--pave:foot--></body></html>',
    );
    expect(html).not.toContain('<!--pave:');
    expect(html).toContain('href="./episodi/1789.html"');
    expect(html).toContain('fonts.googleapis.com');
  });
});
