/* Atlante: disegna le tavole <svg class="map" data-map="ID"> a partire da
   - MAPS[ID] (data/maps): elementi in coordinate geografiche [lon, lat] o chiavi di PLACES;
   - PLACES (data/places): luoghi con nome;
   - data/base/ID (pave build): fondo proiettato in metri (acque, isolati, mura, vie).
   Due strati: il fondo (disegnato una volta, si ingrandisce con la viewBox) e i simboli (ridisegnati
   a ogni livello di zoom). Ogni elemento, numero e voce della chiave ha data-n, data-ph e data-pi:
   la base per animare le fasi. */
import { initPlayer, playerOf } from '../anim/player';
import { initScrolly } from '../anim/scrolly';
import { applyState } from '../anim/timeline';
import { MAPS } from '../data/maps';
import { PLACES } from '../data/places';
import { drawBase } from './base';
import { furniture } from './legend';
import { loadBase } from './load';
import { type Atlas, prepare } from './prepare';
import { projector } from './project';
import { initRaster, initRelief } from './raster';
import type { BaseData, MapDef, View } from './types';
import { apply, focusItem, interact } from './zoom';

const states = new WeakMap<SVGSVGElement, Atlas>();
const stateOf = (svg: SVGSVGElement): Atlas | undefined => states.get(svg);

const ro =
  'ResizeObserver' in window
    ? new ResizeObserver((es) => {
        for (const e of es) {
          const A = states.get(e.target as SVGSVGElement);
          if (A) apply(e.target as SVGSVGElement, A, A.v);
        }
      })
    : null;

function render(svg: SVGSVGElement, m: MapDef, B: BaseData): Atlas {
  const A = prepare(svg, m, B);
  states.set(svg, A);
  interact(svg, A);
  drawBase(svg, A);
  A.rast = initRaster(svg, A);
  A.relief = initRelief(svg, A);
  furniture(svg, A, (n) => focusItem(svg, A, n));
  const P = initPlayer(svg, A);
  if (P && m.scrolly) initScrolly(svg, P);
  apply(svg, A, A.full);
  // su schermo stretto la tavola scorre di lato: si parte dal centro (o da m.sx, frazione 0–1)
  const bx = svg.closest('.mapbox');
  if (bx && bx.scrollWidth > bx.clientWidth + 4) bx.scrollLeft = (bx.scrollWidth - bx.clientWidth) * (m.sx ?? 0.5);
  ro?.observe(svg);
  return A;
}

async function draw(svg: SVGSVGElement): Promise<void> {
  const id = svg.dataset.map as string;
  const m = MAPS[id];
  if (!m) {
    console.warn('tavola mancante', id);
    return;
  }
  try {
    const B = await loadBase(m.base ?? id);
    await document.fonts.ready;
    render(svg, m, B);
    svg.classList.add('ready');
    svg.dispatchEvent(new CustomEvent('pave:ready', { bubbles: true })); // per page/world.ts
  } catch (e) {
    console.error(id, e);
    svg.innerHTML = '<text x="20" y="40">Tavola non disponibile</text>';
  }
}

/** La tavola già disegnata, o disegnata subito (link diretti). */
export async function ensure(svg: SVGSVGElement): Promise<Atlas | undefined> {
  const A = states.get(svg);
  if (A) return A;
  io?.unobserve(svg);
  await draw(svg);
  return states.get(svg);
}

const io =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (es) => {
          for (const e of es)
            if (e.isIntersecting) {
              io?.unobserve(e.target);
              void draw(e.target as SVGSVGElement);
            }
        },
        { rootMargin: '600px' },
      )
    : null;

const maps = () => [...document.querySelectorAll<SVGSVGElement>('svg[data-map]')];

/** Disegna le tavole quando si avvicinano alla vista. */
export function initAtlas(): void {
  for (const s of maps()) {
    if (io) io.observe(s);
    else void draw(s);
  }
}

/** API per gli strumenti (pave shots, debug.html) e per la console. */
export const ATLAS = {
  maps: MAPS,
  places: PLACES,
  draw,
  render,
  projector,
  state: stateOf,
  focusItem: (svg: SVGSVGElement, n: number) => {
    const A = states.get(svg);
    if (A) focusItem(svg, A, n);
  },
  zoom: (svg: SVGSVGElement, v: View) => {
    const A = states.get(svg);
    if (A) apply(svg, A, v);
  },
  phases: (svg: SVGSVGElement) => states.get(svg)?.phases.slice() ?? [],
  /** porta la tavola al tempo t dell'animazione (0–numero di fasi; il massimo è lo stato finale) */
  anim: (svg: SVGSVGElement, t: number) => {
    const A = states.get(svg);
    if (!A) return;
    const P = playerOf(svg);
    if (P) P.seek(t);
    else applyState(svg, A, t);
  },
  player: playerOf,
  drawAll: () =>
    Promise.all(
      maps().map((s) => {
        io?.unobserve(s);
        const A = states.get(s);
        if (A) {
          apply(s, A, A.v);
          return 0;
        }
        return draw(s);
      }),
    ),
};

declare global {
  interface Window {
    ATLAS: typeof ATLAS;
  }
}
