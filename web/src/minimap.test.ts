import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEVELS } from './data/levels';
import { PLACES } from './data/places';
import { EPISODES } from './episodes';
import { type Mini, minimap, simplify } from './minimap';

const ROOT = join(import.meta.dirname, '..', '..');
const base = JSON.parse(readFileSync(join(ROOT, 'web', 'public', 'data', 'base', 'meuropa.json'), 'utf8'));
const maps = JSON.parse(readFileSync(join(ROOT, 'geo', 'maps.json'), 'utf8')).maps;

describe('la carta come mondo', () => {
  it('ogni episodio di Parigi è un livello della pianta d’insieme, dentro la tavola', () => {
    const [w, s, e, n] = maps.m0.bbox as number[];
    for (const ep of EPISODES.filter((x) => x.city === 'parigi')) {
      const q = LEVELS[ep.id];
      expect(q, ep.id).toBeDefined();
      const ll = typeof q === 'string' ? PLACES[q as keyof typeof PLACES] : q;
      expect(ll, `${ep.id}: luogo`).toBeDefined();
      const [lon, lat] = ll as readonly [number, number];
      expect(lon > (w as number) && lon < (e as number) && lat > (s as number) && lat < (n as number), ep.id).toBe(
        true,
      );
    }
    for (const id of Object.keys(LEVELS))
      expect(
        EPISODES.some((x) => x.id === id),
        id,
      ).toBe(true);
  });

  it('mini-carta: in ogni episodio, con il punto dentro la carta; leggera', () => {
    const m: Mini = { d: simplify(base.L.water, base.v, 30000, 160000), v: base.v, c: base.c };
    expect(m.d.length).toBeLessThan(8000);
    for (const ep of EPISODES) {
      const h = minimap(ep.id, '../', m);
      expect(h, ep.id).toContain('href="../index.html#citta"');
      const [cx, cy] = [/cx="([\d.-]+)"/.exec(h)?.[1], /cy="([\d.-]+)"/.exec(h)?.[1]].map(Number);
      expect(cx > 0 && cx < 132 && cy > 0 && cy < 108, ep.id).toBe(true);
    }
    expect(minimap('home', './', m)).toBe('');
  });
});
