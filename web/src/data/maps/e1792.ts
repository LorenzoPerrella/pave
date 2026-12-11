/* 1792: 20 giugno, 10 agosto. */
import type { MapDef } from '../../atlas/types';
import { TUIL } from '../tracks';

export const maps = {
m1792:{lm:['hdv','tuil','manege','fsa','fsm','cordeliers','concorde','bastille','pontneuf'],
 lab:{concorde:'Place Louis XV',bastille:'Bastiglia (in demolizione)'},anc:{tuil:'w',manege:'n'},
 it:[
 {t:'p',s:'ins',at:'hdv',n:1,ph:'notte',x:`Notte tra 9 e 10 agosto: i commissari delle sezioni si insediano all'Hôtel de Ville come Comune insurrezionale. Mandat, comandante della Guardia nazionale, aveva messo posti armati al Pont-Neuf e all'Hôtel de Ville per tenere separati i sobborghi; convocato, viene arrestato e ucciso. La difesa delle Tuileries resta senza capo.`},
 {t:'z',s:'gov',e:[2.33270,48.86185,110,175,26],n:2,ph:'alba',x:`Tuileries: circa 900 Guardie svizzere, qualche centinaio di gentiluomini, battaglioni della Guardia nazionale e gendarmi di fedeltà incerta.`},
 {t:'a',s:'ins',r:'m1792.fsa',ph:'mattina',n:3,x:`Colonna del Faubourg Saint-Antoine con i battaglioni dell'est: rue Saint-Antoine, place de Grève, lungosenna fino al Carrousel. Santerre, il birraio del sobborgo, è ormai comandante della Guardia nazionale per nomina della Comune.`},
 {t:'a',s:'ins',r:'m1792.rg',ph:'mattina',n:4,x:`Colonna della rive gauche: i battaglioni del Faubourg Saint-Marcel e i federati di Marsiglia, acquartierati ai Cordeliers, con quelli di Brest. Passano la Senna al Pont-Neuf. Westermann guida l'attacco.`},
 {t:'k',s:'def',p:[[2.33340,48.86210],[2.33380,48.86160]],n:5,ph:'mattina',x:`I cannonieri della Guardia nazionale schierati nei cortili girano i pezzi verso il palazzo.`},
 {t:'a',s:'gov',p:[[2.33150,48.86230],[2.33020,48.86330],[2.32950,48.86440]],n:6,ph:'8:30',x:`Dopo una rivista fredda e ostile, verso le 8:30 il re lascia il palazzo con la famiglia, su consiglio del procuratore generale Roederer, e attraversa il giardino fino all'Assemblea, nella sala del Manège.`},
 {t:'x',s:'ins',p:[2.33300,48.86200],n:7,ph:'10',x:`Gli insorti entrano nei cortili; gli svizzeri sparano e respingono il primo assalto. Poi arriva l'ordine scritto del re di cessare il fuoco, e ritirandosi vengono massacrati. Svizzeri morti: tra 300 e 600 a seconda delle fonti, altri in prigione e nei massacri di settembre. Tra gli assalitori alcune centinaia di morti e feriti.`}
 ]},

d1792:{lm:['carrousel','manege','concorde','pontroyal'],lab:{concorde:'Place Louis XV',carrousel:'Place du Carrousel',manege:'Manège (Assemblea)'},anc:{carrousel:'e',manege:'n'},
 names:{gov:'Guardie svizzere e difesa del palazzo',ins:'Federati e battaglioni delle sezioni',def:'Cannonieri della Guardia nazionale',neu:'Edifici e muri del 1792'},
 it:[
 {t:'g',pg:TUIL,n:1,x:`Il palazzo delle Tuileries, lungo circa 300 metri dal padiglione di Flore, sulla Senna, a quello di Marsan. Davanti, verso il Louvre, tre cortili chiusi da muri e cancelli: cour des Princes, cour Royale, cour des Suisses. Dietro, il giardino. Il palazzo brucerà nel 1871 e sarà demolito nel 1883. Posizione e forma ricostruite dai padiglioni superstiti e dall'asse del giardino.`},
 {t:'w',pg:[[2.33263,48.86028],[2.33341,48.86135]]},{t:'w',pg:[[2.33350,48.86148],[2.33442,48.86275]]},
 {t:'w',pg:[[2.33202,48.86127],[2.33310,48.86093]]},{t:'w',pg:[[2.33272,48.86224],[2.33380,48.86190]]},
 {t:'g',pg:[[2.32887,48.86486],[2.32897,48.86501],[2.32983,48.86474],[2.32973,48.86459]]},
 {t:'w',pg:[[2.33301,48.86351],[2.32450,48.86618]],dash:1,n:2,x:`Tratteggio: la terrazza dei Foglianti, lungo il lato nord del giardino. Dietro, la sala del Manège, dove siede l'Assemblea legislativa (oggi vi passa rue de Rivoli).`},
 {t:'z',s:'gov',e:[2.33295,48.86163,150,48,-64.5],n:3,np:[2.33350,48.86270],ph:'9',x:`Alle 9 circa 900 guardie svizzere, due o trecento gentiluomini armati e alcuni battaglioni della Guardia nazionale tengono il palazzo e i cortili. Il comandante della Guardia nazionale, Mandat, è stato ucciso all'alba all'Hôtel de Ville: nessuno coordina la difesa.`},
 {t:'a',s:'gov',p:[[2.33195,48.86184],[2.33084,48.86219],[2.33011,48.86306],[2.32945,48.86440]],n:4,ph:'8:30',x:`Verso le 8:30 il re, la regina e i figli lasciano il palazzo con una scorta di svizzeri e di guardie nazionali, attraversano il giardino e salgono alla terrazza dei Foglianti fino al Manège, tra la folla. L'Assemblea li accoglie; da quel momento il palazzo si difende senza il re.`},
 {t:'a',s:'ins',p:[[2.33480,48.86120],[2.33397,48.86130],[2.33345,48.86141],[2.33285,48.86160]],n:5,ph:'9:30',x:`Verso le 9:30 i federati marsigliesi e bretoni e i battaglioni dei sobborghi entrano dalla place du Carrousel nella cour Royale. Gli artiglieri della Guardia nazionale passano dalla loro parte e girano i cannoni verso il palazzo.`},
 {t:'a',s:'ins',p:[[2.33355,48.86009],[2.33318,48.86040],[2.33316,48.86091],[2.33325,48.86118]],ph:'9:30'},
 {t:'k',s:'def',p:[[2.33300,48.86147],[2.33312,48.86168],[2.33318,48.86125]],ph:'9:30'},
 {t:'x',s:'gov',p:[2.33245,48.86178],n:6,ph:'10',x:`Gli assalitori si affollano sotto lo scalone del padiglione centrale; gli svizzeri sparano dalle scale e dalle finestre. Il cortile si riempie di morti.`},
 {t:'a',s:'gov',p:[[2.33253,48.86170],[2.33321,48.86149],[2.33385,48.86134],[2.33440,48.86126]],o:7,n:7,ph:'10',x:`Una sortita degli svizzeri sgombera la cour Royale e il Carrousel e prende alcuni cannoni. Ma gli insorti tornano più numerosi, e arriva un biglietto del re che ordina di cessare il fuoco e di raggiungerlo all'Assemblea.`},
 {t:'a',s:'gov',p:[[2.33191,48.86180],[2.32970,48.86249],[2.32840,48.86330],[2.32930,48.86440]],o:-7,n:8,ph:'10:30',x:`Ritirata attraverso il giardino: una colonna raggiunge il Manège e vi viene disarmata.`},
 {t:'a',s:'gov',p:[[2.33191,48.86180],[2.32970,48.86249],[2.32716,48.86359],[2.32640,48.86395]],o:7,ph:'10:30'},
 {t:'x',s:'ins',p:[2.32600,48.86405],n:9,ph:'11',x:`Altri gruppi, sotto il fuoco, cercano di uscire verso place Louis XV e vengono massacrati nel giardino; nel palazzo vengono uccisi gli svizzeri rimasti e parte dei servitori. Svizzeri morti: tra 300 e 600 secondo le fonti.`}
 ]},
} satisfies Record<string, MapDef>;
