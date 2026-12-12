/* Forma dei link diretti alle tavole (page/deeplink.ts): #ID, #ID/FASE, #ID/FASE/O,S,E,N.
   Funzioni pure, provate in hash.test.ts. */
export type Box = [number, number, number, number];

export interface Deep {
  id: string;
  /** fase da 1; 0 = stato finale; null = non indicata */
  ph: number | null;
  /** inquadratura [ovest, sud, est, nord] */
  v: Box | null;
}

const NUM = '(-?\\d+(?:\\.\\d+)?)';
const RE = new RegExp(`^#?([a-z][a-z0-9]*)(?:/(\\d+|tutto))?(?:/${NUM},${NUM},${NUM},${NUM})?$`);

/** Legge l'hash; null se non ha la forma di un link a una tavola. */
export function parseHash(h: string): Deep | null {
  const m = RE.exec(decodeURIComponent(h));
  if (!m) return null;
  const ph = m[2] == null ? null : m[2] === 'tutto' ? 0 : Number(m[2]);
  const v = m[3] == null ? null : ([m[3], m[4], m[5], m[6]].map(Number) as Box);
  if (v && (v[0] >= v[2] || v[1] >= v[3])) return { id: m[1] as string, ph, v: null };
  return { id: m[1] as string, ph, v };
}

const f5 = (x: number) => (Math.round(x * 1e5) / 1e5).toFixed(5);

export function formatHash(d: Deep): string {
  let s = `#${d.id}`;
  if (d.ph != null || d.v) s += `/${d.ph ?? 0}`;
  if (d.v) s += `/${d.v.map(f5).join(',')}`;
  return s;
}
