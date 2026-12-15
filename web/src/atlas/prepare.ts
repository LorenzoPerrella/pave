/* Preparazione di una tavola: proietta una volta sola gli elementi e le etichette. */
import { PLACES } from '../data/places';
import ROUTES from '../data/routes.gen.json';
import { type Projector, projector } from './project';
import type { Raster } from './raster';
import { side } from './sides';
import type { Anchor, BaseData, Box, Item, LonLat, MapDef, Phase, Pt, Side, View, XY } from './types';

/** Un elemento con la geometria proiettata. */
export interface Geo {
  i: Item;
  sd: Side;
  /** centro (zone ellittiche, scontri, punti) */
  c?: XY;
  rx?: number;
  ry?: number;
  rot?: number;
  /** polilinea o poligono */
  pp?: XY[];
  /** posizione dell'etichetta di un fronte */
  lp?: XY | null;
  /** barricate: punto e angolo */
  bb?: [XY, number | undefined][];
  /** posizione forzata del numero */
  np: XY | null;
  /** ingombro, per portarci la vista */
  box?: Box;
}

export interface Label {
  q: XY;
  t: string;
  a: Anchor;
  /** ancora fissata nella tavola (anc) */
  fixed: boolean;
}

/** Stato di una tavola disegnata. */
export interface Atlas {
  id: string;
  m: MapDef;
  B: BaseData;
  P: Projector;
  uid: string;
  items: Geo[];
  labels: Label[];
  /** id delle fasi, in ordine, e loro definizioni */
  phases: string[];
  phaseDefs: Phase[];
  /** tempo dell'animazione, 0–numero di fasi; il valore massimo è lo stato finale (tutto visibile) */
  t: number;
  /** vista intera e vista corrente */
  full: View;
  v: View;
  /** evidenza temporanea dopo un clic sulla chiave */
  hl: { n: number; t: number } | null;
  raf: number;
  ui?: { in: HTMLButtonElement; out: HTMLButtonElement; home: HTMLButtonElement; big: HTMLButtonElement };
  /** pianta d'epoca, se la tavola ne ha una */
  rast?: Raster | null;
  /** rilievo ombreggiato, se la tavola ne ha uno */
  relief?: Raster | null;
  /** funzioni chiamate dopo ogni cambio di vista (pianta d'epoca, animazioni) */
  hooks: (() => void)[];
}

const routes = ROUTES as unknown as Record<string, LonLat[]>;

export function prepare(svg: SVGSVGElement, m: MapDef, B: BaseData): Atlas {
  const id = svg.dataset.map ?? B.id;
  svg.dataset.uid ||= Math.random().toString(36).slice(2, 7);
  const uid = `${id}-${svg.dataset.uid}`;
  const P = projector(B.c);
  const pt = (q: Pt): XY => P(typeof q === 'string' ? PLACES[q] : q);
  const items = m.it.map((i): Geo => {
    const g: Geo = { i, sd: side(i), np: i.np ? pt(i.np) : null };
    switch (i.t) {
      case 'z':
        if (i.e) {
          g.c = pt([i.e[0], i.e[1]]);
          g.rx = i.e[2];
          g.ry = i.e[3];
          g.rot = i.e[4] ?? 0;
        } else g.pp = (i.pg ?? []).map(pt);
        break;
      case 'l':
        g.pp = i.pg.map(pt);
        g.lp = i.lp ? pt(i.lp) : null;
        break;
      case 'r':
        g.pp = (i.r ? (routes[i.r] ?? []) : (i.pg ?? [])).map(pt);
        break;
      case 'a': {
        const src = i.r ? routes[i.r] : i.p;
        if (!src) {
          console.warn('percorso mancante', i.r);
          g.pp = [
            [0, 0],
            [0, 0],
          ];
        } else g.pp = src.map(pt);
        if (i.cut) g.pp = g.pp.slice(i.cut[0] || 0, i.cut[1] || undefined);
        break;
      }
      case 'k':
      case 'f':
        g.pp = i.p.map(pt);
        break;
      case 'g':
      case 'w':
        g.pp = i.pg.map(pt);
        break;
      case 'b':
        g.bb = i.p.map((q) => [pt([q[0], q[1]]), q[2]]);
        break;
      case 'x':
      case 'p':
      case 'i': {
        const q = i.at ?? i.p;
        if (q) g.c = pt(q);
        break;
      }
      case 'q':
        break;
    }
    const ps: XY[] = [
      ...(g.c ? [g.c] : []),
      ...(g.pp ?? []),
      ...(g.bb ?? []).map((x) => x[0]),
      ...(g.np ? [g.np] : []),
    ];
    if (g.rx && g.c) {
      const r = Math.max(g.rx, g.ry ?? 0);
      g.box = [g.c[0] - r, g.c[1] - r, g.c[0] + r, g.c[1] + r];
    } else if (ps.length)
      g.box = [
        Math.min(...ps.map((p) => p[0])),
        Math.min(...ps.map((p) => p[1])),
        Math.max(...ps.map((p) => p[0])),
        Math.max(...ps.map((p) => p[1])),
      ];
    return g;
  });
  const labels: Label[] = [];
  for (const key of m.lm ?? []) {
    const pl = PLACES[key];
    if (!pl) {
      console.warn('luogo mancante', key);
      continue;
    }
    const a = m.anc?.[key];
    labels.push({ q: P(pl), t: m.lab?.[key] ?? pl[2], a: a ?? pl[3] ?? 'e', fixed: !!a });
  }
  // fasi: m.phases se c'è, altrimenti i valori di ph nell'ordine in cui compaiono
  const phaseDefs: Phase[] = m.phases
    ? m.phases.map((p) => (typeof p === 'string' ? { id: p } : p))
    : [...new Set(m.it.map((i) => i.ph).filter((x) => x != null))].map((id) => ({ id }));
  const phases = phaseDefs.map((p) => p.id);
  return {
    id,
    m,
    B,
    P,
    uid,
    items,
    labels,
    phases,
    phaseDefs,
    t: phases.length,
    full: [...B.v],
    v: [...B.v],
    hl: null,
    raf: 0,
    hooks: [],
  };
}
