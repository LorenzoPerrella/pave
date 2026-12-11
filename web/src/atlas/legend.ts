/* Legenda dei lati, chiave numerata e riga delle fonti sotto la tavola. */
import type { Atlas } from './prepare';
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
  if (ky) {
    ky.innerHTML = m.it
      .filter((i) => i.n && i.x)
      .sort((a, b) => (a.n as number) - (b.n as number))
      .map(
        (i) =>
          `<li data-n="${i.n}"${i.ph != null ? ` data-ph="${esc(i.ph)}" data-pi="${A.phases.indexOf(i.ph)}"` : ''} tabindex="0" title="Mostra sulla mappa"><span class="nb" style="background:${COL[side(i)]}">${i.n}</span><span>${esc(i.x)}</span></li>`,
      )
      .join('');
    const go = (e: Event) => {
      const li = (e.target as Element).closest<HTMLElement>('li[data-n]');
      if (!li) return;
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
    src.textContent = `Fondo: ${A.B.src}. Geografia reale, proiezione locale; ricostruzione degli eventi: vedi testo e fonti.`;
  }
}
