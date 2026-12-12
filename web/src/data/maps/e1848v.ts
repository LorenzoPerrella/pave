/* Vienna, 1848. */
import type { MapDef } from '../../atlas/types';

export const maps = {
mwien:{lm:['wuni','wprater','wstephan','whofburg','wburgtor','whof','wzeughaus','wlandhaus','wtabor','wnordbahn','wmariahilf','wwieden','wlandstrasse','wleopoldstadt'],anc:{whof:'n',wzeughaus:'w',wlandhaus:'w',wburgtor:'w'},
 names:{ins:'Insorti, Guardia nazionale, Legione accademica',gov:'Esercito imperiale (Windischgrätz, Jelačić)',right:'Guardia nazionale dei quartieri borghesi (23 agosto)'},
 scrolly:1,
 phases:[
  {id:'13 marzo'},
  {id:'26 maggio'},
  {id:'23 agosto'},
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
 {t:'p',s:'ins',at:'wuni',n:3,ph:'26 maggio',x:`26 maggio: il governo ordina di sciogliere la Legione accademica. In poche ore la città interna si copre di barricate, la più celebre davanti all'università, difesa da studenti, guardie nazionali e operai. Il governo ritira l'ordine; fino a fine agosto Vienna è governata di fatto da un Comitato di sicurezza di cittadini, guardie nazionali e studenti.`},
 {t:'a',s:'right',u:'inf',p:[[16.38100,48.21330],[16.38470,48.21484],[16.39010,48.21763],[16.39300,48.21670],[16.39520,48.21550]],ph:'23 agosto'},
 {t:'x',s:'right',at:'wprater',n:4,ph:'23 agosto',x:`23 agosto, la «battaglia del Prater»: gli operai dei lavori pubblici protestano contro il taglio del salario, e la Guardia nazionale dei quartieri borghesi li carica alla baionetta e spara all'ingresso del Prater e intorno alla stazione del Nord. Una ventina di morti e circa 300 feriti, secondo le fonti. La città in armi si è spaccata: a ottobre gli operai combatteranno di nuovo accanto agli studenti, ma la ferita resta.`},
 {t:'x',s:'ins',at:'wtabor',n:5,ph:'6 ottobre',x:`6 ottobre: un battaglione di granatieri deve partire contro l'Ungheria in rivolta. Studenti della Legione accademica, guardie nazionali e operai lo fermano al ponte del Tabor e parte dei soldati passa con loro. Il generale Bredy viene ucciso.`},
 {t:'x',s:'ins',at:'whof',n:6,ph:'6 ottobre',x:`Lo stesso giorno la folla entra nel ministero della Guerra, Am Hof, e lincia il ministro Latour, che aveva ordinato la partenza: il corpo viene appeso a un lampione.`},
 {t:'p',s:'ins',at:'wzeughaus',n:7,ph:'7 ottobre',x:`Gli insorti prendono lo Zeughaus imperiale in Renngasse e si dividono le armi. L'esercito esce dalla città; il 7 la corte fugge a Olmütz, in Moravia, e a fine mese il parlamento viene trasferito a Kremsier.`},
 {t:'z',s:'ins',e:[16.36900,48.20850,1200,1000,0],dash:1,n:8,ph:'ottobre',to:'28 ottobre',x:`La città insorta si organizza: Guardia nazionale comandata da Messenhauser, Legione accademica, compagnie di operai, e il generale polacco Bem per la difesa. Molti armati, poco addestrati, senza un comando unico.`},
 {t:'b',s:'ins',p:[[16.38700,48.21600,52],[16.38600,48.20450,-64],[16.35300,48.19930,62],[16.36740,48.19690,2]],ph:'26 ottobre'},
 {t:'a',s:'gov',p:[[16.40107,48.19051],[16.39763,48.19404],[16.39392,48.19957],[16.39173,48.20166],[16.38755,48.20501],[16.38264,48.20663]],n:9,ph:'26 ottobre',u:'inf',x:`Windischgrätz, ora feldmaresciallo, chiude l'assedio con le truppe venute dalla Boemia e con i croati di Jelačić: alla fine 33 battaglioni, 52 squadroni, quasi 200 cannoni. Dal 26 ottobre bombardamento e assalto ai sobborghi; Jelačić attacca da sud-est, Landstraße ed Erdberg, altre colonne da Mariahilf e dalla Wieden.`},
 {t:'a',u:'inf',s:'gov',p:[[16.33240,48.19194],[16.33588,48.19461],[16.34062,48.19605],[16.34759,48.19747],[16.35149,48.19888]],ph:'28 ottobre'},
 {t:'a',u:'inf',s:'gov',p:[[16.36672,48.19135],[16.36716,48.19373],[16.36704,48.19557],[16.36744,48.19697]],ph:'28 ottobre'},
 {t:'a',s:'gov',p:[[16.39074,48.21754],[16.39010,48.21763],[16.38470,48.21484],[16.38100,48.21330]],n:10,ph:'26 ottobre',u:'inf',x:`A nord il generale Hartlieb prende una dopo l'altra le barricate della Jägerzeile (oggi Praterstraße) fino al Donaukanal.`},
 {t:'a',u:'inf',s:'gov',p:[[16.35400,48.20300],[16.35900,48.20450],[16.36170,48.20530]],ph:'31 ottobre'},
 {t:'x',s:'gov',at:'wburgtor',n:11,ph:'31 ottobre',x:`Il 29 la Guardia nazionale offre la resa; il 30 un'armata ungherese arriva in soccorso, la città riprende le armi, ma gli ungheresi vengono battuti a Schwechat. Il 31 le truppe imperiali entrano nella città interna dal Burgtor; un incendio colpisce la Hofburg. Morti in tutto: circa 2.000. Il 9 novembre viene fucilato Robert Blum, deputato del parlamento di Francoforte; dopo di lui Messenhauser e altri.`}
 ]},
} satisfies Record<string, MapDef>;
