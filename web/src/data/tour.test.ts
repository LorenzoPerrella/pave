import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { phaseLabel, shotHref, tourList } from '../tour';
import { MAPS } from './maps';
import { TOUR } from './tour';

describe('percorso guidato', () => {
  const shots = TOUR.flatMap((s) => (s.vs ? [s, s.vs] : [s]));
  it('ogni tappa apre una tavola che esiste, a una fase che esiste', () => {
    for (const s of shots) {
      const m = MAPS[s.map];
      expect(m, s.map).toBeDefined();
      expect(s.ph, s.map).toBeGreaterThanOrEqual(1);
      expect(s.ph, s.map).toBeLessThanOrEqual(m?.phases?.length ?? 0);
      expect(phaseLabel(s)).not.toBe('stato finale');
    }
  });
  it('le tappe sono dodici, in ordine di regola', () => {
    expect(TOUR.length).toBe(12);
    const rules = TOUR.map((s) => s.rule);
    expect([...rules].sort()).toEqual(rules);
  });
  it('i link portano alla pagina dell’episodio, con la tappa', () => {
    expect(shotHref('./', TOUR[0] as (typeof TOUR)[0], 1)).toBe('./episodi/1789.html?tappa=1#m1789/2');
    const html = tourList('./');
    for (let n = 1; n <= TOUR.length; n++) expect(html).toContain(`?tappa=${n}#`);
  });
  it('percorso.html ha il segnaposto delle tappe', () => {
    const page = readFileSync(new URL('../../percorso.html', import.meta.url), 'utf8');
    expect(page).toContain('<!--pave:tour-->');
  });
});
