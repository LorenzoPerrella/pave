import { describe, expect, it } from 'vitest';
import { visible } from './raster';

describe('tasselli visibili', () => {
  const have = new Set(['-1_-1', '0_-1', '-1_0', '0_0', '1_0', '5_5']);
  it('sceglie i tasselli che toccano la vista, solo se esistono', () => {
    // livello 1 m/px: tasselli di 512 m; vista di 200 m attorno all'origine
    expect([...visible([-100, -100, 200, 200], 1, have)].sort()).toEqual(['-1_-1', '-1_0', '0_-1', '0_0']);
  });
  it('tiene un margine di un quarto di tassello', () => {
    expect(visible([300, 100, 100, 100], 1, have).has('1_0')).toBe(true); // 400 + 128 > 512
    expect(visible([200, 100, 100, 100], 1, have).has('1_0')).toBe(false); // 300 + 128 < 512
  });
  it('scala la griglia col livello', () => {
    expect([...visible([2600, 2600, 10, 10], 1, have)]).toEqual(['5_5']);
    expect(visible([2600, 2600, 10, 10], 2, have).size).toBe(0);
  });
});
