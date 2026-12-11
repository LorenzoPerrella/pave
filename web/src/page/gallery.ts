/* Gallerie d'epoca: le immagini della sezione [data-gal] in una striscia con scroll-snap;
   un clic apre la vista grande in un <dialog> (frecce, Esc). */
import { esc } from '../atlas/sides';
import IMAGES from '../data/images.gen.json';
import { root } from './root';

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
}

const IM = IMAGES as Img[];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const credit = (i: Img) =>
  `${esc(up([i.by, i.date].filter(Boolean).join(', ')))}${i.by || i.date ? '. ' : ''}<a href="${esc(i.page)}" rel="noopener" target="_blank">${esc(i.lic)}, Wikimedia Commons</a>`;

let lb: HTMLDialogElement | null = null;
let lbList: Img[] = [];
let lbAt = 0;

function lbShow(k: number): void {
  if (!lb) return;
  lbAt = (k + lbList.length) % lbList.length;
  const i = lbList[lbAt] as Img;
  const img = lb.querySelector('img') as HTMLImageElement;
  img.src = root() + i.src;
  img.alt = i.cap;
  img.width = i.w;
  img.height = i.h;
  (lb.querySelector('.lbcap') as HTMLElement).innerHTML = `${esc(i.cap)} <span class="cr">${credit(i)}</span>`;
  (lb.querySelector('.lbn') as HTMLElement).textContent = `${lbAt + 1} / ${lbList.length}`;
  for (const b of lb.querySelectorAll<HTMLElement>('.lbp,.lbx')) b.hidden = lbList.length < 2;
}

function lbOpen(list: Img[], k: number): void {
  if (!lb) {
    const d = document.createElement('dialog');
    d.className = 'lb';
    d.setAttribute('aria-label', 'Immagine ingrandita');
    d.innerHTML =
      '<div class="lbin"><img alt=""><p class="lbcap"></p><div class="lbbar"><button type="button" class="lbp" aria-label="Precedente">‹</button><span class="lbn"></span><button type="button" class="lbx" aria-label="Successiva">›</button><button type="button" class="lbc" aria-label="Chiudi">✕</button></div></div>';
    document.body.append(d);
    d.addEventListener('click', (e) => {
      const t = e.target as Element;
      if (t === d || t.closest('.lbc')) d.close();
      else if (t.closest('.lbp')) lbShow(lbAt - 1);
      else if (t.closest('.lbx')) lbShow(lbAt + 1);
    });
    d.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        lbShow(lbAt - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        lbShow(lbAt + 1);
      }
    });
    lb = d;
  }
  lbList = list;
  lbShow(k);
  lb.showModal();
  (lb.querySelector('.lbc') as HTMLElement).focus();
}

export function initGalleries(): void {
  for (const g of document.querySelectorAll<HTMLElement>('[data-gal]')) {
    const list = IM.filter((i) => i.sec === g.dataset.gal);
    if (!list.length) {
      g.remove();
      continue;
    }
    g.innerHTML =
      `<div class="gtrack" tabindex="0" aria-label="Immagini d'epoca: frecce per scorrere">${list
        .map(
          (i, j) =>
            `<figure style="--r:${(i.tw / i.thh).toFixed(3)}"><button type="button" class="gimg" data-j="${j}" aria-label="Ingrandisci l'immagine"><img src="${esc(root() + i.th)}" width="${i.tw}" height="${i.thh}" loading="lazy" decoding="async" alt="${esc(i.cap)}"></button><figcaption>${esc(i.cap)} <span class="cr">${credit(i)}</span></figcaption></figure>`,
        )
        .join('')}</div>` +
      (list.length > 1
        ? '<div class="gnav"><button type="button" data-d="-1" aria-label="Immagini precedenti">‹</button><button type="button" data-d="1" aria-label="Immagini successive">›</button></div>'
        : '');
    const tr = g.querySelector('.gtrack') as HTMLElement;
    const step = (d: number) =>
      tr.scrollBy({ left: d * tr.clientWidth * 0.8, behavior: reduce.matches ? 'auto' : 'smooth' });
    g.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>('button');
      if (!b) return;
      if (b.dataset.d) step(Number(b.dataset.d));
      else if (b.dataset.j) lbOpen(list, Number(b.dataset.j));
    });
    tr.addEventListener('keydown', (e) => {
      if (e.target !== tr) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      }
    });
  }
}
