/* Fondo della tavola: disegnato una volta, si ingrandisce con la viewBox. */
import type { Atlas } from './prepare';
import { COL } from './sides';
import type { Layer, Side } from './types';

const LAYERS: [Layer, string][] = [
  ['roads', 'b-road'],
  ['water', 'b-water'],
  ['rivers', 'b-river'],
  ['bridges', 'b-bridges'],
  ['blocks', 'b-block'],
  ['green', 'b-green'],
  ['rail', 'b-rail'],
  ['wallt', 'b-wallt'],
  ['wallf', 'b-wall'],
  ['bastille', 'b-fort'],
];

export function drawBase(svg: SVGSVGElement, A: Atlas): void {
  const { B, uid, full: v } = A;
  const L = B.L;
  const markers = (Object.keys(COL) as Side[])
    .map(
      (sd) =>
        `<marker id="ah-${uid}-${sd}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:${COL[sd]}"/></marker>`,
    )
    .join('');
  const defs =
    markers +
    `<clipPath id="cp-${uid}"><rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}"/></clipPath>` +
    (B.S ?? []).map((st, j) => `<path id="sp-${uid}-${j}" d="${st.d}"/>`).join('');
  let g = `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" class="b-land"/>`;
  for (const [key, cls] of LAYERS) if (L[key]) g += `<path d="${L[key]}" class="${cls}"/>`;
  svg.innerHTML = `<defs>${defs}</defs><g class="base" clip-path="url(#cp-${uid})">${g}</g><g class="ov"></g>`;
  svg.setAttribute('viewBox', v.join(' '));
}
