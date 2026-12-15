/* Punto d'ingresso: un solo bundle per tutte le pagine. */
import './styles/base.css';
import './styles/atlas.css';
import './styles/page.css';
import { ATLAS, initAtlas } from './atlas';
import { initDeepLinks } from './page/deeplink';
import { initGalleries } from './page/gallery';
import { initGuide } from './page/guide';
import { initHud } from './page/hud';
import { initKeys } from './page/keys';
import { initNotes } from './page/notes';
import { initPeek } from './page/preview';
import { initSearch } from './page/search';
import { initStory } from './page/story';
import { tactics } from './page/tactics';
import { initTheme } from './page/theme';
import { initTour } from './page/tour';
import { initTrailer } from './page/trailer';
import { initWorld } from './page/world';

window.ATLAS = ATLAS;
initTheme();
const diagram = document.querySelector<SVGSVGElement>('svg[data-diagram]');
if (diagram) tactics(diagram);
initGalleries();
initStory();
initAtlas();
initWorld();
initDeepLinks();
initNotes();
initTour();
initSearch();
initKeys();
initHud();
initPeek();
initGuide();
void initTrailer();
// barra e striscia «sei qui» scorrono di lato su telefono: si portano sulla pagina e sulle giornate correnti
for (const box of document.querySelectorAll<HTMLElement>('.top .eps, .here .scroll')) {
  const cur = box.querySelector('[aria-current], .ln-ev.here');
  if (!cur || box.scrollWidth <= box.clientWidth) continue;
  const r = cur.getBoundingClientRect();
  box.scrollLeft += r.left + r.width / 2 - box.getBoundingClientRect().left - box.clientWidth / 2;
}
