/* Glossario e «Chi è chi» nelle pagine (in build, come chrome.ts).

   - glossLinks: negli episodi la prima occorrenza di ogni voce (data/glossary.ts, data/people.ts) diventa un link
     alla sua definizione in idee.html, con data-g: il browser apre la scheda (page/notes.ts). Solo nel testo dei
     paragrafi e degli elenchi dentro <main>, mai nei titoli, nei link, nelle citazioni, nelle didascalie e nelle
     tavole; le parole ambigue solo negli episodi elencati in only.
   - glossaryHTML, peopleHTML: gli elenchi di idee.html, con gli episodi in cui la voce è collegata. */
import { GLOSSARY } from './data/glossary';
import { PEOPLE } from './data/people';
import { EPISODES } from './episodes';

export interface Entry {
  /** g: glossario, p: persone; la chiave della voce è kind:id */
  kind: 'g' | 'p';
  id: string;
  /** titolo della voce */
  t: string;
  /** forme da cercare nel testo, con le maiuscole */
  forms: readonly string[];
  only?: readonly string[];
  d: string;
}

export const ENTRIES: readonly Entry[] = [
  ...GLOSSARY.map((g): Entry => ({ kind: 'g', id: g.id, t: g.t, forms: g.m ?? [g.t], only: g.only, d: g.d })),
  ...PEOPLE.map((p): Entry => ({ kind: 'p', id: p.id, t: p.n, forms: p.m ?? [p.n], only: p.only, d: p.d })),
];

export const key = (e: Entry) => `${e.kind}:${e.id}`;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Elementi dentro cui non si collega niente. */
const SKIP = new Set([
  'a',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'sup',
  'blockquote',
  'figure',
  'figcaption',
  'script',
  'style',
  'nav',
  'header',
  'footer',
  'svg',
  'button',
  'table',
  'aside',
]);
/** Elementi il cui testo si collega. */
const TEXT = new Set(['p', 'li']);

/** Le forme di tutte le voci ammesse in una pagina, dalla più lunga: a parità di posizione vince la più lunga. */
function patterns(page: string): { e: Entry; re: RegExp }[] {
  return ENTRIES.filter((e) => e.only == null || e.only.includes(page))
    .flatMap((e) => e.forms.map((f) => ({ e, f })))
    .sort((a, b) => b.f.length - a.f.length)
    .map(({ e, f }) => ({ e, re: new RegExp(`(?<![\\p{L}\\p{N}])${reEsc(f)}(?![\\p{L}\\p{N}])`, 'u') }));
}

/** Collega le voci in un pezzo di testo; used: le chiavi già collegate nella pagina. */
function linkText(text: string, pats: readonly { e: Entry; re: RegExp }[], used: Set<string>, root: string): string {
  let out = '';
  let rest = text;
  for (;;) {
    let best: { e: Entry; i: number; n: number } | null = null;
    for (const { e, re } of pats) {
      if (used.has(key(e))) continue;
      const m = re.exec(rest);
      if (m && (best == null || m.index < best.i)) best = { e, i: m.index, n: m[0].length };
    }
    if (best == null) return out + rest;
    const { e, i, n } = best;
    used.add(key(e));
    const href = `${root}idee.html#${e.kind}-${e.id}`;
    out += `${rest.slice(0, i)}<a class="gl" href="${href}" data-g="${key(e)}">${rest.slice(i, i + n)}</a>`;
    rest = rest.slice(i + n);
  }
}

/** I link del glossario in una pagina; used, se c'è, raccoglie le chiavi collegate. Solo negli episodi. */
export function glossLinks(html: string, used: Set<string> = new Set()): string {
  const page = /<body[^>]*data-page="([^"]+)"/.exec(html)?.[1] ?? '';
  if (!EPISODES.some((e) => e.id === page)) return html;
  const root = /<html[^>]*data-root="([^"]*)"/.exec(html)?.[1] ?? './';
  const a = html.indexOf('<main');
  const b = html.lastIndexOf('</main>');
  if (a < 0 || b < a) return html;
  const pats = patterns(page);
  const depth: Record<string, number> = {};
  const inside = (set: Set<string>) => [...set].some((t) => (depth[t] ?? 0) > 0);
  // il testo della pagina a pezzi: tag e testo tra i tag
  const body = html
    .slice(a, b)
    .replace(/(<[^>]*>)|([^<]+)/g, (_, tag: string | undefined, text: string | undefined) => {
      if (tag != null) {
        const m = /^<(\/?)([a-zA-Z][a-zA-Z0-9]*)/.exec(tag);
        if (m && !tag.endsWith('/>')) {
          const name = (m[2] as string).toLowerCase();
          if (m[1]) depth[name] = Math.max(0, (depth[name] ?? 0) - 1);
          else depth[name] = (depth[name] ?? 0) + 1;
        }
        return tag;
      }
      const t = text ?? '';
      return inside(TEXT) && !inside(SKIP) ? linkText(t, pats, used, root) : t;
    });
  return html.slice(0, a) + body + html.slice(b);
}

/** Le voci collegate in ogni episodio: chiave → id degli episodi, nell'ordine dell'atlante. */
export function uses(pages: Readonly<Record<string, string>>): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const ep of EPISODES) {
    const html = pages[ep.id];
    if (html == null) continue;
    const used = new Set<string>();
    glossLinks(html, used);
    for (const k of used) out.set(k, [...(out.get(k) ?? []), ep.id]);
  }
  return out;
}

function list(kind: 'g' | 'p', where: ReadonlyMap<string, readonly string[]>, root: string): string {
  const items = ENTRIES.filter((e) => e.kind === kind);
  const sorted = kind === 'g' ? [...items].sort((x, y) => x.t.localeCompare(y.t, 'it')) : items;
  const dl = sorted.map((e) => {
    const eps = (where.get(key(e)) ?? [])
      .map((id) => EPISODES.find((x) => x.id === id))
      .filter((x) => x != null)
      .map((x) => `<a href="${root}episodi/${x.file}.html">${esc(x.nav)}</a>`);
    const seen = eps.length ? ` <span class="gin">Negli episodi: ${eps.join(', ')}.</span>` : '';
    return `<dt id="${kind}-${e.id}">${esc(e.t)}</dt><dd>${esc(e.d)}${seen}</dd>`;
  });
  return `<dl class="gloss">${dl.join('')}</dl>`;
}

/** Il glossario di idee.html, in ordine alfabetico. */
export function glossaryHTML(where: ReadonlyMap<string, readonly string[]>, root: string): string {
  return list('g', where, root);
}

/** «Chi è chi» di idee.html, nell'ordine di data/people.ts (per episodi). */
export function peopleHTML(where: ReadonlyMap<string, readonly string[]>, root: string): string {
  return list('p', where, root);
}
