/* Il percorso guidato: i link alle tappe (anche per la barra di page/tour.ts) e l'elenco delle tappe di
   percorso.html, inserito in build al posto di <!--pave:tour-->. */
import { MAPS } from './data/maps';
import { RULES, type Rule, type Shot, TOUR } from './data/tour';
import { EPISODES } from './episodes';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Pagina dell'episodio che contiene la tavola. */
export function pageOf(map: string): string {
  const e = EPISODES.find((x) => x.maps.includes(map));
  if (!e) throw new Error(`tavola senza episodio: ${map}`);
  return `episodi/${e.file}.html`;
}

/** Link alla tavola e alla fase; con n, la pagina mostra la barra della tappa n (da 1). */
export function shotHref(root: string, s: Shot, n?: number): string {
  return `${root}${pageOf(s.map)}${n ? `?tappa=${n}` : ''}#${s.map}/${s.ph}`;
}

/** Etichetta della fase (da 1), come nel player. */
export function phaseLabel(s: Shot): string {
  const p = MAPS[s.map]?.phases?.[s.ph - 1];
  if (p === undefined) return 'stato finale';
  return typeof p === 'string' ? p : (p.t ?? p.id);
}

/** Elenco delle tappe, raggruppate per regola. */
export function tourList(root: string): string {
  const rules = [1, 2, 3] as const satisfies readonly Rule[];
  return rules
    .map((r) => {
      const stops = TOUR.map((s, i) => ({ s, n: i + 1 })).filter(({ s }) => s.rule === r);
      const items = stops
        .map(({ s, n }) => {
          const vs = s.vs ? ` <a class="vs" href="${shotHref(root, s.vs)}">Accanto: ${esc(s.vs.t)} →</a>` : '';
          return `<li id="t${n}" value="${n}"><b class="st">${esc(s.t)}</b><p>${esc(s.x)}</p><p class="go"><a href="${shotHref(root, s, n)}">Apri la tavola: ${esc(phaseLabel(s))} →</a>${vs}</p></li>`;
        })
        .join('\n');
      return `<h3 id="regola-${r}" class="rule-h"><span class="rn">${r}</span>${esc(RULES[r])}</h3>\n<ol class="stops">\n${items}\n</ol>`;
    })
    .join('\n');
}
