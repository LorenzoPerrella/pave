/* Trailer di un episodio (pilot P4), per invitare e condividere: trailer.html?ep=ID, con i dati di
   data/trailers.json. Quattro scene in 16:9: la domanda; la tavola che avanza per le prime fasi, con la prima
   frase della chiave; tre immagini della galleria con un lento zoom; Pavé, con la carta in mano, che rimanda
   alla scheda. Non dà la risposta: le fasi si fermano prima. Con &rec=1 non parte da solo: pave video lo
   avvia con window.PAVE_TRAILER() quando body[data-ready] c'è, e legge in body[data-t0] e body[data-t1]
   (millisecondi dall'epoca) l'inizio e la fine. &speed=N lo accelera (test). Niente testo nuovo. */
import { playerOf } from '../anim/player';
import { ensure } from '../atlas';
import { esc } from '../atlas/sides';
import IMAGES from '../data/images.gen.json';
import TRAILERS from '../data/trailers.json';
import { EPISODES } from '../episodes';
import { glyph, loadPave } from './pave-glyph';
import { root } from './root';

export interface Trailer {
  where: string;
  q: string;
  map: string;
  phases: number;
  imgs: string[];
  /** ingrandimento iniziale di un'immagine, per togliere il cartoncino delle stampe */
  z?: Record<string, number>;
}
export const trailerOf = (ep: string): Trailer | undefined => (TRAILERS as Record<string, Trailer>)[ep];

/** Il pulsante del trailer per la scheda d'anteprima (page/preview.ts), se l'episodio ne ha uno. */
export const trailerButton = (ep: string, label = 'Trailer'): string =>
  trailerOf(ep)
    ? `<button type="button" class="pc-tr" data-tr="${esc(ep)}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1 9 5 2 9Z"/></svg>${esc(label)}</button>`
    : '';

/** Il video del trailer (pave video trailer) in una finestra: non parte da solo con la riduzione del movimento. */
export function openTrailer(ep: string): void {
  const T = trailerOf(ep);
  const E = EPISODES.find((e) => e.id === ep);
  if (!T || !E) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const d = document.createElement('dialog');
  d.className = 'trdlg';
  d.setAttribute('aria-label', `Trailer: ${T.where}`);
  d.innerHTML = `<video controls muted playsinline preload="auto" aria-label="Trailer: ${esc(T.where)} (senza audio)"${still ? '' : ' autoplay'} poster="${root()}video/${esc(ep)}.jpg"><source src="${root()}video/${esc(ep)}.mp4" type="video/mp4"></video>
<p><span>Trailer · ${esc(T.where)}</span><a href="${root()}episodi/${E.file}.html">Apri la scheda</a><button type="button" data-x aria-label="Chiudi">×</button></p>`;
  document.body.append(d);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => {
    if (e.target === d || (e.target as Element).closest('[data-x]')) d.close();
  });
  d.showModal();
}

interface Im {
  id: string;
  cap: string;
  by: string;
  date: string;
  lic: string;
  src: string;
  w: number;
  h: number;
}

/** La prima frase della voce, senza la data in testa (la dice già l'etichetta della fase). */
const firstSentence = (s: string) => {
  const t = s.replace(/^\d[^:]{0,24}:\s*/, '');
  const m = /^(.+?[.!?])(\s|$)/.exec(t);
  const f = m?.[1] ?? t;
  return f.charAt(0).toUpperCase() + f.slice(1);
};

export async function initTrailer(): Promise<void> {
  if (document.body.dataset.page !== 'trailer') return;
  const qs = new URLSearchParams(location.search);
  const ep = qs.get('ep') ?? 'e1944';
  const T = trailerOf(ep);
  const E = EPISODES.find((e) => e.id === ep);
  const stage = document.querySelector<HTMLElement>('main.tr');
  if (!T || !E || !stage) return;
  const rec = qs.has('rec');
  const speed = Number(qs.get('speed')) || 1;
  const ms = (x: number) => x / speed;
  const imgs = T.imgs.map((id) => (IMAGES as Im[]).find((i) => i.id === id)).filter((i): i is Im => !!i);
  const credit = (i: Im) => esc([i.by, i.date, `${i.lic}, Wikimedia Commons`].filter(Boolean).join(' · '));

  stage.innerHTML = `<div class="tr-box">
<section class="tr-sc tr-q"><p class="tr-where">${esc(T.where)}</p><p class="tr-ask">${esc(T.q)}</p></section>
<section class="tr-sc tr-map"><div class="mapbox"><svg class="map" data-map="${esc(T.map)}"></svg></div><div class="tr-cap"><b></b><span></span></div></section>
${imgs.map((i) => `<section class="tr-sc tr-img${i.h > i.w ? ' tall' : ''}" style="--z:${T.z?.[i.id] ?? 1}">${i.h > i.w ? `<img class="bg" src="${esc(root() + i.src)}" alt="">` : ''}<img class="fg" src="${esc(root() + i.src)}" alt=""><p class="tr-icap">${esc(i.cap)}<small>${credit(i)}</small></p></section>`).join('')}
<section class="tr-sc tr-end"><div class="tr-pv"></div><div><p class="tr-ask">Com'è finita? Apri la scheda.</p><p class="tr-site">Pavé · atlante delle insurrezioni urbane</p>${rec ? '' : `<p class="tr-acts"><a href="${root()}episodi/${E.file}.html">Apri la scheda</a><button type="button" data-again>Riguarda</button></p>`}</div></section>
</div>`;
  const svg = stage.querySelector<SVGSVGElement>('svg.map') as SVGSVGElement;
  const [A, d] = await Promise.all([ensure(svg), loadPave().catch(() => null)]);
  const P = playerOf(svg);
  if (!A || !P) return;
  if (d) (stage.querySelector('.tr-pv') as HTMLElement).innerHTML = glyph(d, 'legge');
  P.seek(0);
  const cap = stage.querySelector('.tr-cap') as HTMLElement;
  const scenes = [...stage.querySelectorAll<HTMLElement>('.tr-sc')];
  const show = (el: HTMLElement | undefined) => {
    for (const s of scenes) s.classList.toggle('on', s === el);
  };
  const wait = (x: number) => new Promise((r) => setTimeout(r, ms(x)));

  const now = () => String(Math.round(performance.timeOrigin + performance.now()));
  const run = async () => {
    document.body.removeAttribute('data-done');
    P.seek(0);
    show(undefined);
    document.body.dataset.t0 = now();
    await wait(600);
    show(scenes[0]);
    await wait(6000);
    show(scenes[1]);
    for (let j = 0; j < Math.min(T.phases, A.phases.length); j++) {
      const ph = A.phases[j];
      const it = A.m.it.find((i) => i.ph === ph && i.n && i.x);
      (cap.querySelector('b') as HTMLElement).textContent = A.phaseDefs[j]?.t ?? ph ?? '';
      (cap.querySelector('span') as HTMLElement).textContent = it?.x ? firstSentence(it.x) : '';
      cap.classList.remove('in');
      void cap.offsetWidth;
      cap.classList.add('in');
      P.goTo(j, true);
      await wait(4600);
    }
    for (const s of scenes.slice(2, 2 + imgs.length)) {
      show(s);
      await wait(3600);
    }
    show(scenes[scenes.length - 1]);
    await wait(6500);
    document.body.dataset.t1 = now();
    document.body.dataset.done = '1';
  };
  stage.addEventListener('click', (e) => {
    if ((e.target as Element).closest('[data-again]')) void run();
  });
  if (!rec) {
    void run();
    return;
  }
  window.PAVE_TRAILER = () => void run();
  await document.fonts.ready;
  await Promise.all([...stage.querySelectorAll('img')].map((i) => i.decode().catch(() => undefined)));
  document.body.dataset.ready = '1';
}

declare global {
  interface Window {
    PAVE_TRAILER?: () => void;
  }
}
