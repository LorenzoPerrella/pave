/* Note con le fonti nel browser. Una scheda a comparsa sopra i numeri delle note nel testo (l'elenco in fondo
   all'episodio lo scrive la build, notes.ts) e sopra il segno ✓ delle voci della chiave (note dai registri di
   verifica, virtual:pave-notes). Si apre al passaggio del mouse, al clic, al tocco e con Invio; si chiude con Esc
   o con un clic fuori. Senza JavaScript i numeri portano all'elenco.
   La stessa scheda dà la definizione delle parole del glossario e delle persone collegate negli episodi (data-g,
   gloss.ts); senza JavaScript il link porta alla voce in idee.html. */
import NOTES from 'virtual:pave-notes';
import { ENTRIES, key } from '../gloss';
import { root } from './root';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** La nota di una voce della chiave, se il registro ne ha una. */
export function keyNote(map: string, n: number): boolean {
  return NOTES[`${map}:${n}`] != null;
}

let pop: HTMLDivElement | null = null;
let owner: HTMLElement | null = null;
let pinned = false;
let timer = 0;

function content(t: HTMLElement): string {
  if (t.dataset.g) {
    const e = ENTRIES.find((x) => key(x) === t.dataset.g);
    if (!e) return '';
    const where = e.kind === 'g' ? 'Glossario' : 'Chi è chi';
    return `<span class="snc"><b>${esc(e.t)}</b></span> ${esc(e.d)} <a class="snr" href="${root()}idee.html#${e.kind}-${e.id}">${where}</a>`;
  }
  if (t.dataset.note) {
    const li = document.getElementById(`nota-${t.dataset.note}`)?.cloneNode(true) as HTMLElement | undefined;
    li?.querySelector('.snb')?.remove();
    return li?.innerHTML ?? '';
  }
  return (NOTES[t.dataset.k ?? ''] ?? '').replaceAll('@ROOT@', root());
}

function place(t: HTMLElement, p: HTMLDivElement): void {
  const r = t.getBoundingClientRect();
  const w = Math.min(380, innerWidth - 24);
  p.style.width = `${w}px`;
  const x = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
  const h = p.offsetHeight;
  const y = r.bottom + 8 + h > innerHeight - 8 && r.top - 8 - h > 8 ? r.top - 8 - h : r.bottom + 8;
  p.style.left = `${x + scrollX}px`;
  p.style.top = `${y + scrollY}px`;
}

function show(t: HTMLElement, pin: boolean): void {
  clearTimeout(timer);
  if (!pop) {
    pop = document.createElement('div');
    pop.className = 'snpop';
    pop.id = 'snpop';
    pop.setAttribute('role', 'tooltip');
    pop.addEventListener('pointerleave', () => {
      if (!pinned) later();
    });
    pop.addEventListener('pointerenter', () => clearTimeout(timer));
  }
  if (!pop.isConnected) document.body.append(pop);
  if (owner !== t) {
    owner?.removeAttribute('aria-describedby');
    pop.innerHTML = content(t);
  }
  owner = t;
  t.setAttribute('aria-describedby', 'snpop');
  pinned = pin;
  pop.hidden = false;
  place(t, pop);
}

function hide(): void {
  clearTimeout(timer);
  if (pop) pop.hidden = true;
  owner?.removeAttribute('aria-describedby');
  owner = null;
  pinned = false;
}

const later = () => {
  clearTimeout(timer);
  timer = window.setTimeout(hide, 300);
};

export function initNotes(): void {
  const trig = (e: Event) =>
    (e.target as Element | null)?.closest?.<HTMLElement>('[data-note], .snk, [data-g]') ?? null;
  document.addEventListener('click', (e) => {
    const t = trig(e);
    if (t) {
      e.preventDefault();
      if (owner === t && pinned) hide();
      else show(t, true);
      return;
    }
    if (pop && owner && !pop.contains(e.target as Node)) hide();
  });
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  document.addEventListener('pointerover', (e) => {
    const t = trig(e);
    if (t && fine.matches && !pinned) show(t, false);
  });
  document.addEventListener('pointerout', (e) => {
    const t = trig(e);
    if (t && t === owner && !pinned && !pop?.contains(e.relatedTarget as Node | null)) later();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !owner) return;
    const o = owner;
    hide();
    o.focus();
  });
  addEventListener('resize', hide);
}
