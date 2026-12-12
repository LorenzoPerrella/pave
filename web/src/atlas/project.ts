/* Proiezione delle tavole: equirettangolare locale in metri, con il nord in alto.
   È la stessa di src/pave/geo/proj.py: i fondi generati in Python e i simboli disegnati qui coincidono. */
import type { XY } from './types';

const R = 6378137;
const DEG = Math.PI / 180;

/** Accetta anche i luoghi ([lon, lat, etichetta, ancora]): contano solo i primi due valori. */
export type Projector = (q: readonly [number, number, ...unknown[]]) => XY;

export function projector(c: readonly [number, number]): Projector {
  const kx = R * DEG * Math.cos(c[1] * DEG);
  const ky = R * DEG;
  return (q) => [(q[0] - c[0]) * kx, -(q[1] - c[1]) * ky];
}

/** Inversa di projector: dai metri della tavola a [lon, lat]. */
export function unprojector(c: readonly [number, number]): (q: XY) => XY {
  const kx = R * DEG * Math.cos(c[1] * DEG);
  const ky = R * DEG;
  return (q) => [q[0] / kx + c[0], c[1] - q[1] / ky];
}
