import { describe, expect, it } from 'vitest';
import { projector, unprojector } from '../atlas/project';
import { formatHash, parseHash } from './hash';

describe('link diretti', () => {
  it('legge id, fase e inquadratura', () => {
    expect(parseHash('#m1830')).toEqual({ id: 'm1830', ph: null, v: null });
    expect(parseHash('#m1830/2')).toEqual({ id: 'm1830', ph: 2, v: null });
    expect(parseHash('#m1830/tutto')).toEqual({ id: 'm1830', ph: 0, v: null });
    expect(parseHash('#dwien/3/16.36,48.20,16.37,48.21')).toEqual({
      id: 'dwien',
      ph: 3,
      v: [16.36, 48.2, 16.37, 48.21],
    });
  });
  it('ignora gli hash che non sono tavole e le viste capovolte', () => {
    expect(parseHash('#sintesi-parigi')).toBeNull();
    expect(parseHash('#m1830/x')).toBeNull();
    expect(parseHash('#m1830/1/2,2,1,1')?.v).toBeNull();
  });
  it('scrive e rilegge lo stesso stato', () => {
    const d = { id: 'm1871b', ph: 4, v: [2.33, 48.85, 2.37, 48.87] as [number, number, number, number] };
    expect(formatHash(d)).toBe('#m1871b/4/2.33000,48.85000,2.37000,48.87000');
    expect(parseHash(formatHash(d))).toEqual(d);
    expect(formatHash({ id: 'm0', ph: null, v: null })).toBe('#m0');
    expect(formatHash({ id: 'm0', ph: null, v: [1, 2, 3, 4] })).toBe('#m0/0/1.00000,2.00000,3.00000,4.00000');
  });
  it('la proiezione inversa riporta al punto di partenza', () => {
    const c = [2.35, 48.856] as const;
    const P = projector(c);
    const I = unprojector(c);
    const [lon, lat] = I(P([2.3712, 48.8431]));
    expect(lon).toBeCloseTo(2.3712, 9);
    expect(lat).toBeCloseTo(48.8431, 9);
  });
});
