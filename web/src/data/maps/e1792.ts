/* 1792: 20 giugno, 10 agosto. */
import type { MapDef } from '../../atlas/types';
import { TUIL } from '../tracks';

export const maps = {
m1792:{lm:['hdv','tuil','manege','fsa','fsm','cordeliers','concorde','bastille','pontneuf'],
 lab:{concorde:'Place Louis XV',bastille:'Bastiglia (in demolizione)'},anc:{tuil:'w',manege:'n'},
 scrolly:1,
 phases:[
  {id:'notte',h:'notte',t:'Notte tra 9 e 10 agosto',v:[2.33800,48.85050,2.36300,48.86250]},
  {id:'alba',h:'alba',t:'10 agosto, alba',v:[2.32200,48.85500,2.34400,48.86700]},
  {id:'mattina',t:'10 agosto, mattina'},
  {id:'8:30',t:'10 agosto, 8:30',v:[2.32200,48.85700,2.34000,48.86700]},
  {id:'10',t:'10 agosto, 10',v:[2.32400,48.85600,2.34200,48.86700]},
 ],
 it:[
 {t:'p',s:'ins',at:'hdv',n:1,ph:'notte',x:`Notte tra 9 e 10 agosto: i commissari delle sezioni si insediano all'Hôtel de Ville come Comune insurrezionale. Mandat, comandante della Guardia nazionale, aveva messo posti armati al Pont-Neuf e all'Hôtel de Ville per tenere separati i sobborghi; convocato, viene arrestato e ucciso. La difesa delle Tuileries resta senza capo.`},
 {t:'z',s:'gov',e:[2.33191,48.86211,110,175,26],n:2,ph:'alba',x:`Tuileries: circa 900 Guardie svizzere, qualche centinaio di gentiluomini, battaglioni della Guardia nazionale e gendarmi di fedeltà incerta.`},
 {t:'a',s:'ins',r:'m1792.fsa',ph:'mattina',u:'inf',n:3,x:`Colonna del Faubourg Saint-Antoine con i battaglioni dell'est: rue Saint-Antoine, place de Grève, lungosenna fino al Carrousel. Santerre, il birraio del sobborgo, è ormai comandante della Guardia nazionale per nomina della Comune.`},
 {t:'a',s:'ins',r:'m1792.rg',ph:'mattina',u:'inf',n:4,x:`Colonna della rive gauche: i battaglioni del Faubourg Saint-Marcel e i federati di Marsiglia, acquartierati ai Cordeliers, con quelli di Brest. Passano la Senna al Pont-Neuf. Westermann guida l'attacco.`},
 {t:'k',s:'def',p:[[2.33266,48.86238],[2.33309,48.86185]],n:5,ph:'mattina',x:`I cannonieri della Guardia nazionale schierati nei cortili girano i pezzi verso il palazzo.`},
 {t:'a',s:'gov',p:[[2.33150,48.86230],[2.33020,48.86330],[2.32950,48.86440]],n:6,ph:'8:30',x:`Dopo una rivista fredda e ostile, verso le 8:30 il re lascia il palazzo con la famiglia, su consiglio del procuratore generale Roederer, e attraversa il giardino fino all'Assemblea, nella sala del Manège.`},
 {t:'x',s:'ins',p:[2.33223,48.86228],n:7,ph:'10',x:`Gli insorti entrano nei cortili; gli svizzeri sparano e respingono il primo assalto. Poi arriva l'ordine scritto del re di cessare il fuoco, e ritirandosi vengono massacrati. Svizzeri morti: tra 300 e 600 a seconda delle fonti, altri in prigione e nei massacri di settembre. Tra gli assalitori alcune centinaia di morti e feriti.`}
 ]},

d1792:{lm:['carrousel','manege','pontroyal'],lab:{carrousel:'Place du Carrousel',manege:'Manège (Assemblea)'},anc:{carrousel:'e',manege:'n'},
 names:{gov:'Guardie svizzere e difesa del palazzo',ins:'Federati e battaglioni delle sezioni',def:'Cannonieri della Guardia nazionale',neu:'Edifici e muri del 1792'},
 phases:[
  {id:'8:30',t:'10 agosto, 8:30',v:[2.32700,48.86050,2.33400,48.86550]},
  {id:'9',t:'10 agosto, 9',v:[2.32900,48.85970,2.33600,48.86400]},
  {id:'9:30',t:'10 agosto, 9:30',v:[2.32950,48.85970,2.33650,48.86400]},
  {id:'10',t:'10 agosto, 10',v:[2.33000,48.86000,2.33600,48.86350]},
  {id:'10:30',t:'10 agosto, 10:30',v:[2.32550,48.86000,2.33300,48.86550]},
  {id:'11',t:'10 agosto, 11'},
 ],
 it:[
 {t:'g',pg:TUIL,n:1,x:`Il palazzo delle Tuileries, lungo circa 300 metri dal padiglione di Flore, sulla Senna, a quello di Marsan. Davanti, verso il Louvre, tre cortili chiusi da muri e cancelli: cour des Princes, cour Royale, cour des Suisses. Dietro, il giardino. Il palazzo brucerà nel 1871 e sarà demolito nel 1883. Posizione e forma dalla pianta di Verniquet (1789–98), che si può accendere sotto la tavola.`},
 {t:'w',pg:[[2.33185,48.86043],[2.33268,48.86158]]},{t:'w',pg:[[2.33277,48.86172],[2.33375,48.86308]]},
 {t:'w',pg:[[2.33119,48.86149],[2.33235,48.86113]]},{t:'w',pg:[[2.33193,48.86253],[2.33309,48.86217]]},
 {t:'g',pg:[[2.32887,48.86486],[2.32897,48.86501],[2.32983,48.86474],[2.32973,48.86459]]},
 {t:'w',pg:[[2.33301,48.86351],[2.32450,48.86618]],dash:1,n:2,x:`Tratteggio: la terrazza dei Foglianti, lungo il lato nord del giardino. Dietro, la sala del Manège, dove siede l'Assemblea legislativa (oggi vi passa rue de Rivoli).`},
 {t:'z',s:'gov',e:[2.33218,48.86188,150,48,-64.5],n:4,np:[2.33277,48.86303],ph:'9',to:'10',x:`Alle 9 circa 900 guardie svizzere, due o trecento gentiluomini armati e alcuni battaglioni della Guardia nazionale tengono il palazzo e i cortili. Il comandante della Guardia nazionale, Mandat, è stato ucciso all'alba all'Hôtel de Ville: nessuno coordina la difesa.`},
 {t:'a',s:'gov',p:[[2.33111,48.86210],[2.33084,48.86219],[2.33011,48.86306],[2.32945,48.86440]],n:3,ph:'8:30',u:'inf',x:`Verso le 8:30 il re, la regina e i figli lasciano il palazzo con una scorta di svizzeri e di guardie nazionali, attraversano il giardino e salgono alla terrazza dei Foglianti fino al Manège, tra la folla. L'Assemblea li accoglie; da quel momento il palazzo si difende senza il re.`},
 {t:'a',s:'ins',p:[[2.33480,48.86120],[2.33328,48.86153],[2.33272,48.86164],[2.33207,48.86185]],n:5,ph:'9:30',u:'inf',x:`Verso le 9:30 i federati marsigliesi e bretoni e i battaglioni dei sobborghi entrano dalla place du Carrousel nella cour Royale. Gli artiglieri della Guardia nazionale passano dalla loro parte e girano i cannoni verso il palazzo.`},
 {t:'a',s:'ins',p:[[2.33355,48.86009],[2.33244,48.86056],[2.33241,48.86111],[2.33251,48.86140]],ph:'9:30',u:'inf'},
 {t:'k',s:'def',p:[[2.33224,48.86171],[2.33236,48.86193],[2.33243,48.86147]],ph:'9:30'},
 {t:'x',s:'gov',p:[2.33164,48.86204],n:6,ph:'10',x:`Gli assalitori si affollano sotto lo scalone del padiglione centrale; gli svizzeri sparano dalle scale e dalle finestre. Il cortile si riempie di morti.`},
 {t:'a',s:'gov',p:[[2.33173,48.86195],[2.33246,48.86173],[2.33315,48.86157],[2.33440,48.86126]],o:7,n:7,ph:'10',u:'inf',x:`Una sortita degli svizzeri sgombera la cour Royale e il Carrousel e prende alcuni cannoni. Ma gli insorti tornano più numerosi, e arriva un biglietto del re che ordina di cessare il fuoco e di raggiungerlo all'Assemblea.`},
 {t:'a',s:'gov',p:[[2.33135,48.86212],[2.32970,48.86249],[2.32840,48.86330],[2.32930,48.86440]],o:-7,n:8,ph:'10:30',u:'inf',x:`Ritirata attraverso il giardino: una colonna raggiunge il Manège e vi viene disarmata.`},
 {t:'a',s:'gov',p:[[2.33135,48.86212],[2.32970,48.86249],[2.32716,48.86359],[2.32640,48.86395]],o:7,ph:'10:30'},
 {t:'x',s:'ins',p:[2.32600,48.86405],n:9,ph:'11',x:`Altri gruppi, sotto il fuoco, cercano di uscire verso place Louis XV e vengono massacrati nel giardino; nel palazzo vengono uccisi gli svizzeri rimasti e parte dei servitori. Svizzeri morti: tra 300 e 600 secondo le fonti.`}
 ]},
} satisfies Record<string, MapDef>;
