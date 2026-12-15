/* HUD degli episodi (pilot P3): in alto la barra di avanzamento della lettura; su schermo largo, a destra,
   l'indice delle sezioni a pallini (dai titoli h3 dell'episodio), con il pallino della sezione che si sta
   leggendo acceso e il titolo al passaggio. Il clic porta alla sezione. */

import { reduceMotion } from '../atlas/zoom';
import { EPISODES } from '../episodes';

export function initHud(): void {
  const page = document.body.dataset.page ?? '';
  if (!EPISODES.some((e) => e.id === page)) return;
  const sec = document.querySelector<HTMLElement>('main section.ep');
  if (!sec) return;
  const bar = document.createElement('div');
  bar.className = 'hud-bar';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i></i>';
  document.body.append(bar);
  const fill = bar.firstElementChild as HTMLElement;

  const hs = [...sec.querySelectorAll<HTMLElement>(':scope > .wrap > h3')];
  const toc = document.createElement('nav');
  toc.className = 'hud-toc';
  toc.setAttribute('aria-label', "Sezioni dell'episodio");
  toc.innerHTML = hs
    .map(
      (h, i) =>
        `<a href="#" data-i="${i}"><span>${h.textContent?.replace(/&/g, '&amp;').replace(/</g, '&lt;') ?? ''}</span></a>`,
    )
    .join('');
  if (hs.length > 2) document.body.append(toc);
  const dots = [...toc.querySelectorAll<HTMLAnchorElement>('a')];
  toc.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-i]');
    if (!a) return;
    e.preventDefault();
    hs[Number(a.dataset.i)]?.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
  });

  let cur = -1;
  let raf = 0;
  const update = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    fill.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, scrollY / max)).toFixed(4) : 0})`;
    // la sezione corrente: l'ultimo titolo passato sopra il terzo alto dello schermo
    let k = -1;
    for (const [i, h] of hs.entries()) if (h.getBoundingClientRect().top < innerHeight * 0.33) k = i;
    if (k === cur) return;
    cur = k;
    for (const [i, d] of dots.entries()) {
      d.classList.toggle('on', i === k);
      if (i === k) d.setAttribute('aria-current', 'location');
      else d.removeAttribute('aria-current');
    }
  };
  const later = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', later);
  update();
}
