/* 1789: 14 luglio; 5–6 ottobre. */
import type { MapDef } from '../../atlas/types';
import { VERS } from '../tracks';

export const maps = {
m1789:{lm:['pr','tuil','invalides','cdm','hdv','bastille','fsa','concorde'],lab:{concorde:'Place Louis XV'},anc:{cdm:'s'},
 scrolly:1,
 phases:[
  {id:'12 luglio',v:[2.29000,48.85000,2.34500,48.87000]},
  {id:'14 luglio, mattina'},
  {id:'14 luglio, 15:30',v:[2.34500,48.84700,2.38000,48.86000]},
  {id:'14 luglio, 17:30',v:[2.35800,48.84900,2.37600,48.85700]},
 ],
 it:[
 {t:'p',s:'ins',at:'pr',n:1,ph:'12 luglio',x:`12 luglio: alla notizia del licenziamento di Necker, Camille Desmoulins arringa la folla nel giardino del Palais-Royal. Si prendono coccarde verdi, si cercano armi; un corteo porta in giro i busti di Necker e del duca d'Orléans.`},
 {t:'a',s:'gov',p:[[2.32120,48.86560],[2.32400,48.86470],[2.32750,48.86370]],n:2,ph:'12 luglio',u:'cav',x:`12 luglio, sera: i dragoni del Royal-Allemand, al comando del principe di Lambesc, caricano la folla dalla place Louis XV nel giardino delle Tuileries. Più tardi alcuni Gardes françaises sparano sui cavalieri: la guarnigione di Parigi è già persa per il re.`},
 {t:'z',s:'gov',e:[2.29950,48.85545,470,170,44],n:3,ph:'12 luglio',to:'14 luglio, mattina',x:`Champ de Mars: le truppe di Besenval, alcune migliaia tra reggimenti svizzeri, ussari e dragoni. Il 14 non intervengono; nella notte ripiegano verso Sèvres e Saint-Cloud.`},
 {t:'a',s:'ins',r:'m1789.invalides',n:4,ph:'14 luglio, mattina',u:'fol',x:`14 luglio, mattina: decine di migliaia di persone invadono gli Invalides, a poche centinaia di metri dalle truppe del Champ de Mars, che non si muovono. Bottino: circa 30.000 fucili e alcuni cannoni, ma poca polvere.`},
 {t:'a',s:'ins',r:'m1789.bastille',o:-9,n:5,ph:'14 luglio, mattina',u:'fol',x:`La polvere è stata portata alla Bastiglia: la folla ci va per le munizioni, non per i prigionieri (erano sette).`},
 {t:'a',s:'def',r:'m1789.bastille',o:9,n:6,ph:'14 luglio, 15:30',u:'art',x:`Verso le 15:30 dall'Hôtel de Ville parte un distaccamento di Gardes françaises e di borghesi armati, guidato da Hulin ed Élie, con cinque cannoni presi la mattina agli Invalides. Li punta sul portone: è la svolta militare.`},
 {t:'a',s:'ins',p:[[2.38500,48.84990],[2.37900,48.85070],[2.37250,48.85240]],n:7,ph:'14 luglio, 15:30',u:'fol',x:`Il Faubourg Saint-Antoine, a ridosso della fortezza, fornisce la massa degli assalitori.`},
 {t:'x',s:'ins',at:'bastille',n:8,ph:'14 luglio, 17:30',x:`La guarnigione, 82 invalidi e 32 svizzeri agli ordini di de Launay, capitola verso le 17:30. Tra gli assalitori 98 morti; de Launay è ucciso dalla folla mentre lo portano all'Hôtel de Ville.`}
 ]},

m1789o:{lm:['hdv','tuil','chaillot','passy','auteuil','sevres','chaville','viroflay','versailles','menus'],anc:{versailles:'n',menus:'s',hdv:'e',tuil:'n'},lab:{menus:'Menus-Plaisirs'},
 names:{ins:'Donne dei mercati e folla parigina',def:'Guardia nazionale di Lafayette',gov:'Il re e la corte'},
 phases:[
  {id:'5 ottobre, 7–10'},
  {id:'5 ottobre, 10–16'},
  {id:'5 ottobre, sera',h:'sera'},
  {id:'6 ottobre, alba',h:'alba'},
  {id:'6 ottobre, 13–22'},
  {id:'19 ottobre'},
 ],
 it:[
 {t:'p',s:'ins',at:'hdv',n:1,ph:'5 ottobre, 7–10',x:`5 ottobre 1789: il pane manca, e da Versailles arriva la voce di un banchetto di ufficiali in cui la coccarda tricolore sarebbe stata calpestata. Dalle 7 le donne dei mercati e dei sobborghi si radunano in place de Grève e invadono l'Hôtel de Ville in cerca di pane e di armi. Verso le 10 partono per Versailles, alcune migliaia, guidate in parte da Stanislas Maillard, uno dei «vincitori della Bastiglia», con qualche cannone al traino.`},
 {t:'a',s:'ins',p:VERS,o:-9,n:2,ph:'5 ottobre, 10–16',u:'fol',x:`Lungo i lungosenna fino a place Louis XV, poi per Chaillot, Passy e Auteuil sulla strada di Sèvres, sotto la pioggia: circa sei ore di marcia. Verso le 16 sono in place d'Armes, davanti alla reggia.`},
 {t:'p',s:'ins',at:'menus',n:3,np:[2.13382,48.79050],ph:'5 ottobre, sera',x:`Una parte delle donne entra nella sala dell'Assemblea, ai Menus-Plaisirs. Il presidente Mounier porta una delegazione dal re, che promette grano per Parigi. In serata Luigi XVI accetta anche i decreti di agosto e la Dichiarazione dei diritti, che fino ad allora aveva lasciato in sospeso.`},
 {t:'a',s:'def',p:VERS,n:4,ph:'5 ottobre, sera',u:'inf',x:`Lafayette esita per ore, poi cede ai suoi uomini: verso le 17 parte con la Guardia nazionale parigina, da 10 a 20.000 uomini secondo le fonti, e arriva verso mezzanotte. Non viene a reprimere ma a «proteggere» il re: in pratica, a portarlo a Parigi.`},
 {t:'x',s:'ins',at:'versailles',n:5,ph:'6 ottobre, alba',x:`6 ottobre, all'alba: un gruppo entra nei cortili e sale verso gli appartamenti della regina. Due guardie del corpo vengono uccise e le loro teste issate su picche; la regina si rifugia dal re. La Guardia nazionale sgombera il palazzo. Il re si affaccia con la famiglia al balcone sulla cour de Marbre e accetta di trasferirsi a Parigi.`},
 {t:'a',s:'gov',p:VERS.slice().reverse(),o:-9,dash:1,n:6,ph:'6 ottobre, 13–22',u:'fol',x:`Verso le 13 parte il corteo: la famiglia reale in carrozza, decine di migliaia di guardie nazionali e di parigini, carri di farina («il fornaio, la fornaia e il garzoncello»). All'Hôtel de Ville verso le 20, alle Tuileries verso le 22. Da qui in poi il re vive a Parigi, sotto gli occhi delle sezioni.`},
 {t:'p',s:'gov',at:'tuil',n:7,ph:'19 ottobre',x:`L'Assemblea segue il re: il 19 ottobre tiene la prima seduta parigina nella cappella dell'arcivescovado, dal 9 novembre siede nella sala del Manège, accanto alle Tuileries.`}
 ]},
} satisfies Record<string, MapDef>;
