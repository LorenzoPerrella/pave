/* «Guarda la giornata»: la tavola va a schermo intero e avanza da sola, fase dopo fase; la chiave diventa
   la serie dei sottotitoli, e le citazioni della «voce» (blockquote[data-story="ID"][data-at="FASE|inizio|fine"])
   compaiono al loro momento, le immagini appuntate sulla tavola (t:'i') accanto ai sottotitoli della loro fase. Spazio o un tocco sulla tavola fermano e riprendono, le frecce passano da un
   sottotitolo all'altro, Esc chiude. Nessun testo nuovo: tutto viene dalla chiave e dalla pagina.
   Pilot: attivo solo nelle pagine con l'apertura (header.hero). */
import { playerOf } from '../anim/player';
import { ensure } from '../atlas';
import type { Atlas } from '../atlas/prepare';
import { COL, esc, side } from '../atlas/sides';
import type { Item, Picture } from '../atlas/types';
import { reduceMotion } from '../atlas/zoom';
import IMAGES from '../data/images.gen.json';
import { MAPS } from '../data/maps';
import { openImage } from './gallery';
import { root } from './root';

/** Un sottotitolo: fase della tavola (−1 prima della prima fase, n stato finale), numero della voce, testo. */
interface Cap {
  j: number;
  n?: number;
  html: string;
  len: number;
  end?: boolean;
  /** immagini appuntate sulla tavola in questa fase */
  imgs?: string[];
}

const PLAY =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3l8 5-8 5z" fill="currentColor" stroke="none"/></svg>';
const PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3v10M11 3v10"/></svg>';

/** Tempo di lettura di un sottotitolo, in millisecondi (circa 18 caratteri al secondo). */
export const readMs = (len: number): number => Math.min(17000, Math.max(4000, 1500 + len * 55));

const IM = IMAGES as { id: string; cap: string; th: string }[];
/** Miniature delle immagini della fase: il clic le apre in grande (e ferma il racconto). */
const thumbs = (ids: readonly string[]): string =>
  ids.length
    ? `<div class="st-imgs">${ids
        .map((id) => IM.find((x) => x.id === id))
        .filter((x) => !!x)
        .map(
          (x) =>
            `<button type="button" data-img="${esc(x.id)}" aria-label="Immagine d'epoca: ${esc(x.cap)}" title="${esc(x.cap)}"><img src="${esc(root() + x.th)}" alt="" loading="lazy" decoding="async"></button>`,
        )
        .join('')}</div>`
    : '';

/** Testo della citazione senza i rimandi alle note. */
function quote(b: HTMLElement): string {
  const c = b.cloneNode(true) as HTMLElement;
  for (const s of c.querySelectorAll('sup')) s.remove();
  const p = c.querySelector('p')?.innerHTML ?? '';
  const f = c.querySelector('footer')?.innerHTML ?? '';
  return `<blockquote class="st-q"><p>${p}</p>${f ? `<footer>${f}</footer>` : ''}</blockquote>`;
}

function captions(A: Atlas, id: string): Cap[] {
  const n = A.phases.length;
  const qs = [...document.querySelectorAll<HTMLElement>(`blockquote[data-story="${id}"]`)];
  const at = (k: string) =>
    qs.filter((b) => b.dataset.at === k).map((b) => ({ html: quote(b), len: b.textContent?.length ?? 0 }));
  const caps: Cap[] = at('inizio').map((q) => ({ j: -1, ...q }));
  A.phases.forEach((ph, j) => {
    const items = A.m.it.filter((i) => i.ph === ph && i.n && i.x).sort((a, b) => (a.n as number) - (b.n as number));
    const imgs = A.m.it.filter((i: Item): i is Picture => i.t === 'i' && i.ph === ph).map((i) => i.img);
    for (const i of items)
      caps.push({
        j,
        n: i.n,
        html: `<p><span class="nb" style="background:${COL[side(i)]}">${i.n}</span> ${esc(i.x)}</p>`,
        len: i.x?.length ?? 0,
        imgs,
      });
    if (!items.length) caps.push({ j, html: '', len: 0, imgs });
    for (const q of at(ph)) caps.push({ j, ...q });
  });
  for (const q of at('fine')) caps.push({ j: n, ...q });
  caps.push({ j: n, html: '', len: 0, end: true });
  return caps;
}

let active: (() => void) | null = null;

async function start(svg: SVGSVGElement, from: HTMLElement): Promise<void> {
  active?.();
  const A = await ensure(svg);
  const P = playerOf(svg);
  const wrap = svg.closest<HTMLElement>('.mapwrap');
  if (!A || !P || !wrap || !A.ui) return;
  const id = svg.dataset.map ?? '';
  const n = A.phases.length;
  const caps = captions(A, id);
  const why = [...document.querySelectorAll<HTMLElement>('main h3')].find(
    (h) => h.textContent === 'Perché finisce così',
  );

  const top = document.createElement('div');
  top.className = 'st-top';
  const sub = document.createElement('div');
  sub.className = 'st-sub';
  sub.innerHTML = `<div class="st-in"><div class="st-txt" aria-live="polite"></div><div class="st-ctl"><button type="button" data-s="prev" aria-label="Sottotitolo precedente" title="Indietro (←)">‹</button><button type="button" data-s="play" aria-label="Pausa" title="Pausa (spazio)">${PAUSE}</button><button type="button" data-s="next" aria-label="Sottotitolo successivo" title="Avanti (→)">›</button><span class="st-ct"></span><button type="button" data-s="close" class="st-x" aria-label="Chiudi" title="Chiudi (Esc)">✕</button></div><div class="st-bar"><i></i></div></div>`;
  wrap.append(top, sub);
  wrap.classList.add('story');
  if (!wrap.classList.contains('big')) A.ui.big.click();
  const txt = sub.querySelector('.st-txt') as HTMLElement;
  const bar = sub.querySelector('.st-bar i') as HTMLElement;
  const bPlay = sub.querySelector('[data-s=play]') as HTMLButtonElement;
  const ct = sub.querySelector('.st-ct') as HTMLElement;

  // tavola larga sul telefono in verticale: si vede meglio girandolo
  const rot = innerHeight > innerWidth * 1.2 && A.full[2] > A.full[3] * 1.2;
  let k = -1;
  let j = Number.NaN;
  let paused = false;
  let timer = 0;
  let left = 0;
  let since = 0;

  const label = (jj: number) =>
    jj < 0 ? 'Prima' : jj >= n ? 'Tutte le fasi' : (A.phaseDefs[jj]?.t ?? A.phases[jj] ?? '');
  const arm = (ms: number) => {
    clearTimeout(timer);
    left = ms;
    since = performance.now();
    if (!paused) timer = window.setTimeout(() => show(k + 1), ms);
  };
  const setPaused = (p: boolean) => {
    paused = p;
    wrap.classList.toggle('st-paused', p);
    bPlay.innerHTML = p ? PLAY : PAUSE;
    bPlay.setAttribute('aria-label', p ? 'Riprendi' : 'Pausa');
    bPlay.title = p ? 'Riprendi (spazio)' : 'Pausa (spazio)';
    if (p) {
      clearTimeout(timer);
      left = Math.max(0, left - (performance.now() - since));
    } else if (!caps[k]?.end) arm(left);
  };
  const show = (kk: number) => {
    if (kk < 0 || kk >= caps.length) return;
    k = kk;
    const c = caps[k] as Cap;
    const moved = c.j !== j;
    if (moved) {
      if (c.j < 0) P.seek(0);
      else P.goTo(c.j, true);
      j = c.j;
    }
    top.innerHTML = `<span class="st-ph">${esc(label(c.j))}</span>${c.j >= 0 && c.j < n ? `<span class="st-pn">fase ${c.j + 1} di ${n}</span>` : ''}${rot && k < 2 ? '<span class="st-rot">Si vede meglio con il telefono in orizzontale</span>' : ''}`;
    ct.textContent = `${k + 1} / ${caps.length}`;
    if (c.end) {
      txt.innerHTML = `<p class="st-end">La tavola è tutta qui. Il perché è nel testo.</p><p class="st-acts">${why ? '<button type="button" data-s="why">Perché finisce così ↓</button>' : ''}<button type="button" data-s="again">Riguarda</button><button type="button" data-s="close">Chiudi</button></p>`;
      bar.style.animation = 'none';
      clearTimeout(timer);
      (txt.querySelector('button') as HTMLElement | null)?.focus({ preventScroll: true });
      return;
    }
    txt.innerHTML = thumbs(c.imgs ?? []) + c.html;
    txt.scrollTop = 0;
    if (c.n) {
      A.hl = { n: c.n, t: performance.now() + 2800 };
      for (const e of svg.querySelectorAll(`g.ov [data-n="${c.n}"]`)) {
        e.classList.remove('hl');
        void (e as SVGElement).getBoundingClientRect();
        e.classList.add('hl');
      }
    }
    const ms = readMs(c.len) + (moved && !reduceMotion.matches ? 1200 : 0);
    bar.style.animation = 'none';
    void bar.offsetWidth;
    bar.style.animation = `st-bar ${ms}ms linear forwards`;
    arm(ms);
  };

  const onKey = (e: KeyboardEvent) => {
    if (document.querySelector('dialog[open]')) return; // la vista grande di un'immagine ha i suoi tasti
    if (e.key === 'Escape') {
      stop();
      return;
    }
    if ((e.target as Element).closest?.('input, textarea')) return;
    if (e.key === ' ' && !(e.target as Element).closest?.('button')) setPaused(!paused);
    else if (e.key === 'ArrowRight') show(k + 1);
    else if (e.key === 'ArrowLeft') show(k - 1);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  let down: [number, number] | null = null;
  const onDown = (e: PointerEvent) => {
    down = [e.clientX, e.clientY];
  };
  const onClick = (e: MouseEvent) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6 && !caps[k]?.end) setPaused(!paused);
    down = null;
  };
  sub.addEventListener('click', (e) => {
    const im = (e.target as Element).closest<HTMLButtonElement>('button[data-img]');
    if (im) {
      setPaused(true);
      openImage(im.dataset.img ?? '');
      return;
    }
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-s]');
    if (!b) return;
    switch (b.dataset.s) {
      case 'prev':
        show(k - 1);
        break;
      case 'next':
        show(k + 1);
        break;
      case 'play':
        setPaused(!paused);
        break;
      case 'again':
        j = Number.NaN;
        setPaused(false);
        show(0);
        break;
      case 'why':
        stop(false);
        why?.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
        break;
      case 'close':
        stop();
        break;
    }
  });
  // il pulsante dello schermo intero, o Esc gestito da zoom.ts, chiude anche il racconto
  const mo = new MutationObserver(() => {
    if (!wrap.classList.contains('big')) stop();
  });
  mo.observe(wrap, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('keydown', onKey, true);
  svg.addEventListener('pointerdown', onDown);
  svg.addEventListener('click', onClick);

  const stop = (refocus = true) => {
    if (active !== stop) return;
    active = null;
    clearTimeout(timer);
    mo.disconnect();
    document.removeEventListener('keydown', onKey, true);
    svg.removeEventListener('pointerdown', onDown);
    svg.removeEventListener('click', onClick);
    top.remove();
    sub.remove();
    wrap.classList.remove('story', 'st-paused');
    if (wrap.classList.contains('big')) A.ui?.big.click();
    P.goTo(n, false);
    if (refocus) from.focus({ preventScroll: true });
    svg.dispatchEvent(new CustomEvent('pave:story-end', { bubbles: true }));
  };
  active = stop;
  show(0);
  svg.dispatchEvent(new CustomEvent('pave:story', { bubbles: true }));
}

/** La prima tavola della sezione con almeno due fasi. */
const firstStory = (sec: Element | null): SVGSVGElement | undefined =>
  [...(sec?.querySelectorAll<SVGSVGElement>('svg.map[data-map]') ?? [])].find(
    (s) => (MAPS[s.dataset.map ?? '']?.phases?.length ?? 0) > 1,
  );

const GO_ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3l8 5-8 5z" fill="currentColor" stroke="none"/></svg>';

export function initStory(): void {
  const hero = document.querySelector<HTMLElement>('header.hero[data-go]');
  if (!hero) return;
  const svg = firstStory(hero.closest('section'));
  if (svg) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hero-go';
    b.innerHTML = `${GO_ICON}<span>${esc(hero.dataset.go)}</span>`;
    (hero.querySelector('.hero-in') ?? hero).append(b);
    b.addEventListener('click', () => void start(svg, b));
  }
  // sotto ogni tavola con le fasi: «Guarda», accanto a «Link»
  document.addEventListener('pave:player', (e) => {
    const s = e.target as SVGSVGElement;
    const bar = s.closest('.fig')?.querySelector('.plbar');
    if (!bar || bar.querySelector('.pstory')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pstory';
    b.title = 'La tavola a schermo intero, fase dopo fase, con la chiave come sottotitoli';
    b.innerHTML = `${GO_ICON}<span>Guarda</span>`;
    bar.prepend(b);
    b.addEventListener('click', () => void start(s, b));
  });
}
