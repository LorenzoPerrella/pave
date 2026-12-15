/* Ricerca nel sito, tutta nel browser (funziona anche da file://): episodi, giornate, voci delle chiavi delle
   tavole, luoghi, persone, parole del glossario e pagine generali. L'indice si costruisce la prima volta che
   si apre la ricerca, dai dati già nel bundle. Si apre con il pulsante della barra o con «/». */
import type { Item, MapDef } from '../atlas/types';
import { EVENTS } from '../data/events';
import { GLOSSARY } from '../data/glossary';
import { MAPS } from '../data/maps';
import { PEOPLE } from '../data/people';
import { PLACES } from '../data/places';
import { EPISODES } from '../episodes';
import { searchEmpty } from './guide';
import { root } from './root';

export interface Entry {
  /** tipo, come etichetta */
  k: Kind;
  t: string;
  /** sottotitolo */
  s: string;
  /** testo in cui cercare oltre al titolo (e da cui prendere l'estratto) */
  x: string;
  /** link relativo alla radice del sito */
  h: string;
}

export type Kind = 'Episodio' | 'Pagina' | 'Giornata' | 'Persona' | 'Parola' | 'Luogo' | 'Tavola';
const BOOST: Readonly<Record<Kind, number>> = {
  Episodio: 3,
  Pagina: 2,
  Giornata: 2,
  Persona: 2,
  Parola: 2,
  Luogo: 1,
  Tavola: 0,
};

const PAGES: readonly (readonly [string, string, string])[] = [
  ['index.html', 'Pavé: le città', 'Le tre domande, la carta d’Europa, le corsie del tempo, la sintesi'],
  ['parigi.html', 'Parigi in armi, 1789–1968', 'Il volume I: pianta d’insieme, cronologia, indice degli episodi'],
  ['percorso.html', 'Il percorso: le tre regole in dodici tappe', 'Dodici tavole aperte alla fase giusta'],
  [
    'idee.html',
    'Le idee dell’insurrezione',
    'Bugeaud, Haussmann, Blanqui, Engels, Lenin, Trockij, Gramsci; glossario; chi è chi',
  ],
  ['numeri.html', 'I numeri', 'Come si decide e chi vince, quanti morti, la larghezza delle vie'],
  ['epilogo.html', 'Dopo il ’68: la regola regge?', 'Lisbona 1974, Bucarest e Pechino 1989, Il Cairo 2011, Kiev 2014'],
  ['fonti.html', 'Fonti, cartografia e licenze', 'Bibliografia, piante d’epoca, crediti'],
  ['metodo.html', 'Come è fatto', 'Fondi, piante, simboli, controlli, limiti, dati scaricabili'],
  ['verifica.html', 'Registri di verifica', 'Ogni affermazione con le sue fonti'],
];

/** Pagina che contiene la tavola. */
function mapPage(map: string): string | null {
  if (map === 'meuropa') return 'index.html';
  if (map === 'm0') return 'parigi.html';
  if (map === 'mepilogo') return 'epilogo.html';
  const e = EPISODES.find((x) => x.maps.includes(map));
  return e ? `episodi/${e.file}.html` : null;
}

const phaseIds = (m: MapDef) => (m.phases ?? []).map((p) => (typeof p === 'string' ? p : p.id));

/** Tutte le voci dell'indice, nell'ordine in cui le pagine le presentano. */
export function buildIndex(): Entry[] {
  const out: Entry[] = [];
  for (const [h, t, s] of PAGES) out.push({ k: 'Pagina', t, s, x: '', h });
  for (const e of EPISODES)
    out.push({ k: 'Episodio', t: e.title, s: e.date, x: `${e.nav} ${e.city}`, h: `episodi/${e.file}.html` });
  for (const v of EVENTS) {
    const e = EPISODES.find((x) => x.id === v.ep);
    if (e) out.push({ k: 'Giornata', t: `${v.t}, ${v.when}`, s: e.nav, x: v.note, h: `episodi/${e.file}.html` });
  }
  for (const p of PEOPLE) out.push({ k: 'Persona', t: p.n, s: 'Chi è chi', x: p.d, h: `idee.html#p-${p.id}` });
  for (const g of GLOSSARY) out.push({ k: 'Parola', t: g.t, s: 'Glossario', x: g.d, h: `idee.html#g-${g.id}` });
  // luoghi: la prima tavola che li nomina, nell'ordine degli episodi
  const seen = new Set<string>();
  const order = ['meuropa', 'm0', ...EPISODES.flatMap((e) => e.maps), 'mepilogo'];
  for (const id of order) {
    const m = MAPS[id];
    const page = mapPage(id);
    if (!m || !page) continue;
    const ep = EPISODES.find((x) => x.maps.includes(id));
    const keys = [...(m.lm ?? []), ...m.it.flatMap((i: Item) => ('at' in i && i.at ? [i.at] : []))];
    for (const key of keys) {
      const p = PLACES[key as keyof typeof PLACES];
      if (!p || seen.has(key)) continue;
      seen.add(key);
      out.push({ k: 'Luogo', t: p[2], s: ep ? ep.nav : 'Carta', x: '', h: `${page}#${id}` });
    }
    // voci delle chiavi, con la fase in cui compaiono
    const ph = phaseIds(m);
    for (const i of m.it) {
      if (!i.x) continue;
      const j = i.ph ? ph.indexOf(i.ph) : -1;
      const where = ep ? ep.nav : page === 'epilogo.html' ? 'Dopo il ’68' : 'Carta';
      out.push({
        k: 'Tavola',
        t: i.x.length > 96 ? `${i.x.slice(0, 92).replace(/\s+\S*$/, '')} …` : i.x,
        s: `${where} · ${id}${i.n ? ` n. ${i.n}` : ''}`,
        x: i.x,
        h: `${page}#${id}${j >= 0 ? `/${j + 1}` : ''}`,
      });
    }
  }
  return out;
}

/** Minuscole, senza accenti e senza apostrofi tipografici: «Hôtel» e «hotel» si trovano a vicenda. */
export const norm = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’`]/g, "'").toLowerCase();

export interface Hit {
  e: Entry;
  score: number;
}

/** Le voci che contengono tutte le parole della domanda, le più pertinenti prima. */
export function search(index: readonly Entry[], q: string, limit = 40): Hit[] {
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hits: Hit[] = [];
  for (const e of index) {
    const t = norm(e.t);
    const all = `${t} ${norm(e.s)} ${norm(e.x)}`;
    let score = BOOST[e.k];
    let ok = true;
    for (const w of words) {
      if (!all.includes(w)) {
        ok = false;
        break;
      }
      if (t.includes(w)) {
        // parola intera, inizio di parola, dentro una parola
        const re = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (new RegExp(`(^|[^a-z0-9])${re}($|[^a-z0-9])`).test(t)) score += 8;
        else if (new RegExp(`(^|[^a-z0-9])${re}`).test(t)) score += 6;
        else score += 4;
      } else score += 1;
    }
    // a parità, il titolo in cui la domanda pesa di più: «Auguste Blanqui» prima di una giornata che lo nomina
    if (ok && words.every((w) => t.includes(w))) score += 4 * Math.min(1, words.join(' ').length / t.length);
    if (ok) hits.push({ e, score });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Il testo con le parole trovate in evidenza; per i testi lunghi, solo un estratto intorno alla prima. */
function mark(s: string, words: readonly string[], cut = 0): string {
  let text = s;
  if (cut && s.length > cut) {
    const i = Math.max(
      0,
      ...words
        .map((w) => norm(s).indexOf(w))
        .filter((i) => i >= 0)
        .slice(0, 1),
    );
    const a = Math.max(0, i - cut / 3);
    text = `${a > 0 ? '… ' : ''}${s.slice(a, a + cut)}${a + cut < s.length ? ' …' : ''}`;
  }
  const n = norm(text);
  const on = new Array<boolean>(text.length).fill(false);
  // in evidenza le parole che cominciano così; dentro le parole solo se non c'è altro («de» non accende «Bedeau»)
  const isStart = (i: number) => i === 0 || !/[a-z0-9]/.test(n[i - 1] as string);
  for (const w of words) {
    const at: number[] = [];
    for (let i = n.indexOf(w); i >= 0; i = n.indexOf(w, i + 1)) at.push(i);
    const starts = at.filter(isStart);
    for (const i of starts.length ? starts : at) on.fill(true, i, i + w.length);
  }
  let out = '';
  for (let i = 0; i < text.length; i++) {
    if (on[i] && !on[i - 1]) out += '<mark>';
    out += esc(text[i] as string);
    if (on[i] && !on[i + 1]) out += '</mark>';
  }
  return out;
}

let index: Entry[] | null = null;

export function initSearch(): void {
  const btn = document.querySelector<HTMLButtonElement>('[data-search]');
  if (!btn) return;
  btn.hidden = false;
  const dlg = document.createElement('dialog');
  dlg.className = 'srch';
  dlg.setAttribute('aria-label', 'Cerca nell’atlante');
  dlg.innerHTML = `<form method="dialog" class="srch-head"><input type="search" placeholder="Cerca luoghi, persone, giornate, parole…" aria-label="Cerca" autocomplete="off" spellcheck="false"><button type="submit" class="srch-x" aria-label="Chiudi">×</button></form><p class="srch-n" aria-live="polite"></p><ol class="srch-res"></ol>`;
  document.body.append(dlg);
  const input = dlg.querySelector('input') as HTMLInputElement;
  const list = dlg.querySelector('.srch-res') as HTMLOListElement;
  const count = dlg.querySelector('.srch-n') as HTMLParagraphElement;
  const r = root();

  const run = () => {
    index ??= buildIndex();
    const q = input.value.trim();
    const words = norm(q).split(/\s+/).filter(Boolean);
    const hits = search(index, q);
    count.textContent = q
      ? hits.length
        ? `${hits.length}${hits.length === 40 ? '+' : ''} risultati`
        : 'Nessun risultato'
      : '';
    if (q && !hits.length) {
      // la guida, se è accesa, propone una parola che c'è di sicuro
      list.innerHTML = '';
      void searchEmpty().then((h) => {
        if (input.value.trim() === q && h) list.innerHTML = `<li class="srch-none">${h}</li>`;
      });
      return;
    }
    list.innerHTML = hits
      .map(
        ({ e }) =>
          `<li><a href="${r}${e.h}"><span class="srch-k">${e.k}</span><b>${mark(e.t, words)}</b><span class="srch-s">${esc(e.s)}</span>${e.k !== 'Tavola' && e.x && words.some((w) => !norm(e.t).includes(w)) ? `<span class="srch-x2">${mark(e.x, words, 140)}</span>` : ''}</a></li>`,
      )
      .join('');
  };
  input.addEventListener('input', run);
  const open = () => {
    if (dlg.open) return;
    dlg.showModal();
    input.select();
    if (input.value) run();
  };
  btn.addEventListener('click', open);
  // frecce tra i risultati; un clic su un link della stessa pagina chiude la ricerca
  dlg.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const links = [...list.querySelectorAll<HTMLAnchorElement>('a')];
    if (!links.length) return;
    e.preventDefault();
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    const j = e.key === 'ArrowDown' ? Math.min(links.length - 1, i + 1) : i - 1;
    if (j < 0) input.focus();
    else links[j]?.focus();
  });
  list.addEventListener('click', (e) => {
    const tg = e.target as HTMLElement;
    const t = tg.closest<HTMLElement>('[data-try]');
    if (t) {
      input.value = t.dataset.try ?? '';
      input.focus();
      run();
    } else if (tg.closest('a')) dlg.close();
  });
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  addEventListener('keydown', (e) => {
    const tg = e.target as HTMLElement;
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (tg.closest('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    open();
  });
}
