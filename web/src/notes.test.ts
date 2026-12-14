import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAPS } from './data/maps';
import { BY_NAME, SOURCES } from './data/sources';
import { keyNotes, keyRefs, parseRegister, sourcesHTML, textNotes } from './notes';
import { verifica } from './verifica';

const DOCS = join(import.meta.dirname, '..', '..', 'docs', 'verifica');
const WEB = join(import.meta.dirname, '..');
const EPS = join(WEB, 'episodi');
/** Le pagine con note nel testo: gli episodi e le pagine generali con un registro (idee.html). */
const PAGES = [
  ...readdirSync(EPS)
    .filter((f) => f.endsWith('.html'))
    .map((f) => join(EPS, f)),
  ...readdirSync(WEB)
    .filter((f) => f.endsWith('.html'))
    .map((f) => join(WEB, f)),
];
const registers = Object.fromEntries(
  readdirSync(DOCS)
    .filter((f) => f.endsWith('.md'))
    .map((f) => [f.slice(0, -3), readFileSync(join(DOCS, f), 'utf8')]),
);

describe('note con le fonti', () => {
  it('la colonna «Dove» diventa voci della chiave', () => {
    expect(keyRefs('m1848g n. 8, d1848 n. 3, 4')).toEqual(['m1848g:8', 'd1848:3', 'd1848:4']);
    expect(keyRefs('mwien n. 5–7')).toEqual(['mwien:5', 'mwien:6', 'mwien:7']);
    expect(keyRefs('testo, m1827 n. 4')).toEqual(['m1827:4']);
    expect(keyRefs('dwien n. 3; pagina, Ottobre')).toEqual(['dwien:3']);
    expect(keyRefs('contesto')).toEqual([]);
  });
  it('ogni rimando del registro porta a una voce numerata della chiave', () => {
    const maps = MAPS as Record<string, { it: readonly { n?: number }[] }>;
    for (const k of Object.keys(keyNotes(registers))) {
      const [id, n] = k.split(':') as [string, string];
      expect(maps[id], k).toBeDefined();
      expect(
        maps[id]?.it.some((i) => i.n === Number(n)),
        k,
      ).toBe(true);
    }
  });
  it('i nomi delle fonti diventano link alla bibliografia', () => {
    expect(sourcesHTML('Tombs 2012 (nota 63); Agulhon', '../')).toBe(
      '<a href="../fonti.html#f-tombs2012">Tombs 2012</a> (nota 63); <a href="../fonti.html#f-agulhon1973">Agulhon</a>',
    );
    expect(sourcesHTML('Traugott, _Armies of the Poor_', './')).toBe(
      '<a href="./fonti.html#f-traugott1985">Traugott, <i>Armies of the Poor</i></a>',
    );
    const names = BY_NAME.map(([k]) => k);
    expect(new Set(names).size).toBe(names.length);
    for (const [, id] of BY_NAME) expect(SOURCES[id]).toBeDefined();
  });
  it('ogni riga di affermazione ha la sua ancora in verifica.html', () => {
    const h = verifica(registers);
    for (const [ep, text] of Object.entries(registers))
      for (const r of parseRegister(ep, text)) expect(h, `v-${ep}-${r.i}`).toContain(`id="v-${ep}-${r.i}"`);
  });
  it('note nel testo: numeri, elenco, errori', () => {
    const reg = {
      e9: '| Affermazione | Dove | Fonti | Esito |\n| --- | --- | --- | --- |\n| Cento morti | testo | Agulhon | confermato |\n| Cento feriti | testo | Godechot | intervallo |',
    };
    const page =
      '<html data-root="../"><body data-page="e9"><p>Cento<sup class="sn" data-v="Cento morti"></sup> e<sup class="sn" data-v="Cento f"></sup>.</p><!--pave:note-->';
    const h = textNotes(page, reg);
    expect(h).toContain('<a href="#nota-2" id="rif-2" data-note="2" aria-label="Nota 2">2</a>');
    expect(h).toContain(
      '<li id="nota-1"><span class="snc">Cento morti</span> <b>Fonti</b> <a href="../fonti.html#f-agulhon1973">Agulhon</a>.',
    );
    expect(h).toContain('href="../verifica.html#v-e9-2"');
    expect(() => textNotes(page.replace('Cento f', 'Cento'), reg)).toThrow(/2 righe/);
    expect(() => textNotes(page.replace('<!--pave:note-->', ''), reg)).toThrow(/pave:note/);
  });
  it('ogni riga del registro che riguarda il testo ha la sua nota nella pagina', () => {
    const pages = Object.fromEntries(
      PAGES.map((f) => {
        const h = readFileSync(f, 'utf8');
        return [/<body[^>]*data-page="([^"]+)"/.exec(h)?.[1] ?? f, h];
      }),
    );
    const missing: string[] = [];
    for (const [ep, text] of Object.entries(registers)) {
      if (!/^e\d/.test(ep) && pages[ep] == null) continue;
      const cited = [...(pages[ep] ?? '').matchAll(/data-v="([^"]+)"/g)].flatMap((m) => (m[1] as string).split('|'));
      for (const r of parseRegister(ep, text))
        if (/testo|contesto|pagina|riquadro|dinamica/.test(r.where) && !cited.some((c) => r.claim.startsWith(c)))
          missing.push(`${ep}: ${r.claim.slice(0, 60)}`);
    }
    expect(missing).toEqual([]);
  });
  it('le pagine con le note passano', () => {
    for (const f of PAGES) expect(() => textNotes(readFileSync(f, 'utf8'), registers), f).not.toThrow();
  });
});
