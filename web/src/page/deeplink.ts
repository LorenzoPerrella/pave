/* Link diretti a una tavola: #ID, #ID/FASE, #ID/FASE/O,S,E,N.
   FASE conta da 1; 0 o «tutto» è lo stato finale. L'inquadratura è in lon/lat (ovest, sud, est, nord).
   All'apertura la pagina va alla tavola, la porta alla fase e alla vista indicate; il pulsante «Link» sotto
   ogni tavola copia il link dello stato corrente (e lo mette nella barra degli indirizzi). */

import { playerOf } from '../anim/player';
import { phaseAt } from '../anim/timeline';
import { ATLAS, ensure } from '../atlas';
import { unprojector } from '../atlas/project';
import type { View } from '../atlas/types';
import { tween } from '../atlas/zoom';
import { type Box, type Deep, formatHash, parseHash } from './hash';

/** Stato corrente di una tavola come link: fase (se non è lo stato finale) e vista (se non è quella intera). */
export function stateOf(svg: SVGSVGElement): Deep | null {
  const A = ATLAS.state(svg);
  if (!A) return null;
  const n = A.phases.length;
  const j = n >= 2 ? phaseAt(A.t, n) : -1;
  const F = A.full;
  const whole = A.v[2] >= F[2] * 0.98 && Math.abs(A.v[0] - F[0]) < F[2] * 0.02 && Math.abs(A.v[1] - F[1]) < F[3] * 0.02;
  let v: Box | null = null;
  if (!whole) {
    const inv = unprojector(A.B.c);
    const [w, nn] = inv([A.v[0], A.v[1]]);
    const [e, s] = inv([A.v[0] + A.v[2], A.v[1] + A.v[3]]);
    v = [w, s, e, nn];
  }
  return { id: A.id, ph: j < 0 ? null : j + 1, v };
}

/** Porta la pagina alla tavola del link, alla fase e alla vista indicate. */
export async function follow(d: Deep): Promise<void> {
  const svg = document.querySelector<SVGSVGElement>(`svg[data-map="${d.id}"]`);
  if (!svg) return;
  // le tavole sopra, disegnate, riempiono la loro chiave e allungano la pagina: prima si disegnano
  const all = [...document.querySelectorAll<SVGSVGElement>('svg[data-map]')];
  await Promise.all(all.slice(0, all.indexOf(svg)).map((s) => ensure(s)));
  const A = await ensure(svg);
  if (!A) return;
  const fig = svg.closest<HTMLElement>('.fig') ?? svg;
  const jump = () => fig.scrollIntoView({ block: 'start', behavior: 'instant' });
  jump();
  const y0 = fig.getBoundingClientRect().top;
  // immagini e caratteri possono ancora spostare la pagina: la tavola resta in cima per un paio di secondi,
  // finché il lettore non scorre da sé
  const t0 = performance.now();
  const hold = () => {
    if (!document.documentElement.dataset.deep || performance.now() - t0 > 2500) return;
    if (Math.abs(fig.getBoundingClientRect().top - y0) > 8) jump();
    requestAnimationFrame(hold);
  };
  requestAnimationFrame(hold);
  const P = playerOf(svg);
  if (P && d.ph != null) P.goTo(d.ph === 0 ? A.phases.length : d.ph - 1, false);
  if (d.v) {
    // la vista contiene tutto il riquadro chiesto, con le proporzioni della tavola
    const p = A.P([d.v[0], d.v[3]]);
    const q = A.P([d.v[2], d.v[1]]);
    const F = A.full;
    let w = q[0] - p[0];
    let h = q[1] - p[1];
    if (h / w > F[3] / F[2]) w = (h * F[2]) / F[3];
    else h = (w * F[3]) / F[2];
    const cx = (p[0] + q[0]) / 2;
    const cy = (p[1] + q[1]) / 2;
    const view: View = [cx - w / 2, cy - h / 2, w, h];
    tween(svg, A, view, 1);
  }
}

/** Il pulsante «Link» sotto la tavola: copia il link dello stato corrente. */
export async function copyLink(svg: SVGSVGElement): Promise<string | null> {
  const d = stateOf(svg);
  if (!d) return null;
  const url = location.href.split('#')[0] + formatHash(d);
  history.replaceState(null, '', url);
  try {
    await navigator.clipboard.writeText(url);
    return 'Link copiato';
  } catch {
    return 'Link nella barra degli indirizzi';
  }
}

/** All'apertura e quando cambia l'hash. Lo scrollytelling resta fermo finché il lettore non scorre da sé. */
export function initDeepLinks(): void {
  const go = () => {
    const d = parseHash(location.hash);
    if (!d || !document.querySelector(`svg[data-map="${d.id}"]`)) return;
    const root = document.documentElement;
    root.dataset.deep = '1';
    const release = () => {
      delete root.dataset.deep;
      for (const ev of ['wheel', 'touchstart', 'keydown'] as const) removeEventListener(ev, release);
    };
    for (const ev of ['wheel', 'touchstart', 'keydown'] as const) addEventListener(ev, release, { passive: true });
    void follow(d);
  };
  go();
  addEventListener('hashchange', go);
  // pulsanti «Link» sotto le tavole (legend.ts)
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-link]');
    const svg = b?.closest('.fig')?.querySelector<SVGSVGElement>('svg[data-map]');
    if (!b || !svg) return;
    void copyLink(svg).then((msg) => {
      if (!msg) return;
      const lab = b.querySelector('span');
      if (!lab) return;
      lab.textContent = msg;
      setTimeout(() => {
        lab.textContent = 'Link';
      }, 1800);
    });
  });
}
