import { describe, expect, it } from 'vitest';
import type { View } from '../atlas/types';
import { DARK, darkAt, ease, endOf, FADED, fitView, itemState, PAST, phaseAt } from './timeline';

describe('phaseAt', () => {
  it('fase corrente e stato finale', () => {
    expect(phaseAt(0, 3)).toBe(0);
    expect(phaseAt(1.5, 3)).toBe(1);
    expect(phaseAt(endOf(2), 3)).toBe(2);
    expect(phaseAt(3, 3)).toBe(-1);
  });
});

describe('itemState', () => {
  const n = 4;
  it('nello stato finale tutto è visibile', () => {
    expect(itemState(2, -1, n, n)).toEqual({ op: 1, draw: 1, now: false });
    expect(itemState(1, 1, n, n)).toEqual({ op: 1, draw: 1, now: false });
  });
  it('gli elementi senza fase restano sempre visibili', () => {
    expect(itemState(-1, -1, 0.2, n).op).toBe(1);
  });
  it('fasi future nascoste, passate attenuate', () => {
    expect(itemState(2, -1, 1.5, n)).toEqual({ op: 0, draw: 0, now: false });
    expect(itemState(0, -1, 1.5, n)).toEqual({ op: PAST, draw: 1, now: false });
  });
  it('nella fase corrente compare e si disegna', () => {
    const a = itemState(1, -1, 1.1, n);
    expect(a.now).toBe(true);
    expect(a.op).toBeCloseTo(0.4);
    expect(a.draw).toBeGreaterThan(0);
    expect(a.draw).toBeLessThan(0.5);
    const b = itemState(1, -1, endOf(1), n);
    expect(b.op).toBe(1);
    expect(b.draw).toBe(1);
  });
  it('dopo la fase «to» si attenua di più', () => {
    expect(itemState(0, 1, 2.5, n).op).toBe(FADED);
    expect(itemState(0, 1, 1.5, n).op).toBe(PAST);
  });
  it('è monotona nel tempo durante la fase', () => {
    let prev = -1;
    for (let t = 2; t < 3; t += 0.05) {
      const d = itemState(2, -1, t, n).draw;
      expect(d).toBeGreaterThanOrEqual(prev);
      prev = d;
    }
  });
});

describe('ease e fitView', () => {
  it('ease va da 0 a 1', () => {
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    expect(ease(0.5)).toBeCloseTo(0.5);
  });
  it('fitView rispetta le proporzioni e contiene il rettangolo', () => {
    const full: View = [0, 0, 1000, 500];
    const v = fitView(full, [100, 100, 200, 400], 1);
    expect(v[3] / v[2]).toBeCloseTo(0.5);
    expect(v[1]).toBeLessThanOrEqual(100);
    expect(v[1] + v[3]).toBeGreaterThanOrEqual(400);
    expect(v[0] + v[2] / 2).toBeCloseTo(150);
  });
});

describe('buio delle fasi', () => {
  const defs = [{ id: 'a' }, { id: 'b', h: 'notte' as const }, { id: 'c', h: 'alba' as const }];
  it('la notte scurisce, lo stato finale è in piena luce', () => {
    expect(darkAt(defs, 0.5, 3)).toBe(0);
    expect(darkAt(defs, 1.9, 3)).toBeCloseTo(DARK.notte);
    expect(darkAt(defs, 2.9, 3)).toBeCloseTo(DARK.alba);
    expect(darkAt(defs, 3, 3)).toBe(0);
  });
  it('dalla fase prima si passa gradualmente', () => {
    const mid = darkAt(defs, 2.1, 3);
    expect(mid).toBeLessThan(DARK.notte);
    expect(mid).toBeGreaterThan(DARK.alba);
  });
});
