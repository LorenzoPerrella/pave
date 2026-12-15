/* Gallerie d'epoca: le immagini della sezione [data-gal] in una striscia con scroll-snap, oppure
   tutte insieme in una griglia («Tutte»); le figure nel testo (figure[data-img]); un clic apre la
   vista grande in un <dialog> (frecce, Esc). Le immagini con zoom profondo (dz) si aprono in
   OpenSeadragon, che riceve la descrizione della piramide come oggetto: niente XHR, va anche da file://.
   OpenSeadragon non sta nel bundle: si carica alla prima immagine con zoom profondo (loadOSD). */
import type OpenSeadragon from 'openseadragon';
import { esc } from '../atlas/sides';
import IMAGES from '../data/images.gen.json';
import { root } from './root';

export interface Dzi {
  w: number;
  h: number;
  ts: number;
  ov: number;
}

export interface Img {
  id: string;
  sec: string;
  cap: string;
  by: string;
  date: string;
  lic: string;
  licUrl: string;
  page: string;
  src: string;
  w: number;
  h: number;
  th: string;
  tw: number;
  thh: number;
  dz?: Dzi;
}

const IM = IMAGES as Img[];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const credit = (i: Img) =>
  `${esc(up([i.by, i.date].filter(Boolean).join(', ')))}${i.by || i.date ? '. ' : ''}<a href="${esc(i.page)}" rel="noopener" target="_blank">${esc(i.lic)}, Wikimedia Commons</a>`;
const thumb = (i: Img, j: number) =>
  `<button type="button" class="gimg" data-j="${j}" aria-label="Ingrandisci l'immagine"><img src="${esc(root() + i.th)}" width="${i.tw}" height="${i.thh}" loading="lazy" decoding="async" alt="${esc(i.cap)}">${i.dz ? '<span class="dzb" title="Zoom profondo">+</span>' : ''}</button>`;
const caption = (i: Img) => `${esc(i.cap)} <span class="cr">${credit(i)}</span>`;

/** Sorgente DZI per OpenSeadragon, descritta come oggetto (configureFromObject). */
function dziSource(i: Img & { dz: Dzi }, base = root()): object {
  return {
    Image: {
      xmlns: 'http://schemas.microsoft.com/deepzoom/2008',
      Url: `${base}dz/${i.id}/`,
      Format: 'jpg',
      Overlap: String(i.dz.ov),
      TileSize: String(i.dz.ts),
      Size: { Width: String(i.dz.w), Height: String(i.dz.h) },
    },
  };
}

type OSD = typeof OpenSeadragon;

declare global {
  interface Window {
    OpenSeadragon?: OSD;
  }
}

let osdLib: Promise<OSD> | null = null;

/** OpenSeadragon a richiesta: in sviluppo come modulo; nella build assets/openseadragon.js inserito come
   <script> (va anche da file://), che definisce window.OpenSeadragon. */
function loadOSD(): Promise<OSD> {
  osdLib ??= import.meta.env.DEV
    ? import('openseadragon').then((m) => m.default)
    : new Promise<OSD>((resolve, reject) => {
        if (window.OpenSeadragon) return resolve(window.OpenSeadragon);
        const s = document.createElement('script');
        s.src = `${root()}assets/openseadragon.js`;
        s.onload = () => (window.OpenSeadragon ? resolve(window.OpenSeadragon) : reject(new Error('OpenSeadragon')));
        s.onerror = () => reject(new Error('assets/openseadragon.js non trovato'));
        document.head.append(s);
      });
  return osdLib;
}

let lb: HTMLDialogElement | null = null;
let osd: OpenSeadragon.Viewer | null = null;
let lbList: Img[] = [];
let lbAt = 0;

function deepView(OSD: OSD, box: HTMLElement): OpenSeadragon.Viewer {
  if (osd) return osd;
  osd = OSD({
    element: box,
    drawer: 'canvas',
    showNavigationControl: false,
    visibilityRatio: 1,
    constrainDuringPan: true,
    minZoomImageRatio: 1,
    maxZoomPixelRatio: 2,
    animationTime: reduce.matches ? 0 : 1,
    blendTime: reduce.matches ? 0 : 0.2,
    immediateRender: reduce.matches,
    gestureSettingsMouse: { clickToZoom: false, dblClickToZoom: true },
    crossOriginPolicy: false,
  });
  // data-tiles conta i tasselli caricati dall'ultima apertura: serve ai test nel browser
  osd.addHandler('open', () => {
    box.dataset.tiles = '0';
  });
  osd.addHandler('tile-loaded', () => {
    box.dataset.tiles = String(Number(box.dataset.tiles ?? 0) + 1);
  });
  return osd;
}

function lbShow(k: number): void {
  if (!lb) return;
  lbAt = (k + lbList.length) % lbList.length;
  const i = lbList[lbAt] as Img;
  const img = lb.querySelector('img') as HTMLImageElement;
  const box = lb.querySelector('.lbdz') as HTMLElement;
  lb.classList.toggle('deep', !!i.dz);
  if (i.dz) {
    img.removeAttribute('src');
    box.setAttribute('aria-label', i.cap);
    void loadOSD().then((OSD) => {
      if (lbList[lbAt] === i && lb?.open) deepView(OSD, box).open({ tileSource: dziSource(i as Img & { dz: Dzi }) });
    });
  } else {
    osd?.close();
    img.src = root() + i.src;
    img.alt = i.cap;
    img.width = i.w;
    img.height = i.h;
  }
  (lb.querySelector('.lbcap') as HTMLElement).innerHTML = caption(i);
  (lb.querySelector('.lbn') as HTMLElement).textContent = `${lbAt + 1} / ${lbList.length}`;
  for (const b of lb.querySelectorAll<HTMLElement>('.lbp,.lbx')) b.hidden = lbList.length < 2;
}

function lbOpen(list: Img[], k: number): void {
  if (!lb) {
    const d = document.createElement('dialog');
    d.className = 'lb';
    d.setAttribute('aria-label', 'Immagine ingrandita');
    d.innerHTML =
      '<div class="lbin"><img alt=""><div class="lbdz" role="img"></div><p class="lbcap"></p><div class="lbbar">' +
      '<span class="lbz"><button type="button" class="lbzo" aria-label="Riduci">−</button><button type="button" class="lbzh" aria-label="Vista intera">⤢</button><button type="button" class="lbzi" aria-label="Ingrandisci">+</button></span>' +
      '<button type="button" class="lbp" aria-label="Precedente">‹</button><span class="lbn"></span><button type="button" class="lbx" aria-label="Successiva">›</button><button type="button" class="lbc" aria-label="Chiudi">✕</button></div></div>';
    document.body.append(d);
    d.addEventListener('click', (e) => {
      const t = e.target as Element;
      if (t === d || t.closest('.lbc')) d.close();
      else if (t.closest('.lbp')) lbShow(lbAt - 1);
      else if (t.closest('.lbx')) lbShow(lbAt + 1);
      else if (osd && t.closest('.lbzi')) osd.viewport.zoomBy(1.6).applyConstraints();
      else if (osd && t.closest('.lbzo')) osd.viewport.zoomBy(1 / 1.6).applyConstraints();
      else if (osd && t.closest('.lbzh')) osd.viewport.goHome();
    });
    d.addEventListener('keydown', (e) => {
      if ((e.target as Element).closest('.lbdz')) return; // dentro lo zoom profondo frecce e +/− muovono l'immagine
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        lbShow(lbAt - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        lbShow(lbAt + 1);
      }
    });
    d.addEventListener('close', () => osd?.close());
    lb = d;
  }
  lbList = list;
  lb.showModal();
  lbShow(k);
  (lb.querySelector('.lbc') as HTMLElement).focus();
}

function initGallery(g: HTMLElement): void {
  const list = IM.filter((i) => i.sec === g.dataset.gal);
  if (!list.length) {
    g.remove();
    return;
  }
  g.innerHTML =
    `<div class="gtrack" tabindex="0" aria-label="Immagini d'epoca: frecce per scorrere">${list
      .map(
        (i, j) =>
          `<figure style="--r:${(i.tw / i.thh).toFixed(3)}">${thumb(i, j)}<figcaption>${caption(i)}</figcaption></figure>`,
      )
      .join('')}</div>` +
    (list.length > 1
      ? `<div class="gnav"><button type="button" class="gall" aria-pressed="false">Tutte (${list.length})</button><button type="button" data-d="-1" aria-label="Immagini precedenti">‹</button><button type="button" data-d="1" aria-label="Immagini successive">›</button></div>`
      : '');
  const tr = g.querySelector('.gtrack') as HTMLElement;
  const step = (d: number) =>
    tr.scrollBy({ left: d * tr.clientWidth * 0.8, behavior: reduce.matches ? 'auto' : 'smooth' });
  g.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.classList.contains('gall')) {
      const on = g.classList.toggle('grid');
      b.setAttribute('aria-pressed', String(on));
      b.textContent = on ? 'Striscia' : `Tutte (${list.length})`;
      tr.setAttribute('aria-label', on ? "Immagini d'epoca" : "Immagini d'epoca: frecce per scorrere");
      if (!on) g.scrollIntoView({ block: 'nearest', behavior: reduce.matches ? 'auto' : 'smooth' });
    } else if (b.dataset.d) step(Number(b.dataset.d));
    else if (b.dataset.j) lbOpen(list, Number(b.dataset.j));
  });
  tr.addEventListener('keydown', (e) => {
    if (e.target !== tr || g.classList.contains('grid')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  });
}

/** Figura nel testo: miniatura e didascalia; il clic apre la vista grande sulla galleria della sezione. */
function initInline(f: HTMLElement): void {
  const i = IM.find((x) => x.id === f.dataset.img);
  if (!i) {
    f.remove();
    return;
  }
  const list = IM.filter((x) => x.sec === i.sec);
  const j = list.indexOf(i);
  f.style.setProperty('--r', (i.tw / i.thh).toFixed(3));
  f.innerHTML = `${thumb(i, j)}<figcaption>${caption(i)}</figcaption>`;
  f.addEventListener('click', (e) => {
    if ((e.target as Element).closest('.gimg')) lbOpen(list, j);
  });
}

/** Apertura dell'episodio (header.hero[data-img]): l'immagine a tutta larghezza sotto titolo e domanda,
    inquadrata da data-pos; il clic la apre in grande, con la didascalia intera. Nell'HTML c'è già la miniatura
    (chrome.ts, heroes): qui si passa all'immagine grande appena è scaricata. */
function initHero(h: HTMLElement): void {
  const i = IM.find((x) => x.id === h.dataset.img);
  const b = h.querySelector<HTMLButtonElement>('.hero-ph');
  const img = b?.querySelector('img');
  if (!i || !b || !img) return;
  const list = IM.filter((x) => x.sec === i.sec);
  const full = new Image();
  full.src = root() + i.src;
  full
    .decode()
    .then(() => {
      img.src = full.src;
    })
    .catch(() => undefined);
  const cr = document.createElement('p');
  cr.className = 'hero-cr';
  cr.innerHTML = credit(i);
  h.append(cr);
  h.classList.add('on');
  b.addEventListener('click', () => lbOpen(list, list.indexOf(i)));
}

/** Apre la vista grande sull'immagine id, nella galleria della sua sezione. */
export function openImage(id: string): void {
  const i = IM.find((x) => x.id === id);
  if (!i) return;
  const list = IM.filter((x) => x.sec === i.sec);
  lbOpen(list, list.indexOf(i));
}

export function initGalleries(): void {
  // immagini appuntate sulle tavole (t:'i' in atlas/overlay.ts)
  document.addEventListener('pave:image', (e) => openImage((e as CustomEvent<{ id: string }>).detail.id));
  for (const h of document.querySelectorAll<HTMLElement>('header.hero[data-img]')) initHero(h);
  for (const g of document.querySelectorAll<HTMLElement>('[data-gal]')) initGallery(g);
  for (const f of document.querySelectorAll<HTMLElement>('figure[data-img]')) initInline(f);
}
