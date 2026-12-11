/* Lati: colori (variabili CSS) e nomi predefiniti in legenda. */
import type { Item, Side } from './types';

export const COL: Record<Side, string> = {
  ins: 'var(--ins)',
  gov: 'var(--gov)',
  def: 'var(--def)',
  right: 'var(--rgt)',
  ger: 'var(--ger)',
  all: 'var(--all)',
  neu: 'var(--ink)',
};

export const NAME: Record<Side, string> = {
  ins: 'Insorti, sezioni, sinistra di piazza',
  gov: 'Governo, esercito, polizia',
  def: 'Truppe o milizie che passano con la folla',
  right: 'Leghe di destra, sezioni realiste',
  ger: 'Presidi tedeschi',
  all: '2ª divisione corazzata e Alleati',
  neu: 'Elementi del terreno',
};

/** Lato effettivo: gli assi di Haussmann sono del governo, gli incendi degli insorti, edifici e muri neutri. */
export function side(i: Item): Side {
  if (i.t === 'r') return 'gov';
  if (i.t === 'f') return 'ins';
  return i.s ?? (i.t === 'g' || i.t === 'w' ? 'neu' : 'gov');
}

export const esc = (s: unknown): string =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string,
  );
