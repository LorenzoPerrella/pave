/* Cronologie generate dai dati di data/events.ts, come HTML statico (le inserisce vite.config.ts, come le parti
   di chrome.ts): corsie per città della home, cronologia verticale di Parigi, striscia «sei qui» degli episodi,
   tabella di sintesi e legenda dei simboli. Niente DOM: gira anche in Node durante la build. */
import { CITIES, type CityId, CONTEXT, EVENTS, type Ev, type Kind, REGIMES, type Winner } from './data/events';
import { EPISODES, type Episode } from './episodes';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
const epOf = (id: string): Episode | undefined => EPISODES.find((e) => e.id === id);
const href = (root: string, e: Ev) => `${root}episodi/${epOf(e.ep)?.file ?? ''}.html`;

export const KIND: Record<Kind, string> = {
  folla: 'la folla basta: chi ha le armi non spara',
  battaglia: 'si combatte in città',
  colpo: 'colpo di mano o pressione armata di una minoranza organizzata',
  repressione: 'la forza spara su una folla, o colpo di Stato',
};
export const WIN: Record<Winner, string> = { ins: 'vincono gli insorti', gov: 'vince il governo', mix: 'esito misto' };
const WINCOL: Record<Winner, string> = { ins: 'var(--ins)', gov: 'var(--gov)', mix: 'var(--def)' };

/** Simbolo di una giornata: forma = come si decide, colore = chi vince, anello = insurrezione per scelta. */
export function marker(e: Pick<Ev, 'kind' | 'win' | 'chosen'>, x: number, y: number, r: number, cls = ''): string {
  const st = `fill:${WINCOL[e.win]}`;
  const c = cls ? ` class="${cls}"` : '';
  let shape: string;
  if (e.kind === 'folla') shape = `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" style="${st}"/>`;
  else if (e.kind === 'battaglia') {
    const s = r * 0.9;
    shape = `<rect x="${f1(x - s)}" y="${f1(y - s)}" width="${f1(2 * s)}" height="${f1(2 * s)}" style="${st}"/>`;
  } else if (e.kind === 'colpo') {
    const s = r * 1.25;
    shape = `<path d="M${f1(x)},${f1(y - s)}L${f1(x + s)},${f1(y)}L${f1(x)},${f1(y + s)}L${f1(x - s)},${f1(y)}Z" style="${st}"/>`;
  } else {
    const s = r * 1.2;
    shape = `<path d="M${f1(x - s)},${f1(y - s * 0.75)}L${f1(x + s)},${f1(y - s * 0.75)}L${f1(x)},${f1(y + s)}Z" style="${st}"/>`;
  }
  const ring = e.chosen ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 1.75)}" class="mk-ring"/>` : '';
  return `<g${c}>${ring}${shape}</g>`;
}

/** Legenda dei simboli, comune a corsie e cronologia. */
export function legend(): string {
  const item = (svg: string, t: string) =>
    `<span><svg viewBox="-12 -12 24 24" width="18" height="18" aria-hidden="true">${svg}</svg>${esc(t)}</span>`;
  const kinds = (Object.keys(KIND) as Kind[]).map((k) =>
    item(marker({ kind: k, win: 'mix' }, 0, 0, 6, 'mk-neutral'), KIND[k]),
  );
  const wins = (Object.keys(WIN) as Winner[]).map((w) => item(marker({ kind: 'folla', win: w }, 0, 0, 6), WIN[w]));
  const ring = item(
    marker({ kind: 'folla', win: 'mix', chosen: true }, 0, 0, 5, 'mk-neutral'),
    'insurrezione scelta da chi la lancia',
  );
  return `<div class="mk-legend"><div>${kinds.join('')}</div><div>${wins.join('')}${ring}</div></div>`;
}

// ---------------------------------------------------------------- scala del tempo
const Y0 = 1789;
const Y1 = 1969;
const dayFrac = (iso: string): number => {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const t0 = Date.UTC(y, 0, 1);
  return (Date.UTC(y, m - 1, d) - t0) / (Date.UTC(y + 1, 0, 1) - t0);
};
const yearOf = (iso: string) => Number(iso.slice(0, 4));

/** Scala a pesi: ogni anno vale 1, gli anni con giornate valgono di più. Allarga gli anni affollati
    (1789–95, 1830–34, 1848, 1870–71) e comprime i lunghi silenzi. */
function scale(evs: Ev[], x0: number, width: number, boost = 9): (iso: string) => number {
  const n = new Map<number, number>();
  for (const e of evs) n.set(yearOf(e.d), (n.get(yearOf(e.d)) ?? 0) + 1);
  const w = (y: number) => 1 + boost * (n.get(y) ?? 0) ** 0.7;
  const cum: number[] = [0];
  for (let y = Y0; y <= Y1; y++) cum.push((cum.at(-1) as number) + w(y));
  const total = cum.at(-1) as number;
  return (iso: string) => {
    const y = Math.min(Y1, Math.max(Y0, yearOf(iso)));
    const u = (cum[y - Y0] as number) + w(y) * (iso.length > 4 ? dayFrac(iso) : 0);
    return x0 + (u / total) * width;
  };
}

/** Etichette degli anni, a metà dell'anno: prima quelli in `first` (l'episodio corrente), poi gli anni delle
    giornate, poi i decenni negli spazi rimasti. */
function ticks(
  x: (iso: string) => number,
  evs: Ev[],
  minGap: number,
  first: Set<number> = new Set(),
): { y: number; px: number; major: boolean }[] {
  const evYears = new Set(evs.map((e) => yearOf(e.d)));
  const want = new Set<number>([...first, ...evYears]);
  for (let y = 1790; y <= 1960; y += 10) want.add(y);
  const rank = (y: number) => (first.has(y) ? 0 : evYears.has(y) ? 1 : 2);
  const order = [...want].sort((a, b) => rank(a) - rank(b) || a - b);
  const out: { y: number; px: number; major: boolean }[] = [];
  for (const y of order) {
    const px = x(`${y}-07-01`);
    if (out.every((t) => Math.abs(t.px - px) >= minGap)) out.push({ y, px, major: evYears.has(y) });
  }
  return out.sort((a, b) => a.px - b.px);
}

/** Testo del tooltip di una giornata: data, città, titolo, tipo, esito. */
export const evTitle = (e: Ev) =>
  `${e.when} · ${CITIES.find((c) => c.id === e.city)?.name}: ${e.t}. ${KIND[e.kind]}; ${WIN[e.win]}${e.chosen ? '; insurrezione per scelta' : ''}.`;

// ---------------------------------------------------------------- corsie della home
/** Una corsia per città, dal 1789 al 1968; ogni simbolo porta all'episodio. */
export function lanes(root: string): string {
  const W = 1180;
  const L = 92;
  const R = 14;
  const H = 44;
  const top = 30;
  const cities = CITIES.filter((c) => EVENTS.some((e) => e.city === c.id));
  const x = scale(EVENTS, L, W - L - R);
  const tk = ticks(x, EVENTS, 30);
  const h = top + cities.length * H + 8;
  let g = '';
  for (const t of tk)
    g += `<line x1="${f1(t.px)}" y1="${top - 6}" x2="${f1(t.px)}" y2="${h - 6}" class="ln-grid${t.major ? ' ln-major' : ''}"/><text x="${f1(t.px)}" y="${top - 12}" class="ln-year${t.major ? ' ln-major' : ''}">${t.y}</text>`;
  cities.forEach((c, i) => {
    const y = top + i * H + H / 2;
    g += `<line x1="${L}" y1="${y}" x2="${W - R}" y2="${y}" class="ln-lane"/>`;
    // il nome porta al volume della città o, se non ce l'ha, al suo primo episodio
    const first = EPISODES.find((e) => e.city === c.id);
    const to = c.page ? `${root}${c.page}` : first ? `${root}episodi/${first.file}.html` : '';
    const label = `<text x="0" y="${y + 5}" class="ln-city">${c.name}</text>`;
    const name = to ? `<a href="${to}">${label}</a>` : label;
    g += name;
    // due giornate vicine (Napoli: 12 e 27 settembre 1943) non si coprono: il simbolo dopo scivola a destra
    let last = Number.NEGATIVE_INFINITY;
    for (const e of EVENTS.filter((v) => v.city === c.id).sort((u, v) => u.d.localeCompare(v.d))) {
      const xa = Math.max(x(e.d), last + 13);
      last = xa;
      const xb = e.end ? Math.max(x(e.end), xa) : xa;
      const bar =
        xb - xa > 4
          ? `<line x1="${f1(xa)}" y1="${y}" x2="${f1(xb)}" y2="${y}" class="ln-span" style="stroke:${WINCOL[e.win]}"/>`
          : '';
      g += `<a href="${href(root, e)}" class="ln-ev"><title>${esc(evTitle(e))}</title>${bar}${marker(e, xa, y, 6)}</a>`;
    }
  });
  return `<div class="lanes"><div class="scroll"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="Le giornate dell'atlante, una corsia per città, dal 1789 al 1968">${g}</svg></div>${legend()}</div>`;
}

// ---------------------------------------------------------------- striscia «sei qui»
/** Le giornate di Parigi in una riga, con quelle dell'episodio evidenziate; porta alla cronologia. */
export function strip(page: string, root: string): string {
  const ep = epOf(page);
  if (ep?.city !== 'parigi') return '';
  const evs = EVENTS.filter((e) => e.city === 'parigi');
  const W = 1180;
  const L = 18;
  const x = scale(evs, L, W - 2 * L, 6);
  const y = 22;
  const mine = new Set(evs.filter((e) => e.ep === page).map((e) => yearOf(e.d)));
  let g = `<line x1="${L}" y1="${y}" x2="${W - L}" y2="${y}" class="ln-lane"/>`;
  for (const t of ticks(x, evs, 34, mine).filter((t) => t.y % 10 === 0 || t.major))
    g += `<text x="${f1(t.px)}" y="44" class="ln-year${mine.has(t.y) ? ' ln-major' : ''}">${t.y}</text>`;
  for (const e of evs) {
    const here = e.ep === page;
    g += `<a href="${href(root, e)}" class="ln-ev${here ? ' here' : ''}"><title>${esc(evTitle(e))}</title>${marker(e, x(e.d), y, here ? 7 : 5)}</a>`;
  }
  return `<nav class="here band" aria-label="Le giornate di Parigi"><div class="wrap"><p><a href="${root}parigi.html#cronologia">Parigi, 1789–1968</a>: le giornate dell'atlante. In evidenza quelle di questo episodio.</p><div class="scroll"><svg viewBox="0 0 ${W} 50" role="img" aria-label="Le giornate di Parigi dal 1789 al 1968">${g}</svg></div></div></nav>`;
}

// ---------------------------------------------------------------- cronologia verticale di Parigi
const YEARS = (from: string, to: string) => {
  const a = yearOf(from);
  const b = yearOf(to);
  return a === b ? `${a}` : `${a}–${b}`;
};

/** Regimi a sinistra, una riga per giornata; svolte e guerre in grigio. */
export function chrono(root: string): string {
  type Row = { d: string; html: string };
  const evs = EVENTS.filter((e) => e.city === 'parigi');
  const rows: Row[] = [
    ...evs.map((e) => ({
      d: e.d,
      html: `<li class="ch-ev${e.right ? ' right' : ''}"><time datetime="${e.d}">${esc(e.when)}</time><svg viewBox="-12 -12 24 24" aria-hidden="true">${marker(e, 0, 0, 6)}</svg><a href="${href(root, e)}"><b>${esc(e.t)}</b> ${esc(e.note)}</a></li>`,
    })),
    ...CONTEXT.map((c) => ({
      d: c.d,
      html: `<li class="ch-ctx"><time datetime="${c.d}">${esc(c.when)}</time><span></span><p>${esc(c.t)}</p></li>`,
    })),
  ].sort((a, b) => a.d.localeCompare(b.d));
  // ogni riga va nel primo regime con from < data ≤ to: la caduta di un regime resta nel regime che cade
  const regOf = (d: string) => REGIMES.findIndex((r) => r.from < d && d <= r.to);
  const out = REGIMES.map((r, i) => {
    const inside = rows.filter((x) => regOf(x.d) === i);
    const n = inside.filter((x) => x.html.startsWith('<li class="ch-ev')).length;
    const who = r.who ? `<span class="who">${esc(r.who)}</span>` : '';
    const count = n ? `${n} ${n === 1 ? 'giornata' : 'giornate'}` : 'nessuna giornata';
    return `<section class="ch-reg ${r.form}${n ? '' : ' quiet'}"><header><b>${esc(r.t)}</b>${who}<span class="yrs">${YEARS(r.from, r.to)} · ${count}</span></header><ol>${inside.map((x) => x.html).join('')}</ol></section>`;
  });
  return `${legend()}<div class="chrono">${out.join('')}</div>`;
}

// ---------------------------------------------------------------- sintesi
const LABELS = ['Episodio', 'Chi aveva la forza decisiva', 'Esito', 'Insurrezione per scelta?'];

/** Tabella di sintesi, in ordine di tempo; city limita a una città. */
export function synthesis(city?: CityId): string {
  const evs = EVENTS.filter((e) => e.syn && (!city || e.city === city));
  const rows = evs.map((e) => {
    const s = e.syn as NonNullable<Ev['syn']>;
    const cells = [s.l, s.force, s.out, s.choice];
    return `<tr>${cells.map((c, i) => `<td data-l="${LABELS[i]}"${i === 3 && e.chosen ? ' class="y"' : ''}>${esc(c)}</td>`).join('')}</tr>`;
  });
  return `<div class="scroll"><table class="stack"><thead><tr>${LABELS.map((l) => `<th>${l}</th>`).join('')}</tr></thead><tbody>\n${rows.join('\n')}\n</tbody></table></div>`;
}
