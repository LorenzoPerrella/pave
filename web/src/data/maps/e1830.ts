/* 1830: le Tre Gloriose. */
import type { MapDef } from '../../atlas/types';

export const maps = {
m1830:{lm:['tuil','hdv','bastille','vendome','innocents','etoile','pr','louvre'],anc:{louvre:'s'},
 scrolly:1,
 phases:[
  {id:'27 luglio'},
  {id:'28 luglio'},
  {id:'28 luglio, sera',h:'sera'},
  {id:'29 luglio'},
  {id:'29 luglio, sera',h:'sera'},
 ],
 it:[
 {t:'z',s:'gov',e:[2.33300,48.86300,330,250,20],n:1,ph:'27 luglio',to:'29 luglio',x:`Marmont, con circa 12.000 uomini (meno della metà davvero disponibili) e scarsi rifornimenti, si appoggia a Tuileries, Carrousel, Palais-Royal e place Vendôme.`},
 {t:'a',s:'gov',r:'m1830.quais',n:2,ph:'28 luglio',u:'inf',x:`28 luglio: una colonna lungo i lungosenna fino all'Hôtel de Ville, preso e perso più volte nella giornata.`},
 {t:'a',s:'gov',r:'m1830.blvd',n:3,ph:'28 luglio',u:'inf',x:`Una colonna lungo i boulevard fino alla Bastiglia, poi di ritorno per rue Saint-Antoine sotto il fuoco.`},
 {t:'a',s:'gov',r:'m1830.innocents',n:4,ph:'28 luglio',u:'inf',x:`Altre colonne verso il mercato degli Innocenti e place des Victoires. Si infilano in vie larghe pochi metri, bersagliate da finestre e tetti con fucili, tegole e mobili; le barricate si richiudono alle loro spalle.`},
 {t:'b',s:'ins',ph:'28 luglio',p:[[2.34803,48.85979,22],[2.34957,48.86267,16],[2.35058,48.86564,19],[2.35104,48.86050,19],[2.35237,48.86300,19],[2.35363,48.86550,15],[2.36368,48.85433,-64],[2.36031,48.85523,-73],[2.35780,48.86287,31],[2.35936,48.86446,35],[2.35354,48.85773,-60],[2.34432,48.86648,-16]]},
 {t:'x',s:'ins',at:'hdv',n:5,ph:'28 luglio, sera',x:`Sera del 28: le colonne isolate, senza viveri, ripiegano a fatica verso le Tuileries.`},
 {t:'p',s:'def',at:'vendome',n:6,ph:'29 luglio',x:`29 luglio: il 5° e il 53° di linea, schierati a place Vendôme, fraternizzano con la folla. Il fronte di Marmont si apre.`},
 {t:'a',s:'ins',p:[[2.34200,48.85970],[2.33950,48.86030],[2.33760,48.86060],[2.33520,48.86130]],n:7,ph:'29 luglio',u:'fol',x:`Gli insorti prendono il Louvre; gli svizzeri ripiegano in disordine e la ritirata diventa rotta.`},
 {t:'a',s:'gov',p:[[2.32900,48.86330],[2.32120,48.86560],[2.30800,48.86970],[2.29500,48.87380],[2.28600,48.87700]],dash:1,n:8,ph:'29 luglio, sera',u:'inf',x:`Le truppe abbandonano Parigi verso Saint-Cloud. Morti: tra 500 e 800 tra gli insorti (504 nomi sono incisi sulla colonna di Luglio), circa 150–200 tra i soldati.`},
 // immagini d'epoca, dove la didascalia dice luogo e giorno (posizione indicativa lungo la via)
 {t:'i',s:'neu',img:'1830-saintantoine',p:[2.35920,48.85544],ph:'28 luglio'},
 {t:'i',s:'neu',img:'1830-hdv',at:'greve',ph:'28 luglio'},
 {t:'i',s:'neu',img:'1830-plan',at:'stdenis',ph:'28 luglio'},
 {t:'i',s:'neu',img:'1830-louvre',p:[2.34090,48.86080],ph:'29 luglio'},
 {t:'i',s:'neu',img:'1830-babylone',p:[2.32000,48.85160],ph:'29 luglio'},
 ]},
} satisfies Record<string, MapDef>;
