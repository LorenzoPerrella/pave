import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GLOSSARY } from './data/glossary';
import { PEOPLE } from './data/people';
import { EPISODES } from './episodes';
import { ENTRIES, glossaryHTML, glossLinks, key, peopleHTML, uses } from './gloss';

const EPS = join(import.meta.dirname, '..', 'episodi');
const pages = Object.fromEntries(
  readdirSync(EPS)
    .filter((f) => f.endsWith('.html'))
    .map((f) => {
      const h = readFileSync(join(EPS, f), 'utf8');
      return [/<body[^>]*data-page="([^"]+)"/.exec(h)?.[1] ?? f, h];
    }),
);
const page = (ep: string, main: string) =>
  `<html data-root="../"><body data-page="${ep}"><h2>Thiers</h2><main>${main}</main><p>Thiers</p></body></html>`;

describe('glossario e «Chi è chi»', () => {
  it('id unici, episodi di only esistenti, definizioni senza HTML', () => {
    const ids = ENTRIES.map(key);
    expect(new Set(ids).size).toBe(ids.length);
    const eps = new Set(EPISODES.map((e) => e.id));
    for (const e of ENTRIES) {
      for (const o of e.only ?? []) expect(eps.has(o), `${key(e)}: ${o}`).toBe(true);
      expect(e.d, key(e)).not.toMatch(/[<>]/);
      expect(e.forms.length, key(e)).toBeGreaterThan(0);
    }
    expect(GLOSSARY.length).toBeGreaterThan(30);
    expect(PEOPLE.length).toBeGreaterThan(40);
  });

  it('la prima occorrenza nei paragrafi, non nei titoli, nei link e nelle citazioni', () => {
    const h = glossLinks(
      page(
        'e1871',
        '<h3>Thiers</h3><blockquote><p>Thiers</p></blockquote><p>Il <a href="#">Thiers</a> e poi Thiers, di nuovo Thiers; i Thiersiani no.</p><li>la Comune</li>',
      ),
    );
    expect(h.match(/class="gl"/g)?.length).toBe(2);
    expect(h).toContain(
      'e poi <a class="gl" href="../idee.html#p-thiers" data-g="p:thiers">Thiers</a>, di nuovo Thiers',
    );
    expect(h).toContain('<li>la <a class="gl" href="../idee.html#g-comune1871" data-g="g:comune1871">Comune</a></li>');
    expect(h).toContain('<h2>Thiers</h2>');
    expect(h).toContain('</main><p>Thiers</p>');
  });

  it('le parole ambigue solo negli episodi elencati; niente link fuori dagli episodi', () => {
    expect(glossLinks(page('e1830', '<p>la Comune</p>'))).not.toContain('class="gl"');
    expect(glossLinks(page('idee', '<p>Thiers</p>'))).not.toContain('class="gl"');
  });

  it('la forma più lunga vince sulla più corta', () => {
    const h = glossLinks(page('e1792', '<p>la Comune insurrezionale</p>'));
    expect(h).toContain('data-g="g:comune1792">Comune insurrezionale</a>');
  });

  it('ogni parola del glossario è collegata in almeno un episodio', () => {
    const where = uses(pages);
    const unused = GLOSSARY.filter((g) => !where.has(`g:${g.id}`)).map((g) => g.id);
    expect(unused).toEqual([]);
  });

  it('gli elenchi di idee.html hanno le ancore e gli episodi', () => {
    const where = uses(pages);
    const g = glossaryHTML(where, './');
    const p = peopleHTML(where, './');
    for (const e of ENTRIES) expect(e.kind === 'g' ? g : p).toContain(`id="${e.kind}-${e.id}"`);
    expect(p).toMatch(/id="p-thiers">.*?Negli episodi: <a href="\.\/episodi\/[^"]+\.html">/);
  });
});
