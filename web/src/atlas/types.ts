/* Tipi dell'atlante: definizioni delle tavole (data/maps), luoghi (data/places), fondi (public/data/base). */
import type { PLACES } from '../data/places';
import type ROUTES from '../data/routes.gen.json';

/** Coordinate geografiche WGS84, 5 decimali (circa 1 m). */
export type LonLat = readonly [lon: number, lat: number];
/** Punto proiettato, in metri (x verso est, y verso sud, come in SVG). */
export type XY = [x: number, y: number];
/** viewBox: x, y, larghezza, altezza in metri. */
export type View = [x: number, y: number, w: number, h: number];
/** Rettangolo: x0, y0, x1, y1. */
export type Box = [x0: number, y0: number, x1: number, y1: number];

/** Lato: insorti, governo, truppe che passano con la folla, destra, tedeschi, Alleati, terreno. */
export type Side = 'ins' | 'gov' | 'def' | 'right' | 'ger' | 'all' | 'neu';
/** Ancora dell'etichetta di un luogo. */
export type Anchor = 'e' | 'w' | 'n' | 's' | 'ne' | 'nw' | 'se' | 'sw';
/** Luogo: [lon, lat, etichetta, ancora preferita]. */
export type Place = readonly [lon: number, lat: number, label: string, anchor?: Anchor];
export type PlaceKey = keyof typeof PLACES;
export type RouteKey = keyof typeof ROUTES;
/** Un punto si dà in coordinate o con la chiave di un luogo. */
export type Pt = PlaceKey | LonLat;
type Flag = boolean | 0 | 1;

interface ItemBase {
  /** lato (colore); predefinito: gov, neu per edifici e muri */
  s?: Side;
  /** numero nella chiave */
  n?: number;
  /** testo della chiave */
  x?: string;
  /** posizione forzata del numero; se manca il renderer la sceglie evitando le collisioni */
  np?: LonLat;
  /** fase in cui l'elemento compare (id di una fase di MapDef.phases) */
  ph?: string;
  /** fase dopo la quale l'elemento si attenua (ritirate, reparti che passano di parte) */
  to?: string;
}

/** Segno del reparto che si muove lungo una freccia: fanteria, cavalleria, artiglieria, corazzati, folla. */
export type Unit = 'inf' | 'cav' | 'art' | 'arm' | 'fol';

/** Fase dell'animazione. */
export interface Phase {
  /** valore di ph negli elementi */
  id: string;
  /** etichetta nel player (predefinita: id) */
  t?: string;
  /** inquadratura: [lon0, lat0, lon1, lat1]; se una fase ce l'ha, quelle senza tornano alla vista intera */
  v?: readonly [lon0: number, lat0: number, lon1: number, lat1: number];
  /** momento del giorno, se l'etichetta lo dice: la notte scurisce la tavola, l'alba e la sera meno */
  h?: 'alba' | 'sera' | 'notte';
}

/** Freccia: punti p, oppure r = chiave di ROUTES (percorso lungo le vie dell'epoca). */
export interface Arrow extends ItemBase {
  t: 'a';
  p?: readonly Pt[];
  r?: RouteKey;
  /** spostamento laterale in px (positivo = a destra nel verso di marcia) */
  o?: number;
  dash?: Flag;
  /** taglia il percorso: [da, a] come in Array.slice */
  cut?: readonly [number, number?];
  /** reparto che si muove lungo la freccia durante la sua fase */
  u?: Unit;
}
/** Zona: ellisse e = [lon, lat, rx in m, ry in m, rotazione] oppure poligono morbido pg. */
export interface Zone extends ItemBase {
  t: 'z';
  e?: readonly [lon: number, lat: number, rx: number, ry: number, rot?: number];
  pg?: readonly Pt[];
  dash?: Flag;
}
/** Barricate: [lon, lat, angolo in gradi]. */
export interface Barricades extends ItemBase {
  t: 'b';
  p: readonly (readonly [lon: number, lat: number, angle?: number])[];
}
/** Cannoni (k) o incendi (f). */
export interface Markers extends ItemBase {
  t: 'k' | 'f';
  p: readonly Pt[];
}
/** Scontro (x) o punto (p), su un luogo (at) o in coordinate (p). */
export interface Spot extends ItemBase {
  t: 'x' | 'p';
  at?: PlaceKey;
  p?: LonLat;
}
/** Fronte: linea tratteggiata pg con etichetta lab in lp. */
export interface Front extends ItemBase {
  t: 'l';
  pg: readonly Pt[];
  lab?: string;
  lp?: LonLat;
}
/** Nuovo asse di Haussmann, disegnato a mano (pg) o lungo un percorso (r). */
export interface Axis extends ItemBase {
  t: 'r';
  pg?: readonly Pt[];
  r?: RouteKey;
}
/** Edificio (g, poligono pieno) o muro e cancellata (w, linea). */
export interface Building extends ItemBase {
  t: 'g' | 'w';
  pg: readonly Pt[];
  dash?: Flag;
}
/** Immagine d'epoca appuntata sulla tavola, nel punto da cui guarda (at o p): id di images.gen.json.
    Solo dove la didascalia dice il luogo e il momento; il clic apre la vista grande. */
export interface Picture extends ItemBase {
  t: 'i';
  img: string;
  at?: PlaceKey;
  p?: LonLat;
}
/** Solo il numero, in np. */
export interface NumberOnly extends ItemBase {
  t: 'q';
  np: LonLat;
}

export type Item = Arrow | Zone | Barricades | Markers | Spot | Front | Axis | Building | Picture | NumberOnly;

/** Una tavola. */
export interface MapDef {
  /** id del fondo in data/base, se diverso dall'id della tavola */
  base?: string;
  /** luoghi da etichettare */
  lm?: readonly PlaceKey[];
  /** ancora dell'etichetta per questa tavola */
  anc?: Partial<Record<PlaceKey, Anchor>>;
  /** testo dell'etichetta per questa tavola */
  lab?: Partial<Record<PlaceKey, string>>;
  /** nomi dei lati in legenda */
  names?: Partial<Record<Side, string>>;
  /** su telefono, scorrimento orizzontale iniziale (0–1, predefinito 0,5) */
  sx?: number;
  /** corpo delle etichette, in unità di disegno (predefinito 20) */
  fs?: number;
  /** fasi in ordine; se mancano, i valori di ph nell'ordine in cui compaiono */
  phases?: readonly (string | Phase)[];
  /** scrollytelling: la tavola resta ferma e scorrendo la chiave la porta alla fase di ogni voce */
  scrolly?: Flag;
  it: readonly Item[];
}

/** Strati del fondo, già proiettati: attributo d dei path SVG. */
export type Layer =
  | 'roads'
  | 'water'
  | 'rivers'
  | 'bridges'
  | 'blocks'
  | 'green'
  | 'rail'
  | 'wallt'
  | 'wallf'
  | 'bastille';

/** Fondo di una tavola (generato da pave build). */
export interface BaseData {
  id: string;
  /** centro della proiezione [lon, lat] */
  c: readonly [number, number];
  /** vista intera */
  v: View;
  era: string;
  year: number;
  L: Partial<Record<Layer, string>>;
  /** nomi delle vie, con il tracciato su cui scriverli */
  S?: { n: string; d: string }[];
  /** attribuzione */
  src: string;
  /** pianta d'epoca: id, titolo, attribuzione, livelli (metri per pixel e tasselli «i_j» separati da spazi) */
  R?: { id: string; t: string; a: string; z: { r: number; t: string }[] };
  /** rilievo ombreggiato (pave relief), stessa forma della pianta */
  H?: { id: string; t: string; a: string; z: { r: number; t: string }[] };
}
