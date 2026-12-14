/* Giugno 1848. */
import type { MapDef } from '../../atlas/types';

export const maps = {
m1848g:{lm:['pbourbon','madeleine','hdv','stdenis','stlazare','fdt','fsa','pantheon','lux','fontaineb'],anc:{madeleine:'n',pbourbon:'e',stdenis:'s',fontaineb:'e'},
 scrolly:1,
 phases:[
  {id:'23 giugno'},
  {id:'24 giugno'},
  {id:'25 giugno'},
  {id:'26 giugno',v:[2.35800,48.84400,2.39400,48.86100]},
 ],
 it:[
 {t:'z',s:'ins',pg:[[2.35270,48.86980],[2.35200,48.88000],[2.36000,48.88400],[2.37000,48.88100],[2.37900,48.87200],[2.38600,48.86400],[2.39700,48.85000],[2.39000,48.84400],[2.37200,48.84700],[2.36400,48.85300],[2.35600,48.85600],[2.35400,48.86200]],n:1,ph:'23 giugno',x:`23 giugno: l'insurrezione tiene i sobborghi del nord-est e dell'est, da Porte Saint-Denis e dal Clos Saint-Lazare fino al Faubourg Saint-Antoine, e spinge verso l'Hôtel de Ville.`},
 {t:'z',s:'ins',e:[2.34850,48.84150,850,650,0],n:2,ph:'23 giugno',to:'25 giugno',x:`Rive gauche: Panthéon, rue Saint-Jacques, Faubourg Saint-Marcel.`},
 {t:'b',s:'ins',ph:'23 giugno',p:[[2.34124,48.84126,12],[2.34247,48.84524,20],[2.34405,48.84662,-66],[2.34967,48.84085,-4],[2.35257,48.83569,-26],[2.37080,48.85290,-70],[2.37945,48.85054,-78],[2.36664,48.86853,67],[2.37180,48.87023,66],[2.35622,48.87709,6],[2.35870,48.88229,22],[2.34958,48.87980,13],[2.36368,48.85433,-64],[2.35237,48.86300,19],[2.35443,48.86699,21],[2.37475,48.85556,59],[2.37908,48.86335,-33]]},
 {t:'p',s:'gov',at:'pbourbon',n:3,ph:'23 giugno',x:`Cavaignac, ministro della guerra e dal 24 capo dell'esecutivo, comanda dall'Assemblea. Il primo giorno lascia che l'insurrezione si estenda e concentra circa 30.000 soldati più la Guardia mobile, invece di disperderli in piccoli presidi come nel 1830 e nel febbraio 1848.`},
 {t:'a',s:'gov',r:'m1848g.lamoriciere',n:4,ph:'23 giugno',u:'inf',x:`Lamoricière lungo i boulevard: Porte Saint-Denis, Clos Saint-Lazare, Faubourg du Temple.`},
 {t:'a',s:'gov',r:'m1830.quais',n:5,ph:'23 giugno',u:'inf',x:`Bedeau lungo i lungosenna, a difesa dell'Hôtel de Ville.`},
 {t:'a',s:'gov',r:'m1848g.damesme',n:6,ph:'24 giugno',u:'inf',x:`Damesme dal Luxembourg: il 24 il Panthéon viene sfondato a cannonate.`},
 {t:'k',s:'gov',p:[[2.34250,48.84690],[2.35150,48.86980],[2.36600,48.85380]],ph:'24 giugno'},
 {t:'x',s:'ins',at:'fontaineb',n:7,ph:'25 giugno',x:`25 giugno: il generale Bréa, andato a parlamentare alla barrière de Fontainebleau, viene ucciso dagli insorti insieme al suo aiutante.`},
 {t:'a',u:'inf',s:'gov',r:'m1848g.fsa1',ph:'26 giugno'},
 {t:'a',u:'inf',s:'gov',p:[[2.36750,48.86100],[2.36850,48.85700],[2.36950,48.85420]],ph:'26 giugno'},
 {t:'x',s:'ins',p:[2.37050,48.85300],n:8,ph:'25 giugno',x:`Faubourg Saint-Antoine: la sera del 25 l'arcivescovo Affre sale sulla barricata all'imbocco del sobborgo per mediare e viene colpito a morte. Il 26 mattina, con l'artiglieria puntata e colonne da più lati, il sobborgo si arrende.`}
 ]},

d1848:{lm:['bastille','fsa'],lab:{bastille:'Place de la Bastille',fsa:'Faubourg Saint-Antoine'},anc:{bastille:'n',fsa:'s'},names:{ins:'Insorti del faubourg',gov:'Esercito e Guardia mobile'},
 phases:[
  {id:'23–24 giugno'},
  {id:'25 giugno'},
  {id:'25 giugno, sera',h:'sera'},
  {id:'26 giugno, mattina'},
 ],
 it:[
 {t:'z',s:'ins',e:[2.37900,48.85130,900,330,-8],dash:1,n:1,ph:'23–24 giugno',to:'25 giugno, sera',x:`Il Faubourg Saint-Antoine, roccaforte dell'insurrezione: falegnami, ebanisti, operai degli Ateliers nationaux appena chiusi. Ogni strada che sbocca sulla Bastiglia è chiusa da una barricata; dietro, altre barricate e case trasformate in fortini.`},
 {t:'b',s:'ins',p:[[2.37085,48.85268,-69],[2.37200,48.85130,-43],[2.37075,48.85370,34],[2.37419,48.85239,29],[2.37371,48.85194,-69],[2.37745,48.85098,-69],[2.37800,48.84715,-43],[2.37475,48.85556,59],[2.38054,48.85044,-86],[2.38341,48.85023,-80]],n:2,ph:'23–24 giugno',x:`La grande barricata all'imbocco di rue du Faubourg-Saint-Antoine, alta fino al primo piano, e quelle di rue de Charenton, rue de la Roquette e rue de Charonne: le più solide di Parigi.`},
 {t:'z',s:'gov',e:[2.36800,48.85330,150,110,0],n:3,ph:'25 giugno',x:`Il 25 l'esercito, avanzato da ovest lungo rue Saint-Antoine e i boulevard, occupa place de la Bastille e punta i cannoni sul faubourg. Il generale Négrier cade nei combattimenti di quel giorno.`},
 {t:'k',s:'gov',p:[[2.36930,48.85300],[2.36940,48.85250],[2.36910,48.85350]],ph:'25 giugno'},
 {t:'x',s:'ins',p:[2.37085,48.85268],n:4,ph:'25 giugno, sera',x:`La sera del 25 l'arcivescovo Affre sale sulla barricata all'imbocco del faubourg per fermare il combattimento. Nel fuoco che riprende viene colpito; muore il 27.`},
 {t:'a',s:'gov',p:[[2.36850,48.85330],[2.37050,48.85280],[2.37450,48.85170],[2.37850,48.85080]],n:5,ph:'26 giugno, mattina',u:'inf',x:`Nella notte i delegati del faubourg trattano; Cavaignac vuole la resa senza condizioni. Il 26 mattina, dopo un ultimatum e un breve bombardamento, il faubourg si arrende. È la fine delle giornate di giugno.`},
 {t:'a',s:'gov',p:[[2.38050,48.85820],[2.37480,48.85560],[2.37150,48.85400]],n:6,ph:'26 giugno, mattina',u:'inf',x:`Da nord premono le truppe di Lamoricière, che nei giorni precedenti hanno ripreso il faubourg du Temple e Popincourt: il faubourg è preso tra due fuochi.`}
 ]},
} satisfies Record<string, MapDef>;
