/* Febbraio 1848. */
import type { MapDef } from '../../atlas/types';

export const maps = {
m1848f:{lm:['madeleine','capucines','tuil','pr','hdv','pbourbon','stdenis','cdepr','concorde'],anc:{cdepr:'s',pr:'n',madeleine:'w'},
 scrolly:1,
 phases:[
  {id:'22 febbraio'},
  {id:'23 febbraio'},
  {id:'23 febbraio, sera',h:'sera',v:[2.31800,48.86200,2.34200,48.87500]},
  {id:'23 febbraio, notte',h:'notte'},
  {id:'24 febbraio, mattina',v:[2.31800,48.85600,2.34600,48.87000]},
  {id:'24 febbraio, mezzogiorno',v:[2.31500,48.85600,2.34600,48.87000]},
  {id:'24 febbraio, pomeriggio',v:[2.30800,48.85500,2.33500,48.86900]},
  {id:'24 febbraio, sera',h:'sera'},
 ],
 it:[
 {t:'p',s:'ins',at:'madeleine',n:1,ph:'22 febbraio',x:`22 febbraio: il banchetto riformista è vietato; studenti e operai si radunano alla Madeleine e marciano verso la Camera. Primi scontri, prime barricate.`},
 {t:'z',s:'def',e:[2.34900,48.86500,950,420,0],dash:1,n:2,ph:'23 febbraio',x:`23 febbraio: le legioni della Guardia nazionale gridano «Viva la riforma!» e si mettono tra truppa e folla. Nel pomeriggio Luigi Filippo licenzia Guizot: sembra finita.`},
 {t:'x',s:'gov',at:'capucines',n:3,ph:'23 febbraio, sera',x:`Sera del 23: un corteo festoso arriva davanti al ministero degli Esteri, sul boulevard des Capucines. Parte un colpo, la truppa spara: alcune decine di morti (le stime vanno da 35 a oltre 50).`},
 {t:'a',s:'ins',r:'m1848f.convoy',dash:1,n:4,ph:'23 febbraio, notte',u:'fol',x:`I cadaveri vengono caricati sui carri e portati a lume di torcia lungo i boulevard. Nella notte sorgono circa 1.500 barricate.`},
 {t:'b',s:'ins',ph:'24 febbraio, mezzogiorno',p:[[2.34773,48.85921,14],[2.34983,48.86326,14],[2.35152,48.86737,16],[2.35131,48.86100,19],[2.35342,48.86499,16],[2.35870,48.86384,35],[2.36135,48.86631,35],[2.36499,48.85391,-64],[2.35961,48.85536,-74],[2.34468,48.86564,-16],[2.34322,48.86898,-16],[2.35299,48.85794,-60]]},
 {t:'p',s:'gov',at:'carrousel',n:5,ph:'24 febbraio, mattina',x:`24 febbraio: Bugeaud riceve il comando ed è pronto a reprimere, ma il re chiama al governo Thiers e Odilon Barrot e fa cessare il fuoco. Alla rivista al Carrousel la Guardia nazionale lo accoglie al grido di «Viva la riforma!»: verso mezzogiorno abdica.`},
 {t:'a',s:'ins',p:[[2.34100,48.86210],[2.33800,48.86240],[2.33640,48.86250],[2.33450,48.86180]],n:6,ph:'24 febbraio, mezzogiorno',u:'fol',x:`Scontro al posto di guardia del Château-d'Eau, davanti al Palais-Royal; poi le Tuileries vengono invase. Il trono sarà bruciato in place de la Bastille, ai piedi della colonna di Luglio.`},
 {t:'a',s:'gov',p:[[2.32700,48.86350],[2.32150,48.86520],[2.31300,48.86460],[2.30500,48.86390]],dash:1,n:7,ph:'24 febbraio, mezzogiorno',u:'cav',x:`Il re esce dal giardino e fugge in carrozza dalla Concorde verso Saint-Cloud; il 2 marzo si imbarca per l'Inghilterra.`},
 {t:'a',s:'ins',p:[[2.32600,48.86400],[2.32100,48.86480],[2.31980,48.86310],[2.31860,48.86200]],n:8,ph:'24 febbraio, pomeriggio',u:'fol',x:`La folla invade la Camera e impedisce la reggenza della duchessa d'Orléans. Lì si acclama un governo provvisorio: Dupont de l'Eure, Lamartine, Arago, Ledru-Rollin, Crémieux, Marie, Garnier-Pagès.`},
 {t:'p',s:'ins',at:'hdv',n:9,ph:'24 febbraio, sera',x:`All'Hôtel de Ville il governo provvisorio si completa con gli uomini dei giornali e dei club: Louis Blanc, Flocon, Marrast e l'operaio Albert. Seguono la Repubblica, il suffragio universale maschile, gli Ateliers nationaux.`}
 ]},
} satisfies Record<string, MapDef>;
