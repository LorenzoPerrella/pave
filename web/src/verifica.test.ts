import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { order, verifica } from './verifica';

const DIR = join(import.meta.dirname, '..', '..', 'docs', 'verifica');
const files = Object.fromEntries(
  readdirSync(DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => [f.slice(0, -3), readFileSync(join(DIR, f), 'utf8')]),
);

describe('registri di verifica', () => {
  it('introduzione e tavole in testa, episodi in ordine, report automatico in coda', () => {
    const o = order(Object.keys(files));
    expect(o.slice(0, 3)).toEqual(['README', 'tavole', 'e1789']);
    expect(o.at(-1)).toBe('auto');
    expect(o).toHaveLength(Object.keys(files).length);
  });
  it('ogni ancora interna porta a un registro', () => {
    const h = verifica(files);
    const ids = new Set([...h.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    for (const m of h.matchAll(/href="#([^"]+)"/g)) expect(ids, m[1]).toContain(m[1]);
    expect(h).not.toMatch(/href="[^"#:]*\.md"/);
  });
});
