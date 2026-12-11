import { describe, expect, it } from 'vitest';
import { along, blob, centroid, f1, offset, simplify, smooth } from './geom';
import { projector } from './project';
import type { XY } from './types';

describe('geometria', () => {
  it('arrotonda al decimetro', () => {
    expect(f1(1.26)).toBe(1.3);
    expect(f1(-0.04)).toBe(-0);
  });

  it('curva morbida', () => {
    expect(
      smooth([
        [0, 0],
        [10, 0],
      ]),
    ).toBe('M0,0 L10,0');
    expect(
      smooth([
        [0, 0],
        [10, 0],
        [10, 10],
      ]),
    ).toBe('M0,0 Q10,0 10,5 L10,10');
    expect(
      blob([
        [0, 0],
        [6, 0],
        [6, 6],
      ]).startsWith('M0,0 C'),
    ).toBe(true);
  });

  it('punto lungo una polilinea', () => {
    const p: XY[] = [
      [0, 0],
      [10, 0],
      [10, 10],
    ];
    expect(along(p, 0)).toEqual([0, 0]);
    expect(along(p, 0.25)).toEqual([5, 0]);
    expect(along(p, 0.75)).toEqual([10, 5]);
    expect(along(p, 1)).toEqual([10, 10]);
  });

  it('semplificazione e spostamento laterale', () => {
    const p: XY[] = [
      [0, 0],
      [5, 0.1],
      [10, 0],
    ];
    expect(simplify(p, 1)).toEqual([
      [0, 0],
      [10, 0],
    ]);
    expect(simplify(p, 0.01)).toHaveLength(3);
    // verso est, a destra è il sud: y cresce
    expect(
      offset(
        [
          [0, 0],
          [10, 0],
        ],
        2,
      ),
    ).toEqual([
      [0, 2],
      [10, 2],
    ]);
    expect(
      centroid([
        [0, 0],
        [4, 0],
        [4, 4],
        [0, 4],
      ]),
    ).toEqual([2, 2]);
  });
});

describe('proiezione', () => {
  it('coincide con quella di pave.geo.proj', () => {
    // valori di riferimento calcolati con Proj(2.3522, 48.8566).fwd in Python
    const P = projector([2.3522, 48.8566]);
    expect(P([2.3522, 48.8566])).toEqual([0, -0]);
    const [x, y] = P([2.4, 48.9]);
    expect(x).toBeCloseTo(3500.977, 2);
    expect(y).toBeCloseTo(-4831.266, 2);
  });
});
