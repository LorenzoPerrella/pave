/* Barra del percorso guidato: sulle pagine aperte da una tappa (?tappa=N) dice a che punto si è e porta alla
   tappa precedente, alla successiva e all'elenco. Si chiude con × o con Esc. */
import { RULES, TOUR } from '../data/tour';
import { shotHref } from '../tour';
import { root } from './root';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function initTour(): void {
  const n = Number(new URLSearchParams(location.search).get('tappa'));
  const s = TOUR[n - 1];
  if (!Number.isInteger(n) || !s) return;
  const r = root();
  const prev = TOUR[n - 2];
  const next = TOUR[n];
  const bar = document.createElement('nav');
  bar.className = 'tourbar';
  bar.setAttribute('aria-label', 'Percorso guidato');
  bar.innerHTML = `<a class="tb-home" href="${r}percorso.html#t${n}">Percorso</a><span class="tb-where"><span class="tb-n">Tappa ${n} di ${TOUR.length} · regola ${s.rule}</span><b title="${esc(RULES[s.rule])}">${esc(s.t)}</b></span>${prev ? `<a class="tb-prev" rel="prev" href="${shotHref(r, prev, n - 1)}" title="${esc(prev.t)}">← ${n - 1}</a>` : ''}${next ? `<a class="tb-next" rel="next" href="${shotHref(r, next, n + 1)}" title="${esc(next.t)}">${n + 1} →</a>` : `<a class="tb-next" href="${r}percorso.html#fine">Fine →</a>`}<button type="button" class="tb-x" aria-label="Chiudi il percorso">×</button>`;
  document.body.append(bar);
  document.body.classList.add('touring');
  const close = () => {
    bar.remove();
    document.body.classList.remove('touring');
    removeEventListener('keydown', onKey);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) close();
  };
  bar.querySelector('.tb-x')?.addEventListener('click', close);
  addEventListener('keydown', onKey);
}
