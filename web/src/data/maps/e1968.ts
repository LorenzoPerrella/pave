/* Maggio 1968. */
import type { MapDef } from '../../atlas/types';

export const maps = {
m1968:{lm:['sorbonne','pantheon','odeon','cde','denfert','concorde','etoile','bourse','charlety'],anc:{sorbonne:'n',pantheon:'s'},lab:{cde:'République'},names:{ins:'Studenti, sindacati, sinistra',gov:'Governo e gollisti'},
 scrolly:1,
 phases:[
  {id:'3 maggio'},
  {id:'10–11 maggio',v:[2.33400,48.83800,2.35400,48.85200]},
  {id:'13 maggio'},
  {id:'15 maggio'},
  {id:'24 maggio'},
  {id:'27 maggio'},
  {id:'30 maggio'},
 ],
 it:[
 {t:'x',s:'ins',at:'sorbonne',n:1,ph:'3 maggio',x:`3 maggio: la polizia sgombera il cortile della Sorbona, dove si è riunita un'assemblea di studenti contro la chiusura di Nanterre, e ne arresta alcune centinaia. Segue una settimana di scontri nel Quartiere Latino.`},
 {t:'b',s:'ins',p:[[2.34085,48.84655,-19],[2.34150,48.84540,-19],[2.34190,48.84460,-19],[2.34240,48.84360,-19],[2.34290,48.84250,-19],[2.34156,48.84659,27],[2.34195,48.84576,111],[2.34283,48.84586,20],[2.34160,48.84330,20],[2.34214,48.84266,90],[2.34477,48.84346,19]],n:2,ph:'10–11 maggio',x:`Notte del 10–11 maggio: circa 60 barricate attorno a rue Gay-Lussac. Poco dopo le 2 CRS e gendarmi mobili attaccano con lacrimogeni e granate; centinaia di feriti, nessun morto. Lo scontro conquista l'opinione pubblica, non il terreno.`},
 {t:'a',s:'ins',r:'m1968.march',n:3,ph:'13 maggio',u:'fol',x:`13 maggio: i sindacati e i partiti di sinistra si uniscono agli studenti. Corteo enorme dalla République a Denfert-Rochereau; poi lo sciopero generale arriva a 7–10 milioni di lavoratori, secondo le stime.`},
 {t:'p',s:'ins',at:'odeon',n:4,ph:'15 maggio',x:`15 maggio: occupazione del teatro dell'Odéon.`},
 {t:'x',s:'ins',at:'bourse',n:5,ph:'24 maggio',x:`24 maggio: notte di scontri e tentato incendio della Borsa.`},
 {t:'p',s:'ins',at:'charlety',n:6,ph:'27 maggio',x:`27 maggio: comizio allo stadio Charléty, con Mendès France presente: la sinistra non comunista sonda un governo provvisorio. Lo stesso giorno gli operai di Renault-Billancourt respingono gli accordi di Grenelle.`},
 {t:'a',s:'gov',r:'m1968.gaullist',n:7,ph:'30 maggio',u:'fol',x:`30 maggio: dopo il volo a Baden-Baden e il discorso alla radio con lo scioglimento dell'Assemblea, il corteo gollista sale dalla Concorde all'Étoile, centinaia di migliaia di persone. A giugno i gollisti stravincono le elezioni.`}
 ]}
,

d1968:{lm:['sorbonne','pantheon','lux','rostand'],anc:{rostand:'w',sorbonne:'n'},names:{ins:'Studenti e giovani del Quartiere Latino',gov:'CRS e gendarmi mobili'},
 phases:[
  {id:'10 maggio, 21',t:'10 maggio, dalle 21',h:'sera'},
  {id:'10 maggio, notte',h:'notte'},
  {id:'11 maggio, 2–6',h:'notte'},
  {id:'11 maggio',t:'11 maggio, alba',h:'alba'},
 ],
 it:[
 {t:'z',s:'ins',e:[2.34230,48.84450,330,240,-20],dash:1,n:1,ph:'10 maggio, 21',to:'11 maggio, 2–6',x:`10 maggio 1968, sera: dopo il corteo partito da Denfert-Rochereau, migliaia di studenti si fermano nel Quartiere Latino, davanti alla Sorbona chiusa e presidiata dalla polizia. Dalle 21 si scalza il selciato: nasce un quartiere trincerato tra boulevard Saint-Michel, rue Gay-Lussac e rue Saint-Jacques.`},
 {t:'b',s:'ins',p:[[2.34098,48.84638,-22],[2.34144,48.84553,-18],[2.34187,48.84468,-18],[2.34230,48.84383,-18],[2.34273,48.84298,-18],[2.34316,48.84212,-18],[2.34152,48.84654,27],[2.34083,48.84357,-66],[2.34133,48.84271,6],[2.34236,48.84488,19],[2.34214,48.84266,-81],[2.34514,48.84418,18],[2.34561,48.84512,18]],n:2,ph:'10 maggio, 21',to:'11 maggio, 2–6',x:`Circa 60 barricate, molte in rue Gay-Lussac: pavé, automobili rovesciate, grate e tavole dei cantieri. Le radio trasmettono in diretta; dalle finestre gli abitanti calano acqua e viveri.`},
 {t:'p',s:'ins',at:'sorbonne',n:3,ph:'10 maggio, notte',x:`Nella notte il rettore Roche riceve una delegazione con Cohn-Bendit, Geismar e Sauvageot: chiedono la riapertura della Sorbona, il ritiro della polizia, la liberazione dei condannati del 3 maggio. Non c'è accordo.`},
 {t:'a',s:'gov',p:[[2.33980,48.84740],[2.34098,48.84638],[2.34187,48.84468],[2.34273,48.84298]],n:4,ph:'11 maggio, 2–6',u:'inf',x:`Poco dopo le 2 arriva l'ordine di sgomberare. CRS e gendarmi mobili attaccano da place Edmond-Rostand lungo rue Gay-Lussac e dal lato di rue Saint-Jacques e rue d'Ulm, con granate lacrimogene e offensive; le barricate cadono una per una, diverse in fiamme. Verso le 6 è finita.`},
 {t:'a',u:'inf',s:'gov',p:[[2.34560,48.84650],[2.34330,48.84660],[2.34260,48.84530],[2.34180,48.84360]],ph:'11 maggio, 2–6'},
 {t:'a',u:'inf',s:'gov',p:[[2.34620,48.84700],[2.34589,48.84569],[2.34470,48.84340],[2.34359,48.84127],[2.34316,48.84212]],ph:'11 maggio, 2–6'},  // giù per rue d'Ulm, poi su per rue Gay-Lussac dal fondo
 {t:'f',p:[[2.34144,48.84553],[2.34230,48.84383],[2.34316,48.84212]],n:5,ph:'11 maggio',x:`All'alba: 367 feriti ricoverati (251 tra le forze dell'ordine), centinaia di feriti lievi, circa 460 fermati, 60 auto bruciate e più di cento danneggiate. Nessun morto. L'indignazione per la violenza della polizia porta i sindacati a proclamare lo sciopero generale per il 13 maggio.`}
 ]},
} satisfies Record<string, MapDef>;
