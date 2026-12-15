/* Zoom e spostamento: pulsanti, Ctrl/⌘ + rotella, pizzico (trackpad e schermo), trascinamento,
   doppio clic, tastiera (+ − 0 e frecce), schermo intero. */
import { f1 } from './geom';
import { overlay } from './overlay';
import type { Atlas } from './prepare';
import { updateRaster } from './raster';
import type { View, XY } from './types';

/** Ingrandimento massimo rispetto alla vista intera. */
const MAXZ = 8;
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function clampV(A: Atlas, v: View): View {
  const F = A.full;
  const w = Math.min(F[2], Math.max(F[2] / MAXZ, v[2]));
  const h = (w * F[3]) / F[2];
  const cx = v[0] + v[2] / 2;
  const cy = v[1] + v[3] / 2;
  let x = cx - w / 2;
  let y = cy - h / 2;
  x = Math.min(F[0] + F[2] - w, Math.max(F[0], x));
  y = Math.min(F[1] + F[3] - h, Math.max(F[1], y));
  return [x, y, w, h];
}

function zoomAt(A: Atlas, p: XY, f: number): View {
  const v = A.v;
  return [p[0] - (p[0] - v[0]) / f, p[1] - (p[1] - v[1]) / f, v[2] / f, v[3] / f];
}

function toMap(svg: SVGSVGElement, cx: number, cy: number): XY | null {
  const m = svg.getScreenCTM();
  if (!m) return null;
  const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
  return [p.x, p.y];
}

function pxPerM(svg: SVGSVGElement, A: Atlas): number {
  const r = svg.getBoundingClientRect();
  return r.width ? Math.min(r.width / A.v[2], r.height / A.v[3]) : 1;
}

const center = (A: Atlas): XY => [A.v[0] + A.v[2] / 2, A.v[1] + A.v[3] / 2];

/** Imposta la vista (entro i limiti) e ridisegna i simboli. */
export function apply(svg: SVGSVGElement, A: Atlas, v: View): void {
  A.v = clampV(A, v);
  svg.setAttribute('viewBox', A.v.map(f1).join(' '));
  const zoomed = A.v[2] < A.full[2] * 0.999;
  svg.classList.toggle('zoomed', zoomed);
  if (A.ui) {
    A.ui.out.disabled = !zoomed;
    A.ui.home.disabled = !zoomed;
    A.ui.in.disabled = A.v[2] <= (A.full[2] / MAXZ) * 1.001;
  }
  overlay(svg, A);
  updateRaster(svg, A, A.rast);
  updateRaster(svg, A, A.relief);
  for (const h of A.hooks) h();
}

/** Passaggio animato alla vista to: scala interpolata in modo logaritmico, centro in modo lineare. */
export function tween(svg: SVGSVGElement, A: Atlas, target: View, ms = 480): void {
  cancelAnimationFrame(A.raf);
  const to = clampV(A, target);
  if (reduceMotion.matches) {
    apply(svg, A, to);
    return;
  }
  const fr = A.v.slice() as View;
  const t0 = performance.now();
  const c0 = [fr[0] + fr[2] / 2, fr[1] + fr[3] / 2] as XY;
  const c1 = [to[0] + to[2] / 2, to[1] + to[3] / 2] as XY;
  const step = (t: number) => {
    // il tempo del fotogramma può precedere t0: la frazione resta tra 0 e 1
    let u = Math.min(1, Math.max(0, (t - t0) / ms));
    u = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
    const w = Math.exp(Math.log(fr[2]) + (Math.log(to[2]) - Math.log(fr[2])) * u);
    const h = (w * fr[3]) / fr[2];
    const cx = c0[0] + (c1[0] - c0[0]) * u;
    const cy = c0[1] + (c1[1] - c0[1]) * u;
    apply(svg, A, [cx - w / 2, cy - h / 2, w, h]);
    if (u < 1) A.raf = requestAnimationFrame(step);
  };
  A.raf = requestAnimationFrame(step);
}

/** Porta la vista sull'elemento numero n e lo fa lampeggiare. */
export function focusItem(svg: SVGSVGElement, A: Atlas, n: number): void {
  const gs = A.items.filter((g) => g.i.n === n && g.box);
  if (!gs.length) return;
  const bx = gs.map((g) => g.box as [number, number, number, number]);
  const b = [
    Math.min(...bx.map((x) => x[0])),
    Math.min(...bx.map((x) => x[1])),
    Math.max(...bx.map((x) => x[2])),
    Math.max(...bx.map((x) => x[3])),
  ] as const;
  const F = A.full;
  const ar = F[3] / F[2];
  let w = Math.max((b[2] - b[0]) * 1.5, (F[2] / MAXZ) * 1.6);
  let h = w * ar;
  if ((b[3] - b[1]) * 1.5 > h) {
    h = (b[3] - b[1]) * 1.5;
    w = h / ar;
  }
  const cx = (b[0] + b[2]) / 2;
  const cy = (b[1] + b[3]) / 2;
  A.hl = { n, t: performance.now() + 2800 };
  const r = svg.getBoundingClientRect();
  if (r.top < 0 || r.bottom > innerHeight)
    svg.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
  tween(svg, A, [cx - w / 2, cy - h / 2, w, h]);
}

const ICON = {
  in: '<path d="M8 3v10M3 8h10"/>',
  out: '<path d="M3 8h10"/>',
  home: '<path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/>',
  big: '<path d="M6 2H2v4M10 2h4v4M14 10v4h-4M6 14H2v-4M2 2l4 4M14 2l-4 4M14 14l-4-4M2 14l4-4"/>',
  small: '<path d="M2 6h4V2M14 6h-4V2M10 14v-4h4M2 10h4v4"/>',
};
const ico = (n: keyof typeof ICON) => `<svg viewBox="0 0 16 16" aria-hidden="true">${ICON[n]}</svg>`;

interface GestureEvent extends UIEvent {
  scale: number;
  clientX: number;
  clientY: number;
}

/** Controlli e gesti dello zoom intorno alla tavola. */
export function interact(svg: SVGSVGElement, A: Atlas): void {
  const box = svg.closest('.mapbox');
  if (!box || box.parentElement?.classList.contains('mapwrap')) return;
  const wrap = document.createElement('div');
  wrap.className = 'mapwrap';
  box.before(wrap);
  wrap.append(box);
  const ctl = document.createElement('div');
  ctl.className = 'zctl';
  ctl.innerHTML = `<button type="button" data-z="in" title="Ingrandisci (+)" aria-label="Ingrandisci">${ico('in')}</button><button type="button" data-z="out" title="Riduci (−)" aria-label="Riduci" disabled>${ico('out')}</button><button type="button" data-z="home" title="Vista intera (0)" aria-label="Vista intera" disabled>${ico('home')}</button><button type="button" data-z="big" title="Schermo intero" aria-label="Schermo intero">${ico('big')}</button>`;
  const hint = document.createElement('div');
  hint.className = 'zhint';
  hint.textContent = /Mac|iP/.test(navigator.platform)
    ? '⌘ + rotella o pizzico per ingrandire'
    : 'Ctrl + rotella per ingrandire';
  wrap.append(ctl, hint);
  const [bIn, bOut, bHome, bBig] = ctl.children as unknown as HTMLButtonElement[];
  const ui = {
    in: bIn as HTMLButtonElement,
    out: bOut as HTMLButtonElement,
    home: bHome as HTMLButtonElement,
    big: bBig as HTMLButtonElement,
  };
  A.ui = ui;
  svg.setAttribute('tabindex', '0');
  if (!svg.getAttribute('aria-label'))
    svg.setAttribute('aria-label', 'Mappa. Tasti + e − per lo zoom, frecce per spostarsi, 0 per la vista intera.');
  const big = (on: boolean) => {
    wrap.classList.toggle('big', on);
    document.documentElement.classList.toggle('mapbig', on);
    ui.big.innerHTML = ico(on ? 'small' : 'big');
    ui.big.title = on ? 'Chiudi schermo intero (Esc)' : 'Schermo intero';
    requestAnimationFrame(() => apply(svg, A, A.v));
    if (on) svg.focus({ preventScroll: true });
  };
  ctl.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b) return;
    const z = b.dataset.z;
    if (z === 'in') tween(svg, A, zoomAt(A, center(A), 1.8));
    else if (z === 'out') tween(svg, A, zoomAt(A, center(A), 1 / 1.8));
    else if (z === 'home') tween(svg, A, A.full);
    else big(!wrap.classList.contains('big'));
  });
  let ht = 0;
  const showHint = () => {
    hint.classList.add('on');
    clearTimeout(ht);
    ht = window.setTimeout(() => hint.classList.remove('on'), 1400);
  };
  svg.addEventListener(
    'wheel',
    (e) => {
      if (!(e.ctrlKey || e.metaKey || wrap.classList.contains('big'))) {
        showHint();
        return;
      }
      e.preventDefault();
      cancelAnimationFrame(A.raf);
      const d = Math.max(-120, Math.min(120, e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY));
      const p = toMap(svg, e.clientX, e.clientY);
      if (p) apply(svg, A, zoomAt(A, p, Math.exp(-d * 0.004)));
    },
    { passive: false },
  );
  // Safari: pizzico sul trackpad
  let gs: number | null = null;
  svg.addEventListener('gesturestart', (e) => {
    e.preventDefault();
    gs = 1;
  });
  svg.addEventListener('gesturechange', (ev) => {
    const e = ev as GestureEvent;
    e.preventDefault();
    if (!gs) return;
    const p = toMap(svg, e.clientX, e.clientY);
    if (p) apply(svg, A, zoomAt(A, p, e.scale / gs));
    gs = e.scale;
  });
  svg.addEventListener('gestureend', () => {
    gs = null;
  });
  // trascinamento e pizzico (puntatori)
  const P = new Map<number, XY>();
  let last: { c: XY; d: number } | null = null;
  let moved = 0;
  svg.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && (e.button !== 0 || !svg.classList.contains('zoomed'))) return;
    P.set(e.pointerId, [e.clientX, e.clientY]);
    last = null;
    moved = 0;
    if (P.size === 2 || svg.classList.contains('zoomed')) {
      try {
        svg.setPointerCapture(e.pointerId);
      } catch {
        // il puntatore può essere già stato rilasciato
      }
    }
  });
  svg.addEventListener('pointermove', (e) => {
    if (!P.has(e.pointerId)) return;
    P.set(e.pointerId, [e.clientX, e.clientY]);
    const a = [...P.values()];
    if (a.length === 1) {
      if (!svg.classList.contains('zoomed')) return;
      const c = a[0] as XY;
      if (last) {
        const s = pxPerM(svg, A);
        const dx = c[0] - last.c[0];
        const dy = c[1] - last.c[1];
        moved += Math.abs(dx) + Math.abs(dy);
        svg.classList.add('drag');
        cancelAnimationFrame(A.raf);
        apply(svg, A, [A.v[0] - dx / s, A.v[1] - dy / s, A.v[2], A.v[3]]);
      }
      last = { c, d: 0 };
    } else {
      const [p0, p1] = a as [XY, XY];
      const c: XY = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
      const d = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]);
      if (last?.d) {
        const f = d / last.d;
        const s = pxPerM(svg, A);
        const p = toMap(svg, c[0], c[1]);
        if (p) {
          const nv = zoomAt(A, p, f);
          nv[0] -= (c[0] - last.c[0]) / s / f;
          nv[1] -= (c[1] - last.c[1]) / s / f;
          moved += 10;
          cancelAnimationFrame(A.raf);
          apply(svg, A, nv);
        }
      }
      last = { c, d };
    }
    e.preventDefault();
  });
  const up = (e: PointerEvent) => {
    P.delete(e.pointerId);
    last = null;
    svg.classList.remove('drag');
  };
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
  svg.addEventListener('dblclick', (e) => {
    e.preventDefault();
    const p = toMap(svg, e.clientX, e.clientY);
    if (p) tween(svg, A, zoomAt(A, p, e.shiftKey ? 1 / 2 : 2), 320);
  });
  // clic su un numero: evidenzia la voce nella chiave; su un'immagine: la apre in grande (page/gallery.ts)
  svg.addEventListener('click', (e) => {
    if (moved > 4) return;
    const pin = (e.target as Element).closest<SVGGElement>('.pin');
    if (pin) {
      svg.dispatchEvent(new CustomEvent('pave:image', { bubbles: true, detail: { id: pin.dataset.img } }));
      return;
    }
    const b = (e.target as Element).closest<SVGGElement>('.bdg');
    if (!b) return;
    const li = svg.closest('.fig')?.querySelector(`[data-key] li[data-n="${b.dataset.n}"]`);
    if (!li) return;
    li.classList.remove('hl');
    void (li as HTMLElement).offsetWidth;
    li.classList.add('hl');
    setTimeout(() => li.classList.remove('hl'), 2400);
  });
  svg.addEventListener('keydown', (e) => {
    const s = A.v[2] * 0.15;
    const k = e.key;
    let nv: View | null = null;
    if (k === '+' || k === '=') nv = zoomAt(A, center(A), 1.5);
    else if (k === '-' || k === '_') nv = zoomAt(A, center(A), 1 / 1.5);
    else if (k === '0') nv = A.full;
    else if (k === 'ArrowLeft') nv = [A.v[0] - s, A.v[1], A.v[2], A.v[3]];
    else if (k === 'ArrowRight') nv = [A.v[0] + s, A.v[1], A.v[2], A.v[3]];
    else if (k === 'ArrowUp') nv = [A.v[0], A.v[1] - s, A.v[2], A.v[3]];
    else if (k === 'ArrowDown') nv = [A.v[0], A.v[1] + s, A.v[2], A.v[3]];
    else if (k === 'Escape' && wrap.classList.contains('big')) {
      big(false);
      return;
    }
    if (!nv) return;
    if (k.startsWith('Arrow') && !svg.classList.contains('zoomed')) return;
    e.preventDefault();
    tween(svg, A, nv, 240);
  });
  addEventListener('keydown', (e) => {
    // con la vista grande di un'immagine aperta, Esc chiude solo quella
    if (e.key === 'Escape' && wrap.classList.contains('big') && !document.querySelector('dialog[open]')) big(false);
  });
}
