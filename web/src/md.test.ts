import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { inline, md } from './md';

const DIR = join(import.meta.dirname, '..', '..', 'docs', 'verifica');

describe('markdown dei registri', () => {
  it('titoli, paragrafi, elenchi e tabelle', () => {
    const h = md(
      '# Titolo\n\nUn **testo** con `codice` e [link](e1789.md).\n\n- uno\n  continua\n- due\n\n1. a\n2. b\n\n| A | B |\n| --- | ---: |\n| x | 1 |',
    );
    expect(h).toContain('<h2>Titolo</h2>');
    expect(h).toContain('<p>Un <b>testo</b> con <code>codice</code> e <a href="#v-e1789">link</a>.</p>');
    expect(h).toContain('<ul><li>uno continua</li><li>due</li></ul>');
    expect(h).toContain('<ol><li>a</li><li>b</li></ol>');
    expect(h).toContain('<th style="text-align:right">B</th>');
    expect(h).toContain('<td data-l="B" style="text-align:right">1</td>');
  });
  it('corsivo, link esterni e caratteri speciali', () => {
    expect(inline('_Titolo_ (1883) e <b>')).toBe('<i>Titolo</i> (1883) e &lt;b&gt;');
    expect(inline('[x](https://a.b/c?d=1&e=2)')).toBe('<a href="https://a.b/c?d=1&e=2" rel="noopener">x</a>');
    expect(inline('[fonti](../../web/fonti.html)')).toBe('<a href="fonti.html">fonti</a>');
    expect(inline('`a_b_c` e snake_case_name')).toBe('<code>a_b_c</code> e snake_case_name');
  });
  it('ogni registro si converte senza resti di markdown', () => {
    for (const f of readdirSync(DIR).filter((x) => x.endsWith('.md'))) {
      const h = md(readFileSync(join(DIR, f), 'utf8'));
      const text = h.replace(/<code>.*?<\/code>/g, '').replace(/<[^>]+>/g, '');
      expect(text, f).not.toMatch(/\*\*|\]\(|^#|\|\s*---/m);
    }
  });
});
