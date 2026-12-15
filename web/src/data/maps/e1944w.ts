/* Varsavia, 1° agosto – 2 ottobre 1944: l'insurrezione dell'Armia Krajowa. */
import type { LonLat, MapDef } from '../../atlas/types';

/* Zone colorate della pianta britannica del settembre 1944 (waw1944), estratte per colore e semplificate (circa 70 m). */
const LIB: LonLat[][] = [ // liberate nei primi giorni (tutte le sfumature di rosso)
 [[20.98782,52.23744],[20.99073,52.23668],[20.99935,52.23921],[21.00278,52.24266],[21.00674,52.24272],[21.00701,52.24180],[21.00947,52.24256],[21.01062,52.24175],[21.00859,52.24067],[21.01273,52.24094],[21.01378,52.24008],[21.01739,52.24132],[21.01863,52.23911],[21.01880,52.24164],[21.02646,52.24229],[21.02259,52.24315],[21.02655,52.24380],[21.02778,52.24531],[21.03086,52.24320],[21.03103,52.24169],[21.03332,52.24148],[21.03253,52.24067],[21.03376,52.24105],[21.03491,52.23997],[21.03491,52.23797],[21.03165,52.23598],[21.02056,52.23356],[21.02426,52.22973],[21.02945,52.23000],[21.02822,52.22639],[21.02945,52.22509],[21.02188,52.22391],[21.01819,52.22051],[21.01898,52.21960],[21.01704,52.21658],[21.01123,52.21943],[21.00463,52.21943],[21.00428,52.22175],[20.99926,52.22229],[20.99706,52.22186],[21.00032,52.22154],[20.99988,52.21830],[20.98949,52.21857],[20.98932,52.22402],[20.99090,52.22542],[20.99275,52.22499],[20.99345,52.22612],[21.00138,52.22698],[21.00903,52.22887],[21.01141,52.23043],[21.00604,52.23070],[21.00349,52.23011],[21.00322,52.22903],[20.99988,52.22919],[20.98765,52.22612],[20.98263,52.23280],[20.98395,52.23345],[20.98351,52.23620]],
 [[20.97744,52.24142],[20.98483,52.24363],[20.98633,52.24417],[20.98571,52.24622],[20.99125,52.24638],[20.98949,52.24746],[20.99539,52.24940],[20.99592,52.25016],[20.99205,52.25118],[20.99134,52.25258],[20.99504,52.25404],[20.99328,52.25635],[20.99645,52.25759],[20.99935,52.25619],[20.99856,52.25522],[21.00102,52.25522],[21.00692,52.25765],[21.00974,52.25344],[21.01211,52.25307],[21.01009,52.25102],[21.01334,52.24897],[21.01132,52.24579],[21.00745,52.24504],[21.00067,52.24557],[20.99213,52.24062],[20.98439,52.23792],[20.97180,52.23587],[20.97031,52.24078]],
 [[20.98879,52.27101],[20.99073,52.26762],[20.99469,52.26503],[20.99469,52.26282],[20.99064,52.26255],[20.98782,52.26379],[20.98149,52.26121],[20.97682,52.26773],[20.98712,52.27193]],
 [[20.98105,52.22008],[20.98157,52.21755],[20.97770,52.21663],[20.97057,52.21712],[20.97312,52.22024]],
 [[21.02593,52.18930],[21.01775,52.18823],[21.01352,52.19626],[21.01572,52.19663],[21.01299,52.19739],[21.01167,52.19987],[21.02461,52.20251]],
 [[21.03235,52.20698],[21.03570,52.20801],[21.03737,52.21011],[21.04644,52.21097],[21.04828,52.20838],[21.05224,52.20865],[21.05392,52.20224],[21.03790,52.20127]],
 [[21.05682,52.25835],[21.05885,52.25759],[21.05744,52.25851],[21.06166,52.26024],[21.06756,52.25932],[21.06166,52.25706],[21.06237,52.25662],[21.06527,52.25754],[21.06386,52.25646],[21.05040,52.25113],[21.04714,52.25247],[21.04820,52.25447]],
 [[21.05172,52.26563],[21.05268,52.26503],[21.04899,52.26363],[21.04846,52.26234],[21.05321,52.26471],[21.05550,52.26315],[21.04380,52.25894],[21.03913,52.25598],[21.03737,52.25592],[21.03711,52.25679],[21.04670,52.26147],[21.03684,52.25759],[21.03605,52.25856]],
];
const FINE: LonLat[][] = [ // ancora tenute a fine settembre (rosso acceso): centro, Mokotów, Żoliborz
 [[20.99125,52.23657],[20.99460,52.23603],[20.99557,52.23819],[20.99680,52.23690],[21.00111,52.23603],[21.00155,52.23722],[20.99909,52.23851],[21.00023,52.23932],[21.00481,52.23771],[21.01554,52.23997],[21.01598,52.23792],[21.01845,52.23765],[21.01977,52.23528],[21.02021,52.23356],[21.01810,52.23242],[21.02135,52.23237],[21.02470,52.22827],[21.02127,52.22542],[21.02188,52.22402],[21.01625,52.21771],[21.01238,52.21895],[21.00630,52.22439],[21.00657,52.22622],[21.01202,52.22806],[21.01299,52.23172],[20.99926,52.22908],[20.99609,52.22930],[20.99169,52.22714],[20.98729,52.22660],[20.98465,52.22973],[20.98562,52.23091],[20.98395,52.23372],[20.98897,52.23490]],
 [[21.01264,52.20019],[21.02347,52.20246],[21.02241,52.19976],[21.02470,52.19879],[21.02347,52.19577],[21.02496,52.19421],[21.02461,52.18936],[21.01792,52.18828],[21.01414,52.19534],[21.01660,52.19658],[21.01273,52.19841]],
 [[20.99213,52.26697],[20.99363,52.26293],[20.98677,52.26379],[20.98166,52.26126],[20.97708,52.26773],[20.98721,52.27058]],
];
/* Il perimetro della Città vecchia dopo il 13 agosto, disegnato a mano: indicativo. */
const STAROWKA: LonLat[] = [[21.00540,52.25660],[21.00900,52.25700],[21.01300,52.25450],[21.01580,52.25050],[21.01600,52.24780],[21.01320,52.24660],[21.00900,52.24520],[21.00630,52.24410],[21.00250,52.24520],[21.00120,52.24780],[21.00050,52.25100],[21.00000,52.25350],[21.00120,52.25550]];
const CANALE: LonLat[] = [[21.00616,52.24868],[21.01349,52.24606],[21.01500,52.24350],[21.01622,52.24080],[21.01794,52.23702],[21.01813,52.23557]]; // plac Krasińskich -> Warecka, sotto Miodowa, Krakowskie Przedmieście e Nowy Świat (indicativo)

export const maps = {
mvarsavia:{lm:['wawrynek','wawzolib','wawgdanski','wawwola','wawgesia','wawzielen','wawprud','wawpast','wawelektr','wawkierb','wawponiat','wawczern','wawmokot','wawpraga'],
 anc:{wawrynek:'n',wawkierb:'n',wawponiat:'s',wawelektr:'e',wawprud:'e',wawpast:'w',wawgesia:'w'},
 names:{ins:'Armia Krajowa e gli altri insorti',ger:'Tedeschi: Wehrmacht, SS, polizia e reparti collaborazionisti',all:'Alleati: Armata rossa, 1ª armata polacca, aviazione americana'},
 scrolly:1,
 phases:[
  {id:'w',t:'1–4 agosto'},
  {id:'wola',t:'5–11 agosto',v:[20.94000,52.19800,21.03000,52.26200]},
  {id:'starowka',t:'12 agosto – 2 settembre',v:[20.96500,52.22600,21.04000,52.27500]},
  {id:'fiume',t:'3–23 settembre',v:[20.98500,52.21000,21.07500,52.26500]},
  {id:'resa',t:'24 settembre – 2 ottobre'},
 ],
 it:[
 {t:'q',s:'neu',np:[20.94600,52.27400],n:1,x:`La Varsavia del 1944. Il fondo viene da OpenStreetMap, senza le vie aperte dopo il 1944, e tiene gli isolati solo dove la pianta britannica del settembre 1944, che si può accendere sotto la tavola, mostra la città costruita. Il ghetto, raso al suolo dai tedeschi dopo la rivolta del 1943, resta vuoto. Il centro è stato ricostruito dopo il 1945, spesso con un disegno nuovo: le vie sono quelle di oggi.`},
 {t:'z',s:'ins',pg:LIB[0],ph:'w',to:'w',n:2,x:`In rosso le zone che la pianta del settembre 1944, disegnata a Londra sulle notizie che arrivavano dalla città, dà come liberate dall’Armia Krajowa nei primi giorni o più tardi. Sono le notizie arrivate a Londra, non un rilievo: dentro queste zone i tedeschi tengono ancora molti capisaldi. I contorni sono quelli della pianta, semplificati.`},
 ...LIB.slice(1).map((pg) => ({t:'z',s:'ins',pg,ph:'w',to:'w'}) as const),
 {t:'p',s:'ins',at:'wawprud',ph:'w',n:3,x:`1° agosto, ore 17: l’«ora W». L’Armia Krajowa del generale Bór-Komorowski, comandata in città dal colonnello Chruściel «Monter», attacca in tutti i quartieri; a Żoliborz si spara già dalle 14. Gli insorti sono circa 45.000 secondo lo USHMM (le stime vanno da 20.000 a 49.000), e solo uno su quattro ha un’arma. Il primo giorno prendono il palazzo della Prudential, il più alto della città.`},
 {t:'p',s:'ger',at:'wawkierb',ph:'w',n:4,x:`Gli obiettivi mancati del primo giorno: i ponti sulla Vistola, la stazione di Danzica, l’aeroporto di Okęcie, la centrale telefonica PAST. I ponti restano ai tedeschi, e con loro la strada dei rifornimenti per il fronte, a pochi chilometri a est.`},
 {t:'p',s:'ger',at:'wawponiat',ph:'w',to:'starowka'},
 {t:'p',s:'ger',at:'wawgdanski',ph:'w'},
 {t:'p',s:'ger',at:'wawpast',ph:'w',to:'wola'},
 {t:'p',s:'ins',at:'wawelektr',ph:'w',to:'starowka',n:5,x:`Il 2 agosto gli insorti prendono la centrale elettrica di Powiśle. La tengono per più di un mese, fino alla caduta di Powiśle, il 5–6 settembre.`},
 {t:'a',s:'ger',p:[[20.94600,52.22850],[20.96606,52.23344],[20.97273,52.23505],[20.98051,52.23552],[20.98469,52.23616],[20.98917,52.23719],[20.99968,52.24093],[21.00339,52.24231],[21.00850,52.24071]],u:'inf',ph:'wola',n:6,x:`5 agosto, ore 7: quasi 4.000 uomini delle SS di Heinz Reinefarth, con la brigata di Oskar Dirlewanger, avanzano lungo Wolska, la strada che porta al ponte Kierbedź. Il comando tedesco, ora di Erich von dem Bach, vuole riaprire la via del fronte: il corridoio fino al giardino Sassone separa la Città vecchia dal centro.`},
 {t:'z',s:'ger',e:[20.96500,52.23250,1300,650,-15],ph:'wola',n:7,x:`La strage di Wola. Casa per casa, le SS uccidono gli abitanti: uomini, donne, bambini, i malati e il personale degli ospedali. Tra il 5 e il 6 agosto a Wola e a Ochota i civili uccisi sono tra 35.000 e 50.000 (Popowycz); lo USHMM ne conta circa 40.000 a Wola soltanto, tra il 5 e il 7.`},
 {t:'p',s:'ins',at:'wawgesia',ph:'wola',n:8,x:`Lo stesso 5 agosto il battaglione «Zośka» prende il campo di Gęsiówka, costruito dai tedeschi sulle rovine del ghetto, e libera 348 prigionieri ebrei; molti si uniscono all’insurrezione.`},
 {t:'p',s:'ger',at:'wawzielen',ph:'wola',n:9,x:`A Ochota la brigata RONA di Bronisław Kaminski, 1.700 uomini, saccheggia, stupra e uccide; i sopravvissuti sono chiusi nel mercato di Zieleniak: più di 8.000 la sera del 5 agosto, poi 20.000. L’11 agosto Wola e Ochota sono perdute; dalla ridotta di Wawelska gli ultimi insorti scendono nei canali verso il centro. È la prima volta.`},
 {t:'z',s:'ins',pg:STAROWKA,ph:'starowka',to:'starowka',n:10,x:`Il 13 agosto i tedeschi prendono Stawki e chiudono l’anello intorno alla Città vecchia. La difende il gruppo «Nord» del colonnello Karol Ziemski «Wachnowski», circa 8.000 uomini. L’assedio è nella tavola seguente.`},
 {t:'a',s:'ins',p:[[20.98700,52.26500],[20.99000,52.26200],[20.99300,52.25950]],u:'inf',ph:'starowka',n:11,x:`Nelle notti tra il 20 e il 21 e tra il 21 e il 22 agosto gli insorti di Żoliborz e i reparti venuti dalla foresta di Kampinos attaccano la stazione di Danzica, per aprire una strada verso la Città vecchia. Il fuoco tedesco, con un treno blindato, li ferma tutte e due le volte: tra 500 e 600 tra morti e feriti, secondo le stime degli storici polacchi.`},
 {t:'x',s:'ger',at:'wawgdanski',ph:'starowka'},
 {t:'p',s:'ins',at:'wawpast',ph:'starowka',n:12,x:`Il 20 agosto gli insorti prendono la PAST, la centrale telefonica di Zielna, un caposaldo tedesco nel mezzo del centro.`},
 {t:'a',s:'ins',p:CANALE,dash:1,ph:'starowka',n:13,x:`I canali. Il 26 agosto il comando dell’AK lascia la Città vecchia sottoterra; nella notte tra il 1° e il 2 settembre ci scendono circa 4.500 insorti, 1.500 dei quali armati, verso il centro, e circa 800 verso Żoliborz. Il 2 settembre la Città vecchia capitola. Il tracciato sotto le vie è indicativo.`},
 {t:'a',s:'ins',p:[[21.00616,52.24868],[21.00094,52.25272],[20.99700,52.25700],[20.99200,52.26250],[20.98700,52.26700]],dash:1,ph:'starowka'},
 {t:'x',s:'ger',at:'wawelektr',ph:'fiume',n:14,x:`Il 6 settembre cade Powiśle, con la centrale elettrica: i tedeschi tornano sulla riva del fiume.`},
 {t:'x',s:'ger',at:'wawkierb',ph:'fiume',n:15,x:`Il 13 settembre i tedeschi lasciano Praga e fanno saltare i ponti. Il 14 l’Armata rossa e la 1ª armata polacca prendono Praga, sulla riva destra, e lì si fermano.`},
 {t:'x',s:'ger',at:'wawponiat',ph:'fiume'},
 {t:'p',s:'all',at:'wawpraga',ph:'fiume',n:16,x:`Praga, sulla riva destra: l’Armata rossa, ferma dall’inizio di agosto davanti alla città, arriva sulla Vistola a metà settembre. Prima Stalin ha negato agli aerei alleati i campi sovietici, poi li concede per un solo volo.`},
 {t:'a',s:'all',p:[[21.06200,52.22800],[21.05300,52.22950],[21.04500,52.23050]],u:'inf',ph:'fiume',n:17,x:`Dal 15–16 settembre i primi reparti della 1ª armata polacca del generale Berling attraversano la Vistola e sbarcano a Czerniaków, dove gli insorti tengono un tratto di riva: ne arrivano circa 900. Il 22–23 settembre la testa di ponte cade.`},
 {t:'z',s:'ins',e:[21.03850,52.23000,250,420,15],ph:'fiume',to:'fiume'},
 {t:'q',s:'all',np:[21.06500,52.24300],ph:'fiume',n:18,x:`18 settembre: 107 B-17 americani, partiti dall’Inghilterra, lanciano da alta quota circa 1.250 contenitori di armi, viveri e medicine. Agli insorti ne arrivano 288, poco più di un quinto; il resto cade tra i tedeschi o oltre il fiume. Gli aerei proseguono e atterrano oltre il fronte, vicino a Poltava. È l’unico volo americano su Varsavia.`},
 {t:'z',s:'ins',pg:FINE[0],ph:'resa',n:19,x:`A fine settembre l’AK tiene ancora il centro, Mokotów e Żoliborz: sono le zone che la pianta colora di rosso acceso. Il 27 settembre capitola Mokotów, il 30 Żoliborz.`},
 {t:'z',s:'ins',pg:FINE[1],ph:'resa'},
 {t:'z',s:'ins',pg:FINE[2],ph:'resa'},
 {t:'q',s:'neu',np:[20.94600,52.19400],ph:'resa',n:20,x:`Il 2 ottobre, a Ożarów, al comando di von dem Bach, i delegati di Bór-Komorowski firmano la capitolazione; alle 21 si smette di sparare. Agli insorti sono riconosciuti i diritti dei combattenti: in più di 11.000 vanno prigionieri, con Bór e Monter. La popolazione è cacciata attraverso il campo di transito di Pruszków; poi i tedeschi distruggono sistematicamente quel che resta della città.`},
 {t:'q',s:'neu',np:[20.95600,52.19400],ph:'resa',n:21,x:`Quanti morti? Tra gli insorti circa 16.000 tra morti e dispersi (le stime vanno da 15.200 a 18.000), tra i civili tra 150.000 e 200.000. Le perdite tedesche sono incerte: le stime vanno da 2.000 a 17.000 morti e dispersi.`},
 // immagini d'epoca, dove la didascalia dice luogo e giorno
 {t:'i',s:'neu',img:'1944-waw-gesiowka',at:'wawgesia',ph:'wola'},
 {t:'i',s:'neu',img:'1944-waw-pasta',p:[21.00712,52.23541],ph:'starowka'},
 {t:'i',s:'neu',img:'1944-waw-prudential',at:'wawprud',ph:'fiume'},
 ]},

dvarsavia:{lm:['wawrynek','wawzamkowy','wawkras','wawwlaz','wawdanil','wawwarecka','wawbank','wawbankowy','wawteatr','wawraczyn','wawjacek','wawkilin','wawsimons','wawmirow','wawsaski'],
 anc:{wawrynek:'e',wawzamkowy:'s',wawkras:'n',wawwlaz:'sw',wawdanil:'e',wawwarecka:'e',wawbank:'w',wawbankowy:'w',wawteatr:'s',wawraczyn:'n',wawjacek:'n',wawkilin:'e',wawsimons:'w',wawmirow:'w',wawsaski:'s'},
 names:{ins:'Armia Krajowa (gruppo «Nord» e reparti del centro)',ger:'Tedeschi'},
 phases:[
  {id:'assedio',t:'13–29 agosto'},
  {id:'sfondamento',t:'30–31 agosto'},
  {id:'canali',t:'1–2 settembre'},
 ],
 it:[
 {t:'q',s:'neu',np:[20.99300,52.25650],n:1,x:`La Città vecchia e la Città nuova sono state ricostruite dopo il 1945 sul disegno di prima. A ovest, dove c’era il ghetto, il fondo resta vuoto. Il perimetro difeso e i tracciati dei canali sono indicativi.`},
 {t:'z',s:'ins',pg:STAROWKA,ph:'assedio',n:2,x:`Il perimetro del gruppo «Nord»: la Città vecchia e la Città nuova, il palazzo Krasiński, la Banca di Polonia in Bielańska, il Pasaż Simonsa e le officine Fiat di Sapieżyńska. Circa 8.000 uomini contro i reparti di Reinefarth, i carri, l’artiglieria pesante e gli aerei: sulla Città vecchia la Luftwaffe getta più di 1.500 tonnellate di bombe (Popowycz).`},
 {t:'f',s:'ger',p:[[21.00938,52.24924]],ph:'assedio',n:3,x:`13 agosto, mezzogiorno: in Kilińskiego esplode un piccolo carro tedesco, un Borgward B IV carico di esplosivo, che gli insorti credono un bottino e portano dentro le barricate. Muoiono almeno 300 persone, 67 delle quali del battaglione «Gustaw»; Mieszkowski ne conta almeno 220.`},
 {t:'f',s:'ger',p:[[21.00941,52.25140]],ph:'assedio',n:4,x:`27 agosto: le bombe colpiscono la chiesa di San Giacinto, in Freta, piena di feriti (Museo di Varsavia).`},
 {t:'a',s:'ins',p:[[21.00616,52.24868],[21.00269,52.24575],[21.00305,52.24305]],dash:1,ph:'sfondamento',n:5,x:`Notte tra il 30 e il 31 agosto: il tentativo di uscire verso il centro. Circa cento uomini del battaglione «Czata 49» passano nei canali e sbucano in plac Bankowy, in mezzo ai tedeschi; l’attacco principale da Bielańska parte tra le 3 e le 4 e si ferma. Alle 6 Wachnowski ordina la ritirata. È la cronaca del Museo dell’insurrezione.`},
 {t:'a',s:'ins',p:[[21.00625,52.24474],[21.00420,52.24380],[21.00305,52.24305]],u:'inf',ph:'sfondamento'},
 {t:'a',s:'ins',p:[[21.00333,52.23723],[20.99853,52.23874],[21.00100,52.24150]],u:'inf',ph:'sfondamento',n:6,x:`Dal centro i reparti di «Zagończyk» prendono per qualche ora le Hale Mirowskie e la caserma di polizia di Ciepła, ma a plac Bankowy non arrivano. Tra morti e feriti, circa 300 uomini: per il Museo dell’insurrezione, con l’attacco alla stazione di Danzica, è il combattimento più sanguinoso di tutta l’insurrezione.`},
 {t:'f',s:'ger',p:[[21.00420,52.24880]],ph:'sfondamento',n:7,x:`31 agosto: una bomba fa crollare il Pasaż Simonsa, il grande caseggiato di Długa e Nalewki. Muoiono circa 300 persone, 120 delle quali del battaglione «Chrobry I» (Museo dell’insurrezione). Lo stesso giorno i tedeschi prendono le officine Fiat di Sapieżyńska e Zakroczymska.`},
 {t:'a',s:'ger',p:[[21.00305,52.24305],[21.00269,52.24575],[21.00500,52.24800]],u:'inf',ph:'canali',n:8,x:`1° settembre, l’assalto generale: da Bielańska su Długa, da plac Zamkowy verso il Rynek, da nord verso plac Krasińskich (Museo dell’insurrezione).`},
 {t:'a',s:'ger',p:[[21.01377,52.24815],[21.01300,52.24900],[21.01217,52.24980]],u:'inf',ph:'canali'},
 {t:'a',s:'ger',p:[[20.99990,52.25379],[21.00094,52.25272],[21.00384,52.25050]],u:'inf',ph:'canali'},
 {t:'a',s:'ins',p:CANALE,dash:1,ph:'canali',n:9,x:`Nella notte tra il 1° e il 2 settembre, dal tombino di plac Krasińskich e da quello di Daniłowiczowska, scendono nei canali circa 4.500 insorti, 1.500 dei quali armati, e li seguono civili e feriti. Cunicoli di 90 per 60 centimetri, sei ore di cammino fino a Warecka, vicino a Nowy Świat. Altri 800 vanno verso Żoliborz.`},
 {t:'a',s:'ins',p:[[21.00638,52.24445],[21.01000,52.24420],[21.01349,52.24606]],dash:1,ph:'canali'},
 {t:'p',s:'ins',at:'wawwlaz',ph:'canali'},
 {t:'p',s:'ins',at:'wawwarecka',ph:'canali'},
 {t:'p',s:'ger',at:'wawraczyn',ph:'canali',n:10,x:`2 settembre: i tedeschi entrano nella Città vecchia. Nel palazzo Raczyński, ospedale degli insorti, uccidono i feriti rimasti: 430 secondo il Museo di Varsavia.`},
 // immagini d'epoca, dove la didascalia dice luogo e giorno
 {t:'i',s:'neu',img:'1944-waw-borgward',p:[21.00880,52.24950],ph:'assedio'},
 {t:'i',s:'neu',img:'1944-waw-kanal',p:[21.01775,52.23580],ph:'canali'},
 ]},
} satisfies Record<string, MapDef>;
