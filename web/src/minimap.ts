/* Mini-carta in testa agli episodi (pilot P1): la sagoma d'Europa della tavola della home, il punto della città e
   gli anni delle giornate. HTML statico, generato in build da vite.config.ts con il fondo di meuropa (mari e laghi
   semplificati); il clic torna alla carta d'Europa. Niente DOM: gira in Node. */
import { projector } from './atlas/project';
import type { View } from './atlas/types';
import { CITIES, EVENTS } from './data/events';
import { PLACES } from './data/places';
import { EPISODES } from './episodes';

/** Fondo della mini-carta: tracciato delle acque, vista e centro della proiezione. */
export interface Mini {
  d: string;
  v: View;
  c: readonly [number, number];
}

const W = 132;
const H = 108;

/** Semplifica un tracciato «M x y l dx dy … z» in coordinate della mini-carta: tiene gli anelli più larghi di min
    (metri) e un vertice ogni tol metri; scala e trasla nella vista v, larga W pixel. */
export function simplify(d: string, v: View, tol: number, min: number): string {
  const s = W / v[2];
  const out: string[] = [];
  for (const ring of d.split('M').slice(1)) {
    const cut = ring.indexOf('l');
    const head = cut < 0 ? ring : ring.slice(0, cut);
    const rest = cut < 0 ? '' : ring.slice(cut + 1).replace(/l/g, ' ');
    const n0 = head.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
    const nums =
      rest
        .replace(/z/g, '')
        .match(/-?\d+(\.\d+)?/g)
        ?.map(Number) ?? [];
    let x = n0[0] ?? 0;
    let y = n0[1] ?? 0;
    const pts: [number, number][] = [[x, y]];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      x += nums[i] ?? 0;
      y += nums[i + 1] ?? 0;
      pts.push([x, y]);
    }
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    if (Math.max(...xs) - Math.min(...xs) < min && Math.max(...ys) - Math.min(...ys) < min) continue;
    const keep: [number, number][] = [];
    for (const p of pts) {
      const q = keep.at(-1);
      if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) >= tol) keep.push(p);
    }
    if (keep.length < 3) continue;
    out.push(`M${keep.map(([px, py]) => `${Math.round((px - v[0]) * s)},${Math.round((py - v[1]) * s)}`).join(' ')}z`);
  }
  return out.join('');
}

/** La mini-carta di un episodio: '' per le altre pagine. */
export function minimap(page: string, root: string, m: Mini): string {
  const e = EPISODES.find((x) => x.id === page);
  const city = e && CITIES.find((c) => c.id === e.city);
  const pl = city && PLACES[city.place as keyof typeof PLACES];
  if (!e || !city || !pl) return '';
  const P = projector(m.c);
  const [px, py] = P(pl);
  const s = W / m.v[2];
  const x = (px - m.v[0]) * s;
  const y = (py - m.v[1]) * s;
  const ys = [...new Set(EVENTS.filter((v) => v.ep === e.id).map((v) => v.d.slice(0, 4)))].sort();
  const when = ys.length > 1 ? `${ys[0]}–${ys.at(-1)}` : (ys[0] ?? '');
  const lx = x > W * 0.62 ? x - 7 : x + 7;
  const anchor = x > W * 0.62 ? 'end' : 'start';
  return `<a class="mini" href="${root}index.html#citta" aria-label="${city.name} sulla carta d'Europa: torna alla carta" title="Torna alla carta d'Europa"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect width="${W}" height="${H}" class="mini-land"/><path d="${m.d}" class="mini-sea"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" class="mini-pt"/><text x="${lx.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anchor}" class="mini-t">${when}</text></svg></a>`;
}
