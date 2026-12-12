/* La pagina verifica.html: i registri di docs/verifica/*.md uno dopo l'altro.
   Ordine: introduzione (README), controllo visivo delle tavole, un registro per episodio nell'ordine
   dell'atlante, report automatico di pave check in coda. I file li legge vite.config.ts. */
import { EPISODES } from './episodes';
import { md } from './md';

/** Ordine dei registri: i nomi dei file senza .md. */
export function order(names: readonly string[]): string[] {
  const eps = EPISODES.map((e) => e.id).filter((id) => names.includes(id));
  const first = ['README', 'tavole'].filter((n) => names.includes(n));
  const rest = names.filter((n) => !first.includes(n) && !eps.includes(n) && n !== 'auto').sort();
  return [...first, ...eps, ...rest, ...(names.includes('auto') ? ['auto'] : [])];
}

/** files: nome del file senza .md → testo. L'introduzione (README) perde il titolo, che è quello della pagina,
    e fa da indice: rimanda agli altri registri. */
export function verifica(files: Readonly<Record<string, string>>): string {
  return order(Object.keys(files))
    .map((n) => {
      const src = files[n] as string;
      // le righe di affermazioni hanno un'ancora: le note delle pagine rimandano lì (notes.ts)
      let i = 0;
      const rowId = (head: readonly string[]) => (head[0] === 'Affermazione' ? `v-${n}-${++i}` : undefined);
      return `<article class="reg${n === 'README' ? ' intro' : ''}" id="v-${n}">\n${md(n === 'README' ? src.replace(/^#\s+.+\n/, '') : src, { rowId })}\n</article>`;
    })
    .join('\n');
}
