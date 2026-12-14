import { describe, expect, it } from 'vitest';
import { EVENTS } from './events';
import { dataFiles, eventsCSV, mapGeoJSON, placesGeoJSON } from './export';
import { MAPS } from './maps';
import { PLACES } from './places';

const coords = (g: unknown): number[][] => {
  const flat: number[][] = [];
  const walk = (x: unknown) => {
    if (Array.isArray(x) && typeof x[0] === 'number') flat.push(x as number[]);
    else if (Array.isArray(x)) for (const y of x) walk(y);
  };
  walk((g as { coordinates?: unknown } | null)?.coordinates);
  return flat;
};

describe('dati scaricabili', () => {
  it('una riga CSV per giornata, più l’intestazione', () => {
    const lines = eventsCSV().trimEnd().split('\r\n');
    expect(lines.length).toBe(EVENTS.length + 1);
    expect(lines[0]).toMatch(/^id,citta,episodio,/);
  });
  it('un punto per luogo', () => {
    expect(placesGeoJSON().features.length).toBe(Object.keys(PLACES).length);
  });
  it('ogni elemento di ogni tavola ha una geometria in Europa (l’epilogo: dall’Atlantico alla Cina)', () => {
    for (const id of Object.keys(MAPS)) {
      const fc = mapGeoJSON(id);
      const [w, s, e, n] = id === 'mepilogo' ? [-16, 14, 130, 64] : [-12, 35, 40, 62];
      expect(fc.features.length).toBe(MAPS[id]?.it.length);
      for (const f of fc.features) {
        expect(f.geometry, `${id} ${f.properties.ordine}`).not.toBeNull();
        for (const [lon, lat] of coords(f.geometry)) {
          expect(lon).toBeGreaterThan(w);
          expect(lon).toBeLessThan(e);
          expect(lat).toBeGreaterThan(s);
          expect(lat).toBeLessThan(n);
        }
      }
    }
  });
  it('le zone a ellisse hanno i raggi in metri', () => {
    const f = mapGeoJSON('dwien').features.find((x) => x.properties.tipo === 'zona');
    expect(f).toBeUndefined();
    const z = mapGeoJSON('mberlin').features.find((x) => x.properties.tipo === 'zona');
    const ring = coords(z?.geometry);
    const lons = ring.map((p) => p[0] as number);
    // ellisse di 130 × 95 m senza rotazione: circa 2 × 130 m in longitudine a 52,5° N
    const w = (Math.max(...lons) - Math.min(...lons)) * 111320 * Math.cos((52.517 * Math.PI) / 180);
    expect(w).toBeGreaterThan(250);
    expect(w).toBeLessThan(270);
  });
  it('la cartella dati ha una GeoJSON per tavola', () => {
    const files = dataFiles();
    for (const id of Object.keys(MAPS)) expect(files[`tavole/${id}.geojson`]).toBeTruthy();
    expect(files['LEGGIMI.txt']).toMatch(/CC BY-SA 4\.0/);
  });
});
