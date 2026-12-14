/* Tutte le tavole, per id. Ogni file raccoglie le tavole di un episodio. */
import type { MapDef } from '../../atlas/types';
import { maps as e1789 } from './e1789';
import { maps as e1792 } from './e1792';
import { maps as e1793 } from './e1793';
import { maps as e1795 } from './e1795';
import { maps as e1827 } from './e1827';
import { maps as e1830 } from './e1830';
import { maps as e1848b } from './e1848b';
import { maps as e1848f } from './e1848f';
import { maps as e1848g } from './e1848g';
import { maps as e1848m } from './e1848m';
import { maps as e1848v } from './e1848v';
import { maps as e1851 } from './e1851';
import { maps as e1871 } from './e1871';
import { maps as e1916d } from './e1916d';
import { maps as e1917p } from './e1917p';
import { maps as e1919b } from './e1919b';
import { maps as e1934 } from './e1934';
import { maps as e1936b } from './e1936b';
import { maps as e1943n } from './e1943n';
import { maps as e1944 } from './e1944';
import { maps as e1944w } from './e1944w';
import { maps as e1968 } from './e1968';
import { maps as epilogo } from './epilogo';
import { maps as europa } from './europa';
import { maps as parigi } from './parigi';

export const MAPS: Record<string, MapDef> = { ...europa, ...parigi, ...e1789, ...e1792, ...e1793, ...e1795, ...e1827, ...e1830, ...e1848f, ...e1848g, ...e1848b, ...e1848v, ...e1848m, ...e1916d, ...e1917p, ...e1919b, ...e1936b, ...e1943n, ...e1944w, ...e1851, ...e1871, ...e1934, ...e1944, ...e1968, ...epilogo };
