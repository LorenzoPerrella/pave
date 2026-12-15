import { describe, expect, it } from 'vitest';
import { crumbs, fill, heroes, pager, top } from './chrome';
import { EPISODES } from './episodes';

describe('parti comuni delle pagine', () => {
  it('barra: link relativi con index.html esplicito (file://) e pagina corrente', () => {
    const t = top('e1830', '../');
    expect(t).toContain('href="../index.html"');
    expect(t).toContain('href="../episodi/1830.html" aria-current="page"');
    expect(t).toContain('href="../fonti.html"');
    expect(t).not.toMatch(/href="\//);
  });

  it('precedente e successivo restano nella città: Parigi nel volume, le altre tra loro', () => {
    const paris = EPISODES.filter((e) => e.city === 'parigi');
    const p = pager(paris[0]?.id as string, '../');
    expect(p).toContain('href="../parigi.html"');
    expect(p).toContain(`href="../episodi/${paris[1]?.file}.html"`);
    const last = pager(paris.at(-1)?.id as string, '../');
    expect(last).not.toMatch(/berlino|vienna|milano/);
    const others = EPISODES.filter((e) => e.city !== 'parigi');
    const o = pager(others[0]?.id as string, '../');
    expect(o).toContain('href="../index.html#citta"');
    expect(o).toContain(`href="../episodi/${others[1]?.file}.html"`);
    expect(pager('home', './')).toBe('');
  });

  it('barra: episodi del volume nelle pagine di Parigi, città altrove', () => {
    const ep = top('e1830', '../');
    expect(ep).toContain('href="../episodi/1789.html"');
    expect(ep).not.toContain('>Milano<');
    const home = top('home', './');
    expect(home).not.toContain('href="./episodi/1789.html"');
    for (const c of ['Milano', 'Berlino', 'Vienna']) expect(home).toContain(`>${c}<`);
    expect(top('e1848b', '../')).toContain('href="../episodi/berlino-1848.html" aria-current="page"');
  });

  it('striscia «sei qui» solo negli episodi di Parigi', () => {
    expect(top('e1830', '../')).toContain('class="here band"');
    expect(top('e1848m', '../')).not.toContain('class="here band"');
    expect(top('home', './')).not.toContain('class="here band"');
  });

  it('briciole negli episodi, con la carta giusta', () => {
    const paris = top('e1830', '../');
    expect(paris).toContain('<a href="../parigi.html">Parigi</a>');
    expect(paris).toContain('<span aria-current="page">1830</span>');
    expect(paris).toContain('class="crumb-map" href="../parigi.html#m0"');
    const waw = top('e1944w', '../');
    expect(waw).toContain('class="crumbs-band band"');
    expect(waw).toContain('class="crumb-map" href="../index.html#citta"');
    expect(top('home', './')).not.toContain('crumbs');
    expect(crumbs('idee', './')).toBe('');
  });

  it("apertura: la miniatura dell'immagine già nell'HTML, inquadrata come dice data-pos", () => {
    const h = heroes('<header class="hero" data-img="1830-hdv" data-pos="50% 25%" data-go="Guarda"><div>', '../');
    expect(h).toContain('<button type="button" class="hero-ph"');
    expect(h).toContain('src="../img/1830-hdv-t.jpg"');
    expect(h).toContain('style="object-position:50% 25%"');
    expect(heroes('<header class="hero" data-img="nessuna">', './')).toBe('<header class="hero" data-img="nessuna">');
  });
  it('riempie i segnaposto usando data-page e data-root', () => {
    const html = fill(
      '<html data-root="./"><head><!--pave:head--></head><body data-page="home"><!--pave:top--><!--pave:index--><!--pave:foot--></body></html>',
    );
    expect(html).not.toContain('<!--pave:');
    expect(html).toContain('href="./parigi.html"');
    expect(html).toContain('fonts.googleapis.com');
  });
});
