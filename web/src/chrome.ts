/* Parti comuni delle pagine (testa, barra, precedente e successivo, piede, indici, cronologie).
   Sono stringhe HTML statiche: le inserisce vite.config.ts al posto dei segnaposto <!--pave:...-->,
   sia in sviluppo sia nella build, così la navigazione c'è anche senza JavaScript. */
import { chrono, lanes, strip, synthesis } from './chronology';
import { CITIES, type CityId } from './data/events';
import IMAGES from './data/images.gen.json';
import { bibliography } from './data/sources';
import { EPISODES, type Episode } from './episodes';
import { tourList } from './tour';

const SITE = 'Pavé';
const SITE_LONG = 'Pavé, atlante delle insurrezioni urbane';
const FONTS =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@400;600&family=Spectral:ital,wght@0,400;0,600;1,400&display=swap';

/** Le pagine dell'apparato: pagina, file, titolo nella sotto-navigazione. */
const APPARATO: readonly (readonly [string, string, string])[] = [
  ['fonti', 'fonti.html', 'Fonti'],
  ['metodo', 'metodo.html', 'Come è fatto'],
  ['verifica', 'verifica.html', 'Registri di verifica'],
];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const href = (root: string, e: Episode) => `${root}episodi/${e.file}.html`;

/** Font, icona, tema salvato (applicato prima del disegno) e transizioni tra le pagine. */
function head(root: string): string {
  return [
    `<link rel="icon" type="image/png" href="${root}mascotte/icona.png">`,
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    `<link rel="stylesheet" href="${FONTS}">`,
    "<script>try{var t=localStorage.getItem('pave-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>",
    // transizioni tra le pagine (@view-transition): una transizione saltata dal browser non è un errore
    "<script>addEventListener('unhandledrejection',function(e){var r=e.reason;if(r&&r.name==='AbortError'&&/^Transition was skipped/.test(r.message))e.preventDefault()})</script>",
  ].join('\n');
}

const MAP_ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 3.5 5.5 2l5 1.5 4-1.5v10.5l-4 1.5-5-1.5-4 1.5zM5.5 2v10.5M10.5 3.5V14"/></svg>';

/** Briciole degli episodi, «Europa › Parigi › 1830», con il pulsante «Carta»: a Parigi la pianta d'insieme
    con gli episodi come livelli, altrove la carta d'Europa. */
export function crumbs(page: string, root: string): string {
  const me = EPISODES.find((e) => e.id === page);
  if (!me) return '';
  const paris = me.city === 'parigi';
  const trail = paris
    ? `<a href="${root}index.html#citta">Europa</a><span aria-hidden="true">›</span><a href="${root}parigi.html">Parigi</a><span aria-hidden="true">›</span><span aria-current="page">${esc(me.nav)}</span>`
    : `<a href="${root}index.html#citta">Europa</a><span aria-hidden="true">›</span><span aria-current="page">${esc(me.nav)}</span>`;
  const map = `<a class="crumb-map" href="${root}${paris ? 'parigi.html#m0' : 'index.html#citta'}" title="${paris ? "La pianta d'insieme di Parigi, con gli episodi" : "La carta d'Europa, con le città"}">${MAP_ICON}<span>Carta</span></a>`;
  const note = paris ? `<span class="crumb-note">In evidenza le giornate di questo episodio.</span>` : '';
  return `<p class="crumbs"><span class="crumb-trail">${trail}</span>${note}${map}</p>`;
}

/** Barra in alto: nome del sito, Parigi e i suoi episodi, altre città, sintesi, idee, numeri e fonti, tema.
    Sotto la barra, negli episodi di Parigi, la striscia «sei qui» con tutte le giornate della città. */
export function top(page: string, root: string): string {
  const me = EPISODES.find((e) => e.id === page);
  const cur = (on: boolean) => (on ? ' aria-current="page"' : '');
  const link = (e: Episode) => `<a href="${href(root, e)}"${cur(e.id === page)}>${esc(e.nav)}</a>`;
  // nelle pagine di Parigi la barra elenca gli episodi del volume; altrove le città
  const inParis = page === 'parigi' || me?.city === 'parigi';
  const paris = EPISODES.filter((e) => e.city === 'parigi')
    .map(link)
    .join('');
  const cities = CITIES.filter((c) => c.id !== 'parigi')
    .map((c) => {
      const first = EPISODES.find((e) => e.city === c.id);
      return first ? `<a href="${href(root, first)}"${cur(me?.city === c.id)}>${esc(c.name)}</a>` : '';
    })
    .join('');
  const nav = inParis
    ? `<a class="grp" href="${root}parigi.html"${cur(page === 'parigi')}>Parigi</a>${paris}<a class="grp" href="${root}index.html#citta">Altre città</a>`
    : `<a href="${root}parigi.html">Parigi</a>${cities}<a href="${root}index.html#sintesi">Sintesi</a>`;
  return `<header class="top${inParis ? ' long' : ''}"><div class="topin">
<a class="brand" href="${root}index.html"${cur(page === 'home')}><img class="logo" src="${root}mascotte/icona.png" alt="" width="28" height="28">${SITE}<span class="tag"> · atlante delle insurrezioni urbane</span></a>
<nav class="eps" aria-label="${inParis ? 'Episodi di Parigi' : 'Città'}">${nav}<a href="${root}idee.html"${cur(page === 'idee')}>Idee</a><a href="${root}numeri.html"${cur(page === 'numeri')}>Numeri</a><a href="${root}fonti.html"${cur(APPARATO.some((a) => a[0] === page))}>Fonti</a></nav>
<button type="button" class="srch-btn" data-search hidden aria-label="Cerca (/)" title="Cerca (/)"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.4 10.4 14 14"/></svg></button><button type="button" class="theme" data-theme-toggle aria-label="Tema"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 1 0 12z"/></svg></button>
</div></header>${me?.city === 'parigi' ? strip(page, root, crumbs(page, root)) : me ? `<nav class="crumbs-band band" aria-label="Sei qui"><div class="wrap">${crumbs(page, root)}</div></nav>` : ''}`;
}

/** Episodio precedente e successivo: a Parigi nell'ordine del volume, altrove tra le altre città.
    Ai due capi si torna al volume di Parigi o alla home. */
export function pager(page: string, root: string): string {
  const me = EPISODES.find((e) => e.id === page);
  if (!me) return '';
  const paris = me.city === 'parigi';
  const list = EPISODES.filter((e) => (e.city === 'parigi') === paris);
  const i = list.indexOf(me);
  const home = paris
    ? `<a class="CLS" href="${root}parigi.html"><small>WHAT</small>Parigi in armi: cronologia e indice</a>`
    : `<a class="CLS" href="${root}index.html#citta"><small>WHAT</small>Tutte le città</a>`;
  const card = (e: Episode | undefined, cls: string, what: string) =>
    e
      ? `<a class="${cls}" href="${href(root, e)}"><small>${what}</small><span class="date">${esc(e.date)}</span>${esc(e.title)}</a>`
      : home.replace('CLS', cls).replace('WHAT', what);
  return `<nav class="pager band" aria-label="Altri episodi"><div class="wrap">${card(list[i - 1], 'prev', 'Precedente')}${card(list[i + 1], 'next', 'Successivo')}</div></nav>`;
}

/** Sotto-navigazione delle pagine dell'apparato, più i dati scaricabili. */
function apparato(page: string, root: string): string {
  const a = APPARATO.map(
    ([id, f, t]) => `<a href="${root}${f}"${id === page ? ' aria-current="page"' : ''}>${t}</a>`,
  ).join('');
  return `<nav class="apnav" aria-label="Apparato">${a}<a href="${root}metodo.html#dati">Dati scaricabili</a></nav>`;
}

/** Piede comune. */
function foot(root: string): string {
  return `<footer class="site band"><div class="wrap"><p><b>${SITE_LONG}.</b> <a href="${root}percorso.html">Il percorso: le tre regole in dodici tappe</a>. Volume I: <a href="${root}parigi.html">Parigi in armi, 1789–1968</a>; altre città: Berlino, Vienna e Milano nel 1848, Dublino nel 1916, Pietrogrado nel 1917, Berlino nel 1919, Barcellona nel 1936, Napoli nel 1943, Varsavia nel 1944. <a href="${root}idee.html">Le idee dell'insurrezione</a> · <a href="${root}idee.html#glossario">Glossario</a> · <a href="${root}numeri.html">I numeri</a> · <a href="${root}epilogo.html">Dopo il '68</a> · <a href="${root}fonti.html">Fonti, cartografia e licenze</a> · <a href="${root}metodo.html">Come è fatto</a> · <a href="${root}verifica.html">Registri di verifica</a> · <a href="${root}metodo.html#dati">Dati</a><span data-keys hidden> · <a href="#">Scorciatoie da tastiera</a></span><span data-guida hidden> · <a href="#">Riaccendi Pavé, la guida</a></span>. Testi e tavole CC BY-SA 4.0, codice MIT.</p></div></footer>`;
}

const card = (root: string, e: Episode) =>
  `<li><a href="${href(root, e)}"><span class="date">${esc(e.date)}</span><b>${esc(e.title)}</b></a></li>`;

/** Indice degli episodi di Parigi (pagina del volume). */
function index(root: string): string {
  const cards = EPISODES.filter((e) => e.city === 'parigi')
    .map((e) => card(root, e))
    .join('\n');
  return `<section class="band idx" id="episodi"><div class="wrap">
<h2>Gli episodi</h2>
<ol class="cards">
${cards}
</ol>
</div></section>`;
}

/** Le città dell'atlante (home): Parigi con il suo volume, le altre con i loro episodi. */
function cities(root: string): string {
  const n = EPISODES.filter((e) => e.city === 'parigi').length;
  const parigi = `<li class="vol"><a href="${root}parigi.html"><span class="date">1789–1968 · ${n} episodi</span><b>Parigi in armi</b><span class="sub">Volume I: due secoli di insurrezioni nella stessa città, dalla Bastiglia al maggio '68.</span></a></li>`;
  const others = CITIES.filter((c) => c.id !== 'parigi')
    .flatMap((c) => EPISODES.filter((e) => e.city === (c.id as CityId)))
    .map((e) => card(root, e))
    .join('\n');
  return `<ol class="cards cities">\n${parigi}\n${others}\n</ol>`;
}

/** Dati scaricabili (metodo.html): le GeoJSON delle tavole, episodio per episodio. */
function data(root: string): string {
  const a = (id: string) => `<a href="${root}dati/tavole/${id}.geojson" download>${id}</a>`;
  const rows = [
    `<tr><td>Home e volume di Parigi</td><td>${a('meuropa')} ${a('m0')}</td></tr>`,
    ...EPISODES.filter((e) => e.maps.length).map(
      (e) => `<tr><td>${esc(e.date)}, ${esc(e.title)}</td><td>${e.maps.map(a).join(' ')}</td></tr>`,
    ),
    `<tr><td>Dopo il '68: cinque piazze, 1974–2014</td><td>${a('mepilogo')}</td></tr>`,
  ];
  return `<table class="dati"><thead><tr><th>Episodio</th><th>Tavole</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

/** Sostituisce i segnaposto di una pagina; page e root vengono da <body data-page> e <html data-root>. */
/** L'immagine dell'apertura degli episodi (header.hero[data-img]) già nell'HTML, così il browser la chiede
    insieme alla pagina: subito la miniatura, leggera; l'immagine grande la mette page/gallery.ts quando è arrivata. */
export function heroes(html: string, root: string): string {
  return html.replace(/<header class="hero"([^>]*)>/g, (tag, attrs: string) => {
    const id = /data-img="([^"]+)"/.exec(attrs)?.[1];
    const pos = /data-pos="([^"]+)"/.exec(attrs)?.[1];
    const i = (IMAGES as { id: string; cap: string; th: string; w: number; h: number }[]).find((x) => x.id === id);
    if (!i) return tag;
    const style = pos ? ` style="object-position:${esc(pos)}"` : '';
    return `${tag}<button type="button" class="hero-ph" aria-label="${esc(`Ingrandisci l'immagine: ${i.cap}`)}"><img src="${root}${i.th}" width="${i.w}" height="${i.h}" alt="" fetchpriority="high"${style}></button>`;
  });
}

export function fill(html: string): string {
  const page = /<body[^>]*data-page="([^"]+)"/.exec(html)?.[1] ?? '';
  const root = /<html[^>]*data-root="([^"]*)"/.exec(html)?.[1] ?? './';
  return heroes(html, root)
    .replace('<!--pave:head-->', head(root))
    .replace('<!--pave:top-->', top(page, root))
    .replace('<!--pave:pager-->', pager(page, root))
    .replace('<!--pave:index-->', index(root))
    .replace('<!--pave:cities-->', cities(root))
    .replace('<!--pave:lanes-->', lanes(root))
    .replace('<!--pave:chrono-->', chrono(root))
    .replace('<!--pave:syn:parigi-->', synthesis('parigi'))
    .replace('<!--pave:syn-->', synthesis())
    .replace('<!--pave:apparato-->', apparato(page, root))
    .replace('<!--pave:dati-->', data(root))
    .replace('<!--pave:fonti-->', bibliography())
    .replace('<!--pave:tour-->', () => tourList(root))
    .replace('<!--pave:foot-->', foot(root));
}
