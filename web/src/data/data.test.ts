/* Coerenza delle tavole: numeri, fasi, luoghi, percorsi, fondi; e delle pagine con l'elenco degli episodi. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EPISODES } from '../episodes';
import { MAPS } from './maps';
import { PLACES } from './places';
import ROUTES from './routes.gen.json';

const WEB = join(import.meta.dirname, '..', '..');
const read = (p: string) => readFileSync(join(WEB, p), 'utf8');

describe('tavole', () => {
  for (const [id, m] of Object.entries(MAPS)) {
    it(`${id}: numeri, fasi, riferimenti`, () => {
      const ns = m.it.map((i) => i.n).filter((n): n is number => n != null);
      // lo stesso numero può tornare su più elementi (es. una freccia e il suo punto d'arrivo), ma la chiave
      // ha una voce sola: un solo elemento con il testo x
      const withText = m.it.filter((i) => i.n != null && i.x).map((i) => i.n);
      expect(new Set(withText).size).toBe(withText.length);
      for (const n of ns) expect(withText).toContain(n);
      // ogni tavola con fasi le dichiara in ordine; ph e to sono fasi dichiarate
      const ids = (m.phases ?? []).map((p) => (typeof p === 'string' ? p : p.id));
      expect(new Set(ids).size).toBe(ids.length);
      // con elementi in fase l'ordine delle fasi va dichiarato: quello di comparsa non è affidabile
      if (m.it.some((i) => i.ph)) expect(ids.length).toBeGreaterThan(1);
      if (m.phases)
        for (const i of m.it) {
          if (i.ph) expect(ids).toContain(i.ph);
          if (i.to) expect(ids).toContain(i.to);
        }
      for (const k of m.lm ?? []) expect(PLACES).toHaveProperty(k);
      for (const i of m.it) if ((i.t === 'a' || i.t === 'r') && i.r) expect(ROUTES).toHaveProperty(i.r);
      expect(existsSync(join(WEB, 'public', 'data', 'base', `${m.base ?? id}.json`))).toBe(true);
    });
  }
});

describe('pagine', () => {
  const files = readdirSync(join(WEB, 'episodi')).filter((f) => f.endsWith('.html'));

  it('un file per episodio, e nessun file in più', () => {
    expect(files.sort()).toEqual(EPISODES.map((e) => `${e.file}.html`).sort());
  });

  for (const e of EPISODES) {
    it(`${e.file}.html: titolo, data, tavole, sezione`, () => {
      const html = read(`episodi/${e.file}.html`);
      expect(html).toContain(`data-page="${e.id}"`);
      expect(html).toContain(`id="${e.id}"`);
      expect(html).toContain(`<h2>${e.title}</h2>`);
      expect(html).toContain(`<p class="date">${e.date}</p>`);
      const maps = [...html.matchAll(/data-map="([^"]+)"/g)].map((x) => x[1]);
      expect(maps).toEqual(e.maps);
    });
  }

  it('ogni tavola compare in una pagina', () => {
    const used = new Set(['meuropa', 'm0', 'mepilogo', ...EPISODES.flatMap((e) => e.maps)]);
    expect(Object.keys(MAPS).filter((id) => !used.has(id))).toEqual([]);
    expect(read('index.html')).toContain('data-map="meuropa"');
    expect(read('parigi.html')).toContain('data-map="m0"');
    expect(read('epilogo.html')).toContain('data-map="mepilogo"');
  });
});
