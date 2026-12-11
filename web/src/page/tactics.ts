/* Schema tattico del 1830–1871: la colonna nella via stretta contro cannone e passaggio nelle case. */
import { esc } from '../atlas/sides';

const COL = { ins: 'var(--ins)', gov: 'var(--gov)' } as const;
const TACT: [keyof typeof COL, string][] = [
  [
    'ins',
    `1830. Le barricate davanti e dietro chiudono la colonna in una via di 5–8 metri: non può schierarsi né usare la sua potenza di fuoco.`,
  ],
  [
    'ins',
    `Dai piani alti piovono fucilate, tegole, mobili. I soldati non possono rispondere verso l'alto con efficacia.`,
  ],
  ['gov', `La colonna, ferma e senza viveri, si sfalda o fraternizza.`],
  ['gov', `Giugno 1848–1871. Il cannone apre la barricata da 150–200 metri, quasi fuori dal tiro utile dei fucili.`],
  ['gov', `I genieri avanzano dentro i palazzi aprendo varchi nei muri divisori, al riparo dal fuoco.`],
  ['gov', `La fanteria sbuca alle spalle o sul fianco della barricata: chi la difende deve ritirarsi o morire.`],
];

const FONT = "'IBM Plex Sans Condensed',sans-serif";

export function tactics(svg: SVGSVGElement): void {
  const B = (x: number, y: number, w: number, h: number) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:var(--street);stroke:var(--wall);stroke-width:1.5"/>`;
  const bdg = (n: number, x: number, y: number, c: string) =>
    `<circle cx="${x}" cy="${y}" r="13" style="fill:${c};stroke:var(--land);stroke-width:2"/><text x="${x}" y="${y + 5}" text-anchor="middle" style="font:600 14px ${FONT};fill:var(--land)">${n}</text>`;
  const head = (x: number, t: string) =>
    `<text x="${x}" y="30" text-anchor="middle" style="font:600 17px ${FONT};fill:var(--ink)">${t}</text>`;
  let s = `<defs><marker id="tA" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0,0 L10,5 L0,10z" style="fill:var(--ins)"/></marker><marker id="tB" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0,0 L10,5 L0,10z" style="fill:var(--gov)"/></marker></defs><rect width="1000" height="360" style="fill:var(--land)"/>`;
  s += `${head(250, '1830: la colonna nella via stretta')}${head(750, '1848–1871: cannone e passaggio nelle case')}<line x1="500" y1="50" x2="500" y2="340" style="stroke:var(--rule);stroke-width:2"/>`;
  // sinistra: la colonna chiusa tra due barricate
  for (let j = 0; j < 5; j++) s += B(30 + j * 90, 55, 90, 90) + B(30 + j * 90, 225, 90, 90);
  for (let r = 0; r < 2; r++)
    for (let j = 0; j < 7; j++)
      s += `<rect x="${130 + j * 24}" y="${168 + r * 22}" width="18" height="14" rx="2" style="fill:var(--gov)"/>`;
  s += '<path d="M138,175 L118,175" style="stroke:var(--gov);stroke-width:3"/>';
  s +=
    '<rect x="400" y="148" width="18" height="74" style="fill:var(--ins)"/><rect x="60" y="148" width="14" height="74" style="fill:var(--ins);fill-opacity:.55"/>';
  for (const a of [
    [160, 145, 160, 166],
    [250, 145, 240, 166],
    [330, 145, 320, 166],
    [200, 225, 205, 204],
    [290, 225, 280, 204],
  ])
    s += `<path d="M${a[0]},${a[1]} L${a[2]},${a[3]}" marker-end="url(#tA)" style="stroke:var(--ins);stroke-width:3.5"/>`;
  s +=
    '<path d="M398,185 L320,185" marker-end="url(#tA)" style="stroke:var(--ins);stroke-width:3.5;stroke-dasharray:6 5"/>';
  s += bdg(1, 440, 185, COL.ins) + bdg(2, 250, 120, COL.ins) + bdg(3, 215, 250, COL.gov);
  // destra: cannone e passaggio attraverso i muri
  for (let j = 0; j < 5; j++) s += B(520 + j * 92, 55, 92, 90) + B(520 + j * 92, 235, 92, 80);
  s += '<rect x="900" y="148" width="18" height="84" style="fill:var(--ins)"/>';
  s +=
    '<g style="fill:var(--gov)"><rect x="560" y="182" width="34" height="10" rx="3"/><circle cx="560" cy="194" r="10"/></g><path d="M600,187 L890,187" style="stroke:var(--gov);stroke-width:2.5;stroke-dasharray:4 6"/>';
  s +=
    '<path d="M630,100 L700,100 L792,100 L884,100 L940,100 L940,170" marker-end="url(#tB)" style="fill:none;stroke:var(--gov);stroke-width:4;stroke-dasharray:10 6"/>';
  for (const x of [612, 704, 796, 888])
    s += `<rect x="${x - 4}" y="88" width="8" height="24" style="fill:var(--land)"/>`;
  s += '<path d="M942,200 L928,200" marker-end="url(#tB)" style="stroke:var(--gov);stroke-width:4"/>';
  s += bdg(4, 577, 160, COL.gov) + bdg(5, 750, 78, COL.gov) + bdg(6, 965, 200, COL.gov);
  svg.innerHTML = s;
  const ky = document.querySelector('[data-key="tact"]');
  if (ky)
    ky.innerHTML = TACT.map(
      ([sd, t], j) => `<li><span class="nb" style="background:${COL[sd]}">${j + 1}</span><span>${esc(t)}</span></li>`,
    ).join('');
}
