/* Scheda d'anteprima di un episodio, o del volume di Parigi: miniatura della prima immagine della galleria,
   data, titolo e le giornate come simboli (forma, colore, anello, come nelle corsie del tempo). La usano la
   carta come mondo (page/world.ts) e, nei pilot successivi, i link agli episodi. Una sola scheda per pagina:
   al passaggio del puntatore o al fuoco si apre accanto all'elemento; «fissata» (tocco, scelta tra due
   episodi) resta finché non si tocca altrove o si preme Esc. */
import { marker } from '../chronology';
import { EVENTS, type Ev } from '../data/events';
import IMAGES from '../data/images.gen.json';
import { EPISODES, type Episode } from '../episodes';
import { root } from './root';

/** Dove porta un elemento della carta: un episodio o il volume di Parigi. */
export type Target = { ep: Episode } | { vol: 'parigi' };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PARIS = EPISODES.filter((e) => e.city === 'parigi');

export const targetHref = (t: Target): string =>
  'ep' in t ? `${root()}episodi/${t.ep.file}.html` : `${root()}parigi.html`;

export function targetsOf(ids: readonly string[]): Target[] {
  return ids.flatMap((id): Target[] => {
    if (id === 'parigi') return [{ vol: 'parigi' }];
    const ep = EPISODES.find((e) => e.id === id);
    return ep ? [{ ep }] : [];
  });
}

const thumb = (sec: string): string => {
  const im = (IMAGES as { sec: string; th: string }[]).find((i) => i.sec === sec);
  return im ? `<img src="${root()}${im.th}" alt="" loading="lazy" decoding="async">` : '';
};

/** Le giornate come fila di simboli. */
const days = (evs: readonly Ev[]): string =>
  `<span class="pc-days">${evs.map((e) => `<svg viewBox="-8 -8 16 16" role="img" aria-label="${esc(`${e.when}: ${e.t}`)}"><title>${esc(`${e.when}: ${e.t}`)}</title>${marker(e, 0, 0, 4.2)}</svg>`).join('')}</span>`;

function item(t: Target): string {
  if ('ep' in t) {
    const e = t.ep;
    return `<a class="pc-item" href="${targetHref(t)}">${thumb(e.id)}<span class="pc-txt"><span class="pc-date">${esc(e.date)}</span><b>${esc(e.title)}</b>${days(EVENTS.filter((x) => x.ep === e.id))}</span></a>`;
  }
  return `<a class="pc-item" href="${targetHref(t)}">${thumb('e1830')}<span class="pc-txt"><span class="pc-date">1789–1968 · ${PARIS.length} episodi</span><b>Parigi in armi</b>${days(EVENTS.filter((x) => x.city === 'parigi'))}</span></a>`;
}

let card: HTMLElement | null = null;
let pinned = false;
let owner: Element | null = null;
let closeTimer = 0;

/** La scheda è fissata per questo elemento (secondo tocco: si apre la pagina). */
export const pinnedFor = (el: Element): boolean => pinned && owner === el;

export function hideCard(force = false): void {
  if (!card || (pinned && !force)) return;
  card.remove();
  card = null;
  owner = null;
  pinned = false;
}

/** Chiude la scheda tra poco, se il puntatore non ci entra. */
export function hideSoon(): void {
  clearTimeout(closeTimer);
  closeTimer = window.setTimeout(() => hideCard(), 220);
}

/** Apre la scheda accanto all'elemento el; onGo riceve il clic su una voce (per la camera, prima di partire). */
export function showCard(
  el: Element,
  targets: readonly Target[],
  opts: { pin?: boolean; note?: string; onGo?: (t: Target, ev: MouseEvent) => void } = {},
): void {
  clearTimeout(closeTimer);
  if (!targets.length) return;
  if (card && owner === el && !opts.pin) return;
  hideCard(true);
  const c = document.createElement('div');
  c.className = 'pcard';
  c.innerHTML = `${opts.note ? `<p class="pc-note">${opts.note}</p>` : ''}${targets.map(item).join('')}`;
  document.body.append(c);
  card = c;
  owner = el;
  pinned = !!opts.pin;
  c.classList.toggle('pinned', pinned);
  c.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  c.addEventListener('pointerleave', () => {
    if (!pinned) hideSoon();
  });
  if (opts.onGo)
    for (const [i, a] of [...c.querySelectorAll<HTMLAnchorElement>('a.pc-item')].entries())
      a.addEventListener('click', (ev) => {
        const t = targets[i];
        if (t) opts.onGo?.(t, ev);
      });
  place(c, el.getBoundingClientRect());
}

/** Sopra l'elemento se c'è posto, altrimenti sotto; dentro lo schermo. */
function place(c: HTMLElement, r: DOMRect): void {
  const w = c.offsetWidth;
  const h = c.offsetHeight;
  const vw = document.documentElement.clientWidth;
  let x = r.left + r.width / 2 - w / 2;
  x = Math.max(8, Math.min(vw - w - 8, x));
  let y = r.top - h - 10;
  if (y < 60) y = r.bottom + 10;
  if (y + h > innerHeight - 8) y = Math.max(8, innerHeight - h - 8);
  c.style.left = `${x + scrollX}px`;
  c.style.top = `${y + scrollY}px`;
}

// un tocco altrove, Esc o lo scorrimento chiudono la scheda fissata
document.addEventListener('pointerdown', (e) => {
  if (card && !card.contains(e.target as Node) && !owner?.contains(e.target as Node)) hideCard(true);
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') hideCard(true);
});
