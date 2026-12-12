import { describe, expect, it } from 'vitest';
import { chrono, lanes, synthesis } from './chronology';
import { CITIES, EVENTS, REGIMES } from './data/events';
import { EPISODES } from './episodes';

describe('giornate e cronologie', () => {
  it('ogni giornata ha un episodio della stessa città e date in ordine', () => {
    const ids = new Set(EVENTS.map((e) => e.id));
    expect(ids.size).toBe(EVENTS.length);
    for (const e of EVENTS) {
      const ep = EPISODES.find((x) => x.id === e.ep);
      expect(ep, e.id).toBeDefined();
      expect(ep?.city, e.id).toBe(e.city);
      expect(e.d, e.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (e.end) expect(e.end > e.d, e.id).toBe(true);
    }
    const ds = EVENTS.map((e) => e.d);
    expect(ds).toEqual([...ds].sort());
  });

  it('ogni episodio ha almeno una giornata, ogni città con episodi una corsia', () => {
    for (const ep of EPISODES)
      expect(
        EVENTS.some((e) => e.ep === ep.id),
        ep.id,
      ).toBe(true);
    for (const c of CITIES)
      expect(
        EPISODES.some((e) => e.city === c.id),
        c.id,
      ).toBe(true);
  });

  it('ogni giornata di Parigi cade in un regime', () => {
    const html = chrono('./');
    for (const e of EVENTS.filter((x) => x.city === 'parigi')) expect(html, e.id).toContain(`datetime="${e.d}"`);
    for (let i = 1; i < REGIMES.length; i++) expect(REGIMES[i]?.from >= (REGIMES[i - 1]?.from ?? '')).toBe(true);
  });

  it('sintesi e corsie: una riga per voce con syn, un simbolo per giornata', () => {
    const rows = synthesis().match(/<tr>/g)?.length ?? 0;
    expect(rows - 1).toBe(EVENTS.filter((e) => e.syn).length);
    expect(lanes('./').match(/class="ln-ev"/g)?.length).toBe(EVENTS.length);
    expect(lanes('./')).not.toMatch(/href="\//);
  });
});
