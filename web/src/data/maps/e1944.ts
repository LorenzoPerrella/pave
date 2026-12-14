/* Agosto 1944: la Liberazione. */
import type { MapDef } from '../../atlas/types';

export const maps = {
m1944:{lm:['pref','hdv','meurice','pbourbon','lux','ecolemil','majestic','denfert','porl','pital','mparn','etoile','nd'],anc:{pref:'w',nd:'s'},names:{ins:'FFI e polizia insorta'},
 scrolly:1,
 phases:[
  {id:'19 agosto',v:[2.33000,48.84600,2.36400,48.86200]},
  {id:'20 agosto',v:[2.33000,48.84600,2.36400,48.86200]},
  {id:'22 agosto',t:'22–24 agosto'},
  {id:'24 agosto, sera',h:'sera'},
  {id:'25 agosto, mattina'},
  {id:'25 agosto, pomeriggio',v:[2.31200,48.85600,2.34400,48.87200]},
  {id:'26 agosto'},
 ],
 it:[
 {t:'p',s:'ins',at:'pref',n:1,ph:'19 agosto',x:`19 agosto: dopo lo sciopero della polizia, iniziato il 15, circa 2.000 agenti occupano la Prefettura. È l'avvio dell'insurrezione, prima che gli Alleati abbiano deciso di entrare a Parigi.`},
 {t:'p',s:'ins',at:'hdv',n:2,ph:'20 agosto',x:`20 agosto: le FFI occupano l'Hôtel de Ville e i municipi. Una tregua negoziata dal console svedese Nordling divide la Resistenza; i comunisti la rompono il 21–22.`},
 {t:'p',s:'ins',at:'denfert',n:3,ph:'20 agosto',x:`Il comando delle FFI dell'Île-de-France, con il comunista Rol-Tanguy, nel rifugio sotterraneo sotto place Denfert-Rochereau.`},
 {t:'b',s:'ins',ph:'22 agosto',p:[[2.34950,48.85850,-70],[2.34400,48.85200,20],[2.34260,48.84810,20],[2.34700,48.85050,-60],[2.36576,48.86787,-39],[2.37212,48.87033,65],[2.37986,48.87121,67],[2.36966,48.85307,18],[2.32900,48.82900,0],[2.35200,48.83600,-26],[2.35800,48.86100,30],[2.33749,48.84299,3],[2.30842,48.84082,-26],[2.31800,48.86800,-20]],n:4,x:`22–24 agosto: circa 600 barricate. Le FFI di Parigi hanno poche migliaia di armi in tutto: tendono imboscate, catturano veicoli, colpiscono pattuglie, assediano i presidi isolati.`},
 {t:'p',s:'ger',at:'meurice',n:5,x:`Presidi tedeschi: circa 16–20.000 uomini con alcuni carri. Von Choltitz, al Meurice, ha l'ordine di difendere Parigi e preparare la distruzione di ponti e impianti; tratta e prende tempo. Le distruzioni non avvengono: per i suoi mezzi limitati, per la rapidità degli eventi e, come scriverà nelle sue memorie, per sua scelta. Su quest'ultimo punto gli storici sono prudenti.`},
 {t:'p',s:'ger',at:'lux'},{t:'p',s:'ger',at:'pbourbon'},{t:'p',s:'ger',at:'ecolemil'},{t:'p',s:'ger',at:'majestic'},{t:'p',s:'ger',at:'prince'},{t:'p',s:'ger',p:[2.32150,48.86730]},
 {t:'a',s:'all',r:'m1944.dronne',n:6,ph:'24 agosto, sera',u:'arm',x:`24 agosto, sera: la colonna del capitano Dronne, della 2ª divisione corazzata (con la 9ª compagnia, la «Nueve», in gran parte di repubblicani spagnoli), entra da Porte d'Italie, passa il pont d'Austerlitz e alle 21:22 è all'Hôtel de Ville. Suonano le campane.`},
 {t:'a',s:'all',r:'m1944.leclerc',n:7,ph:'25 agosto, mattina',u:'arm',x:`25 agosto: il grosso della 2ª DB di Leclerc entra da Porte d'Orléans e pone il comando alla gare Montparnasse. Altre colonne entrano da Porte de Saint-Cloud verso l'Étoile, la 4ª divisione americana da Porte d'Italie verso est.`},
 {t:'a',u:'arm',s:'all',r:'m1944.langlade',ph:'25 agosto, mattina'},
 {t:'x',s:'all',at:'meurice',n:8,ph:'25 agosto, pomeriggio',x:`25 agosto, pomeriggio: il Meurice viene preso e Choltitz catturato. Firma la resa alla Prefettura con Leclerc, poi alla gare Montparnasse; accanto alla firma di Leclerc compare quella di Rol-Tanguy.`},
 {t:'a',s:'all',r:'m1944.degaulle',dash:1,n:9,ph:'26 agosto',u:'fol',x:`26 agosto: de Gaulle scende a piedi gli Champs-Élysées e va a Notre-Dame. La sera prima, all'Hôtel de Ville, si era rifiutato di proclamare la Repubblica: per lui non aveva mai smesso di esistere.`}
 ]},
} satisfies Record<string, MapDef>;
