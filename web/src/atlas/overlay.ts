/* Simboli della tavola: ridisegnati a ogni livello di zoom, così testi e numeri restano della stessa
   misura sullo schermo (k = PXK / scala). Ordine di posizionamento: spazi riservati (scala grafica,
   pulsanti), numeri fissati a mano, etichette dei luoghi, numeri automatici. */

import IMAGES from '../data/images.gen.json';
import { along, blob, centroid, f1, offset, smooth } from './geom';
import type { Atlas, Geo } from './prepare';
import { COL, esc, side } from './sides';
import type { Anchor, Box, Item, Side, XY } from './types';

/** 1 unità di disegno = 0,72 px sullo schermo (testo delle etichette: 20 unità = 14,4 px). */
export const PXK = 0.72;
const FONT = "'IBM Plex Sans Condensed',sans-serif";

/* I browser limitano il corpo del testo (Chrome a 10000 unità). A scala di continente un'unità della tavola è un
   metro e il corpo supera il limite: oltre TMAX il testo si scrive a corpo 100 e si ingrandisce con transform. */
const TMAX = 4000;
function txt(x: number, y: number, size: number, attrs: string, style: (d: number) => string, body: string): string {
  const d = size > TMAX ? Math.round(size / 100) : 1;
  const pos = d === 1 ? `x="${f1(x)}" y="${f1(y)}"` : `transform="translate(${f1(x)} ${f1(y)}) scale(${d})"`;
  return `<text ${pos}${attrs} style="${style(d)}">${body}</text>`;
}

let ctx: CanvasRenderingContext2D | null = null;
/** Larghezza di un testo in px, con il carattere delle mappe. */
function textW(t: string, px: number, wt = 400): number {
  ctx ??= document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;
  ctx.font = `${wt} ${px}px "IBM Plex Sans Condensed", sans-serif`;
  return ctx.measureText(t).width;
}

interface Badge {
  g: Geo;
  idx: number;
  i: Item;
  sd: Side;
  np: XY | null;
  cands: XY[];
  onLine: boolean;
}

/** Attributi delle fasi, per l'animazione: fase, indice della fase, indice dell'elemento. */
function phaseAttr(A: Atlas, i: Item, idx: number): string {
  return i.ph != null ? ` data-ph="${esc(i.ph)}" data-pi="${A.phases.indexOf(i.ph)}" data-i="${idx}"` : '';
}

/** Nomi delle vie: al centro del tratto visibile, se c'è posto. */
function streetNames(svg: SVGSVGElement, A: Atlas, box: Box, k: number): string {
  let out = '';
  (A.B.S ?? []).forEach((st, j) => {
    const p = svg.querySelector<SVGPathElement>(`#sp-${CSS.escape(A.uid)}-${j}`);
    if (!p) return;
    const L = p.getTotalLength();
    const N = 48;
    const inV: boolean[] = [];
    for (let u = 0; u <= N; u++) {
      const q = p.getPointAtLength((L * u) / N);
      inV.push(q.x > box[0] + 20 * k && q.x < box[2] - 20 * k && q.y > box[1] + 20 * k && q.y < box[3] - 20 * k);
    }
    let best: [number, number] | null = null;
    let run: [number, number] | null = null;
    for (let u = 0; u <= N; u++) {
      if (inV[u]) {
        run ??= [u, u];
        run[1] = u;
        if (!best || run[1] - run[0] > best[1] - best[0]) best = [run[0], run[1]];
      } else run = null;
    }
    if (!best) return;
    const len = ((best[1] - best[0]) / N) * L;
    const tw = textW(st.n, 13 * k);
    if (len < tw * 1.15) return;
    const mid = ((best[0] + best[1]) / 2 / N) * 100;
    out += `<text class="b-sname h" style="font:italic ${f1(13 * k)}px Spectral,serif;stroke-width:${f1(3 * k)}px"><textPath href="#sp-${A.uid}-${j}" startOffset="${f1(mid)}%" text-anchor="middle">${esc(st.n)}</textPath></text>`;
  });
  return out;
}

export function overlay(svg: SVGSVGElement, A: Atlas): void {
  const v = A.v;
  const r = svg.getBoundingClientRect();
  const s = r.width && r.height ? Math.min(r.width / v[2], r.height / v[3]) : 720 / v[2]; // px per metro
  const k = PXK / s;
  const fs = (A.m.fs || 20) * k;
  const uid = A.uid;
  const box: Box = [v[0], v[1], v[0] + v[2], v[1] + v[3]];
  const sl = streetNames(svg, A, box, k);

  const z: string[] = [];
  const ln: string[] = [];
  const ar: string[] = [];
  const mk: string[] = [];
  const pts: string[] = [];
  const pins: string[] = [];
  const pinAt: XY[] = [];
  const badges: Badge[] = [];
  // scala grafica (in basso a sinistra) e pulsanti dello zoom (in alto a destra): zone da lasciare libere
  const nice = [20, 50, 100, 200, 250, 500, 1000, 2000, 5000, 1e4, 2e4, 5e4, 1e5, 2e5, 2.5e5, 5e5];
  const len = nice.find((x) => x >= v[2] * 0.12) || 5e5;
  const lt = len >= 1000 ? `${len / 1000} km` : `${len} m`;
  const sx = v[0] + 24 * k;
  const sy = v[1] + v[3] - 24 * k;
  const sw = len + 12 * k + textW(lt, 14 * k) + 10 * k;
  const occ: Box[] = [
    [sx - 6 * k, sy - 26 * k, sx - 6 * k + sw, sy + 12 * k],
    [box[2] - 62 * k, box[1], box[2], box[1] + 212 * k],
  ];
  let cur = 0;
  const ph = (i: Item) => phaseAttr(A, i, cur);
  const around = (q: XY, a: number, b: number): Box => [q[0] - a, q[1] - a, q[0] + b, q[1] + b];

  for (const [idx, g] of A.items.entries()) {
    cur = idx;
    const i = g.i;
    const sd = g.sd;
    const c = COL[sd];
    const dn = i.n ? ` data-n="${i.n}"` : '';
    let cands: XY[] | null = null;
    if (i.t === 'z') {
      const st = `fill:${c};fill-opacity:.14;stroke:${c};stroke-width:${f1(2 * k)}${i.dash ? `;stroke-dasharray:${f1(7 * k)} ${f1(5 * k)}` : ''}`;
      if (g.rx && g.c) {
        const q = g.c;
        const ry = g.ry as number;
        z.push(
          `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${g.rx}" ry="${ry}"${g.rot ? ` transform="rotate(${g.rot} ${f1(q[0])} ${f1(q[1])})"` : ''} style="${st}"${dn}${ph(i)}/>`,
        );
        cands = [q, [q[0], q[1] - ry], [q[0] + g.rx, q[1]], [q[0] - g.rx, q[1]], [q[0], q[1] + ry]];
      } else {
        const pp = g.pp as XY[];
        z.push(`<path d="${blob(pp)}" style="${st}"${dn}${ph(i)}/>`);
        cands = [centroid(pp), ...pp];
      }
    } else if (i.t === 'g') {
      const pp = g.pp as XY[];
      const neu = sd === 'neu';
      z.push(
        `<path d="M${pp.map((q) => `${f1(q[0])},${f1(q[1])}`).join('L')}Z" style="fill:${neu ? 'var(--wall)' : c};fill-opacity:${neu ? 0.75 : 0.45};stroke:${neu ? 'var(--wall)' : c};stroke-width:${f1(1.2 * k)}"${dn}${ph(i)}/>`,
      );
      cands = [centroid(pp), ...pp];
    } else if (i.t === 'w') {
      const pp = g.pp as XY[];
      ln.push(
        `<path d="M${pp.map((q) => `${f1(q[0])},${f1(q[1])}`).join('L')}" style="fill:none;stroke:${sd === 'neu' ? 'var(--wall)' : c};stroke-width:${f1(2.4 * k)};stroke-linejoin:round${i.dash ? `;stroke-dasharray:${f1(5 * k)} ${f1(4 * k)}` : ''}"${dn}${ph(i)}/>`,
      );
      cands = [0.5, 0.25, 0.75].map((t) => along(pp, t));
    } else if (i.t === 'l') {
      const pp = g.pp as XY[];
      ln.push(
        `<path d="${smooth(pp)}" style="fill:none;stroke:${c};stroke-width:${f1(2.6 * k)};stroke-dasharray:${f1(9 * k)} ${f1(6 * k)}"${dn}${ph(i)}/>`,
      );
      if (i.lab && g.lp) {
        const q = g.lp;
        ln.push(
          txt(
            q[0],
            q[1],
            fs,
            ` text-anchor="middle" class="h"${dn}${ph(i)}`,
            (d) => `font:600 ${f1(fs / d)}px ${FONT};fill:${c};stroke-width:${f1((4 * k) / d)}px`,
            esc(i.lab),
          ),
        );
        occ.push([q[0] - 12 * k, q[1] - fs, q[0] + 12 * k, q[1] + 4 * k]);
      }
      cands = [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => along(pp, t));
    } else if (i.t === 'r') {
      const pp = g.pp as XY[];
      ln.push(
        `<path d="${smooth(pp)}" style="fill:none;stroke:var(--gov);stroke-opacity:.45;stroke-width:${f1(10 * k)};stroke-linecap:round;stroke-linejoin:round"${dn}${ph(i)}/>`,
      );
      cands = [0.5, 0.3, 0.7, 0.15, 0.85].map((t) => along(pp, t));
    } else if (i.t === 'a') {
      const pp = i.o ? offset(g.pp as XY[], i.o * k) : (g.pp as XY[]);
      ar.push(
        `<path d="${smooth(pp)}" marker-end="url(#ah-${uid}-${sd})" style="fill:none;stroke:${c};stroke-width:${f1(5.5 * k)};stroke-linecap:round;stroke-linejoin:round${i.dash ? `;stroke-dasharray:${f1(10 * k)} ${f1(7 * k)}` : ''}"${dn}${ph(i)}/>`,
      );
      cands = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.12].map((t) => along(pp, t));
    } else if (i.t === 'b') {
      const bb = g.bb ?? [];
      mk.push(
        `<g${dn}${ph(i)}>${bb
          .map(
            ([q, a], j) =>
              `<rect x="${f1(q[0] - 8 * k)}" y="${f1(q[1] - 2.6 * k)}" width="${f1(16 * k)}" height="${f1(5.2 * k)}" transform="rotate(${a ?? (j % 2 ? 32 : -28)} ${f1(q[0])} ${f1(q[1])})" style="fill:${c};stroke:var(--land);stroke-width:${f1(k)}"/>`,
          )
          .join('')}</g>`,
      );
      for (const [q] of bb) occ.push(around(q, 8 * k, 8 * k));
      cands = bb.map((x) => x[0]);
    } else if (i.t === 'k') {
      const pp = g.pp as XY[];
      mk.push(
        `<g${dn}${ph(i)} style="fill:${c};stroke:var(--land);stroke-width:${f1(k)}">${pp
          .map(
            (q) =>
              `<rect x="${f1(q[0] - k)}" y="${f1(q[1] - 3 * k)}" width="${f1(13 * k)}" height="${f1(5 * k)}" rx="${f1(1.5 * k)}"/><circle cx="${f1(q[0])}" cy="${f1(q[1] + k)}" r="${f1(5 * k)}"/>`,
          )
          .join('')}</g>`,
      );
      for (const q of pp) occ.push([q[0] - 6 * k, q[1] - 6 * k, q[0] + 13 * k, q[1] + 6 * k]);
      cands = pp;
    } else if (i.t === 'f') {
      const pp = g.pp as XY[];
      mk.push(
        `<g${dn}${ph(i)}>${pp
          .map(
            (q) =>
              `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(8 * k)}" style="fill:var(--fire);fill-opacity:.85"/><circle cx="${f1(q[0])}" cy="${f1(q[1] + 1.5 * k)}" r="${f1(3.6 * k)}" style="fill:#ffd43b"/>`,
          )
          .join('')}</g>`,
      );
      for (const q of pp) occ.push(around(q, 8 * k, 8 * k));
      cands = pp;
    } else if (i.t === 'x' && g.c) {
      const q = g.c;
      let d = '';
      for (let j = 0; j < 16; j++) {
        const rr = j % 2 ? 5 * k : 12 * k;
        const a = (j * Math.PI) / 8;
        d += `${j ? 'L' : 'M'}${f1(q[0] + rr * Math.cos(a))},${f1(q[1] + rr * Math.sin(a))}`;
      }
      mk.push(`<path d="${d}Z" style="fill:${c};stroke:var(--land);stroke-width:${f1(1.5 * k)}"${dn}${ph(i)}/>`);
      occ.push(around(q, 12 * k, 12 * k));
      cands = [q];
    } else if (i.t === 'p' && g.c) {
      const q = g.c;
      pts.push(
        `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(6.5 * k)}" style="fill:${c};stroke:var(--land);stroke-width:${f1(2 * k)}"${dn}${ph(i)}/>`,
      );
      occ.push(around(q, 7 * k, 7 * k));
      cands = [q];
    } else if (i.t === 'i' && g.c) {
      // immagine d'epoca: un riquadro con il segno della foto; il clic apre la vista grande (zoom.ts, page/gallery.ts).
      // Due riquadri troppo vicini (a vista intera) si mettono uno accanto all'altro: il punto è indicativo.
      const r = 11 * k;
      let q: XY = g.c;
      while (pinAt.some((o) => Math.abs(o[0] - q[0]) < 2 * r + 2 * k && Math.abs(o[1] - q[1]) < 2 * r + 2 * k))
        q = [q[0] + 2 * r + 3 * k, q[1]];
      pinAt.push(q);
      const cap = (IMAGES as { id: string; cap: string }[]).find((x) => x.id === i.img)?.cap ?? '';
      pins.push(
        `<g class="pin" data-img="${esc(i.img)}" role="button" aria-label="Immagine d'epoca: ${esc(cap)}"${dn}${ph(i)}><title>${esc(cap)}</title><rect x="${f1(q[0] - r)}" y="${f1(q[1] - r)}" width="${f1(2 * r)}" height="${f1(2 * r)}" rx="${f1(4 * k)}" style="fill:var(--ink);stroke:var(--land);stroke-width:${f1(2 * k)}"/><path d="M${f1(q[0] - 6.5 * k)},${f1(q[1] + 5 * k)} l${f1(4.5 * k)},${f1(-6 * k)} l${f1(3.2 * k)},${f1(3.6 * k)} l${f1(2.2 * k)},${f1(-2.4 * k)} l${f1(3.6 * k)},${f1(4.8 * k)}z" style="fill:var(--land)"/><circle cx="${f1(q[0] + 3.6 * k)}" cy="${f1(q[1] - 4.2 * k)}" r="${f1(1.9 * k)}" style="fill:var(--land)"/></g>`,
      );
      occ.push(around(q, r + 2 * k, r + 2 * k));
      cands = [q];
    }
    if (i.n)
      badges.push({
        g,
        idx,
        i,
        sd: side(i),
        np: g.np,
        cands: cands ?? [],
        onLine: i.t === 'a' || i.t === 'r' || i.t === 'l',
      });
  }

  // collisioni: area di sovrapposizione con gli spazi occupati; fuori dalla vista costa moltissimo
  const r0 = 14 * k;
  const pad = 3 * k;
  const inside = (b: Box) =>
    b[0] >= box[0] + 2 * k && b[2] <= box[2] - 2 * k && b[1] >= box[1] + 2 * k && b[3] <= box[3] - 2 * k;
  const ov = (o: Box, b: Box) =>
    Math.max(0, Math.min(o[2], b[2]) - Math.max(o[0], b[0])) * Math.max(0, Math.min(o[3], b[3]) - Math.max(o[1], b[1]));
  const score = (b: Box) => (inside(b) ? 0 : 1e12) + occ.reduce((a, o) => a + ov(o, b), 0);
  const best = <T>(list: readonly T[], toBox: (q: T) => Box): T => {
    let bq: T | null = null;
    let bs = Number.POSITIVE_INFINITY;
    for (const q of list) {
      const sc = score(toBox(q));
      if (sc === 0) return q;
      if (sc < bs) {
        bs = sc;
        bq = q;
      }
    }
    return bq as T;
  };

  // numeri: prima quelli fissati a mano, poi gli altri
  const bd: string[] = [];
  const putBadge = (b: Badge, q: XY) => {
    occ.push(around(q, r0 + pad, r0 + pad));
    bd.push(
      `<g class="bdg" data-n="${b.i.n}"${phaseAttr(A, b.i, b.idx)} tabindex="-1"><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r0)}" style="fill:${COL[b.sd]};stroke:var(--land);stroke-width:${f1(2.5 * k)}"/>${txt(q[0], q[1] + 5.6 * k, 16 * k, ' text-anchor="middle"', (d) => `font:600 ${f1((16 * k) / d)}px ${FONT};fill:var(--land)`, String(b.i.n))}</g>`,
    );
  };
  for (const b of badges) if (b.np) putBadge(b, b.np);

  // etichette dei luoghi: otto posizioni intorno al punto, la prima libera (l'ancora è solo la preferita)
  let lb = '';
  for (const L of A.labels) {
    const q = L.q;
    if (q[0] < box[0] || q[0] > box[2] || q[1] < box[1] || q[1] > box[3]) continue;
    const w = textW(L.t, fs);
    const h = fs;
    type Opt = [x: number, y: number, anchor: 'start' | 'end' | 'middle'];
    const opts: Record<Anchor, Opt> = {
      e: [q[0] + 9 * k, q[1] + 0.35 * h, 'start'],
      w: [q[0] - 9 * k, q[1] + 0.35 * h, 'end'],
      n: [q[0], q[1] - 9 * k, 'middle'],
      s: [q[0], q[1] + 9 * k + 0.8 * h, 'middle'],
      ne: [q[0] + 6 * k, q[1] - 7 * k, 'start'],
      nw: [q[0] - 6 * k, q[1] - 7 * k, 'end'],
      se: [q[0] + 6 * k, q[1] + 6 * k + 0.8 * h, 'start'],
      sw: [q[0] - 6 * k, q[1] + 6 * k + 0.8 * h, 'end'],
    };
    const order: Anchor[] = [L.a, ...(['e', 'w', 'n', 's', 'ne', 'se', 'nw', 'sw'] as const).filter((x) => x !== L.a)];
    const bb = ([x, y, an]: Opt): Box => {
      const x0 = an === 'start' ? x : an === 'end' ? x - w : x - w / 2;
      return [x0 - 2 * k, y - 0.9 * h, x0 + w + 2 * k, y + 0.32 * h];
    };
    const ch = opts[best(order, (o) => bb(opts[o]))];
    occ.push(bb(ch));
    occ.push(around(q, 4 * k, 4 * k));
    lb += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(3.6 * k)}" style="fill:var(--ink)"/>${txt(ch[0], ch[1], fs, ` text-anchor="${ch[2]}" class="h"`, (d) => `font:400 ${f1(fs / d)}px ${FONT};fill:var(--ink);stroke-width:${f1((4 * k) / d)}px`, esc(L.t))}`;
  }

  const ring8: [number, number][] = [
    [1, -1],
    [1, 1],
    [-1, -1],
    [-1, 1],
    [0, -1.3],
    [1.3, 0],
    [0, 1.3],
    [-1.3, 0],
  ];
  for (const b of badges) {
    if (b.np) continue;
    const ring: XY[] = [];
    const o = 26 * k;
    for (const c of b.cands) {
      if (!c) continue;
      if (b.onLine) ring.push(c);
      for (const [dx, dy] of ring8) ring.push([c[0] + dx * o, c[1] + dy * o]);
    }
    if (!b.onLine && b.i.t === 'z') ring.unshift(...b.cands);
    if (!ring.length) continue;
    putBadge(
      b,
      best(ring, (q) => around(q, r0 + pad, r0 + pad)),
    );
  }

  // scala grafica e nord, nell'angolo della vista corrente
  const sb = `<g class="scale"><rect x="${f1(sx - 6 * k)}" y="${f1(sy - 26 * k)}" width="${f1(sw)}" height="${f1(36 * k)}" rx="${f1(3 * k)}" style="fill:var(--land);fill-opacity:.82"/><path d="M${f1(sx)},${f1(sy - 6 * k)} V${f1(sy)} H${f1(sx + len)} V${f1(sy - 6 * k)} M${f1(sx + len / 2)},${f1(sy - 3.5 * k)} V${f1(sy)}" style="fill:none;stroke:var(--ink);stroke-width:${f1(1.6 * k)}"/>${txt(sx + len + 6 * k, sy, 14 * k, '', (d) => `font:400 ${f1((14 * k) / d)}px ${FONT};fill:var(--ink)`, lt)}<path d="M${f1(sx + 6 * k)},${f1(sy - 22 * k)} l${f1(4 * k)},${f1(10 * k)} l${f1(-4 * k)},${f1(-3 * k)} l${f1(-4 * k)},${f1(3 * k)}z" style="fill:var(--ink)"/>${txt(sx + 16 * k, sy - 12 * k, 12 * k, '', (d) => `font:600 ${f1((12 * k) / d)}px ${FONT};fill:var(--ink)`, 'N')}</g>`;
  const layer = svg.querySelector('g.ov');
  if (layer)
    layer.innerHTML = `<g clip-path="url(#cp-${uid})">${sl}${z.join('')}${ln.join('')}${ar.join('')}${mk.join('')}${pts.join('')}</g>${pins.join('')}${lb}${bd.join('')}${sb}`;
  if (A.hl && performance.now() < A.hl.t)
    for (const e of svg.querySelectorAll(`g.ov [data-n="${A.hl.n}"]`)) e.classList.add('hl');
}
