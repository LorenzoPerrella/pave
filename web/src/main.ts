/* Punto d'ingresso: un solo bundle per tutte le pagine. */
import './styles/base.css';
import './styles/atlas.css';
import './styles/page.css';
import { ATLAS, initAtlas } from './atlas';
import { initGalleries } from './page/gallery';
import { tactics } from './page/tactics';
import { initTheme } from './page/theme';

window.ATLAS = ATLAS;
initTheme();
const diagram = document.querySelector<SVGSVGElement>('svg[data-diagram]');
if (diagram) tactics(diagram);
initGalleries();
initAtlas();
