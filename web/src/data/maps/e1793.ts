/* 1793: 31 maggio–2 giugno; 4–5 settembre. */
import type { MapDef } from '../../atlas/types';

export const maps = {
m1793:{lm:['tuil','hdv','fsa','fsm','fdt','eveche'],anc:{eveche:'s',hdv:'n'},
 scrolly:1,
 phases:[
  {id:'30 maggio',v:[2.33800,48.84800,2.36000,48.85900]},
  {id:'31 maggio'},
  {id:'2 giugno',v:[2.32000,48.85500,2.34400,48.86800]},
 ],
 it:[
 {t:'p',s:'ins',at:'eveche',n:1,ph:'30 maggio',x:`All'Évêché, il palazzo arcivescovile accanto a Notre-Dame, un comitato insurrezionale delle sezioni prepara la giornata sul modello del 10 agosto.`},
 {t:'p',s:'ins',at:'hdv',n:2,ph:'31 maggio',x:`Hôtel de Ville, 31 maggio: la Comune nomina Hanriot comandante provvisorio della Guardia nazionale. Si batte la generale, suona la campana a martello, spara il cannone d'allarme del Pont-Neuf.`},
 {t:'a',s:'ins',r:'m1792.fsa',n:3,ph:'31 maggio',u:'inf',x:`31 maggio: i battaglioni delle sezioni marciano sulla Convenzione, che dal 10 maggio siede alle Tuileries. Ottengono poco: la soppressione della Commissione dei Dodici.`},
 {t:'a',u:'inf',s:'ins',r:'m1792.rg',ph:'31 maggio'},
 {t:'a',u:'inf',s:'ins',r:'m1793.fdt',ph:'31 maggio'},
 {t:'z',s:'ins',e:[2.33150,48.86250,380,250,26],dash:1,n:4,ph:'2 giugno',x:`2 giugno: decine di migliaia di guardie nazionali (80.000 secondo le cifre d'epoca, forse gonfiate) e circa 150 cannoni circondano le Tuileries.`},
 {t:'k',s:'ins',p:[[2.32750,48.86440],[2.32700,48.86230],[2.33650,48.86370],[2.33700,48.86130],[2.33180,48.86000],[2.33450,48.86480]],ph:'2 giugno'},
 {t:'x',s:'ins',at:'tuil',n:5,ph:'2 giugno',x:`I deputati escono in corteo dietro il presidente Hérault de Séchelles per forzare il blocco. Hanriot ordina ai cannonieri di stare ai pezzi. Rientrano e votano l'arresto di 29 deputati girondini e di due ministri, Clavière e Lebrun.`}
 ]},

m1793s:{lm:['hdv','tuil','jacobins','pontneuf'],anc:{hdv:'n'},names:{ins:'Comune, sezioni, sanculotti',gov:'Convenzione'},
 phases:[
  {id:'4 settembre'},
  {id:'5 settembre'},
 ],
 it:[
 {t:'z',s:'ins',e:[2.35220,48.85640,120,85,0],n:1,ph:'4 settembre',x:`4 settembre 1793: operai dei cantieri e delle manifatture e sanculotti delle sezioni si radunano davanti all'Hôtel de Ville per il pane. Chaumette, procuratore della Comune, promette un'«armata rivoluzionaria» che vada nelle campagne a far uscire il grano; Hébert propone di portare le richieste alla Convenzione il giorno dopo.`},
 {t:'a',s:'ins',r:'m1793s.march',n:2,ph:'5 settembre',u:'fol',x:`5 settembre: il sindaco Pache e Chaumette guidano alla Convenzione, che siede alle Tuileries, la Comune e le delegazioni delle sezioni; la folla riempie la sala. Anche i giacobini fanno pressione.`},
 {t:'p',s:'ins',at:'jacobins',ph:'5 settembre'},
 {t:'x',s:'gov',at:'tuil',n:3,ph:'5 settembre',x:`La Convenzione cede su quasi tutto: vota il principio dell'armata rivoluzionaria (6.000 uomini e 1.200 cannonieri, organizzata il 9), l'arresto dei sospetti, un'indennità di 40 soldi ai sanculotti poveri che partecipano alle assemblee di sezione, ridotte a due la settimana. Barère riprende la formula chiesta da una petizione giacobina: mettere «il terrore all'ordine del giorno». Non è un decreto, e gli storici discutono quanto quel giorno segni davvero l'inizio del Terrore. Seguono: il 6 settembre Billaud-Varenne e Collot d'Herbois entrano nel Comitato di salute pubblica, il 17 la legge dei sospetti, il 29 il maximum generale di prezzi e salari.`}
 ]},
} satisfies Record<string, MapDef>;
