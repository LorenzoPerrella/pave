/* Berlino e Vienna, 1848. */
import type { MapDef } from '../../atlas/types';

export const maps = {
mberlin:{lm:['bschloss','bzeughaus','balex','bgendarmen','bbrtor','bspittel','bfriedhof'],anc:{bschloss:'n',bgendarmen:'s'},names:{ins:'Insorti (artigiani, operai, studenti)',gov:'Esercito prussiano'},
 scrolly:1,
 phases:[
  {id:'18 marzo, 13–14:30',t:'18 marzo, 13:30',v:[13.38800,52.51100,13.41400,52.52300]},
  {id:'18 marzo, 14:30',v:[13.38800,52.51100,13.41400,52.52300]},
  {id:'18 marzo, notte'},
  {id:'19 marzo'},
  {id:'22 marzo'},
  {id:'10 novembre'},
 ],
 it:[
 {t:'z',s:'ins',e:[13.40248,52.51671,130,95,0],n:1,ph:'18 marzo, 13–14:30',x:`18 marzo 1848: dopo le notizie di Parigi e di Vienna, dove Metternich è caduto il 13, oltre 10.000 persone riempiono lo Schlossplatz. Il re ha appena annunciato riforme: fine della censura, convocazione della Dieta, una costituzione. Verso le 13:30 si affaccia al balcone.`},
 {t:'x',s:'gov',p:[13.40180,52.51630],n:2,ph:'18 marzo, 14:30',x:`Il re fa sgomberare la piazza. I dragoni avanzano a sciabole sguainate, dalla fanteria partono due colpi, quasi certamente per errore, che non colpiscono nessuno. Ma si grida al tradimento, e in poche ore la città si copre di barricate: centinaia.`},
 {t:'b',s:'ins',p:[[13.40661,52.51818,55],[13.40852,52.51900,55],[13.41043,52.51982,55],[13.41250,52.52130,30],[13.40540,52.51425,-39],[13.38930,52.51120,2],[13.38935,52.51297,2],[13.39700,52.51400,4],[13.40420,52.51125,20],[13.40750,52.51330,70],[13.39500,52.52450,-73]],n:3,ph:'18 marzo, 14:30',x:`Le barricate principali: Königstraße (oggi Rathausstraße) e Alexanderplatz, Breite Straße, Friedrichstraße all'angolo con Kronenstraße, Taubenstraße e Jägerstraße, Spittelmarkt, Oranienburger Straße. Le difendono soprattutto artigiani, garzoni e operai delle fabbriche di macchine fuori porta.`},
 {t:'a',s:'gov',p:[[13.40300,52.51690],[13.40431,52.51720],[13.40862,52.51907],[13.41196,52.52048]],n:4,ph:'18 marzo, notte',u:'inf',to:'18 marzo, notte',x:`Il generale von Prittwitz ha quasi 15.000 uomini, con l'artiglieria. Le truppe avanzano dal castello lungo la Königstraße verso l'Alexanderplatz e nelle vie della Friedrichstadt, prendendo le barricate a cannonate e le case una per una. Si combatte tutta la notte.`},
 {t:'a',u:'inf',to:'18 marzo, notte',s:'gov',p:[[13.40254,52.51648],[13.40274,52.51626],[13.40520,52.51440]],ph:'18 marzo, notte'},
 {t:'a',u:'inf',to:'18 marzo, notte',s:'gov',p:[[13.39313,52.51738],[13.38900,52.51700],[13.38925,52.51420],[13.38930,52.51170]],ph:'18 marzo, notte'},
 {t:'p',s:'gov',at:'bschloss',n:5,ph:'19 marzo',x:`Nella notte il re scrive il proclama «An meine lieben Berliner»: ritirerà le truppe se le barricate verranno smontate. Una delegazione di cittadini chiede il ritiro completo e verso le 10:30 del 19 il re cede: l'esercito lascia la città alla milizia civica. Nel pomeriggio i caduti vengono portati nel cortile del castello e il re deve scoprirsi il capo davanti a loro.`},
 {t:'p',s:'ins',at:'bgendarmen',n:6,ph:'22 marzo',x:`22 marzo: 183 bare davanti al Deutscher Dom, sul Gendarmenmarkt, poi il corteo fino al cimitero dei caduti di marzo nel Friedrichshain. I morti civili sono più di 200; tra i soldati alcune decine, con cifre molto diverse secondo le fonti.`},
 {t:'p',s:'ins',at:'bfriedhof',ph:'22 marzo'},
 {t:'a',s:'gov',p:[[13.37770,52.51628],[13.38500,52.51680],[13.38960,52.51700],[13.39050,52.51500],[13.39200,52.51350]],dash:1,n:7,ph:'10 novembre',u:'inf',x:`10 novembre 1848: il generale Wrangel rientra con le truppe dalla Porta di Brandeburgo senza incontrare resistenza e caccia l'Assemblea nazionale prussiana dallo Schauspielhaus, sul Gendarmenmarkt. Il 12 proclama lo stato d'assedio; a dicembre il re concede una costituzione dall'alto.`}
 ]},

mwien:{lm:['wstephan','whofburg','wburgtor','whof','wzeughaus','wlandhaus','wtabor','wnordbahn','wmariahilf','wwieden','wlandstrasse','wleopoldstadt'],anc:{whof:'n',wzeughaus:'w',wlandhaus:'w',wburgtor:'w'},
 names:{ins:'Insorti, Guardia nazionale, Legione accademica',gov:'Esercito imperiale (Windischgrätz, Jelačić)'},
 scrolly:1,
 phases:[
  {id:'13 marzo'},
  {id:'6 ottobre'},
  {id:'7 ottobre',t:'6–7 ottobre'},
  {id:'ottobre',t:'ottobre: la difesa'},
  {id:'26 ottobre',t:'26–28 ottobre'},
  {id:'28 ottobre'},
  {id:'31 ottobre'},
 ],
 it:[
 {t:'p',s:'ins',at:'wlandhaus',n:1,np:[16.36700,48.20960],ph:'13 marzo',x:`13 marzo 1848: studenti e cittadini davanti al Landhaus, in Herrengasse, dove si riuniscono gli Stati della Bassa Austria. La truppa spara; ci sono morti in città e nei sobborghi operai, dove si incendiano fabbriche e uffici daziari. In serata Metternich si dimette e fugge.`},
 {t:'q',s:'neu',np:[16.35560,48.20650],n:2,x:`La Vienna del 1848: la città interna dentro i bastioni (linea continua), poi gli spalti, una fascia libera larga diverse centinaia di metri (in verde), poi i sobborghi fino al Linienwall (tratteggio, lungo l'attuale Gürtel). Dopo il 1857 al posto di bastioni e spalti nascerà il Ring.`},
 {t:'x',s:'ins',at:'wtabor',n:3,ph:'6 ottobre',x:`6 ottobre: un battaglione di granatieri deve partire contro l'Ungheria in rivolta. Studenti della Legione accademica, guardie nazionali e operai lo fermano al ponte del Tabor e parte dei soldati passa con loro. Il generale Bredy viene ucciso.`},
 {t:'x',s:'ins',at:'whof',n:4,ph:'6 ottobre',x:`Lo stesso giorno la folla entra nel ministero della Guerra, Am Hof, e lincia il ministro Latour, che aveva ordinato la partenza: il corpo viene appeso a un lampione.`},
 {t:'p',s:'ins',at:'wzeughaus',n:5,ph:'7 ottobre',x:`Gli insorti prendono lo Zeughaus imperiale in Renngasse e si dividono le armi. L'esercito esce dalla città; il 7 la corte fugge a Olmütz, in Moravia, e a fine mese il parlamento viene trasferito a Kremsier.`},
 {t:'z',s:'ins',e:[16.36900,48.20850,1200,1000,0],dash:1,n:6,ph:'ottobre',to:'28 ottobre',x:`La città insorta si organizza: Guardia nazionale comandata da Messenhauser, Legione accademica, compagnie di operai, e il generale polacco Bem per la difesa. Molti armati, poco addestrati, senza un comando unico.`},
 {t:'b',s:'ins',p:[[16.38700,48.21600,52],[16.38600,48.20450,-64],[16.35300,48.19930,62],[16.36740,48.19690,2]],ph:'26 ottobre'},
 {t:'a',s:'gov',p:[[16.40107,48.19051],[16.39763,48.19404],[16.39392,48.19957],[16.39173,48.20166],[16.38755,48.20501],[16.38264,48.20663]],n:7,ph:'26 ottobre',u:'inf',x:`Windischgrätz, ora feldmaresciallo, chiude l'assedio con le truppe venute dalla Boemia e con i croati di Jelačić: alla fine 33 battaglioni, 52 squadroni, quasi 200 cannoni. Dal 26 ottobre bombardamento e assalto ai sobborghi; Jelačić attacca da sud-est, Landstraße ed Erdberg, altre colonne da Mariahilf e dalla Wieden.`},
 {t:'a',u:'inf',s:'gov',p:[[16.33240,48.19194],[16.33588,48.19461],[16.34062,48.19605],[16.34759,48.19747],[16.35149,48.19888]],ph:'28 ottobre'},
 {t:'a',u:'inf',s:'gov',p:[[16.36672,48.19135],[16.36716,48.19373],[16.36704,48.19557],[16.36744,48.19697]],ph:'28 ottobre'},
 {t:'a',s:'gov',p:[[16.39074,48.21754],[16.39010,48.21763],[16.38470,48.21484],[16.38100,48.21330]],n:8,ph:'26 ottobre',u:'inf',x:`A nord il generale Hartlieb prende una dopo l'altra le barricate della Jägerzeile (oggi Praterstraße) fino al Donaukanal.`},
 {t:'a',u:'inf',s:'gov',p:[[16.35400,48.20300],[16.35900,48.20450],[16.36170,48.20530]],ph:'31 ottobre'},
 {t:'x',s:'gov',at:'wburgtor',n:9,ph:'31 ottobre',x:`Il 29 la Guardia nazionale offre la resa; il 30 un'armata ungherese arriva in soccorso, la città riprende le armi, ma gli ungheresi vengono battuti a Schwechat. Il 31 le truppe imperiali entrano nella città interna dal Burgtor; un incendio colpisce la Hofburg. Morti in tutto: circa 2.000. Il 9 novembre viene fucilato Robert Blum, deputato del parlamento di Francoforte; dopo di lui Messenhauser e altri.`}
 ]},
} satisfies Record<string, MapDef>;
