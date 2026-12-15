/* Motore delle animazioni: lo stato della tavola è una funzione pura del tempo t ∈ [0, N], con N fasi.
   La fase j occupa l'intervallo [j, j+1); t = N è lo stato finale, quello statico: tutto visibile.
   Durante la fase j i suoi elementi compaiono (le frecce si disegnano), quelli delle fasi passate
   restano attenuati, quelli delle fasi future sono nascosti. Lo stato si riapplica dopo ogni
   ridisegno dei simboli (overlay), così zoom e animazione convivono. */
import { f1 } from '../atlas/geom';
import type { Atlas } from '../atlas/prepare';
import { COL } from '../atlas/sides';
import type { Box, Phase, Unit, View, XY } from '../atlas/types';

/** Opacità degli elementi delle fasi già passate e di quelli dopo la fase «to». */
export const PAST = 0.5;
export const FADED = 0.16;
/** Parte della fase in cui un elemento compare (dissolvenza) e in cui una freccia si disegna. */
const FADE_IN = 0.25;
const DRAW = 0.75;

export interface ItemState {
  /** opacità */
  op: number;
  /** avanzamento della freccia, 0–1 */
  draw: number;
  /** l'elemento è della fase corrente */
  now: boolean;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** Accelera e rallenta (cubica). */
export const ease = (u: number): number => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);

/** Fase corrente al tempo t (−1 nello stato finale). */
export function phaseAt(t: number, n: number): number {
  return t >= n ? -1 : Math.max(0, Math.floor(t));
}

/** Tempo in cui la fase j è completa (fine del suo intervallo, ancora corrente). */
export const endOf = (j: number): number => j + 0.999;

/**
 * Stato di un elemento della fase pi (−1: senza fase), che si attenua dopo la fase ti (−1: mai),
 * al tempo t con n fasi.
 */
export function itemState(pi: number, ti: number, t: number, n: number): ItemState {
  const cur = phaseAt(t, n);
  if (pi < 0 || cur < 0) return { op: 1, draw: 1, now: false };
  if (pi > cur) return { op: 0, draw: 0, now: false };
  if (ti >= 0 && cur > ti) return { op: FADED, draw: 1, now: false };
  if (pi < cur) return { op: PAST, draw: 1, now: false };
  const u = t - cur;
  return { op: clamp01(u / FADE_IN), draw: ease(clamp01(u / DRAW)), now: true };
}

/** Buio della tavola per momento del giorno (opacità del velo, in proporzione al massimo). */
export const DARK: Readonly<Record<NonNullable<Phase['h']>, number>> = { alba: 0.45, sera: 0.6, notte: 1 };

/** Buio al tempo t: quello della fase corrente, a cui si arriva dal buio della fase prima mentre la fase compare;
    nello stato finale la tavola è in piena luce. */
export function darkAt(defs: readonly Phase[], t: number, n: number): number {
  const cur = phaseAt(t, n);
  if (cur < 0) return 0;
  const d = (j: number) => {
    const h = defs[j]?.h;
    return h ? DARK[h] : 0;
  };
  const d1 = d(cur);
  const d0 = cur > 0 ? d(cur - 1) : d1;
  return d0 + (d1 - d0) * ease(clamp01((t - cur) / FADE_IN));
}

/** Velo della notte tra il fondo e i simboli: creato la prima volta che serve, poi solo la sua opacità. */
function night(svg: SVGSVGElement, A: Atlas, dark: number): void {
  svg.style.setProperty('--dark', dark.toFixed(3));
  if (dark <= 0 || svg.querySelector('rect.night')) return;
  const [x, y, w, h] = A.full;
  const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  r.setAttribute('class', 'night');
  r.setAttribute('x', String(f1(x - w)));
  r.setAttribute('y', String(f1(y - h)));
  r.setAttribute('width', String(f1(3 * w)));
  r.setAttribute('height', String(f1(3 * h)));
  r.setAttribute('clip-path', `url(#cp-${A.uid})`);
  svg.querySelector('g.ov')?.before(r);
}

/** Vista che contiene il rettangolo b (in metri), con le proporzioni della vista intera e un margine. */
export function fitView(full: View, b: Box, pad = 1.08): View {
  const ar = full[3] / full[2];
  let w = (b[2] - b[0]) * pad;
  let h = w * ar;
  if ((b[3] - b[1]) * pad > h) {
    h = (b[3] - b[1]) * pad;
    w = h / ar;
  }
  const cx = (b[0] + b[2]) / 2;
  const cy = (b[1] + b[3]) / 2;
  return [cx - w / 2, cy - h / 2, w, h];
}

/** Inquadratura della fase j, o null se la tavola non ne ha: le fasi senza «v» tornano alla vista intera. */
export function phaseView(A: Atlas, j: number): View | null {
  if (!A.phaseDefs.some((p) => p.v)) return null;
  const v = j >= 0 ? A.phaseDefs[j]?.v : undefined;
  if (!v) return A.full;
  const a = A.P([v[0], v[1]]);
  const b = A.P([v[2], v[3]]);
  return fitView(A.full, [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]);
}

/** Segno del reparto, centrato in q, in unità di disegno k. */
function unitMark(u: Unit, q: XY, c: string, k: number): string {
  const w = 22 * k;
  const h = 14 * k;
  const x = q[0] - w / 2;
  const y = q[1] - h / 2;
  const st = `fill:var(--land);stroke:${c};stroke-width:${f1(2.2 * k)}`;
  if (u === 'fol')
    return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(8 * k)}" style="${st}"/><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(3.4 * k)}" style="fill:${c}"/>`;
  const box = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" style="${st}"/>`;
  const ln = `style="stroke:${c};stroke-width:${f1(1.6 * k)}"`;
  if (u === 'inf')
    return `${box}<path d="M${f1(x)},${f1(y)}L${f1(x + w)},${f1(y + h)}M${f1(x + w)},${f1(y)}L${f1(x)},${f1(y + h)}" ${ln}/>`;
  if (u === 'cav') return `${box}<path d="M${f1(x)},${f1(y + h)}L${f1(x + w)},${f1(y)}" ${ln}/>`;
  if (u === 'arm')
    return `${box}<rect x="${f1(x + 4 * k)}" y="${f1(y + 3.5 * k)}" width="${f1(w - 8 * k)}" height="${f1(h - 7 * k)}" rx="${f1(3.5 * k)}" style="fill:none;stroke:${c};stroke-width:${f1(1.6 * k)}"/>`;
  return `${box}<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(3.2 * k)}" style="fill:${c}"/>`;
}

/** Applica alla tavola lo stato al tempo t (e lo ricorda in A.t). */
export function applyState(svg: SVGSVGElement, A: Atlas, t: number): void {
  A.t = t;
  const n = A.phases.length;
  const fin = phaseAt(t, n) < 0;
  svg.classList.toggle('anim', !fin);
  night(svg, A, darkAt(A.phaseDefs, t, n));
  const r = svg.getBoundingClientRect();
  const k = r.width ? (0.72 * A.v[2]) / r.width : 1;
  const units: string[] = [];
  for (const el of svg.querySelectorAll<SVGElement>('g.ov [data-pi]')) {
    const pi = Number(el.dataset.pi);
    const idx = Number(el.dataset.i ?? -1);
    const g = A.items[idx];
    const to = g?.i.to;
    const s = itemState(pi, to ? A.phases.indexOf(to) : -1, t, n);
    el.classList.toggle('now', s.now);
    el.classList.toggle('off', s.op === 0 && s.draw === 0);
    const isArrow = g?.i.t === 'a' && el.tagName === 'path';
    const dashed = isArrow && g.i.t === 'a' && !!g.i.dash;
    if (isArrow && !dashed && s.draw < 1) {
      // freccia che si disegna: lunghezza normalizzata a 1, punta solo alla fine
      el.setAttribute('pathLength', '1');
      el.style.strokeDasharray = `${s.draw.toFixed(4)} 2`;
      el.style.opacity = s.draw > 0 ? '1' : '0';
      const mk = el.getAttribute('marker-end');
      if (mk) el.dataset.mk = mk;
      el.removeAttribute('marker-end');
    } else {
      if (el.dataset.mk) {
        el.setAttribute('marker-end', el.dataset.mk);
        delete el.dataset.mk;
      }
      if (isArrow && !dashed) {
        el.removeAttribute('pathLength');
        el.style.strokeDasharray = '';
      }
      // le frecce tratteggiate non si disegnano: compaiono in dissolvenza mentre avanza la fase
      el.style.opacity = fin ? '' : String(dashed && s.now ? s.draw : s.op);
    }
    // reparto in marcia: sulla freccia, nel punto raggiunto
    if (isArrow && g.i.t === 'a' && g.i.u && s.now && s.draw > 0 && s.draw < 1) {
      const p = el as unknown as SVGPathElement;
      const pl = el.getAttribute('pathLength');
      el.removeAttribute('pathLength');
      const q = p.getPointAtLength(p.getTotalLength() * s.draw);
      if (pl) el.setAttribute('pathLength', pl);
      units.push(unitMark(g.i.u, [q.x, q.y], COL[g.sd], k));
    }
  }
  const layer = svg.querySelector('g.ov');
  let ug = layer?.querySelector('g.units');
  if (units.length && layer) {
    if (!ug) {
      ug = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      ug.setAttribute('class', 'units');
      layer.append(ug);
    }
    ug.innerHTML = units.join('');
  } else ug?.remove();
  // chiave: la voce della fase corrente in evidenza, quelle future attenuate
  const cur = phaseAt(t, n);
  for (const li of svg.closest('.fig')?.querySelectorAll<HTMLElement>('[data-key] li[data-pi]') ?? []) {
    const pi = Number(li.dataset.pi);
    li.classList.toggle('now', cur >= 0 && pi === cur);
    li.classList.toggle('later', cur >= 0 && pi > cur);
  }
}
