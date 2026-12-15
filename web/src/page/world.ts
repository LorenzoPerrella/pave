/* La carta come mondo (pilot P1).
   Sulla carta d'Europa della home le città si toccano: al passaggio la scheda d'anteprima dice che cosa c'è, un
   clic porta la camera sulla città e poi apre l'episodio (o il volume di Parigi; per Berlino, due episodi, la
   scheda chiede quale). Su telefono il primo tocco apre la scheda, il secondo la pagina. Sulla pianta d'insieme
   di Parigi gli episodi sono «livelli»: un segno con l'anno sul luogo chiave di ciascuno.
   Sotto la carta d'Europa il cursore del tempo accende le città negli anni delle loro giornate; la prima volta
   che la carta entra nello schermo, le giornate si accendono da sole dal 1789 al 1968 (si salta con un clic o
   scorrendo; con il movimento ridotto non succede). I segni stanno in un gruppo sopra la tavola, ridisegnato a
   ogni cambio di vista con la stessa dimensione sullo schermo dei simboli. */
import { ATLAS } from '../atlas';
import { PXK } from '../atlas/overlay';
import type { Atlas } from '../atlas/prepare';
import type { Pt, XY } from '../atlas/types';
import { reduceMotion, tween } from '../atlas/zoom';
import { marker } from '../chronology';
import { CITIES, EVENTS, type Ev } from '../data/events';
import { LEVELS } from '../data/levels';
import { PLACES } from '../data/places';
import { EPISODES } from '../episodes';
import { hideCard, hideSoon, pinnedFor, showCard, type Target, targetHref, targetsOf } from './preview';

const NS = 'http://www.w3.org/2000/svg';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
const yearOf = (e: Ev) => Number(e.d.slice(0, 4));
/** Gli anni con almeno una giornata, in ordine: i passi del cursore e dell'apertura. */
export const YEARS: readonly number[] = [...new Set(EVENTS.map(yearOf))].sort((a, b) => a - b);

interface Spot {
  key: string;
  ids: string[];
  at: XY;
  label: string;
  /** solo sulla carta d'Europa: la città, per le giornate del cursore */
  city?: string;
}

/** Stato del tempo: anno corrente (null: tutte le giornate) e, nell'apertura, il passo raggiunto. */
interface Time {
  year: number | null;
  /** nell'apertura le città già accese restano accese */
  sweep: boolean;
}

function spots(id: string, A: Atlas): Spot[] {
  const P = (q: Pt): XY => A.P(typeof q === 'string' ? PLACES[q] : q);
  if (id === 'meuropa')
    return CITIES.map((c) => ({
      key: c.id,
      ids: c.page ? ['parigi'] : EPISODES.filter((e) => e.city === c.id).map((e) => e.id),
      at: P(c.place as keyof typeof PLACES),
      label: c.name,
      city: c.id,
    }));
  if (id === 'm0')
    return EPISODES.flatMap((e) => {
      const q = LEVELS[e.id];
      return e.city === 'parigi' && q ? [{ key: e.id, ids: [e.id], at: P(q), label: e.nav }] : [];
    });
  return [];
}

/** Testo in coordinate della tavola: oltre i 1000 metri di corpo si scala con una transform, perché i browser
    limitano il corpo del testo (sulla carta d'Europa 1 px vale chilometri). */
function text(x: number, y: number, fs: number, sw: number, cls: string, t: string): string {
  const d = Math.max(1, fs / 1000);
  return `<text class="${cls}" transform="translate(${f1(x)} ${f1(y)}) scale(${f1(d)})" style="font-size:${f1(fs / d)}px;stroke-width:${f1(sw / d)}px">${esc(t)}</text>`;
}

const scaleK = (svg: SVGSVGElement, A: Atlas): number => {
  const r = svg.getBoundingClientRect();
  const s = r.width && r.height ? Math.min(r.width / A.v[2], r.height / A.v[3]) : 720 / A.v[2];
  return PXK / s;
};

/** Il velo scuro tra il fondo e i simboli (lo stesso della notte delle fasi), per l'apertura e il cursore. */
function veil(svg: SVGSVGElement, A: Atlas, dark: number): void {
  svg.style.setProperty('--dark', dark.toFixed(2));
  if (dark <= 0 || svg.querySelector('rect.night')) return;
  const [x, y, w, h] = A.full;
  const r = document.createElementNS(NS, 'rect');
  r.setAttribute('class', 'night');
  for (const [k, v] of [
    ['x', x - w],
    ['y', y - h],
    ['width', 3 * w],
    ['height', 3 * h],
  ] as const)
    r.setAttribute(k, f1(v));
  svg.querySelector('g.ov')?.before(r);
}

/** Disegna il gruppo dei segni sopra la tavola. */
function draw(svg: SVGSVGElement, A: Atlas, sp: readonly Spot[], time: Time): void {
  let g = svg.querySelector<SVGGElement>('g.world');
  if (!g) {
    g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'world');
  }
  svg.append(g); // sempre in cima: overlay() riscrive il suo gruppo, non questo
  const k = scaleK(svg, A);
  const focused = (document.activeElement as Element | null)?.closest?.('g.go')?.getAttribute('data-key');
  const out: string[] = [];
  const lvl = A.id === 'm0';
  const taken: [number, number, number, number][] = [];
  const y = time.year;
  if (y != null) {
    const v = A.v;
    out.push(text(v[0] + 22 * k, v[1] + 64 * k, 52 * k, 6 * k, 'yr', String(y)));
  }
  for (const s of sp) {
    const [x, yy] = s.at;
    let extra = '';
    if (y != null && s.city) {
      const evs = EVENTS.filter((e) => e.city === s.city);
      const now = evs.filter((e) => yearOf(e) <= y && yearOf(e) > y - (time.sweep ? 1 : 3));
      const lit = time.sweep ? evs.some((e) => yearOf(e) <= y) : now.length > 0;
      if (lit)
        extra += `<circle class="yr-halo${now.length ? ' now' : ''}" cx="${f1(x)}" cy="${f1(yy)}" r="${f1((now.length ? 20 : 12) * k)}"/>`;
      extra += now
        .map((e, i) => marker(e, x + (i - (now.length - 1) / 2) * 15 * k, yy + 20 * k, 6 * k, 'yr-ev'))
        .join('');
    }
    const dim = y != null && s.city && !extra.includes('yr-halo') ? ' dim' : '';
    let lab = '';
    if (lvl) {
      const fs = 17 * k;
      const w = s.label.length * fs * 0.55;
      const box: [number, number, number, number] = [x + 9 * k, yy - fs * 0.6, x + 11 * k + w, yy + fs * 0.5];
      const free = !taken.some((b) => b[0] < box[2] && box[0] < b[2] && b[1] < box[3] && box[1] < b[3]);
      if (free) {
        taken.push(box);
        lab = text(x + 10 * k, yy + fs * 0.35, fs, 4 * k, 'lvl-t', s.label);
      }
    }
    const aria = s.ids.length > 1 ? `${s.label}: ${s.ids.length} episodi` : s.label;
    out.push(
      `<g class="go${lvl ? ' lvl' : ''}${dim}" data-key="${esc(s.key)}" tabindex="0" role="link" aria-label="${esc(aria)}">${extra}<circle class="go-pulse" cx="${f1(x)}" cy="${f1(yy)}" r="${f1(7 * k)}" style="stroke-width:${f1(2 * k)}px"/>${lvl ? `<circle class="lvl-dot" cx="${f1(x)}" cy="${f1(yy)}" r="${f1(6.5 * k)}" style="stroke-width:${f1(2 * k)}px"/>${lab}` : ''}<circle class="go-hit" cx="${f1(x)}" cy="${f1(yy)}" r="${f1((lvl ? 15 : 24) * k)}"/></g>`,
    );
  }
  g.innerHTML = out.join('');
  if (focused) g.querySelector<SVGGElement>(`g.go[data-key="${focused}"]`)?.focus();
}

/** Camera sulla città, poi la pagina (subito, con il movimento ridotto). */
function fly(svg: SVGSVGElement, A: Atlas, at: XY, href: string): void {
  hideCard(true);
  if (reduceMotion.matches) {
    location.href = href;
    return;
  }
  const w = A.full[2] / (A.id === 'm0' ? 4 : 6);
  const h = (w * A.full[3]) / A.full[2];
  svg.classList.add('flying');
  tween(svg, A, [at[0] - w / 2, at[1] - h / 2, w, h], 650);
  setTimeout(() => {
    location.href = href;
  }, 680);
}

function wire(svg: SVGSVGElement, A: Atlas): void {
  const sp = spots(A.id, A);
  if (!sp.length) return;
  const time: Time = { year: null, sweep: false };
  const redraw = () => draw(svg, A, sp, time);
  A.hooks.push(redraw);
  redraw();
  const spotOf = (el: Element) => sp.find((s) => s.key === el.getAttribute('data-key'));
  const go = (s: Spot, t: Target) => fly(svg, A, s.at, targetHref(t));
  const card = (el: Element, s: Spot, pin: boolean) =>
    showCard(el, targetsOf(s.ids), {
      pin,
      note: s.ids.length > 1 ? `${esc(s.label)}: due episodi, quale?` : '',
      onGo: (t, ev) => {
        ev.preventDefault();
        go(s, t);
      },
    });
  const activate = (el: Element, touch: boolean) => {
    const s = spotOf(el);
    if (!s) return;
    const ts = targetsOf(s.ids);
    if ((touch && !pinnedFor(el)) || ts.length > 1) card(el, s, true);
    else if (ts[0]) go(s, ts[0]);
  };

  let down: [number, number] | null = null;
  let touch = false;
  svg.addEventListener('pointerdown', (e) => {
    down = [e.clientX, e.clientY];
    touch = e.pointerType !== 'mouse';
  });
  svg.addEventListener('click', (e) => {
    const el = (e.target as Element).closest('g.go');
    if (!el || (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6)) return;
    activate(el, touch);
  });
  svg.addEventListener('pointerover', (e) => {
    const el = (e.target as Element).closest('g.go');
    const s = el && spotOf(el);
    if (e.pointerType === 'mouse' && el && s && !svg.classList.contains('drag')) card(el, s, false);
  });
  svg.addEventListener('pointerout', (e) => {
    const from = (e.target as Element).closest('g.go');
    if (from && !from.contains(e.relatedTarget as Node | null)) hideSoon();
  });
  svg.addEventListener('focusin', (e) => {
    const el = (e.target as Element).closest('g.go');
    const s = el && spotOf(el);
    if (el && s) card(el, s, false);
  });
  svg.addEventListener('focusout', () => hideSoon());
  svg.addEventListener('keydown', (e) => {
    const el = (e.target as Element).closest('g.go');
    if (!el || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    activate(el, false);
  });

  if (A.id === 'meuropa') slider(svg, A, time, redraw);
  if (A.id === 'm0') seen(svg, () => document.dispatchEvent(new CustomEvent('pave:livelli')));
}

/** Una volta sola, quando l'elemento è per buona parte nello schermo. */
function seen(el: Element, fn: () => void, ratio = 0.55): void {
  const io = new IntersectionObserver(
    (es) => {
      if (es.some((e) => e.isIntersecting && e.intersectionRatio >= ratio - 0.01)) {
        io.disconnect();
        fn();
      }
    },
    { threshold: ratio },
  );
  io.observe(el);
}

/** Il cursore del tempo sotto la carta d'Europa, e l'apertura che lo fa scorrere da solo. */
function slider(svg: SVGSVGElement, A: Atlas, time: Time, redraw: () => void): void {
  const wrap = svg.closest('.mapwrap');
  if (!wrap) return;
  const bar = document.createElement('div');
  bar.className = 'tslide';
  bar.innerHTML = `<button type="button" class="ts-play" aria-label="Fai scorrere gli anni" title="Fai scorrere gli anni">▶</button><input type="range" min="${YEARS[0]}" max="${YEARS.at(-1)}" step="1" value="${YEARS.at(-1)}" aria-label="Anno"><output>Tutti gli anni</output><button type="button" class="ts-all" disabled>Tutti</button>`;
  wrap.after(bar);
  const rng = bar.querySelector('input') as HTMLInputElement;
  const out = bar.querySelector('output') as HTMLOutputElement;
  const bPlay = bar.querySelector('.ts-play') as HTMLButtonElement;
  const bAll = bar.querySelector('.ts-all') as HTMLButtonElement;
  let timer = 0;

  const set = (y: number | null, sweep = false) => {
    time.year = y;
    time.sweep = sweep;
    veil(svg, A, y == null ? 0 : 0.85);
    svg.classList.toggle('timed', y != null);
    out.textContent = y == null ? 'Tutti gli anni' : String(y);
    if (y != null) rng.value = String(y);
    else rng.value = rng.max;
    bAll.disabled = y == null;
    redraw();
  };
  const stop = () => {
    clearTimeout(timer);
    timer = 0;
    bPlay.textContent = '▶';
    bPlay.setAttribute('aria-label', 'Fai scorrere gli anni');
  };
  /** Scorre gli anni con giornate da y0; alla fine onEnd (o resta sull'ultimo anno). */
  const run = (y0: number, ms: number, sweep: boolean, onEnd?: () => void) => {
    stop();
    let i = Math.max(
      0,
      YEARS.findIndex((y) => y >= y0),
    );
    bPlay.textContent = '❚❚';
    bPlay.setAttribute('aria-label', 'Ferma');
    const step = () => {
      const y = YEARS[i];
      if (y == null) {
        stop();
        onEnd?.();
        return;
      }
      set(y, sweep);
      i += 1;
      timer = window.setTimeout(step, ms);
    };
    step();
  };
  rng.addEventListener('input', () => {
    stop();
    set(Number(rng.value));
  });
  bPlay.addEventListener('click', () => {
    if (timer) stop();
    else run(time.year == null || time.year >= (YEARS.at(-1) ?? 0) ? (YEARS[0] ?? 1789) : time.year + 1, 700, false);
  });
  bAll.addEventListener('click', () => {
    stop();
    set(null);
  });

  // l'apertura: una volta per sessione, non con il movimento ridotto né in un link diretto alla tavola
  const opened = () => document.dispatchEvent(new CustomEvent('pave:aperto'));
  let once = false;
  try {
    once = sessionStorage.getItem('pave-apertura') === '1';
  } catch {
    once = true;
  }
  if (once || reduceMotion.matches || window.PAVE_STATIC || location.hash.startsWith('#meuropa')) {
    seen(svg, opened);
    return;
  }
  seen(svg, () => {
    try {
      sessionStorage.setItem('pave-apertura', '1');
    } catch {
      /* niente */
    }
    svg.dataset.opening = '1';
    // si salta con un clic, un tasto, lo zoom, o scorrendo finché la carta esce dallo schermo
    const away = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.intersectionRatio < 0.25)) end();
      },
      { threshold: [0.25] },
    );
    const end = () => {
      if (!svg.dataset.opening) return;
      delete svg.dataset.opening;
      away.disconnect();
      stop();
      set(null);
      opened();
    };
    away.observe(svg);
    svg.addEventListener('pointerdown', end, { once: true });
    svg.addEventListener('keydown', end, { once: true });
    svg.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) end();
    });
    set(YEARS[0] ?? 1789, true);
    timer = window.setTimeout(() => run(YEARS[0] ?? 1789, 330, true, () => setTimeout(end, 900)), 700);
  });
}

/** Collega le tavole che hanno segni da toccare (carta d'Europa, pianta d'insieme), quando sono disegnate. */
export function initWorld(): void {
  document.addEventListener('pave:ready', (e) => {
    const svg = e.target as SVGSVGElement;
    const A = ATLAS.state(svg);
    if (A && (A.id === 'meuropa' || A.id === 'm0')) wire(svg, A);
  });
}
