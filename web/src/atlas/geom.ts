/* Geometria piana per i simboli: curve, offset, semplificazione. Coordinate in metri. */
import type { XY } from './types';

/** Arrotonda al decimetro: basta per il disegno e tiene corti gli attributi. */
export const f1 = (v: number): number => Math.round(v * 10) / 10;

/** Curva morbida per le frecce: quadratiche sui punti medi. */
export function smooth(p: readonly XY[]): string {
  const [a, b] = p as [XY, XY];
  let d = `M${f1(a[0])},${f1(a[1])}`;
  if (p.length === 2) return `${d} L${f1(b[0])},${f1(b[1])}`;
  for (let i = 1; i < p.length - 1; i++) {
    const q = p[i] as XY;
    const r = p[i + 1] as XY;
    const m = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2];
    d += ` Q${f1(q[0])},${f1(q[1])} ${f1(m[0] as number)},${f1(m[1] as number)}`;
  }
  const l = p[p.length - 1] as XY;
  return `${d} L${f1(l[0])},${f1(l[1])}`;
}

/** Poligono chiuso morbido (Catmull-Rom convertito in Bézier). */
export function blob(p: readonly XY[]): string {
  const n = p.length;
  const at = (i: number) => p[(i + n) % n] as XY;
  let d = `M${f1(at(0)[0])},${f1(at(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const a = at(i - 1);
    const b = at(i);
    const c = at(i + 1);
    const e = at(i + 2);
    d += ` C${f1(b[0] + (c[0] - a[0]) / 6)},${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)},${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])},${f1(c[1])}`;
  }
  return `${d}Z`;
}

/** Punto a frazione t (0–1) lungo una polilinea. */
export function along(p: readonly XY[], t: number): XY {
  const seg: number[] = [];
  let total = 0;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1] as XY;
    const b = p[i] as XY;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    seg.push(l);
    total += l;
  }
  let r = t * total;
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i] as number;
    if (r <= s) {
      const a = p[i] as XY;
      const b = p[i + 1] as XY;
      const u = s ? r / s : 0;
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    }
    r -= s;
  }
  return p[p.length - 1] as XY;
}

/** Douglas–Peucker: toglie i vertici che si scostano meno di eps dalla corda. */
export function simplify(p: readonly XY[], eps: number): XY[] {
  if (p.length < 3) return p.slice();
  const keep = new Uint8Array(p.length);
  keep[0] = keep[p.length - 1] = 1;
  const stack: [number, number][] = [[0, p.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop() as [number, number];
    const [ax, ay] = p[a] as XY;
    const pb = p[b] as XY;
    const dx = pb[0] - ax;
    const dy = pb[1] - ay;
    const L = Math.hypot(dx, dy) || 1;
    let md = 0;
    let mi = -1;
    for (let i = a + 1; i < b; i++) {
      const q = p[i] as XY;
      const d = Math.abs((q[0] - ax) * dy - (q[1] - ay) * dx) / L;
      if (d > md) {
        md = d;
        mi = i;
      }
    }
    if (md > eps) {
      keep[mi] = 1;
      stack.push([a, mi], [mi, b]);
    }
  }
  return p.filter((_, i) => keep[i]);
}

/**
 * Linea spostata di lato di d (positivo = a destra nel verso di marcia). Prima la semplifica,
 * così i tratti più corti dello spostamento non fanno riccioli.
 */
export function offset(line: readonly XY[], d: number): XY[] {
  const p = simplify(line, Math.abs(d) * 1.5);
  return p.map((q, i) => {
    const a = p[Math.max(0, i - 1)] as XY;
    const b = p[Math.min(p.length - 1, i + 1)] as XY;
    const nx = a[1] - b[1];
    const ny = b[0] - a[0];
    const l = Math.hypot(nx, ny) || 1;
    return [q[0] + (nx / l) * d, q[1] + (ny / l) * d];
  });
}

/** Centro medio dei vertici. */
export function centroid(p: readonly XY[]): XY {
  return [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
}
