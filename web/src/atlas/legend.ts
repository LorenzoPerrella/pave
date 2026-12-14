/* Legenda dei lati, chiave numerata e riga delle fonti sotto la tavola. */
import { keyNote } from '../page/notes';
import type { Atlas } from './prepare';
import { type Raster, rasterOpacity, setOpacity, setRaster } from './raster';
import { COL, esc, NAME, side } from './sides';

export function furniture(svg: SVGSVGElement, A: Atlas, focus: (n: number) => void): void {
  const m = A.m;
  const fig = svg.closest('.fig');
  const lg = fig?.querySelector<HTMLElement>('[data-legend]');
  if (lg) {
    const names = { ...NAME, ...m.names };
    const sides = [...new Set(m.it.filter((i) => i.t !== 'q' && i.t !== 'f').map(side))];
    lg.innerHTML =
      sides.map((sd) => `<span style="--c:${COL[sd]}">${esc(names[sd])}</span>`).join('') +
      (m.it.some((i) => i.t === 'b') ? '<span style="--c:var(--ink)">Trattini obliqui: barricate</span>' : '');
  }
  const ky = fig?.querySelector<HTMLElement>('[data-key]');
  const id = svg.dataset.map ?? '';
  // ✓: la voce ha una riga nel registro di verifica; la scheda con fonti ed esito la apre page/notes.ts
  const note = (n: number) =>
    keyNote(id, n)
      ? ` <button type="button" class="snk" data-k="${id}:${n}" aria-label="Fonti e verifica della voce ${n}">✓</button>`
      : '';
  if (ky) {
    ky.innerHTML = m.it
      .filter((i) => i.n && i.x)
      .sort((a, b) => (a.n as number) - (b.n as number))
      .map(
        (i) =>
          `<li data-n="${i.n}"${i.ph != null ? ` data-ph="${esc(i.ph)}" data-pi="${A.phases.indexOf(i.ph)}"` : ''} tabindex="0" title="Mostra sulla mappa"><span class="nb" style="background:${COL[side(i)]}">${i.n}</span><span>${esc(i.x)}${note(i.n as number)}</span></li>`,
      )
      .join('');
    const go = (e: Event) => {
      const li = (e.target as Element).closest<HTMLElement>('li[data-n]');
      if (!li || (e.target as Element).closest('.snk')) return;
      if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      focus(Number(li.dataset.n));
    };
    ky.addEventListener('click', go);
    ky.addEventListener('keydown', go);
  }
  const wrap = svg.closest('.mapwrap') ?? svg.closest('.mapbox');
  if (wrap?.parentElement) {
    let src = wrap.parentElement.querySelector('.mapsrc');
    if (!src) {
      src = document.createElement('p');
      src.className = 'mapsrc';
      wrap.after(src);
    }
    const R = A.B.R;
    const H = A.B.H;
    src.innerHTML =
      `Fondo: ${esc(A.B.src)}. Geografia reale, proiezione locale; ricostruzione degli eventi: vedi testo e fonti.` +
      (H ? `<span class="rlsrc"> ${esc(H.a[0]?.toUpperCase() ?? '')}${esc(H.a.slice(1))}.</span>` : '') +
      (R ? `<span class="plsrc"> Pianta d'epoca: ${esc(R.a)}.</span>` : '');
    if (R && A.rast) planBar(svg, A, A.rast, src as HTMLElement);
    if (H && A.relief) reliefButton(svg, A, A.relief, src as HTMLElement);
    linkButton(src as HTMLElement);
  }
}

const LINK_ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 9.5l3-3M7 4.5l1.3-1.3a2.6 2.6 0 0 1 3.7 3.7L10.7 8.2M9 11.5l-1.3 1.3a2.6 2.6 0 0 1-3.7-3.7L5.3 7.8"/></svg>';

/** «Link» sotto ogni tavola: copia il link alla fase e alla vista correnti (page/deeplink.ts). */
function linkButton(src: HTMLElement): void {
  let bar = src.previousElementSibling;
  if (!bar?.classList.contains('plbar')) {
    bar = document.createElement('div');
    bar.className = 'plbar';
    src.before(bar);
  }
  if (bar.querySelector('[data-link]')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.link = '';
  b.className = 'plink';
  b.title = 'Copia il link a questa tavola, alla fase e alla vista di adesso';
  b.innerHTML = `${LINK_ICON}<span>Link</span>`;
  bar.append(b);
}

const RELIEF_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 13 5.5 6l2.6 3.6L10.5 6 15 13z"/></svg>';

/** Interruttore del rilievo ombreggiato, nella barra sotto la tavola; acceso finché il lettore non lo spegne. */
function reliefButton(svg: SVGSVGElement, A: Atlas, st: Raster, src: HTMLElement): void {
  let bar = src.previousElementSibling;
  if (!bar?.classList.contains('plbar')) {
    bar = document.createElement('div');
    bar.className = 'plbar';
    src.before(bar);
  }
  if (bar.querySelector('[data-relief]')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.relief = '';
  b.setAttribute('aria-pressed', String(st.on));
  b.title = 'Mostra il rilievo del terreno (di oggi, smussato)';
  b.innerHTML = `${RELIEF_ICON}<span>Rilievo</span>`;
  const plan = bar.querySelector('label');
  if (plan) plan.after(b);
  else bar.prepend(b);
  const show = (on: boolean) => {
    b.setAttribute('aria-pressed', String(on));
    svg.closest('.mapwrap')?.parentElement?.classList.toggle('relief-on', on);
  };
  show(st.on);
  b.addEventListener('click', () => {
    const on = !st.on;
    setRaster(svg, A, st, on);
    show(on);
    document.dispatchEvent(new CustomEvent('pave:relief', { detail: { on, from: svg } }));
  });
  document.addEventListener('pave:relief', (e) => {
    const d = (e as CustomEvent<{ on: boolean; from: SVGSVGElement }>).detail;
    if (d.from === svg) return;
    setRaster(svg, A, st, d.on);
    show(d.on);
  });
}

const LAYERS_ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2 2 5.3 8 8.6l6-3.3zM2 8.2l6 3.3 6-3.3M2 11l6 3.3 6-3.3"/></svg>';

/** Interruttore e opacità della pianta d'epoca, sotto la tavola; la scelta vale per tutte le tavole. */
function planBar(svg: SVGSVGElement, A: Atlas, st: Raster, src: HTMLElement): void {
  const R = A.B.R;
  if (!R || src.previousElementSibling?.classList.contains('plbar')) return;
  const bar = document.createElement('div');
  bar.className = 'plbar';
  bar.innerHTML = `<button type="button" aria-pressed="${st.on}" title="Mostra sotto la tavola la pianta d'epoca georeferenziata">${LAYERS_ICON}<span>${esc(R.t)}</span></button><label${st.on ? '' : ' hidden'}><span>Opacità</span><input type="range" min="20" max="100" step="5" value="${Math.round(rasterOpacity() * 100)}"></label>`;
  src.before(bar);
  const btn = bar.querySelector('button') as HTMLButtonElement;
  const lab = bar.querySelector('label') as HTMLLabelElement;
  const rng = bar.querySelector('input') as HTMLInputElement;
  const show = (on: boolean) => {
    btn.setAttribute('aria-pressed', String(on));
    lab.hidden = !on;
  };
  btn.addEventListener('click', () => {
    const on = !st.on;
    setRaster(svg, A, st, on);
    show(on);
    document.dispatchEvent(new CustomEvent('pave:plan', { detail: { on, from: svg } }));
  });
  rng.addEventListener('input', () => {
    setOpacity(st, Number(rng.value) / 100);
    document.dispatchEvent(new CustomEvent('pave:plan-op', { detail: { op: Number(rng.value) / 100, from: svg } }));
  });
  document.addEventListener('pave:plan', (e) => {
    const d = (e as CustomEvent<{ on: boolean; from: SVGSVGElement }>).detail;
    if (d.from === svg) return;
    setRaster(svg, A, st, d.on);
    show(d.on);
  });
  document.addEventListener('pave:plan-op', (e) => {
    const d = (e as CustomEvent<{ op: number; from: SVGSVGElement }>).detail;
    if (d.from === svg) return;
    setOpacity(st, d.op);
    rng.value = String(Math.round(d.op * 100));
  });
}
