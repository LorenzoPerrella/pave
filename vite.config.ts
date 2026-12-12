/* Build di Pavé.
   Sviluppo (npm run dev): Vite serve web/ con i moduli ES e i fondi in JSON.
   Build (npm run build): un solo bundle IIFE (assets/pave.js) e un CSS, pagine HTML statiche con
   percorsi relativi, fondi come data/base/<id>.js. Niente moduli ES e niente fetch: dist/ si apre anche
   con doppio clic (file://) e si può pubblicare così com'è su GitHub Pages. */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { fill } from './web/src/chrome';

const WEB = resolve(import.meta.dirname, 'web');
const OUT = resolve(import.meta.dirname, 'dist');
const ENTRY = '<script type="module" src="/src/main.ts"></script>';
/** Pagine della build (debug.html resta solo in sviluppo: usa i raster di web/debug/). */
const PAGES = [
  'index.html',
  'parigi.html',
  'fonti.html',
  'prova.html',
  ...readdirSync(join(WEB, 'episodi'))
    .filter((f) => f.endsWith('.html'))
    .map((f) => `episodi/${f}`),
];

/** In sviluppo: segnaposto <!--pave:...--> riempiti a ogni richiesta. */
const devPages: Plugin = {
  name: 'pave-pages-dev',
  apply: 'serve',
  transformIndexHtml: { order: 'pre', handler: (html) => fill(html) },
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
  plugins: [devPages, buildPages],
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
