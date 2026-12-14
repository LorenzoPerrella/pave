import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { deaths, matrix, streets } from './analysis';
import { EVENTS } from './data/events';
import WIDTHS from './data/widths.gen.json';

type Era = { q: number[]; hist: { lo: number; hi: number | null; m: number }[]; named: Record<string, number> };
const era = (id: string) => (WIDTHS as unknown as Record<string, Era>)[id] as Era;
const share = (e: Era, f: (lo: number) => boolean) =>
  Math.round((100 * e.hist.filter((c) => f(c.lo)).reduce((s, c) => s + c.m, 0)) / e.hist.reduce((s, c) => s + c.m, 0));
const it1 = (v: number) => v.toLocaleString('it-IT', { maximumFractionDigits: 1 });

describe('numeri.html', () => {
  it('i numeri della misura nel testo coincidono con widths.gen.json', () => {
    const html = readFileSync(join(import.meta.dirname, '..', 'numeri.html'), 'utf8');
    const spans = [...html.matchAll(/<span data-w="([^"]+)">([^<]+)<\/span>/g)];
    expect(spans.length).toBeGreaterThan(5);
    for (const [, key, text] of spans) {
      const [id, what] = (key as string).split(':') as [string, string];
      const e = era(id);
      let want: string;
      if (what === '<10') want = String(share(e, (lo) => lo < 10));
      else if (what === '>=15') want = String(share(e, (lo) => lo >= 15));
      else if (what === 'q2') want = it1(e.q[1] as number);
      else want = it1(e.named[what.replace('Étienne-Marcel', 'Étienne Marcel')] as number);
      expect(text, key).toBe(want);
    }
  });

  it('la matrice ha tutte le giornate, il grafico tutte quelle con i morti', () => {
    const m = matrix('./');
    expect(m.match(/<li>/g)?.length).toBe(EVENTS.length);
    const d = deaths('./');
    // due impaginazioni, larga e stretta, con le stesse righe
    expect(d.match(/class="dd-row"/g)?.length).toBe(2 * EVENTS.filter((e) => e.dead).length);
    for (const e of EVENTS.filter((x) => x.dead)) {
      const v = e.dead as NonNullable<typeof e.dead>;
      expect(v.lo, e.id).toBeGreaterThan(0);
      if (v.hi != null) expect(v.hi, e.id).toBeGreaterThanOrEqual(v.lo);
    }
  });

  it('le piante delle vie hanno le cinque classi e la Senna', () => {
    const s = streets();
    for (let k = 0; k < 5; k++) expect(s).toContain(`class="sw sw${k}"`);
    expect(s).toContain('class="sw-water"');
  });
});
