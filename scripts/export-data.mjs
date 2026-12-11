/* Esporta in JSON (su stdout) i dati delle tavole scritti in TypeScript: tavole, luoghi, episodi,
   immagini. Lo usa `pave check`. Carica i moduli con Vite (ssrLoadModule), senza build. */
import { createServer } from 'vite';

const server = await createServer({
  configFile: false,
  root: new URL('../web', import.meta.url).pathname,
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { MAPS } = await server.ssrLoadModule('/src/data/maps/index.ts');
  const { PLACES, SPAN } = await server.ssrLoadModule('/src/data/places.ts');
  const { EPISODES } = await server.ssrLoadModule('/src/episodes.ts');
  process.stdout.write(JSON.stringify({ maps: MAPS, places: PLACES, span: SPAN, episodes: EPISODES }));
} finally {
  await server.close();
}
