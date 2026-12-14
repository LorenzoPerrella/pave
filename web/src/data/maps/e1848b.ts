/* Berlino, 1848. */
import type { MapDef } from '../../atlas/types';

export const maps = {
mberlin:{lm:['bschloss','bzeughaus','balex','bgendarmen','bbrtor','bspittel','bfriedhof'],anc:{bschloss:'n',bgendarmen:'s'},names:{ins:'Insorti (artigiani, operai, studenti)',gov:'Esercito prussiano',right:'Milizia civica (Bürgerwehr)'},
 scrolly:1,
 phases:[
  {id:'18 marzo, 13–14:30',t:'18 marzo, 13:30',v:[13.38800,52.51100,13.41400,52.52300]},
  {id:'18 marzo, 14:30',v:[13.38800,52.51100,13.41400,52.52300]},
  {id:'18 marzo, notte',h:'notte'},
  {id:'19 marzo'},
  {id:'22 marzo'},
  {id:'14 giugno'},
  {id:'16 ottobre'},
  {id:'10 novembre'},
 ],
 it:[
 {t:'z',s:'ins',e:[13.40248,52.51671,130,95,0],n:1,ph:'18 marzo, 13–14:30',x:`18 marzo 1848: dopo le notizie di Parigi e di Vienna, dove Metternich è caduto il 13, oltre 10.000 persone riempiono lo Schlossplatz. Il re ha appena annunciato riforme: fine della censura, convocazione della Dieta, una costituzione. Verso le 13:30 si affaccia al balcone.`},
 {t:'x',s:'gov',p:[13.40180,52.51630],n:2,ph:'18 marzo, 14:30',x:`Il re fa sgomberare la piazza. I dragoni avanzano a sciabole sguainate, dalla fanteria partono due colpi, quasi certamente per errore, che non colpiscono nessuno. Ma si grida al tradimento, e in poche ore la città si copre di barricate: centinaia.`},
 {t:'b',s:'ins',p:[[13.40661,52.51818,55],[13.40852,52.51900,55],[13.41043,52.51982,55],[13.41250,52.52130,30],[13.40540,52.51425,-39],[13.38930,52.51120,2],[13.38935,52.51297,2],[13.39700,52.51400,4],[13.40420,52.51125,20],[13.40750,52.51330,70],[13.39500,52.52450,-73]],n:3,ph:'18 marzo, 14:30',x:`Le barricate principali: Königstraße (oggi Rathausstraße) e Alexanderplatz, Breite Straße, Friedrichstraße all'angolo con Kronenstraße, Taubenstraße e Jägerstraße, Spittelmarkt, Oranienburger Straße. Le difendono soprattutto artigiani, garzoni e operai delle fabbriche di macchine fuori porta.`},
 {t:'a',s:'gov',p:[[13.40300,52.51690],[13.40431,52.51720],[13.40862,52.51907],[13.41196,52.52048]],n:4,ph:'18 marzo, notte',u:'inf',to:'18 marzo, notte',x:`Il generale von Prittwitz ha quasi 15.000 uomini, con l'artiglieria. Le truppe avanzano dal castello lungo la Königstraße verso l'Alexanderplatz e nelle vie della Friedrichstadt, prendendo le barricate a cannonate e le case una per una. Si combatte tutta la notte.`},
 {t:'a',u:'inf',to:'18 marzo, notte',s:'gov',p:[[13.40254,52.51648],[13.40274,52.51626],[13.40520,52.51440]],ph:'18 marzo, notte'},
 {t:'a',u:'inf',to:'18 marzo, notte',s:'gov',p:[[13.39313,52.51738],[13.38900,52.51700],[13.38925,52.51420],[13.38930,52.51170]],ph:'18 marzo, notte'},
 {t:'p',s:'ins',at:'balex',n:5,ph:'18 marzo, notte',x:`All'Alexanderplatz la barricata che chiude la Königstraße non viene presa: regge fino alla fine dei combattimenti. All'alba la truppa tiene il castello e le vie intorno, ma la città resta piena di barricate e di armati.`},
 {t:'p',s:'gov',at:'bschloss',n:6,ph:'19 marzo',x:`Nella notte il re scrive il proclama «An meine lieben Berliner»: ritirerà le truppe se le barricate verranno smontate. Una delegazione di cittadini chiede il ritiro completo e verso le 10:30 del 19 il re cede: l'esercito lascia la città alla milizia civica. Nel pomeriggio i caduti vengono portati nel cortile del castello e il re deve scoprirsi il capo davanti a loro.`},
 {t:'p',s:'ins',at:'bgendarmen',n:7,ph:'22 marzo',x:`22 marzo: 183 bare davanti al Deutscher Dom, sul Gendarmenmarkt, poi il corteo fino al cimitero dei caduti di marzo nel Friedrichshain. I morti civili sono circa 270; tra i soldati alcune decine, con cifre molto diverse secondo le fonti.`},
 {t:'p',s:'ins',at:'bfriedhof',ph:'22 marzo'},
 {t:'x',s:'right',at:'bsing',ph:'14 giugno'},
 {t:'p',s:'ins',at:'bzeughaus',n:8,ph:'14 giugno',x:`14 giugno: operai e artigiani chiedono l'armamento di tutto il popolo. Davanti alla Sing-Akademie, dove dal 22 maggio siede l'Assemblea nazionale, la milizia civica spara sulla folla: due morti. In serata la folla entra nello Zeughaus, l'arsenale, e porta via le armi; nella notte esercito e milizia, insieme, lo sgomberano. Pochi giorni dopo cade il governo Camphausen.`},
 {t:'z',s:'ins',e:[13.42250,52.50620,420,170,-28],ph:'16 ottobre'},
 {t:'x',s:'right',p:[13.42250,52.50620],n:9,ph:'16 ottobre',x:`16 ottobre: sul cantiere del canale di Luisenstadt, aperto per dare lavoro ai disoccupati, gli operai temono di essere sostituiti dalle macchine. Si arriva alle barricate, e la milizia civica spara: una decina di morti, quasi tutti operai (undici operai e un miliziano secondo la lapide posta dal Comune). Come a Vienna il 23 agosto, la città in armi si è spaccata.`},
 {t:'a',s:'gov',p:[[13.37770,52.51628],[13.38500,52.51680],[13.38960,52.51700],[13.39050,52.51500],[13.39200,52.51350]],dash:1,n:10,ph:'10 novembre',u:'inf',x:`10 novembre 1848: il generale Wrangel rientra con le truppe dalla Porta di Brandeburgo senza incontrare resistenza e caccia l'Assemblea nazionale prussiana dallo Schauspielhaus, sul Gendarmenmarkt. Il 12 proclama lo stato d'assedio; a dicembre il re concede una costituzione dall'alto.`}
 ]},
} satisfies Record<string, MapDef>;
