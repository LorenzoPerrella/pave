/* Parti comuni delle pagine (testa, barra, precedente e successivo, piede, indice della home).
   Sono stringhe HTML statiche: le inserisce vite.config.ts al posto dei segnaposto <!--pave:...-->,
   sia in sviluppo sia nella build, così la navigazione c'è anche senza JavaScript. */
import { EPISODES, type Episode } from './episodes';

export const SITE = 'Pavé';
export const SITE_LONG = 'Pavé, atlante delle insurrezioni urbane';
const FONTS =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@400;600&family=Spectral:ital,wght@0,400;0,600;1,400&display=swap';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const href = (root: string, e: Episode) => `${root}episodi/${e.file}.html`;

/** Font e tema salvato, applicato prima del disegno. */
export function head(): string {
  return [
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    `<link rel="stylesheet" href="${FONTS}">`,
    "<script>try{var t=localStorage.getItem('pave-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>",
  ].join('\n');
}

/** Barra in alto: nome del sito, episodi, altre città, sintesi e fonti, tema. */
export function top(page: string, root: string): string {
  const link = (e: Episode) =>
    `<a href="${href(root, e)}"${e.id === page ? ' aria-current="page"' : ''}>${esc(e.nav)}</a>`;
  const paris = EPISODES.filter((e) => e.group === 'parigi')
    .map(link)
    .join('');
  const cities = EPISODES.filter((e) => e.group === 'citta')
    .map(link)
    .join('');
  const cur = (p: string) => (p === page ? ' aria-current="page"' : '');
  return `<header class="top"><div class="topin">
<a class="brand" href="${root}index.html"${cur('home')}>${SITE}<span class="tag"> · atlante delle insurrezioni urbane</span></a>
<nav class="eps" aria-label="Episodi"><span class="grp">Parigi</span>${paris}<span class="grp">Altre città</span>${cities}<a href="${root}index.html#sintesi">Sintesi</a><a href="${root}fonti.html"${cur('fonti')}>Fonti</a></nav>
<button type="button" class="theme" data-theme-toggle aria-label="Tema"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 1 0 12z"/></svg></button>
</div></header>`;
}

/** Episodio precedente e successivo, nell'ordine di EPISODES. */
export function pager(page: string, root: string): string {
  const i = EPISODES.findIndex((e) => e.id === page);
  if (i < 0) return '';
  const card = (e: Episode | undefined, cls: string, what: string) =>
    e
      ? `<a class="${cls}" href="${href(root, e)}"><small>${what}</small><span class="date">${esc(e.date)}</span>${esc(e.title)}</a>`
      : `<a class="${cls}" href="${root}index.html"><small>${what}</small>Indice degli episodi</a>`;
  return `<nav class="pager band" aria-label="Altri episodi"><div class="wrap">${card(EPISODES[i - 1], 'prev', 'Precedente')}${card(EPISODES[i + 1], 'next', 'Successivo')}</div></nav>`;
}

/** Piede comune. */
export function foot(root: string): string {
  return `<footer class="site band"><div class="wrap"><p><b>${SITE_LONG}.</b> Volume I: Parigi in armi, 1789–1968, con Berlino, Vienna e Milano nel 1848. <a href="${root}fonti.html">Fonti, cartografia e licenze</a>.</p></div></footer>`;
}

/** Indice degli episodi per la home. */
export function index(root: string): string {
  const cards = (g: Episode['group']) =>
    EPISODES.filter((e) => e.group === g)
      .map(
        (e) => `<li><a href="${href(root, e)}"><span class="date">${esc(e.date)}</span><b>${esc(e.title)}</b></a></li>`,
      )
      .join('\n');
  return `<section class="band idx" id="episodi"><div class="wrap">
<h2>Gli episodi</h2>
<ol class="cards">
${cards('parigi')}
</ol>
<h3 class="grp">Altre città</h3>
<ol class="cards">
${cards('citta')}
</ol>
</div></section>`;
}

/** Sostituisce i segnaposto di una pagina; page e root vengono da <body data-page> e <html data-root>. */
export function fill(html: string): string {
  const page = /<body[^>]*data-page="([^"]+)"/.exec(html)?.[1] ?? '';
  const root = /<html[^>]*data-root="([^"]*)"/.exec(html)?.[1] ?? './';
  return html
    .replace('<!--pave:head-->', head())
    .replace('<!--pave:top-->', top(page, root))
    .replace('<!--pave:pager-->', pager(page, root))
    .replace('<!--pave:index-->', index(root))
    .replace('<!--pave:foot-->', foot(root));
}
