/* Dati scaricabili (dist/dati/): le giornate in JSON e CSV, i luoghi e gli elementi di ogni tavola in GeoJSON.
   Funzioni pure sui dati di web/src/data: le usa vite.config.ts, nella build e in sviluppo. */
import type { Item, LonLat, MapDef, Pt } from '../atlas/types';
import { EPISODES } from '../episodes';
import { CITIES, EVENTS } from './events';
import { MAPS } from './maps';
import { PLACES, SPAN } from './places';
import ROUTES from './routes.gen.json';

type Pos = [number, number];
type Geometry =
  | { type: 'Point'; coordinates: Pos }
  | { type: 'MultiPoint'; coordinates: Pos[] }
  | { type: 'LineString'; coordinates: Pos[] }
  | { type: 'Polygon'; coordinates: Pos[][] };
interface Feature {
  type: 'Feature';
  geometry: Geometry | null;
  properties: Record<string, unknown>;
}
export interface FeatureCollection {
  type: 'FeatureCollection';
  name?: string;
  features: Feature[];
}

const LICENSE = 'CC BY-SA 4.0, Pavé, atlante delle insurrezioni urbane';
const r5 = (x: number) => Math.round(x * 1e5) / 1e5;
const pos = (q: readonly [number, number, ...unknown[]]): Pos => [r5(q[0]), r5(q[1])];
const places = PLACES as Record<string, readonly [number, number, string, string?]>;
const routes = ROUTES as unknown as Record<string, LonLat[]>;
const pt = (q: Pt): Pos => pos(typeof q === 'string' ? (places[q] as readonly [number, number, string]) : q);

/** Le giornate, con città ed episodio per esteso. */
export function eventsData(): Record<string, unknown>[] {
  return EVENTS.map((e) => {
    const ep = EPISODES.find((x) => x.id === e.ep);
    return {
      id: e.id,
      citta: CITIES.find((c) => c.id === e.city)?.name ?? e.city,
      episodio: ep?.title ?? e.ep,
      pagina: ep ? `episodi/${ep.file}.html` : null,
      inizio: e.d,
      fine: e.end ?? e.d,
      data: e.when,
      titolo: e.t,
      nota: e.note,
      tipo: e.kind,
      vince: e.win,
      per_scelta: Boolean(e.chosen),
      destra: Boolean(e.right),
      forza_decisiva: e.syn?.force ?? null,
      esito: e.syn?.out ?? null,
    };
  });
}

const csvCell = (v: unknown) => {
  const s = v == null ? '' : String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Le giornate in CSV (RFC 4180, separatore virgola, UTF-8). */
export function eventsCSV(): string {
  const rows = eventsData();
  const cols = Object.keys(rows[0] ?? {});
  return `${[cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\r\n')}\r\n`;
}

/** I luoghi nominati nelle tavole, con gli anni in cui esistevano (se indicati). */
export function placesGeoJSON(): FeatureCollection {
  const span = SPAN as Record<string, readonly [number, number]>;
  return {
    type: 'FeatureCollection',
    name: 'luoghi',
    features: Object.entries(places).map(([k, p]) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: pos(p) },
      properties: { id: k, nome: p[2], dal: span[k]?.[0] ?? null, al: span[k]?.[1] ?? null },
    })),
  };
}

/** Ellisse in metri attorno a un centro, come poligono in lon/lat (stessa proiezione locale delle tavole). */
function ellipse(e: readonly [number, number, number, number, number?]): Pos[] {
  const [lon, lat, rx, ry, rot = 0] = e;
  const R = 6378137;
  const kx = ((R * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180);
  const ky = (R * Math.PI) / 180;
  const a = (rot * Math.PI) / 180;
  const ring: Pos[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = (i / 48) * 2 * Math.PI;
    const x = rx * Math.cos(t);
    const y = ry * Math.sin(t);
    // rotazione come in SVG (y verso sud): positiva in senso orario sulla carta
    const xe = x * Math.cos(a) - y * Math.sin(a);
    const ys = x * Math.sin(a) + y * Math.cos(a);
    ring.push([r5(lon + xe / kx), r5(lat - ys / ky)]);
  }
  return ring;
}

const closed = (r: Pos[]): Pos[] => {
  const a = r[0];
  const b = r.at(-1);
  return a && b && (a[0] !== b[0] || a[1] !== b[1]) ? [...r, a] : r;
};

function geometry(i: Item): Geometry | null {
  switch (i.t) {
    case 'a': {
      const p = i.p ? i.p.map(pt) : i.r ? (routes[i.r] ?? []).map(pos) : [];
      return p.length >= 2 ? { type: 'LineString', coordinates: p } : null;
    }
    case 'z':
      if (i.e) return { type: 'Polygon', coordinates: [ellipse(i.e)] };
      return i.pg ? { type: 'Polygon', coordinates: [closed(i.pg.map(pt))] } : null;
    case 'b':
      return { type: 'MultiPoint', coordinates: i.p.map(pos) };
    case 'k':
    case 'f':
      return { type: 'MultiPoint', coordinates: i.p.map(pt) };
    case 'x':
    case 'p':
    case 'i': {
      const q = i.at ? pt(i.at) : i.p ? pos(i.p) : null;
      return q ? { type: 'Point', coordinates: q } : null;
    }
    case 'l':
    case 'w':
      return { type: 'LineString', coordinates: i.pg.map(pt) };
    case 'r': {
      const p = i.pg ? i.pg.map(pt) : i.r ? (routes[i.r] ?? []).map(pos) : [];
      return p.length >= 2 ? { type: 'LineString', coordinates: p } : null;
    }
    case 'g':
      return { type: 'Polygon', coordinates: [closed(i.pg.map(pt))] };
    case 'q':
      return { type: 'Point', coordinates: pos(i.np) };
  }
}

const KIND: Record<Item['t'], string> = {
  a: 'freccia',
  z: 'zona',
  b: 'barricate',
  k: 'cannoni',
  f: 'incendio',
  x: 'scontro',
  p: 'punto',
  l: 'fronte',
  r: 'asse di Haussmann',
  g: 'edificio',
  w: 'muro',
  i: 'immagine',
  q: 'nota',
};

/** Gli elementi di una tavola in lon/lat, con lato, numero, testo della chiave e fase. */
export function mapGeoJSON(id: string): FeatureCollection {
  const m = MAPS[id] as MapDef;
  return {
    type: 'FeatureCollection',
    name: id,
    features: m.it.map((i, k) => ({
      type: 'Feature',
      geometry: geometry(i),
      properties: {
        ordine: k,
        tipo: KIND[i.t],
        lato: i.s ?? null,
        numero: i.n ?? null,
        testo: i.x ?? null,
        fase: i.ph ?? null,
        attenuata_dopo: i.to ?? null,
        ...(i.t === 'b' ? { angoli: i.p.map((q) => q[2] ?? null) } : {}),
        ...(i.t === 'a' ? { reparto: i.u ?? null, tratteggio: Boolean(i.dash) } : {}),
        ...(i.t === 'i' ? { immagine: i.img } : {}),
      },
    })),
  };
}

/** Tutti i file della cartella dati/: percorso relativo -> contenuto. */
export function dataFiles(): Record<string, string> {
  const out: Record<string, string> = {};
  const json = (x: unknown) => `${JSON.stringify(x, null, 1)}\n`;
  out['eventi.json'] = json(eventsData());
  out['eventi.csv'] = eventsCSV();
  out['luoghi.geojson'] = json(placesGeoJSON());
  for (const id of Object.keys(MAPS)) out[`tavole/${id}.geojson`] = json(mapGeoJSON(id));
  out['LEGGIMI.txt'] = [
    'Pavé, atlante delle insurrezioni urbane: dati scaricabili.',
    '',
    'eventi.json, eventi.csv   le giornate di tutte le città: date, tipo (folla, battaglia, colpo, repressione),',
    '                          chi vince (ins = insorti, gov = governo, mix), insurrezione per scelta, esito.',
    'luoghi.geojson            i luoghi nominati nelle tavole (WGS84), con gli anni in cui esistevano.',
    'tavole/<id>.geojson       gli elementi di ogni tavola (frecce, zone, barricate, scontri...) in lon/lat,',
    '                          con lato, numero e testo della chiave e fase dell\'animazione.',
    '',
    'Coordinate WGS84 con 5 decimali (circa 1 m). Le posizioni sono ricostruzioni: vedi il testo delle pagine,',
    'le fonti (fonti.html) e i registri di verifica (verifica.html).',
    '',
    `Licenza: ${LICENSE}. I fondi delle tavole non sono inclusi: per le loro licenze vedi fonti.html.`,
    '',
  ].join('\n');
  return out;
}
