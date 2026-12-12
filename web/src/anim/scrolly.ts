/* Scrollytelling: nelle tavole con scrolly la mappa resta ferma (sticky) e la chiave diventa la
   sequenza dei passi. Quando una voce attraversa la fascia centrale dello schermo, la tavola va
   alla fase di quella voce, con la sua camera; il player resta usabile. */
import type { Player } from './player';

export function initScrolly(svg: SVGSVGElement, P: Player): void {
  const fig = svg.closest<HTMLElement>('.fig');
  if (!fig || !('IntersectionObserver' in window)) return;
  fig.classList.add('scrolly');
  const items = [...fig.querySelectorAll<HTMLElement>('[data-key] li[data-pi]')];
  if (!items.length) return;
  let cur: HTMLElement | null = null;
  const io = new IntersectionObserver(
    (es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue;
        const li = e.target as HTMLElement;
        // link diretto appena seguito: la tavola resta alla fase del link finché il lettore non scorre
        if (li === cur || window.PAVE_STATIC || document.documentElement.dataset.deep) continue;
        cur = li;
        for (const x of items) x.classList.toggle('step', x === li);
        P.goTo(Number(li.dataset.pi), true);
      }
    },
    // su telefono la mappa ferma occupa la metà alta dello schermo: la fascia attiva scende sotto di lei
    { rootMargin: matchMedia('(max-width: 900px)').matches ? '-55% 0px -40% 0px' : '-45% 0px -50% 0px' },
  );
  for (const li of items) io.observe(li);
}

declare global {
  interface Window {
    /** gli screenshot di pave shots fotografano lo stato finale: lo scrollytelling non scatta */
    PAVE_STATIC?: boolean;
  }
}
