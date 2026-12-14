/* Pianta d'epoca sotto i simboli e rilievo ombreggiato sopra il fondo: tasselli WebP (pave plans tiles,
   pave relief) in una griglia comune in metri.
   Il tassello (i, j) al livello r (metri per pixel) copre x in [i·512·r, (i+1)·512·r), y lo stesso.
   Si sceglie il livello più grossolano che non sia più rado dei pixel dello schermo; finché i tasselli
   del nuovo livello non sono arrivati restano sotto quelli del livello precedente. L'opacità è sul
   gruppo, così le giunte tra tasselli (che si sovrappongono di un soffio) non si vedono. */
import { root } from '../page/root';
import type { Atlas } from './prepare';
import type { View } from './types';

const T = 512;
const NS = 'http://www.w3.org/2000/svg';
const KEY_ON = 'pave-plan';
const KEY_OP = 'pave-plan-op';
const KEY_RELIEF = 'pave-relief';

export interface Raster {
  id: string;
  levels: { r: number; have: Set<string> }[];
  g: SVGGElement;
  lo: SVGGElement;
  hi: SVGGElement;
  /** livello mostrato in hi */
  r: number;
  on: boolean;
  /** pianta d'epoca o rilievo */
  kind: 'plan' | 'relief';
}

const store = {
  get on(): boolean {
    try {
      return localStorage.getItem(KEY_ON) === '1';
    } catch {
      return false;
    }
  },
  set on(v: boolean) {
    try {
      localStorage.setItem(KEY_ON, v ? '1' : '0');
    } catch {
      // archiviazione non disponibile (file:// in alcuni browser): resta per la pagina
    }
  },
  get op(): number {
    try {
      const v = Number(localStorage.getItem(KEY_OP));
      return v >= 0.2 && v <= 1 ? v : 0.85;
    } catch {
      return 0.85;
    }
  },
  /** il rilievo è acceso finché il lettore non lo spegne */
  get relief(): boolean {
    try {
      return localStorage.getItem(KEY_RELIEF) !== '0';
    } catch {
      return true;
    }
  },
  set relief(v: boolean) {
    try {
      localStorage.setItem(KEY_RELIEF, v ? '1' : '0');
    } catch {
      // come sopra
    }
  },
  set op(v: number) {
    try {
      localStorage.setItem(KEY_OP, String(v));
    } catch {
      // come sopra
    }
  },
};

/** Classe plan sulla tavola e sul suo riquadro (per la didascalia della pianta). */
function mark(svg: SVGSVGElement, on: boolean): void {
  svg.classList.toggle('plan', on);
  svg.closest('.mapwrap')?.parentElement?.classList.toggle('plan', on);
}

/** Gruppo dei tasselli, tra il fondo vettoriale e i simboli; null se la tavola non ha pianta. */
export function initRaster(svg: SVGSVGElement, A: Atlas): Raster | null {
  const R = A.B.R;
  if (!R) return null;
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'rast');
  g.setAttribute('clip-path', `url(#cp-${A.uid})`);
  const lo = document.createElementNS(NS, 'g');
  const hi = document.createElementNS(NS, 'g');
  g.append(lo, hi);
  svg.querySelector('.ov')?.before(g);
  const st: Raster = {
    id: R.id,
    levels: R.z.map((z) => ({ r: z.r, have: new Set(z.t.split(' ')) })).sort((a, b) => a.r - b.r),
    g,
    lo,
    hi,
    r: 0,
    on: store.on,
    kind: 'plan',
  };
  g.style.opacity = String(store.op);
  mark(svg, st.on);
  return st;
}

/** Gruppo del rilievo ombreggiato, subito sopra il fondo vettoriale e sotto la pianta; null se non c'è. */
export function initRelief(svg: SVGSVGElement, A: Atlas): Raster | null {
  const H = A.B.H;
  if (!H) return null;
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'rlf');
  g.setAttribute('clip-path', `url(#cp-${A.uid})`);
  g.setAttribute('aria-hidden', 'true');
  const lo = document.createElementNS(NS, 'g');
  const hi = document.createElementNS(NS, 'g');
  g.append(lo, hi);
  svg.querySelector('.base')?.after(g);
  return {
    id: H.id,
    levels: H.z.map((z) => ({ r: z.r, have: new Set(z.t.split(' ')) })).sort((a, b) => a.r - b.r),
    g,
    lo,
    hi,
    r: 0,
    on: store.relief,
    kind: 'relief',
  };
}

function level(svg: SVGSVGElement, A: Atlas, st: Raster): number {
  const w = svg.getBoundingClientRect().width || 1000;
  const mpp = A.v[2] / (w * (window.devicePixelRatio || 1));
  let r = st.levels[0]?.r ?? 1;
  for (const l of st.levels) if (l.r <= mpp * 1.15) r = l.r;
  return r;
}

/** Tasselli del livello r che toccano la vista v (con un margine di un quarto di tassello) e che esistono. */
export function visible(v: View, r: number, have: Set<string>): Set<string> {
  const s = T * r;
  const pad = s * 0.25;
  const i0 = Math.floor((v[0] - pad) / s);
  const i1 = Math.floor((v[0] + v[2] + pad) / s);
  const j0 = Math.floor((v[1] - pad) / s);
  const j1 = Math.floor((v[1] + v[3] + pad) / s);
  const out = new Set<string>();
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (have.has(`${i}_${j}`)) out.add(`${i}_${j}`);
  return out;
}

const href = (st: Raster, r: number, k: string) => `${root()}tiles/${st.id}/${r}/${k}.webp`;

/** Aggiorna i tasselli per la vista corrente (da chiamare a ogni cambio di vista). */
export function updateRaster(svg: SVGSVGElement, A: Atlas, st: Raster | null | undefined): void {
  if (!st) return;
  st.g.style.display = st.on ? '' : 'none';
  if (!st.on) return;
  const r = level(svg, A, st);
  const lv = st.levels.find((l) => l.r === r);
  if (!lv) return;
  if (r !== st.r) {
    // il livello precedente resta sotto finché il nuovo non è caricato
    st.lo.replaceChildren(...st.hi.childNodes);
    st.r = r;
  }
  const s = T * r;
  const want = visible(A.v, r, lv.have);
  const cur = new Map<string, SVGImageElement>();
  for (const im of [...st.hi.children] as SVGImageElement[]) {
    const k = im.dataset.k as string;
    if (want.has(k)) cur.set(k, im);
    else im.remove();
  }
  let pending = 0;
  const done = () => {
    pending--;
    if (pending <= 0) st.lo.replaceChildren();
  };
  // sovrapposizione minima contro le giunte; non per il rilievo, che ha l'alfa nei pixel e si raddoppierebbe
  const eps = st.kind === 'relief' ? 0 : r * 0.6;
  for (const k of want) {
    if (cur.has(k)) continue;
    const [i, j] = k.split('_').map(Number) as [number, number];
    const im = document.createElementNS(NS, 'image');
    im.dataset.k = k;
    im.setAttribute('x', String(i * s));
    im.setAttribute('y', String(j * s));
    im.setAttribute('width', String(s + eps));
    im.setAttribute('height', String(s + eps));
    im.setAttribute('preserveAspectRatio', 'none');
    pending++;
    im.addEventListener('load', done, { once: true });
    im.addEventListener('error', done, { once: true });
    im.setAttribute('href', href(st, r, k));
    st.hi.append(im);
  }
  if (!pending) st.lo.replaceChildren();
}

/** Accende o spegne la pianta o il rilievo (la scelta vale per tutte le tavole e resta tra una visita e l'altra). */
export function setRaster(svg: SVGSVGElement, A: Atlas, st: Raster, on: boolean): void {
  st.on = on;
  if (st.kind === 'relief') store.relief = on;
  else {
    store.on = on;
    mark(svg, on);
  }
  updateRaster(svg, A, st);
}

export function setOpacity(st: Raster, op: number): void {
  st.g.style.opacity = String(op);
  store.op = op;
}

export const rasterOpacity = (): number => store.op;
