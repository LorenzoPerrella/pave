import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildIndex, norm, search } from './search';

describe('ricerca', () => {
  const index = buildIndex();
  it('l’indice ha episodi, giornate, persone, parole, luoghi e voci delle tavole', () => {
    const kinds = new Set(index.map((e) => e.k));
    for (const k of ['Episodio', 'Pagina', 'Giornata', 'Persona', 'Parola', 'Luogo', 'Tavola'])
      expect(kinds).toContain(k);
  });
  it('ogni link porta a una pagina che esiste', () => {
    for (const e of index) {
      const file = e.h.split('#')[0] as string;
      expect(existsSync(new URL(`../../${file}`, import.meta.url)), e.h).toBe(true);
    }
  });
  it('senza accenti e senza maiuscole', () => {
    expect(norm('Hôtel de Ville’s')).toBe("hotel de ville's");
    expect(search(index, 'hotel de ville').length).toBeGreaterThan(0);
  });
  it('le persone e le parole vengono prima delle voci delle tavole', () => {
    expect(search(index, 'blanqui')[0]?.e.k).toBe('Persona');
    expect(search(index, 'barricata')[0]?.e.k).not.toBe('Tavola');
  });
  it('tutte le parole devono esserci', () => {
    expect(search(index, 'bastiglia zzzz')).toEqual([]);
    expect(search(index, '   ')).toEqual([]);
  });
});
