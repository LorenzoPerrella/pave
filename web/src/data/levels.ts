/* La carta come mondo (page/world.ts): gli episodi di Parigi come «livelli» sulla pianta d'insieme (m0). Ogni
   episodio ha un segno sul suo luogo chiave, scelto tra quelli che le sue tavole già nominano. */
import type { Pt } from '../atlas/types';

/** Gli episodi di Parigi sulla pianta d'insieme: il luogo chiave di ciascuno, tra quelli delle sue tavole. */
export const LEVELS: Readonly<Record<string, Pt>> = {
  e1789: 'bastille',
  e1792: 'tuil',
  e1793: 'eveche',
  e1795: 'stroch',
  e1827: 'saintleu',
  e1830: 'hdv',
  e1839: 'stmerry',
  e1848f: 'capucines',
  e1848g: 'fsa',
  e1851: [2.344, 48.8714], // boulevard Montmartre e Poissonnière, 4 dicembre (tavola m1851, n. 2)
  e1871: 'montmartre',
  e1934: 'concorde',
  e1944: 'pref',
  e1968: 'sorbonne',
};
