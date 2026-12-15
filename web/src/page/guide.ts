/* Pavé, la guida: un sanpietrino col berretto frigio che, in basso a sinistra, suggerisce dove andare (la carta,
   il pulsante ▶, la tappa successiva, che cosa guardare dopo). Non parla mai del contenuto: le tavole e i testi
   lo dicono già. Ogni suggerimento compare una volta sola per pagina (localStorage pave-guida-visti); «Faccio
   da solo» spegne la guida in tutto il sito (pave-guida = off) e il piede la riaccende. Nelle pagine gravi
   (massacri, epilogo) Pavé non parla: compare solo in fondo, raccolto, col berretto in mano. */

import { TOUR } from '../data/tour';
import { EPISODES } from '../episodes';
import { glyph, loadPave, type PaveData, POSES, type Pose } from './pave-glyph';
import { root } from './root';

const KEY = 'pave-guida';
const SEEN = 'pave-guida-visti';
/** Pagine in cui Pavé tace: le giornate con i massacri e l'epilogo. */
export const GRAVE: ReadonlySet<string> = new Set(['e1848g', 'e1871', 'e1919b', 'e1944w', 'epilogo']);

interface Tip {
  id: string;
  pose: Pose;
  /** testo della nuvoletta (HTML) */
  say: string;
  /** link o pulsanti sotto il testo (HTML) */
  act?: string;
  /** la nuvoletta resta finché il lettore non la chiude */
  stay?: boolean;
  /** dopo il testo, prima di chiudersi */
  onAct?: (el: HTMLElement) => void;
}

const store = {
  get(k: string): string | null {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string | null): void {
    try {
      if (v == null) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    } catch {
      /* navigazione privata: la guida non ricorda */
    }
  },
};

export const guideOn = (): boolean => store.get(KEY) !== 'off';
const page = () => document.body.dataset.page ?? '';
const seen = (): string[] => {
  try {
    const v = JSON.parse(store.get(SEEN) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
};
const wasSeen = (id: string) => seen().includes(`${page()}:${id}`);
const markSeen = (id: string) => store.set(SEEN, JSON.stringify([...seen(), `${page()}:${id}`].slice(-300)));
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let box: HTMLElement | null = null;
let hideTimer = 0;
let current = '';

/** Toglie la guida dallo schermo (con un saltello all'ingiù, se il movimento non è ridotto). */
function hide(): void {
  const b = box;
  if (!b) return;
  box = null;
  current = '';
  clearTimeout(hideTimer);
  b.classList.add('out');
  setTimeout(() => b.remove(), reduce() ? 0 : 400);
}

/** Mostra un suggerimento, se la guida è accesa e il lettore non l'ha già visto in questa pagina. */
async function show(t: Tip, force = false): Promise<void> {
  if (!force && (!guideOn() || wasSeen(t.id) || GRAVE.has(page()))) return;
  if (document.querySelector('dialog[open]') || document.fullscreenElement) return;
  let d: PaveData;
  try {
    d = await loadPave();
  } catch {
    return; // senza i tratti delle pose la guida non compare: il sito funziona lo stesso
  }
  if (current === t.id) return;
  markSeen(t.id);
  box?.remove();
  clearTimeout(hideTimer);
  const el = document.createElement('aside');
  el.className = 'guide';
  el.setAttribute('aria-label', 'Pavé, la guida');
  el.innerHTML = `<div class="g-fig">${glyph(d, t.pose)}</div><div class="g-bub" role="status"><p>${t.say}</p>${t.act ? `<div class="g-act">${t.act}</div>` : ''}<button type="button" class="g-off">Faccio da solo</button><button type="button" class="g-x" aria-label="Chiudi">×</button></div>`;
  document.body.append(el);
  box = el;
  current = t.id;
  requestAnimationFrame(() => el.classList.add('in'));
  el.querySelector('.g-x')?.addEventListener('click', hide);
  el.querySelector('.g-off')?.addEventListener('click', () => turnOff(d));
  t.onAct?.(el);
  if (!t.stay) {
    const arm = () => {
      clearTimeout(hideTimer);
      hideTimer = window.setTimeout(hide, 12000);
    };
    el.addEventListener('pointerenter', () => clearTimeout(hideTimer));
    el.addEventListener('pointerleave', arm);
    el.addEventListener('focusin', () => clearTimeout(hideTimer));
    arm();
  }
}

function turnOff(d: PaveData): void {
  store.set(KEY, 'off');
  footLink();
  const b = box;
  if (!b) return;
  const fig = b.querySelector('.g-fig');
  if (fig) fig.innerHTML = glyph(d, 'saluta');
  const bub = b.querySelector('.g-bub');
  if (bub) bub.innerHTML = '<p>Va bene. Se mi cerchi, sono in fondo alla pagina.</p>';
  clearTimeout(hideTimer);
  hideTimer = window.setTimeout(hide, 2600);
}

/** Il link del piede che riaccende la guida, visibile solo quando è spenta. */
function footLink(): void {
  for (const s of document.querySelectorAll<HTMLElement>('[data-guida]')) s.hidden = guideOn();
}

/** Quando un elemento entra per buona parte nello schermo, una volta sola. clear: altezza in basso da lasciare
    libera (dove compare Pavé), perché la guida non copra quello che indica. */
function whenSeen(el: Element | null, fn: () => void, ratio = 0.5, clear = 0): void {
  if (!el) return;
  const io = new IntersectionObserver(
    (es) => {
      if (es.some((e) => e.isIntersecting && e.intersectionRatio >= ratio - 0.01)) {
        io.disconnect();
        fn();
      }
    },
    { threshold: ratio, rootMargin: `0px 0px -${clear}px 0px` },
  );
  io.observe(el);
}

/** I link del «Confronto» verso altri episodi: data e titolo da EPISODES, al massimo tre. */
function comparisons(): string {
  const h = [...document.querySelectorAll('main h3')].find((x) => x.textContent?.trim() === 'Confronto');
  if (!h) return '';
  const files: string[] = [];
  for (let n = h.nextElementSibling; n && n.tagName !== 'H3'; n = n.nextElementSibling)
    for (const a of n.querySelectorAll<HTMLAnchorElement>('a[href$=".html"]')) {
      const f =
        (a.getAttribute('href') ?? '')
          .split('/')
          .pop()
          ?.replace(/\.html$/, '') ?? '';
      if (!files.includes(f)) files.push(f);
    }
  // gli episodi del precedente e del successivo li propone già la pagina
  const pager = [...document.querySelectorAll<HTMLAnchorElement>('nav.pager a')].map(
    (a) =>
      (a.getAttribute('href') ?? '')
        .split('/')
        .pop()
        ?.replace(/\.html$/, '') ?? '',
  );
  const me = page();
  return EPISODES.filter((e) => files.includes(e.file) && !pager.includes(e.file) && e.id !== me)
    .sort((a, b) => files.indexOf(a.file) - files.indexOf(b.file))
    .slice(0, 3)
    .map((e) => `<a href="${root()}episodi/${e.file}.html"><span>${esc(e.date)}</span> ${esc(e.title)}</a>`)
    .join('');
}

/** «E adesso?»: a fine episodio, o quando la tavola ha finito le sue fasi. */
function next(): void {
  const links = comparisons();
  if (!links) return;
  void show({ id: 'dopo', pose: 'indica', say: 'E adesso? Da qui ti porto a vedere:', act: links, stay: true });
}

/** Il primo player che si costruisce (le tavole si disegnano quando si avvicinano): «Premi ▶», con il pulsante
    che lo fa partire. Finita la riproduzione, «E adesso?». */
function playTip(): void {
  let started = false;
  document.addEventListener('pave:play', () => {
    started = true;
    if (current === 'play') hide();
  });
  document.addEventListener('pave:played', next, { once: true });
  document.addEventListener(
    'pave:player',
    (e) => {
      const bar = (e.target as Element).closest('.mapwrap')?.querySelector<HTMLElement>('.player');
      const btn = bar?.querySelector<HTMLButtonElement>('[data-a=play]');
      if (!bar || !btn) return;
      whenSeen(
        bar,
        () => {
          if (started) return;
          void show({
            id: 'play',
            pose: 'indica',
            say: 'Premi ▶ e guarda la giornata, fase per fase.',
            act: '<button type="button" data-go>▶ Guarda</button>',
            onAct: (el) =>
              el.querySelector('[data-go]')?.addEventListener('click', () => {
                hide();
                btn.click();
              }),
          });
        },
        1,
        230,
      );
    },
    { once: true },
  );
}

/** Nel percorso: a che punto sei e come si va avanti (la barra in basso). */
function tourTip(): boolean {
  const n = Number(new URLSearchParams(location.search).get('tappa'));
  if (!Number.isInteger(n) || !TOUR[n - 1]) return false;
  const last = n === TOUR.length;
  const say =
    n === 1
      ? `Si parte: tappa 1 di ${TOUR.length}. Guarda la tavola, poi «2\u00a0→» qui sotto ti porta avanti.`
      : last
        ? `Ultima tappa, la ${n}. Quando hai visto, «Fine\u00a0→» chiude il percorso.`
        : `Tappa ${n} di ${TOUR.length}. Quando hai visto, «${n + 1}\u00a0→» qui sotto ti porta avanti.`;
  setTimeout(() => void show({ id: `tappa${n}`, pose: 'legge', say }), 1200);
  return true;
}

/** Pagine gravi: Pavé in silenzio, in fondo, col berretto in mano. */
async function grave(): Promise<void> {
  if (!guideOn()) return;
  const at = document.querySelector('nav.pager') ?? document.querySelector('footer.site');
  if (!at) return;
  try {
    const d = await loadPave();
    const el = document.createElement('div');
    el.className = 'pv-still';
    el.innerHTML = glyph(d, 'raccolto');
    at.before(el);
  } catch {
    /* niente figura */
  }
}

/** Le pose in una pagina (pilota.html): <div data-pv-pose="saluta"></div>, o "tutte". */
async function figures(): Promise<void> {
  const els = document.querySelectorAll<HTMLElement>('[data-pv-pose]');
  if (!els.length) return;
  const d = await loadPave();
  for (const el of els) {
    const p = el.dataset.pvPose as Pose | 'tutte';
    el.innerHTML = (p === 'tutte' ? POSES : [p])
      .map((x) => `<figure>${glyph(d, x, `Pavé: ${x}`)}<figcaption>${x}</figcaption></figure>`)
      .join('');
  }
}

/** La faccina della ricerca senza risultati (page/search.ts): HTML, o '' con la guida spenta. */
export async function searchEmpty(): Promise<string> {
  if (!guideOn()) return '';
  try {
    const d = await loadPave();
    return `<div class="srch-pv">${glyph(d, 'pensa')}<p>Non trovo niente. Prova <button type="button" data-try="barricata">barricata</button>.</p></div>`;
  } catch {
    return '';
  }
}

export function initGuide(): void {
  footLink();
  for (const s of document.querySelectorAll<HTMLElement>('[data-guida]'))
    s.querySelector('a')?.addEventListener('click', (e) => {
      e.preventDefault();
      store.set(KEY, null);
      footLink();
      void show({ id: 'eccomi', pose: 'saluta', say: 'Eccomi. Ti faccio strada io.' }, true);
    });
  for (const b of document.querySelectorAll<HTMLElement>('[data-guida-reset]'))
    b.addEventListener('click', () => {
      store.set(SEEN, null);
      store.set(KEY, null);
      footLink();
      void show({ id: 'eccomi', pose: 'saluta', say: 'Fatto: ricomincio da capo. Ti faccio strada io.' }, true);
    });
  void figures();
  if (GRAVE.has(page())) {
    void grave();
    return;
  }
  // negli screenshot di controllo (pave shots) la guida non parla: coprirebbe le pagine
  if (!guideOn() || window.PAVE_STATIC) return;
  // la carta d'Europa avvisa quando è in vista e, se c'è, l'apertura è finita; la pianta di Parigi quando è in vista
  document.addEventListener(
    'pave:aperto',
    () => void show({ id: 'ciao', pose: 'saluta', say: 'Ciao, sono Pavé. Tocca una città: ti ci porto io.' }),
    { once: true },
  );
  document.addEventListener(
    'pave:livelli',
    () =>
      void show({
        id: 'livelli',
        pose: 'indica',
        say: 'Ogni segno sulla pianta è un episodio, sul suo luogo. Toccane uno: ti ci porto.',
      }),
    { once: true },
  );
  if (tourTip()) return;
  playTip();
  whenSeen(document.querySelector('nav.pager'), next, 0.6);
}
