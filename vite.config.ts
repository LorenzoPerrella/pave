/* Build di Pavé.
   Sviluppo (npm run dev): Vite serve web/ con i moduli ES e i fondi in JSON.
   Build (npm run build): un solo bundle IIFE (assets/pave.js) e un CSS, pagine HTML statiche con
   percorsi relativi, fondi come data/base/<id>.js. Niente moduli ES e niente fetch: dist/ si apre anche
   con doppio clic (file://) e si può pubblicare così com'è su GitHub Pages. */
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { deaths, matrix, streets } from './web/src/analysis';
import { fill as fillChrome } from './web/src/chrome';
import { dataFiles } from './web/src/data/export';
import { glossaryHTML, glossLinks, peopleHTML, uses } from './web/src/gloss';
import { type Mini, minimap, simplify } from './web/src/minimap';
import { keyNotes, textNotes } from './web/src/notes';
import { verifica } from './web/src/verifica';

const WEB = resolve(import.meta.dirname, 'web');
const OUT = resolve(import.meta.dirname, 'dist');
const ENTRY = '<script type="module" src="/src/main.ts"></script>';
/** Pagine della build (debug.html resta solo in sviluppo: usa i raster di web/debug/). */
const PAGES = [
  'index.html',
  'parigi.html',
  'fonti.html',
  'metodo.html',
  'verifica.html',
  'idee.html',
  'numeri.html',
  'epilogo.html',
  'percorso.html',
  'prova.html',
  'pilota.html',
  'trailer.html',
  ...readdirSync(join(WEB, 'episodi'))
    .filter((f) => f.endsWith('.html'))
    .map((f) => `episodi/${f}`),
];

const DOCS = resolve(import.meta.dirname, 'docs', 'verifica');

/** I registri di verifica: nome del file senza .md → testo. Si rileggono a ogni richiesta. */
function registers(): Record<string, string> {
  return Object.fromEntries(
    readdirSync(DOCS)
      .filter((f) => f.endsWith('.md'))
      .map((f) => [f.slice(0, -3), readFileSync(join(DOCS, f), 'utf8')]),
  );
}

/** Le pagine degli episodi, per id (data-page): servono al glossario per dire dove compare ogni voce. */
function episodePages(): Record<string, string> {
  return Object.fromEntries(
    readdirSync(join(WEB, 'episodi'))
      .filter((f) => f.endsWith('.html'))
      .map((f) => {
        const h = readFileSync(join(WEB, 'episodi', f), 'utf8');
        return [/<body[^>]*data-page="([^"]+)"/.exec(h)?.[1] ?? f, h];
      }),
  );
}

/** Glossario e «Chi è chi» di idee.html, con gli episodi in cui ogni voce è collegata. */
function glossary(html: string): string {
  if (!html.includes('<!--pave:glossario-->') && !html.includes('<!--pave:persone-->')) return html;
  const root = /<html[^>]*data-root="([^"]*)"/.exec(html)?.[1] ?? './';
  const where = uses(episodePages());
  return html
    .replace('<!--pave:glossario-->', () => glossaryHTML(where, root))
    .replace('<!--pave:persone-->', () => peopleHTML(where, root));
}

/** Le figure di numeri.html (analysis.ts). */
function figures(html: string): string {
  if (!html.includes('<!--pave:numeri:')) return html;
  const root = /<html[^>]*data-root="([^"]*)"/.exec(html)?.[1] ?? './';
  return html
    .replace('<!--pave:numeri:matrice-->', () => matrix(root))
    .replace('<!--pave:numeri:morti-->', () => deaths(root))
    .replace('<!--pave:numeri:vie-->', () => streets());
}

let miniBase: Mini | null = null;

/** Mini-carta in testa agli episodi (minimap.ts), dal fondo della carta d'Europa: si calcola una volta sola. */
function mini(html: string): string {
  const page = /<body[^>]*data-page="([^"]+)"/.exec(html)?.[1] ?? '';
  const root = /<html[^>]*data-root="([^"]*)"/.exec(html)?.[1] ?? './';
  // in testa alla sezione, o dentro l'apertura con l'immagine (header.hero, dopo l'immagine: chrome.ts heroes)
  const at =
    /(<section class="band ep" id="[^"]+"><header class="hero"[^>]*>(?:<button type="button" class="hero-ph".*?<\/button>)?|<section class="band ep" id="[^"]+"><div class="wrap">)/;
  if (!at.test(html)) return html;
  if (!miniBase) {
    const B = JSON.parse(readFileSync(join(WEB, 'public', 'data', 'base', 'meuropa.json'), 'utf8'));
    miniBase = { d: simplify(B.L.water, B.v, 30000, 160000), v: B.v, c: B.c };
  }
  const m = minimap(page, root, miniBase);
  return html.replace(at, `$1${m}`);
}

/** Segnaposto comuni (chrome.ts), link del glossario (gloss.ts), note con le fonti nel testo e registri di
    verifica (notes.ts, verifica.ts). */
function fill(html: string): string {
  const reg = registers();
  return textNotes(figures(glossary(glossLinks(mini(fillChrome(html))))), reg).replace('<!--pave:verifica-->', () =>
    verifica(reg),
  );
}

/** Le note della chiave delle tavole, dai registri: import NOTES from 'virtual:pave-notes'. */
const notesModule: Plugin = {
  name: 'pave-notes',
  resolveId: (id) => (id === 'virtual:pave-notes' ? '\0pave-notes' : undefined),
  load: (id) => (id === '\0pave-notes' ? `export default ${JSON.stringify(keyNotes(registers()))};` : undefined),
};

/** In sviluppo: segnaposto <!--pave:...--> riempiti a ogni richiesta; dati scaricabili generati al volo. */
const devPages: Plugin = {
  name: 'pave-pages-dev',
  apply: 'serve',
  transformIndexHtml: { order: 'pre', handler: (html) => fill(html) },
  configureServer(server) {
    server.middlewares.use('/dati/', (req, res, next) => {
      const f = dataFiles()[decodeURIComponent((req.url ?? '').replace(/^\//, '').split('?')[0] ?? '')];
      if (f == null) return next();
      res.setHeader('Content-Type', MIME[(req.url ?? '').split('.').pop() ?? ''] ?? 'text/plain; charset=utf-8');
      res.end(f);
    });
  },
};

const MIME: Record<string, string> = {
  json: 'application/json; charset=utf-8',
  geojson: 'application/geo+json; charset=utf-8',
  csv: 'text/csv; charset=utf-8',
  txt: 'text/plain; charset=utf-8',
};

/** Nella build: pagine statiche con il bundle classico e fondi come script. */
const buildPages: Plugin = {
  name: 'pave-pages-build',
  apply: 'build',
  closeBundle() {
    for (const p of PAGES) {
      const html = fill(readFileSync(join(WEB, p), 'utf8'));
      const root = /<html[^>]*data-root="([^"]*)"/.exec(html)?.[1] ?? './';
      if (!html.includes(ENTRY)) throw new Error(`${p}: manca ${ENTRY}`);
      const tags = `<link rel="stylesheet" href="${root}assets/pave.css">\n<script defer src="${root}assets/pave.js"></script>`;
      mkdirSync(dirname(join(OUT, p)), { recursive: true });
      writeFileSync(join(OUT, p), html.replace(ENTRY, tags));
    }
    // dati scaricabili: giornate, luoghi, elementi delle tavole
    for (const [f, text] of Object.entries(dataFiles())) {
      mkdirSync(dirname(join(OUT, 'dati', f)), { recursive: true });
      writeFileSync(join(OUT, 'dati', f), text);
    }
    // OpenSeadragon fuori dal bundle: page/gallery.ts lo carica alla prima immagine con zoom profondo
    copyFileSync(
      resolve(import.meta.dirname, 'node_modules/openseadragon/build/openseadragon/openseadragon.min.js'),
      join(OUT, 'assets', 'openseadragon.js'),
    );
    const base = join(OUT, 'data', 'base');
    for (const f of readdirSync(base).filter((x) => x.endsWith('.json'))) {
      const id = f.slice(0, -5);
      const json = readFileSync(join(base, f), 'utf8').trim();
      writeFileSync(join(base, `${id}.js`), `(self.PAVE_BASE||(self.PAVE_BASE={}))[${JSON.stringify(id)}]=${json};\n`);
      rmSync(join(base, f));
    }
  },
};

export default defineConfig({
  root: WEB,
  publicDir: 'public',
  plugins: [notesModule, devPages, buildPages],
  build: {
    outDir: OUT,
    emptyOutDir: true,
    copyPublicDir: true,
    lib: {
      entry: join(WEB, 'src', 'main.ts'),
      formats: ['iife'],
      name: 'Pave',
      fileName: () => 'assets/pave.js',
      cssFileName: 'assets/pave',
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
