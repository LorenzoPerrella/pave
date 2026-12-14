/* 1827: rue Saint-Denis. */
import type { MapDef } from '../../atlas/types';

export const maps = {
m1827:{lm:['saintleu','grandcerf','innocents'],anc:{innocents:'w'},names:{ins:'Folla del quartiere Saint-Denis',gov:'Truppa e gendarmeria'},
 phases:[
  {id:'19 novembre',t:'19 novembre, sera',h:'sera'},
  {id:'19–20 novembre',t:'19–20 novembre'},
 ],
 it:[
 {t:'z',s:'ins',e:[2.35010,48.86420,170,320,-20],dash:1,n:1,np:[2.34880,48.86480],ph:'19 novembre',x:`19 novembre 1827: a Parigi le elezioni le ha vinte l'opposizione liberale, una sconfitta per il governo Villèle. Nei quartieri Saint-Denis e Saint-Martin si festeggia con luminarie e petardi; la polizia ordina di smettere, la folla resiste.`},
 {t:'b',s:'ins',p:[[2.34972,48.86302,16],[2.34995,48.86345,16],[2.35030,48.86480,9],[2.35062,48.86561,20]],n:2,ph:'19–20 novembre',x:`In serata giovani del quartiere rovesciano carretti e botti degli acquaioli e alzano barricate in rue Saint-Denis, davanti a Saint-Leu e vicino al passage du Grand-Cerf. Sono le prime barricate viste a Parigi da decenni: tre anni dopo, a luglio, ce ne saranno migliaia.`},
 {t:'a',s:'gov',r:'m1827.sud',n:3,ph:'19–20 novembre',u:'inf',x:`Truppa di linea e gendarmeria risalgono rue Saint-Denis dal lato degli Innocenti e la scendono dal boulevard, chiudendo il quartiere tra due fuochi.`},
 {t:'a',u:'inf',s:'gov',r:'m1827.nord',ph:'19–20 novembre'},
 {t:'x',s:'gov',p:[2.35015,48.86420],n:4,ph:'19–20 novembre',x:`I soldati sparano sulle barricate e sulla folla, il 19 e di nuovo il 20. Ci sono morti, almeno quattro secondo i conti più prudenti, e molti feriti. L'opposizione accusa la polizia di aver provocato i disordini. A gennaio Villèle si dimette.`}
 ]},
} satisfies Record<string, MapDef>;
