/* Le figure di numeri.html, generate in build come le corsie (chronology.ts): HTML e SVG statici.

   - matrix: le giornate per come si decidono (forma del simbolo) e per chi vince (riga), da data/events.ts;
   - deaths: i morti delle giornate che la pagina dell'episodio conta, in scala logaritmica, con gli intervalli;
   - streets: la larghezza delle vie del centro di Parigi nel 1830 e oggi (data/widths.gen.json, pave analysis). */
import { evTitle, KIND, marker, WIN } from './chronology';
import { CITIES, EVENTS, type Ev, type Kind, type Winner } from './data/events';
import { PLACES } from './data/places';
import WIDTHS from './data/widths.gen.json';
import { EPISODES } from './episodes';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
/** Decimali con la virgola: 7,2. */
const dec = (v: number) => v.toLocaleString('it-IT', { maximumFractionDigits: 1 });
/** Le cifre come nel testo: 5.700, 165.200. */
const num = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const city = (e: Ev) => CITIES.find((c) => c.id === e.city)?.name ?? '';
const href = (root: string, e: Ev) => `${root}episodi/${EPISODES.find((x) => x.id === e.ep)?.file ?? ''}.html`;

// ---------------------------------------------------------------- matrice
const KINDS: readonly Kind[] = ['folla', 'battaglia', 'colpo', 'repressione'];
const KIND_HEAD: Record<Kind, string> = {
  folla: 'La folla basta',
  battaglia: 'Si combatte',
  colpo: 'Colpo di mano di una minoranza',
  repressione: 'La forza spara su una folla',
};
const WINS: readonly Winner[] = ['ins', 'mix', 'gov'];

/** Le giornate in una tabella: colonne per come si decidono, righe per chi vince. */
export function matrix(root: string): string {
  const head = KINDS.map((k) => `<th scope="col" title="${esc(KIND[k])}">${KIND_HEAD[k]}</th>`).join('');
  const rows = WINS.map((w) => {
    const cells = KINDS.map((k) => {
      const evs = EVENTS.filter((e) => e.kind === k && e.win === w).sort((a, b) => a.d.localeCompare(b.d));
      const items = evs
        .map(
          (e) =>
            `<li><a href="${href(root, e)}" title="${esc(evTitle(e))}"><svg viewBox="-12 -12 24 24" width="18" height="18" aria-hidden="true">${marker(e, 0, 0, 6)}</svg><span><b>${esc(city(e))} ${e.d.slice(0, 4)}</b> ${esc(e.t)}</span></a></li>`,
        )
        .join('');
      return `<td data-k="${esc(KIND_HEAD[k])}"${evs.length ? '' : ' class="mtx-0"'}><span class="mtx-n">${evs.length || ''}</span>${items ? `<ul>${items}</ul>` : ''}</td>`;
    }).join('');
    return `<tr><th scope="row">${WIN[w][0]?.toUpperCase()}${WIN[w].slice(1)}</th>${cells}</tr>`;
  }).join('');
  return `<div class="tw"><table class="mtx"><thead><tr><td></td>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

// ---------------------------------------------------------------- morti
/** Una nota in righe di al più n caratteri, spezzata dopo «;» o «,» dove si può, se no a una parola. */
function wrap(t: string, n: number): string[] {
  if (t.length <= n) return [t];
  const cut = Math.max(t.lastIndexOf('; ', n), t.lastIndexOf(', ', n));
  const at = cut > n / 3 ? cut + 1 : t.lastIndexOf(' ', n);
  if (at <= 0) return [t];
  return [t.slice(0, at).trim(), ...wrap(t.slice(at).trim(), n)];
}

type Dead = NonNullable<Ev['dead']>;
const DEC = 5.5; // decadi sull'asse: da 1 a oltre 300.000
const span = (d: Dead) => (d.hi != null && d.hi !== d.lo ? `${num(d.lo)}–${num(d.hi)}` : num(d.lo));

/** Intervallo, punti e freccia di una riga, sull'asse che va da x0 a x0 + P. */
function deadMarks(d: Dead, y: number, x0: number, P: number): string {
  const x = (v: number) => x0 + (Math.log10(Math.max(v, 1)) / DEC) * P;
  const xa = x(d.lo);
  const xb = x(d.hi ?? d.lo);
  const line = xb - xa > 1 ? `<line x1="${f1(xa)}" y1="${y}" x2="${f1(xb)}" y2="${y}" class="dd-span"/>` : '';
  const more = d.open
    ? `<line x1="${f1(xb)}" y1="${y}" x2="${f1(xb + 26)}" y2="${y}" class="dd-open"/><path d="M${f1(xb + 26)},${y - 4}l6,4l-6,4" class="dd-open"/>`
    : '';
  const dots = `<circle cx="${f1(xa)}" cy="${y}" r="4" class="dd-dot"/>${xb - xa > 1 ? `<circle cx="${f1(xb)}" cy="${y}" r="4" class="dd-dot"/>` : ''}`;
  return line + more + dots;
}

/** Le linee delle decadi, con le cifre in alto, da y0 a y1. */
function decades(x0: number, P: number, y0: number, y1: number): string {
  let g = '';
  for (let d = 0; d <= Math.floor(DEC); d++) {
    const xv = x0 + (d / DEC) * P;
    g += `<line x1="${f1(xv)}" y1="${y0}" x2="${f1(xv)}" y2="${y1}" class="ln-grid"/><text x="${f1(xv)}" y="${y0 - 6}" class="dd-tick">${num(10 ** d)}</text>`;
  }
  return g;
}

const year = (e: Ev) => e.when.replace(/^.*?(\d{4})$/, '$1');
const tip = (e: Ev, d: Dead) => `${evTitle(e)} Morti: ${span(d)}${d.open ? ' e oltre' : ''} (${d.w}).`;
const AXIS = 'morti, scala logaritmica: ogni linea verticale vale dieci volte la precedente';

/** Su schermo largo: etichetta a sinistra, intervallo al centro, nota a destra. */
function deathsWide(root: string, evs: readonly Ev[]): string {
  const W = 1180;
  const L = 320; // etichette
  const P = 430; // larghezza del grafico
  const RX = L + P + 24; // nota
  const top = 34;
  const H = 34;
  const h = top + evs.length * H + 10;
  let g = decades(L, P, top - 8, h - 6);
  evs.forEach((e, i) => {
    const d = e.dead as Dead;
    const y = top + i * H + H / 2;
    const lines = wrap(d.w, 44);
    g += `<a href="${href(root, e)}" class="dd-row"><title>${esc(tip(e, d))}</title><rect x="0" y="${y - H / 2}" width="${W}" height="${H}" class="dd-hit"/>${marker(e, 9, y, 5)}<text x="24" y="${y + 5}" class="dd-label">${esc(city(e))} ${esc(year(e))}<tspan class="dd-sub"> ${esc(e.t)}</tspan></text>${deadMarks(d, y, L, P)}<text x="${RX}" y="${y + (lines.length > 1 ? -2 : 5)}" class="dd-note"><tspan class="dd-val">${span(d)}${d.open ? '+' : ''}</tspan> ${lines.map((l, j) => (j ? `<tspan x="${RX}" dy="15">${esc(l)}</tspan>` : esc(l))).join('')}</text></a>`;
  });
  const lab = `<text x="${L}" y="${h + 22}" class="dd-axis">${AXIS}</text>`;
  return `<div class="lanes dd-wide"><div class="scroll"><svg viewBox="0 0 ${W} ${h + 30}" class="dd" role="img" aria-label="I morti delle giornate, in scala logaritmica, dalla più sanguinosa">${g}${lab}</svg></div></div>`;
}

/** Su telefono: per ogni giornata l'etichetta, sotto l'intervallo, sotto ancora la cifra e chi è contato. */
function deathsNarrow(root: string, evs: readonly Ev[]): string {
  const W = 400;
  const X0 = 26;
  const P = 336;
  const top = 26;
  let y0 = top;
  let g = '';
  for (const e of evs) {
    const d = e.dead as Dead;
    const lines = wrap(`${span(d)}${d.open ? '+' : ''}: ${d.w}`, 56);
    const H = 52 + lines.length * 15;
    const note = lines
      .map((l, j) => {
        const t =
          j === 0 ? l.replace(/^([^:]+):/, (_m, v: string) => `<tspan class="dd-val">${esc(v)}</tspan>:`) : esc(l);
        return `<tspan x="${X0}"${j ? ' dy="15"' : ''}>${t}</tspan>`;
      })
      .join('');
    const ticks = Array.from({ length: Math.floor(DEC) + 1 }, (_, k) => {
      const xv = f1(X0 + (k / DEC) * P);
      return `<line x1="${xv}" y1="${y0 + 28}" x2="${xv}" y2="${y0 + 44}" class="ln-grid"/>`;
    }).join('');
    g += `<a href="${href(root, e)}" class="dd-row"><title>${esc(tip(e, d))}</title><rect x="0" y="${y0}" width="${W}" height="${H}" class="dd-hit"/>${ticks}${marker(e, 11, y0 + 15, 5)}<text x="${X0}" y="${y0 + 20}" class="dd-label">${esc(city(e))} ${esc(year(e))}<tspan class="dd-sub"> ${esc(e.t)}</tspan></text>${deadMarks(d, y0 + 36, X0, P)}<text y="${y0 + 58}" class="dd-note">${note}</text></a>`;
    y0 += H;
  }
  let head = '';
  for (let k = 0; k <= Math.floor(DEC); k++) {
    head += `<text x="${f1(X0 + (k / DEC) * P)}" y="${top - 8}" class="dd-tick">${num(10 ** k)}</text>`;
  }
  return `<div class="dd-narrow"><svg viewBox="0 0 ${W} ${y0 + 34}" class="dd" role="img" aria-label="I morti delle giornate, in scala logaritmica, dalla più sanguinosa">${head}${g}<text x="${X0}" y="${y0 + 22}" class="dd-axis">morti, scala logaritmica: ogni linea vale dieci volte la precedente</text></svg></div>`;
}

/** I morti delle giornate, dalla più sanguinosa: intervalli in scala logaritmica, in due impaginazioni. */
export function deaths(root: string): string {
  const evs = EVENTS.filter((e) => e.dead != null).sort(
    (a, b) => (b.dead?.hi ?? b.dead?.lo ?? 0) - (a.dead?.hi ?? a.dead?.lo ?? 0),
  );
  return deathsWide(root, evs) + deathsNarrow(root, evs);
}

// ---------------------------------------------------------------- larghezza delle vie
interface Era {
  len: number;
  off: number;
  q: number[];
  hist: { lo: number; hi: number | null; m: number }[];
  segs: number[][];
  water: number[][];
}
const ERAS: readonly (readonly ['1830' | 'oggi', string])[] = [
  ['1830', '1830: il catasto Vasserot'],
  ['oggi', 'Oggi: gli edifici di OpenStreetMap'],
];
const CLS_W = [1, 1.4, 1.9, 2.5, 3.2];

const classLabel = (lo: number, hi: number | null) =>
  hi == null ? `${lo} m e oltre` : lo === 0 ? `meno di ${hi} m` : `${lo}–${hi} m`;

/** Proiezione di pave analysis (equirettangolare di Parigi, metri, y verso sud), dall'angolo nord-ovest dell'area. */
function proj(lon: number, lat: number): [number, number] {
  const D = Math.PI / 180;
  const ky = 6378137 * D;
  const kx = ky * Math.cos(48.8566 * D);
  const [west, , , north] = WIDTHS.area as [number, number, number, number];
  return [(lon - west) * kx, (north - lat) * ky];
}

function streetMap(era: Era, label: string): string {
  const { w, h } = WIDTHS;
  const paths = CLS_W.map((sw, k) => {
    const d = era.segs
      .filter((s) => s[0] === k)
      .map((s) => {
        let p = '';
        for (let i = 1; i < s.length; i += 2) p += `${i === 1 ? 'M' : 'L'}${s[i]} ${s[i + 1]}`;
        return p;
      })
      .join('');
    return `<path d="${d}" class="sw sw${k}" style="stroke-width:${sw}"/>`;
  }).join('');
  const water = era.water
    .map((r) => {
      let p = '';
      for (let i = 0; i < r.length; i += 2) p += `${i === 0 ? 'M' : 'L'}${r[i]} ${r[i + 1]}`;
      return `${p}Z`;
    })
    .join('');
  const marks = (['hdv', 'innocents', 'transnonain', 'stdenis'] as const)
    .map((k) => {
      const [lon, lat, name] = PLACES[k];
      const [px, py] = proj(lon, lat);
      const anchor = px > w * 0.7 ? 'end' : 'start';
      const dx = anchor === 'end' ? -14 : 14;
      return `<circle cx="${f1(px)}" cy="${f1(py)}" r="9" class="sw-pt"/><text x="${f1(px + dx)}" y="${f1(Math.min(py + 14, h - 10))}" text-anchor="${anchor}" class="sw-lab">${esc(name)}</text>`;
    })
    .join('');
  return `<figure class="swmap"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}: le vie del centro colorate per larghezza"><path d="${water}" class="sw-water"/>${paths}${marks}</svg><figcaption>${esc(label)}</figcaption></figure>`;
}

function bars(): string {
  return ERAS.map(([id]) => {
    const era = WIDTHS[id] as Era;
    const tot = era.hist.reduce((s, c) => s + c.m, 0);
    let acc = 0;
    const segs = era.hist
      .map((c, k) => {
        const pct = (100 * c.m) / tot;
        const left = acc;
        acc += pct;
        return `<span class="swb sw${k}" style="left:${f1(left)}%;width:${f1(pct)}%" title="${esc(classLabel(c.lo, c.hi))}: ${Math.round(pct)}%">${pct >= 7 ? `${Math.round(pct)}%` : ''}</span>`;
      })
      .join('');
    const q = era.q.map(dec).join(' · ');
    return `<div class="swrow"><div class="swname">${id === 'oggi' ? 'Oggi' : id}<small>${dec(Math.round(era.len / 100) / 10)} km di vie · quartili ${q} m</small></div><div class="swbar">${segs}</div></div>`;
  }).join('');
}

/** Le vie del centro nel 1830 e oggi: due piante affiancate e la lunghezza delle vie per classe di larghezza. */
export function streets(): string {
  const maps = ERAS.map(([id, label]) => streetMap(WIDTHS[id] as Era, label)).join('');
  const first = (WIDTHS['1830'] as Era).hist;
  const legend = first
    .map(
      (c, k) =>
        `<span><svg viewBox="0 0 28 10" width="28" height="10" aria-hidden="true"><line x1="1" y1="5" x2="27" y2="5" class="sw sw${k}" style="stroke-width:${(CLS_W[k] ?? 1) * 1.6}"/></svg>${classLabel(c.lo, c.hi)}</span>`,
    )
    .join('');
  return `<div class="swmaps">${maps}</div><div class="swlegend">${legend}</div><div class="swbars">${bars()}</div>`;
}
