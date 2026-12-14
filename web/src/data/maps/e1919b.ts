/* Berlino, gennaio e marzo 1919: la rivolta di gennaio e i combattimenti di marzo. */
import type { LonLat, MapDef } from '../../atlas/types';

/* Il quartiere dei giornali tra Schützenstraße e Kochstraße, da Friedrichstraße a Lindenstraße: contorno indicativo. */
const ZEITUNG: LonLat[] = [[13.39019,52.50859],[13.39260,52.50890],[13.39705,52.50899],[13.39900,52.50900],[13.39828,52.50708],[13.39500,52.50690],[13.39050,52.50671]];
/* Dal Vorwärts alla caserma dei dragoni: Belle-Alliance-Platz, il ponte di Hallesches Tor, Belle-Alliance-Straße (Mehringdamm). */
const PRIGIONIERI: LonLat[] = [[13.39300,52.49975],[13.39178,52.49890],[13.39100,52.49780],[13.38930,52.49723],[13.38933,52.49610],[13.38880,52.49500]];
/* Da Alexanderplatz verso Lichtenberg, per la Große Frankfurter Straße: direzione indicativa. */
const LICHTENBERG: LonLat[] = [[13.41700,52.51850],[13.42400,52.51830],[13.42950,52.51810],[13.43850,52.51690]];

export const maps = {
mberlin19:{lm:['b19polizei','b19marstall','bschloss','b19telegraf','b19druck','b19mosse','b19vorw','b19eden','b19canale','b19tiergarten','b19reichstag','bbrtor'],
 anc:{b19polizei:'e',b19marstall:'s',bschloss:'n',b19druck:'e',b19mosse:'w',b19vorw:'e',b19eden:'s',b19canale:'n',b19tiergarten:'n',b19reichstag:'n',bbrtor:'s'},
 names:{ins:'Insorti: Obleute rivoluzionari, USPD, KPD; a dicembre i marinai',gov:'Governo Ebert: truppe di Noske e Freikorps'},
 scrolly:1,
 phases:[
  {id:'dic',t:'23–24 dicembre 1918',v:[13.37500,52.50500,13.43000,52.52800]},
  {id:'occ',t:'4–7 gennaio 1919'},
  {id:'att',t:'8–12 gennaio'},
  {id:'fk',t:'13–15 gennaio',v:[13.33000,52.49800,13.40000,52.52500]},
  {id:'mar',t:'3–13 marzo'},
 ],
 it:[
 {t:'q',s:'neu',np:[13.33400,52.52650],n:1,x:`La Berlino del 1919. Gli isolati sono ricalcati sulla pianta di Julius Straube del 1910 (1:4000), che si può accendere sotto la tavola; fuori dalla pianta vengono da OpenStreetMap. Il centro di oggi, dopo la guerra e la divisione, è molto diverso.`},
 {t:'p',s:'ins',at:'b19marstall',ph:'dic',to:'dic',n:2,x:`Natale 1918. Il governo ordina ai marinai della Volksmarinedivision, venuti a novembre a proteggerlo e alloggiati nel Castello e nel Marstall, di lasciare Berlino; i marinai prendono in ostaggio il comandante della città, il socialdemocratico Otto Wels. Il 24 dicembre la truppa cannoneggia Castello e Marstall, ma i marinai, aiutati da molti operai armati, tengono: 11 marinai morti, 56 dall’altra parte. Il governo cede. Il 28 i socialisti indipendenti dell’USPD escono dal governo; Noske, che entra al loro posto, comincia a formare i Freikorps.`},
  {t:'p',s:'ins',at:'b19polizei',ph:'occ',to:'att',n:3,x:`Il 4 gennaio il ministro prussiano dell’Interno destituisce il capo della polizia, Emil Eichhorn, dell’USPD. L’USPD di Berlino e gli Obleute rivoluzionari, i fiduciari delle grandi fabbriche, chiamano alla piazza per il 5; la KPD si unisce. La sera del 5 si forma un comitato rivoluzionario, con Ledebour, Liebknecht e Scholze, che dichiara deposto il governo di Ebert.`},
 {t:'z',s:'ins',pg:ZEITUNG,ph:'occ',to:'att',n:4,x:`La sera del 5 gennaio gruppi armati occupano il quartiere dei giornali: Mosse, editore del Berliner Tageblatt, Ullstein, Scherl, la tipografia Büxenstein, l’agenzia Wolff e il Vorwärts, il quotidiano della SPD. Il quartiere è nella tavola seguente.`},
 {t:'p',s:'ins',at:'b19telegraf',ph:'occ',to:'att',n:5,x:`Tra il 5 e il 7 gennaio sono occupati anche il Haupttelegrafenamt, la Reichsdruckerei, la direzione delle ferrovie e il Proviantamt. Il 6 lo sciopero generale porta nel centro centinaia di migliaia di persone. La Volksmarinedivision resta neutrale; il 7 falliscono le trattative.`},
 {t:'p',s:'ins',at:'b19druck',ph:'occ',to:'att'},
 {t:'p',s:'ins',at:'b19vorw',ph:'occ',to:'att'},
 {t:'q',s:'gov',np:[13.33400,52.52300],ph:'att',n:6,x:`Il 7 gennaio Ebert affida a Gustav Noske il comando delle truppe in città e intorno: «Qualcuno deve fare il cane sanguinario: non mi sottraggo alla responsabilità». Dall’8 le truppe attaccano; il 10 la brigata Reinhard prende il quartier generale degli spartachisti a Spandau.`},
 {t:'x',s:'gov',at:'b19vorw',ph:'att',n:7,x:`L’11 gennaio la truppa prende il Vorwärts con lanciafiamme, mitragliatrici, mortai e artiglieria: decine di morti. Entro il 12 tutto il quartiere dei giornali è ripreso.`},
 {t:'x',s:'gov',at:'b19polizei',ph:'att',n:8,x:`Il 12 gennaio cade il Polizeipräsidium di Alexanderplatz, l’ultimo edificio tenuto dagli insorti; Ledebour è arrestato. I morti di gennaio sono tra 156, il conto della commissione d’inchiesta del Landtag prussiano, e 165; tra i soldati 13 morti (17 secondo un altro conto) e 20 feriti.`},
 {t:'p',s:'gov',at:'b19eden',ph:'fk',n:9,x:`Il 13 gennaio i Freikorps entrano in città. Il più grande, la divisione di fucilieri a cavallo della guardia (GKSD) di Waldemar Pabst, ha il quartier generale all’Eden-Hotel. La sera del 15 vi sono portati Rosa Luxemburg e Karl Liebknecht, arrestati a Wilmersdorf: interrogati e picchiati per ore, alle 22 si decide di ucciderli.`},
 {t:'x',s:'gov',at:'b19tiergarten',ph:'fk',n:10,x:`Liebknecht è portato in auto nel Tiergarten e ucciso alle spalle, «in fuga»; il corpo è consegnato a un posto di guardia come quello di uno sconosciuto. Il punto nel parco è indicativo.`},
 {t:'x',s:'gov',at:'b19canale',ph:'fk',n:11,x:`Rosa Luxemburg è uccisa a pochi metri dall’albergo e gettata nel Landwehrkanal; il corpo è ritrovato il 31 maggio. Il punto sul canale è indicativo.`},
 {t:'x',s:'ins',at:'b19polizei',np:[13.41470,52.51770],ph:'mar',n:12,x:`Marzo 1919. Il 3 marzo sciopero generale e stato d’assedio. Si combatte di nuovo intorno al Polizeipräsidium e ad Alexanderplatz, poi a Lichtenberg. Il 9 Noske ordina: «Chiunque sia trovato a combattere con le armi in pugno contro le truppe del governo va fucilato subito»; l’ordine, che nessuna legge copre, parte dalla falsa notizia di sessanta poliziotti uccisi a Lichtenberg. Il 10 è ucciso Leo Jogiches, l’11 sono fucilati 29 marinai.`},
 {t:'a',s:'gov',p:LICHTENBERG,u:'inf',dash:1,ph:'mar',n:13,x:`Verso Lichtenberg, che le truppe occupano il 12 o il 13 marzo senza combattere. I morti di marzo sono tra più di mille e 1.200.`},
 ]},
dberlin19:{lm:['b19vorw','b19mosse','b19dragoner','b19belle','b19druck','bspittel'],
 anc:{b19vorw:'e',b19mosse:'n',b19dragoner:'w',b19belle:'w',b19druck:'e',bspittel:'n'},
 names:{ins:'Occupanti dei giornali',gov:'Truppe del governo'},
 fs:22,
 scrolly:1,
 phases:[
  {id:'occ',t:'5–10 gennaio 1919'},
  {id:'att',t:'11–12 gennaio'},
 ],
 it:[
 {t:'q',s:'neu',np:[13.38400,52.51100],n:1,x:`Il quartiere dei giornali di Berlino, tra Friedrichstraße e Lindenstraße. Isolati della pianta di Straube del 1910; le vie hanno i nomi di allora: Kochstraße è oggi Rudi-Dutschke-Straße, Belle-Alliance-Straße è Mehringdamm, Belle-Alliance-Platz è Mehringplatz.`},
 {t:'z',s:'ins',pg:ZEITUNG,ph:'occ',to:'occ',n:2,x:`La sera del 5 gennaio gruppi armati occupano le sedi dei grandi editori: Mosse, Ullstein in Kochstraße, Scherl in Zimmerstraße, la tipografia Büxenstein. Il contorno della zona è indicativo.`},
 {t:'p',s:'ins',at:'b19mosse',ph:'occ',n:3,x:`Il Mossehaus, sede del Berliner Tageblatt: nei combattimenti di gennaio è danneggiato. Erich Mendelsohn lo trasforma nel 1921–23.`},
 {t:'p',s:'ins',at:'b19vorw',ph:'occ',n:4,x:`Il Vorwärts, quotidiano della SPD, in Lindenstraße 3, nello stesso complesso della direzione del partito: occupato la sera del 5 gennaio.`},
 {t:'p',s:'ins',at:'b19druck',ph:'occ',n:5,x:`La Reichsdruckerei, la tipografia dello Stato: occupata tra il 5 e il 7 gennaio.`},
 {t:'x',s:'gov',at:'b19vorw',ph:'att',n:6,x:`11 gennaio. Il Vorwärts è preso d’assalto con lanciafiamme, mitragliatrici, mortai e artiglieria: dal Freikorps Potsdam, o dai dragoni della guardia secondo la storia della loro caserma. Molti occupanti si arrendono; i morti sono decine. Sette uomini usciti a trattare la resa sono presi in ostaggio e uccisi, tra loro Wolfgang Fernbach e Werner Möller.`},
 {t:'a',s:'gov',p:PRIGIONIERI,dash:1,ph:'att',n:7,x:`Più di 390 prigionieri sono portati nella caserma dei dragoni della guardia, in Belle-Alliance-Straße, e in parte maltrattati in modo grave. Qui sono uccisi i sette parlamentari.`},
 {t:'p',s:'gov',at:'b19dragoner',ph:'att'},
 {t:'x',s:'gov',at:'b19mosse',ph:'att',n:8,x:`Entro il 12 gennaio le truppe riprendono tutto il quartiere.`},
 ]},
} satisfies Record<string, MapDef>;
