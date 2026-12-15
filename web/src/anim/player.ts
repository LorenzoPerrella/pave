/* Player delle fasi, sotto ogni tavola che ne ha almeno due: play/pausa, fase precedente e successiva,
   cursore, velocità 1×/2×, «Tutto» (stato finale) e «Segui» (riprende la camera dopo uno zoom a mano).
   Al caricamento la tavola mostra lo stato finale; play riparte dall'inizio. Con prefers-reduced-motion
   le fasi scattano senza transizioni e la camera salta. */
import type { Atlas } from '../atlas/prepare';
import { esc } from '../atlas/sides';
import { reduceMotion, tween } from '../atlas/zoom';
import { applyState, endOf, phaseAt, phaseView } from './timeline';

/** Durata di una fase a velocità 1×, in millisecondi. */
const PHASE_MS = 2600;
/** Durata del passaggio animato a una fase (fase successiva o scrollytelling). */
const GOTO_MS = 1500;
const CAMERA_MS = 1100;

export interface Player {
  /** porta la tavola alla fine della fase j (j ≥ numero di fasi: stato finale), con o senza animazione */
  goTo(j: number, animate?: boolean): void;
  play(): void;
  pause(): void;
  /** imposta il tempo direttamente (strumenti e test) */
  seek(t: number): void;
  readonly bar: HTMLElement;
}

const players = new WeakMap<SVGSVGElement, Player>();
export const playerOf = (svg: SVGSVGElement): Player | undefined => players.get(svg);

const ICON = {
  play: '<path d="M5 3l8 5-8 5z" fill="currentColor"/>',
  pause: '<path d="M5 3v10M11 3v10"/>',
  prev: '<path d="M4 3v10M13 3 6 8l7 5"/>',
  next: '<path d="M12 3v10M3 3l7 5-7 5"/>',
};
const ico = (n: keyof typeof ICON) => `<svg viewBox="0 0 16 16" aria-hidden="true">${ICON[n]}</svg>`;

export function initPlayer(svg: SVGSVGElement, A: Atlas): Player | null {
  const n = A.phases.length;
  const wrap = svg.closest('.mapwrap');
  if (n < 2 || !wrap) return null;
  const bar = document.createElement('div');
  bar.className = 'player';
  bar.innerHTML = `<button type="button" data-a="play" aria-label="Riproduci le fasi" title="Riproduci (spazio)">${ico('play')}</button><button type="button" data-a="prev" aria-label="Fase precedente" title="Fase precedente (←)">${ico('prev')}</button><button type="button" data-a="next" aria-label="Fase successiva" title="Fase successiva (→)">${ico('next')}</button><div class="ptrack"><input type="range" min="0" max="${n * 1000}" step="1" value="${n * 1000}" aria-label="Fasi"><div class="pticks">${A.phases.map((_, j) => `<span style="left:${((j / n) * 100).toFixed(3)}%"></span>`).join('')}</div></div><span class="plab" aria-live="polite"></span><button type="button" data-a="speed" class="ptxt" title="Velocità">1×</button><button type="button" data-a="all" class="ptxt" title="Tutte le fasi insieme" disabled>Tutto</button><button type="button" data-a="follow" class="ptxt" title="La vista torna a seguire le fasi" hidden>Segui</button>`;
  wrap.append(bar); // dentro il contenitore: resta con la mappa nello schermo intero e nello scrollytelling
  const q = <T extends HTMLElement>(s: string) => bar.querySelector(s) as T;
  const bPlay = q<HTMLButtonElement>('[data-a=play]');
  const bAll = q<HTMLButtonElement>('[data-a=all]');
  const bFollow = q<HTMLButtonElement>('[data-a=follow]');
  const rng = q<HTMLInputElement>('input');
  const lab = q<HTMLSpanElement>('.plab');

  let playing = false;
  let speed = 1;
  let follow = true;
  let raf = 0;
  let last = 0;
  /** orologio della riproduzione: con il movimento ridotto la tavola mostra la fase intera, l'orologio avanza */
  let clock = A.t;
  /** passaggio animato in corso: da t0 a t1 */
  let go: { t0: number; t1: number; s: number } | null = null;

  const label = (t: number) => {
    const j = phaseAt(t, n);
    if (j < 0) return 'Tutte le fasi';
    const p = A.phaseDefs[j];
    return p?.t ?? p?.id ?? '';
  };
  const ui = () => {
    const t = A.t;
    bPlay.innerHTML = ico(playing ? 'pause' : 'play');
    bPlay.setAttribute('aria-label', playing ? 'Pausa' : 'Riproduci le fasi');
    bPlay.title = playing ? 'Pausa (spazio)' : 'Riproduci (spazio)';
    rng.value = String(Math.round(t * 1000));
    rng.setAttribute('aria-valuetext', label(t));
    lab.innerHTML = esc(label(t));
    bAll.disabled = phaseAt(t, n) < 0;
    bFollow.hidden = follow || phaseAt(t, n) < 0 || !phaseView(A, 0);
  };
  const camera = (j: number) => {
    if (!follow) return;
    const v = phaseView(A, j);
    if (v) tween(svg, A, v, CAMERA_MS);
  };
  /** imposta il tempo; la camera si muove quando cambia la fase */
  const setT = (t: number) => {
    clock = t;
    const before = phaseAt(A.t, n);
    const shown = reduceMotion.matches && t < n ? endOf(Math.floor(t)) : t;
    applyState(svg, A, Math.min(n, Math.max(0, shown)));
    const after = phaseAt(A.t, n);
    if (after !== before) camera(after);
    ui();
  };
  const frame = (now: number) => {
    const dt = Math.min(100, now - last);
    last = now;
    if (go) {
      const u = Math.min(1, (now - go.s) / (reduceMotion.matches ? 1 : GOTO_MS));
      setT(go.t0 + (go.t1 - go.t0) * u);
      if (u >= 1) go = null;
    } else if (playing) {
      const t = clock + (dt * speed) / PHASE_MS;
      if (t >= n) {
        playing = false;
        setT(n);
        svg.dispatchEvent(new CustomEvent('pave:played', { bubbles: true })); // la guida suggerisce che cosa vedere dopo
      } else setT(t);
    }
    if (go || playing) raf = requestAnimationFrame(frame);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const P: Player = {
    bar,
    play() {
      go = null;
      if (phaseAt(clock, n) < 0 || clock >= n - 0.001) setT(0);
      playing = true;
      svg.dispatchEvent(new CustomEvent('pave:play', { bubbles: true }));
      ui();
      run();
    },
    pause() {
      playing = false;
      go = null;
      cancelAnimationFrame(raf);
      ui();
    },
    goTo(j, animate = true) {
      playing = false;
      if (j >= n) {
        go = null;
        setT(n);
        return;
      }
      const jj = Math.max(0, j);
      if (!animate || reduceMotion.matches) {
        go = null;
        setT(endOf(jj));
        return;
      }
      // la fase riparte dal suo inizio e si disegna
      setT(jj);
      go = { t0: jj, t1: endOf(jj), s: performance.now() };
      run();
    },
    seek(t) {
      playing = false;
      go = null;
      setT(t);
    },
  };
  players.set(svg, P);

  bar.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b) return;
    const j = phaseAt(A.t, n);
    switch (b.dataset.a) {
      case 'play':
        if (playing) P.pause();
        else P.play();
        break;
      case 'prev':
        P.goTo(j < 0 ? n - 1 : Math.max(0, j - 1));
        break;
      case 'next':
        P.goTo(j < 0 ? 0 : j + 1);
        break;
      case 'speed':
        speed = speed === 1 ? 2 : 1;
        b.textContent = `${speed}×`;
        break;
      case 'all':
        follow = true;
        P.goTo(n);
        break;
      case 'follow':
        follow = true;
        camera(j);
        ui();
        break;
    }
  });
  rng.addEventListener('input', () => {
    playing = false;
    go = null;
    setT(Number(rng.value) / 1000);
  });
  bar.addEventListener('keydown', (e) => {
    const tg = e.target as HTMLElement;
    if (e.key === ' ' && tg.tagName !== 'BUTTON') {
      e.preventDefault();
      if (playing) P.pause();
      else P.play();
    } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && tg === rng) {
      e.preventDefault();
      const j = phaseAt(A.t, n);
      if (e.key === 'ArrowLeft') P.goTo(j < 0 ? n - 1 : Math.max(0, j - 1));
      else P.goTo(j < 0 ? 0 : j + 1);
    }
  });
  // zoom a mano mentre le fasi scorrono: la camera smette di seguire finché non si preme «Segui»
  const manual = () => {
    if (phaseAt(A.t, n) < 0 || !follow) return;
    follow = false;
    ui();
  };
  svg.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) manual();
  });
  svg.addEventListener('dblclick', manual);
  svg.addEventListener('pointerdown', () => {
    if (svg.classList.contains('zoomed')) manual();
  });
  svg.addEventListener('keydown', (e) => {
    if (['+', '=', '-', '_', '0'].includes(e.key) || e.key.startsWith('Arrow')) manual();
  });
  wrap.querySelector('.zctl')?.addEventListener('click', manual);

  A.hooks.push(() => applyState(svg, A, A.t));
  ui();
  // eventi per la guida (page/guide.ts): player pronto, riproduzione avviata, riproduzione finita
  svg.dispatchEvent(new CustomEvent('pave:player', { bubbles: true }));
  return P;
}
