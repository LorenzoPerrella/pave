/* Tavole. Coordinate in [lon, lat] (WGS84) o chiavi di PLACES; percorsi lungo le vie dell'epoca in ROUTES
   (js/routes.js, generato da tools/route.py --all a partire da geo/routes.json).
   Campi della tavola: base (id del fondo in data/base, se diverso), lm (luoghi da etichettare),
   anc/lab (ancora o testo dell'etichetta per questa tavola), names (nomi in legenda), it (elementi).
   Elementi: t = a freccia (p: punti, oppure r: chiave di ROUTES; o: spostamento laterale in px; dash) |
   z zona (e:[lon,lat,rx_m,ry_m,rot] o pg:[[lon,lat]...]) | b barricate ([lon,lat,angolo]) | k cannoni | f incendi |
   x scontro | p punto | l fronte (pg, lab, lp) | r nuovo asse (pg o r) | q solo numero (np).
   Comuni: s lato (ins gov def right ger all neu), n numero, np posizione del numero (facoltativa: se manca
   il renderer la sceglie evitando le collisioni), x testo nella chiave, ph fase (per l'animazione, wave 2). */
{
/* tracciati disegnati a mano (lon/lat), usati da più elementi */
const VERS=[[2.35180,48.85660],[2.34500,48.85800],[2.33900,48.85930],[2.33300,48.86080],[2.32550,48.86330],[2.32100,48.86500],[2.31300,48.86450],[2.30500,48.86330],[2.29700,48.86180],[2.28800,48.85800],[2.27800,48.85250],[2.26900,48.84750],[2.25800,48.83900],[2.24500,48.83300],[2.23300,48.82950],[2.22720,48.82860],[2.21800,48.82650],[2.20800,48.82100],[2.19700,48.81400],[2.18830,48.80860],[2.17900,48.80300],[2.17300,48.79960],[2.16000,48.79950],[2.14700,48.79980],[2.13600,48.80120],[2.12850,48.80260],[2.12500,48.80330]];  // Parigi -> Versailles per Chaillot, Passy, Auteuil, Sèvres, Chaville, Viroflay
const TUIL=[[2.33115,48.86074],[2.33134,48.86100],[2.33144,48.86097],[2.33198,48.86172],[2.33190,48.86174],[2.33209,48.86200],[2.33217,48.86198],[2.33287,48.86294],[2.33277,48.86297],[2.33294,48.86322],[2.33344,48.86306],[2.33326,48.86282],[2.33316,48.86285],[2.33246,48.86188],[2.33254,48.86186],[2.33235,48.86160],[2.33227,48.86162],[2.33173,48.86088],[2.33183,48.86085],[2.33164,48.86059]];  // palazzo, padiglioni di Flore, dell'Orologio e di Marsan (asse a 25,5°)
self.MAPS={

m0:{lm:['tuil','hdv','bastille','fsa','concorde','invalides','cdm','montmartre','belleville','pantheon','fsm','etoile','pere'],
 anc:{concorde:'n',invalides:'s',hdv:'n'},names:{gov:'Quartieri del potere',ins:'Sobborghi popolari'},
 it:[
 {t:'z',s:'gov',e:[2.3190,48.8625,1650,900,0],n:1,x:`Ovest: Tuileries, ministeri, Camera, quartieri ricchi. Qui sta il potere, e da qui arrivano le truppe (Champ de Mars, Saint-Cloud, Versailles).`},
 {t:'z',s:'ins',e:[2.3850,48.8610,1450,1350,0],n:2,x:`Est: i sobborghi artigiani e operai, il Faubourg Saint-Antoine, il Temple, Belleville. Sono il serbatoio di quasi ogni insurrezione.`},
 {t:'z',s:'ins',e:[2.3505,48.8405,1150,800,0],n:3,x:`Rive gauche sud-orientale: il Faubourg Saint-Marcel, poverissimo, e il Quartiere Latino degli studenti.`},
 {t:'l',s:'neu',pg:[[2.35200,48.85650],[2.34500,48.85820],[2.33760,48.86060],[2.33222,48.86180]],n:4,x:`L'asse decisivo, circa un chilometro e mezzo: dall'Hôtel de Ville, sede del potere municipale e delle Comuni insurrezionali, alle Tuileries, sede del sovrano. Quasi ogni «giornata» si gioca qui.`},
 {t:'q',s:'neu',np:[2.3450,48.8855],n:5,x:`Linea continua: il muro dei Fermiers généraux (1785–1860), una barriera daziaria, non militare.`},
 {t:'q',s:'neu',np:[2.3600,48.9015],n:6,x:`Tratteggio: la cinta di Thiers (1841–44), una vera fortificazione con 94 bastioni. Nel 1871 la difende la Comune.`}
 ]},

m1789:{lm:['pr','tuil','invalides','cdm','hdv','bastille','fsa','concorde'],lab:{concorde:'Place Louis XV'},anc:{cdm:'s'},
 it:[
 {t:'p',s:'ins',at:'pr',n:1,ph:'12 luglio',x:`12 luglio: alla notizia del licenziamento di Necker, Camille Desmoulins arringa la folla nel giardino del Palais-Royal. Si prendono coccarde verdi, si cercano armi; un corteo porta in giro i busti di Necker e del duca d'Orléans.`},
 {t:'a',s:'gov',p:[[2.32120,48.86560],[2.32400,48.86470],[2.32750,48.86370]],n:2,ph:'12 luglio',x:`12 luglio, sera: i dragoni del Royal-Allemand, al comando del principe di Lambesc, caricano la folla dalla place Louis XV nel giardino delle Tuileries. Più tardi alcuni Gardes françaises sparano sui cavalieri: la guarnigione di Parigi è già persa per il re.`},
 {t:'z',s:'gov',e:[2.29950,48.85545,470,170,44],n:3,ph:'12–14 luglio',x:`Champ de Mars: le truppe di Besenval, alcune migliaia tra reggimenti svizzeri, ussari e dragoni. Il 14 non intervengono; nella notte ripiegano verso Sèvres e Saint-Cloud.`},
 {t:'a',s:'ins',r:'m1789.invalides',n:4,ph:'14 luglio, mattina',x:`14 luglio, mattina: decine di migliaia di persone invadono gli Invalides, a poche centinaia di metri dalle truppe del Champ de Mars, che non si muovono. Bottino: circa 30.000 fucili e alcuni cannoni, ma poca polvere.`},
 {t:'a',s:'ins',r:'m1789.bastille',o:-9,n:5,ph:'14 luglio, mattina',x:`La polvere è stata portata alla Bastiglia: la folla ci va per le munizioni, non per i prigionieri (erano sette).`},
 {t:'a',s:'def',r:'m1789.bastille',o:9,n:6,ph:'14 luglio, 15:30',x:`Verso le 15:30 dall'Hôtel de Ville parte un distaccamento di Gardes françaises e di borghesi armati, guidato da Hulin ed Élie, con cinque cannoni presi la mattina agli Invalides. Li punta sul portone: è la svolta militare.`},
 {t:'a',s:'ins',p:[[2.38500,48.84990],[2.37900,48.85070],[2.37250,48.85240]],n:7,ph:'14 luglio',x:`Il Faubourg Saint-Antoine, a ridosso della fortezza, fornisce la massa degli assalitori.`},
 {t:'x',s:'ins',at:'bastille',n:8,ph:'14 luglio, 17:30',x:`La guarnigione, 82 invalidi e 32 svizzeri agli ordini di de Launay, capitola verso le 17:30. Tra gli assalitori 98 morti; de Launay è ucciso dalla folla mentre lo portano all'Hôtel de Ville.`}
 ]},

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

m1793:{lm:['tuil','hdv','fsa','fsm','fdt','eveche'],anc:{eveche:'s',hdv:'n'},
 it:[
 {t:'p',s:'ins',at:'eveche',n:1,ph:'30 maggio',x:`All'Évêché, il palazzo arcivescovile accanto a Notre-Dame, un comitato insurrezionale delle sezioni prepara la giornata sul modello del 10 agosto.`},
 {t:'p',s:'ins',at:'hdv',n:2,ph:'31 maggio',x:`Hôtel de Ville, 31 maggio: la Comune nomina Hanriot comandante provvisorio della Guardia nazionale. Si batte la generale, suona la campana a martello, spara il cannone d'allarme del Pont-Neuf.`},
 {t:'a',s:'ins',r:'m1792.fsa',n:3,ph:'31 maggio',x:`31 maggio: i battaglioni delle sezioni marciano sulla Convenzione, che dal 10 maggio siede alle Tuileries. Ottengono poco: la soppressione della Commissione dei Dodici.`},
 {t:'a',s:'ins',r:'m1792.rg',ph:'31 maggio'},
 {t:'a',s:'ins',r:'m1793.fdt',ph:'31 maggio'},
 {t:'z',s:'ins',e:[2.33150,48.86250,380,250,26],dash:1,n:4,ph:'2 giugno',x:`2 giugno: decine di migliaia di guardie nazionali (80.000 secondo le cifre d'epoca, forse gonfiate) e circa 150 cannoni circondano le Tuileries.`},
 {t:'k',s:'ins',p:[[2.32750,48.86440],[2.32700,48.86230],[2.33650,48.86370],[2.33700,48.86130],[2.33180,48.86000],[2.33450,48.86480]],ph:'2 giugno'},
 {t:'x',s:'ins',at:'tuil',n:5,ph:'2 giugno',x:`I deputati escono in corteo dietro il presidente Hérault de Séchelles per forzare il blocco. Hanriot ordina ai cannonieri di stare ai pezzi. Rientrano e votano l'arresto di 29 deputati girondini e di due ministri, Clavière e Lebrun.`}
 ]},

m1794:{lm:['tuil','hdv','fsa','bastille','arts'],lab:{arts:'Sezione dei Gravilliers'},names:{gov:'Convenzione e sue truppe'},
 it:[
 {t:'p',s:'ins',at:'hdv',n:1,ph:'9 termidoro',x:`9 termidoro anno II (27 luglio 1794): la Comune robespierrista chiama le sezioni alle armi. In serata in place de Grève ci sono alcune migliaia di guardie nazionali e decine di cannoni, ma nessuno dà ordini.`},
 {t:'a',s:'gov',r:'m1794.barras',n:2,ph:'notte',x:`Notte: la Convenzione mette fuori legge i ribelli e manda le sue colonne, con Barras al comando. Sotto la pioggia, senza ordini, le forze della Comune si sono già disperse. Verso le 2 Léonard Bourdon entra all'Hôtel de Ville con gli uomini dei Gravilliers: nessuna battaglia, Robespierre e i suoi vengono presi.`},
 {t:'a',s:'gov',r:'m1794.bourdon',ph:'notte'},
 {t:'a',s:'ins',r:'m1792.fsa',n:3,ph:'1° pratile',x:`1° pratile anno III (20 maggio 1795): i sobborghi affamati invadono la Convenzione chiedendo «pane e Costituzione del '93». Il deputato Féraud viene ucciso e la sua testa portata su una picca davanti al presidente Boissy d'Anglas.`},
 {t:'z',s:'ins',e:[2.38300,48.85000,850,420,-8],dash:1,ph:'4 pratile'},
 {t:'a',s:'gov',p:[[2.35900,48.85540],[2.36400,48.85430],[2.36800,48.85350]],n:4,ph:'4 pratile',x:`4 pratile (23 maggio): il generale Menou, con circa 20.000 uomini tra truppa di linea e guardie delle sezioni borghesi, circonda il Faubourg Saint-Antoine. Il sobborgo cede senza combattere e consegna armi, cannoni e gli assassini di Féraud. È la fine dei sanculotti come forza armata.`},
 {t:'a',s:'gov',p:[[2.37000,48.86200],[2.37350,48.85800],[2.37600,48.85450]],ph:'4 pratile'},
 {t:'a',s:'gov',p:[[2.37200,48.84350],[2.37650,48.84650],[2.38000,48.84850]],ph:'4 pratile'}
 ]},

m1795:{lm:['stroch','concorde','invalides','lepeletier','tuil','pontroyal','etoile'],lab:{concorde:'Place de la Révolution',etoile:"Barrière de l'Étoile"},anc:{tuil:'s',pontroyal:'s'},names:{gov:'Convenzione (Barras, Bonaparte)'},
 it:[
 {t:'z',s:'right',e:[2.34000,48.86880,380,200,0],n:1,ph:'mattina',x:`La sezione Lepeletier, con sede nel convento delle Filles-Saint-Thomas (dove oggi c'è la Borsa), e le altre sezioni moderate e realiste dei quartieri ricchi: 20–25.000 guardie nazionali, comandate dal generale Danican.`},
 {t:'a',s:'right',r:'m1795.honore',n:2,ph:'pomeriggio',x:`13 vendemmiaio anno IV (5 ottobre 1795): la colonna principale avanza verso le Tuileries per rue Saint-Honoré e si attesta davanti a Saint-Roch.`},
 {t:'a',s:'right',r:'m1795.quai',n:3,ph:'pomeriggio',x:`Una seconda colonna, con Lafond, arriva dalla rive gauche lungo i lungosenna e cerca di forzare il Pont-Royal.`},
 {t:'a',s:'gov',p:[[2.27050,48.88280],[2.28260,48.87800],[2.29500,48.87380],[2.30800,48.86970],[2.31900,48.86620],[2.32600,48.86400]],n:4,ph:'notte',x:`Nella notte Murat, con 260 cavalieri, galoppa al campo dei Sablons, a Neuilly, e porta alla Convenzione i 40 cannoni del parco d'artiglieria, prima degli insorti.`},
 {t:'z',s:'gov',e:[2.33270,48.86185,140,200,26],n:5,ph:'mattina',x:`La Convenzione ha circa 6.000 difensori tra truppa, gendarmi e «patrioti dell'89». Barras ha il comando, Bonaparte dispone l'artiglieria.`},
 {t:'k',s:'gov',p:[[2.33150,48.86440],[2.33000,48.86090],[2.33400,48.86120]],ph:'pomeriggio'},
 {t:'x',s:'gov',at:'stroch',n:6,ph:'16:30',x:`Mitraglia a bruciapelo sulla scalinata di Saint-Roch e al Pont-Royal. In poche ore è finita: alcune centinaia di morti e feriti. La repressione è mite (due condanne a morte eseguite, tra cui Lafond); Bonaparte ne esce generale di divisione.`}
 ]},

m1830:{lm:['tuil','hdv','bastille','vendome','innocents','etoile','pr','louvre'],anc:{louvre:'s'},
 it:[
 {t:'z',s:'gov',e:[2.33300,48.86300,330,250,20],n:1,ph:'27 luglio',x:`Marmont, con circa 12.000 uomini (meno della metà davvero disponibili) e scarsi rifornimenti, si appoggia a Tuileries, Carrousel, Palais-Royal e place Vendôme.`},
 {t:'a',s:'gov',r:'m1830.quais',n:2,ph:'28 luglio',x:`28 luglio: una colonna lungo i lungosenna fino all'Hôtel de Ville, preso e perso più volte nella giornata.`},
 {t:'a',s:'gov',r:'m1830.blvd',n:3,ph:'28 luglio',x:`Una colonna lungo i boulevard fino alla Bastiglia, poi di ritorno per rue Saint-Antoine sotto il fuoco.`},
 {t:'a',s:'gov',r:'m1830.innocents',n:4,ph:'28 luglio',x:`Altre colonne verso il mercato degli Innocenti e place des Victoires. Si infilano in vie larghe pochi metri, bersagliate da finestre e tetti con fucili, tegole e mobili; le barricate si richiudono alle loro spalle.`},
 {t:'b',s:'ins',ph:'28 luglio',p:[[2.34803,48.85979,22],[2.34957,48.86267,16],[2.35058,48.86564,19],[2.35104,48.86050,19],[2.35237,48.86300,19],[2.35363,48.86550,15],[2.36368,48.85433,-64],[2.36031,48.85523,-73],[2.35780,48.86287,31],[2.35936,48.86446,35],[2.35354,48.85773,-60],[2.34432,48.86648,-16]]},
 {t:'x',s:'ins',at:'hdv',n:5,ph:'28 luglio, sera',x:`Sera del 28: le colonne isolate, senza viveri, ripiegano a fatica verso le Tuileries.`},
 {t:'p',s:'def',at:'vendome',n:6,ph:'29 luglio',x:`29 luglio: il 5° e il 53° di linea, schierati a place Vendôme, fraternizzano con la folla. Il fronte di Marmont si apre.`},
 {t:'a',s:'ins',p:[[2.34200,48.85970],[2.33950,48.86030],[2.33760,48.86060],[2.33520,48.86130]],n:7,ph:'29 luglio',x:`Gli insorti prendono il Louvre; gli svizzeri ripiegano in disordine e la ritirata diventa rotta.`},
 {t:'a',s:'gov',p:[[2.32900,48.86330],[2.32120,48.86560],[2.30800,48.86970],[2.29500,48.87380],[2.28600,48.87700]],dash:1,n:8,ph:'29 luglio, sera',x:`Le truppe abbandonano Parigi verso Saint-Cloud. Morti: tra 500 e 800 tra gli insorti (504 nomi sono incisi sulla colonna di Luglio), circa 150–200 tra i soldati.`}
 ]},

m1848f:{lm:['madeleine','capucines','tuil','pr','hdv','pbourbon','stdenis','cdepr','concorde'],anc:{cdepr:'s',pr:'n',madeleine:'w'},
 it:[
 {t:'p',s:'ins',at:'madeleine',n:1,ph:'22 febbraio',x:`22 febbraio: il banchetto riformista è vietato; studenti e operai si radunano alla Madeleine e marciano verso la Camera. Primi scontri, prime barricate.`},
 {t:'z',s:'def',e:[2.34900,48.86500,950,420,0],dash:1,n:2,ph:'23 febbraio',x:`23 febbraio: le legioni della Guardia nazionale gridano «Viva la riforma!» e si mettono tra truppa e folla. Nel pomeriggio Luigi Filippo licenzia Guizot: sembra finita.`},
 {t:'x',s:'gov',at:'capucines',n:3,ph:'23 febbraio, sera',x:`Sera del 23: un corteo festoso arriva davanti al ministero degli Esteri, sul boulevard des Capucines. Parte un colpo, la truppa spara: alcune decine di morti (le stime vanno da 35 a oltre 50).`},
 {t:'a',s:'ins',r:'m1848f.convoy',dash:1,n:4,ph:'23 febbraio, notte',x:`I cadaveri vengono caricati sui carri e portati a lume di torcia lungo i boulevard. Nella notte sorgono circa 1.500 barricate.`},
 {t:'b',s:'ins',ph:'24 febbraio',p:[[2.34773,48.85921,14],[2.34983,48.86326,14],[2.35152,48.86737,16],[2.35131,48.86100,19],[2.35342,48.86499,16],[2.35870,48.86384,35],[2.36135,48.86631,35],[2.36499,48.85391,-64],[2.35961,48.85536,-74],[2.34468,48.86564,-16],[2.34322,48.86898,-16],[2.35299,48.85794,-60]]},
 {t:'p',s:'gov',at:'carrousel',n:5,ph:'24 febbraio, mattina',x:`24 febbraio: Bugeaud riceve il comando ed è pronto a reprimere, ma il re chiama al governo Thiers e Odilon Barrot e fa cessare il fuoco. Alla rivista al Carrousel la Guardia nazionale lo accoglie al grido di «Viva la riforma!»: verso mezzogiorno abdica.`},
 {t:'a',s:'ins',p:[[2.34100,48.86210],[2.33800,48.86240],[2.33640,48.86250],[2.33450,48.86180]],n:6,ph:'24 febbraio',x:`Scontro al posto di guardia del Château-d'Eau, davanti al Palais-Royal; poi le Tuileries vengono invase. Il trono sarà bruciato in place de la Bastille, ai piedi della colonna di Luglio.`},
 {t:'a',s:'gov',p:[[2.32700,48.86350],[2.32150,48.86520],[2.31300,48.86460],[2.30500,48.86390]],dash:1,n:7,ph:'24 febbraio',x:`Il re esce dal giardino e fugge in carrozza dalla Concorde verso Saint-Cloud; il 2 marzo si imbarca per l'Inghilterra.`},
 {t:'a',s:'ins',p:[[2.32600,48.86400],[2.32100,48.86480],[2.31980,48.86310],[2.31860,48.86200]],n:8,ph:'24 febbraio, pomeriggio',x:`La folla invade la Camera e impedisce la reggenza della duchessa d'Orléans. Lì si acclama un governo provvisorio: Dupont de l'Eure, Lamartine, Arago, Ledru-Rollin, Crémieux, Marie, Garnier-Pagès.`},
 {t:'p',s:'ins',at:'hdv',n:9,ph:'24 febbraio, sera',x:`All'Hôtel de Ville il governo provvisorio si completa con gli uomini dei giornali e dei club: Louis Blanc, Flocon, Marrast e l'operaio Albert. Seguono la Repubblica, il suffragio universale maschile, gli Ateliers nationaux.`}
 ]},

m1848g:{lm:['pbourbon','madeleine','hdv','stdenis','stlazare','fdt','fsa','pantheon','lux','fontaineb'],anc:{madeleine:'n',pbourbon:'e',stdenis:'s',fontaineb:'e'},
 it:[
 {t:'z',s:'ins',pg:[[2.35270,48.86980],[2.35200,48.88000],[2.36000,48.88400],[2.37000,48.88100],[2.37900,48.87200],[2.38600,48.86400],[2.39700,48.85000],[2.39000,48.84400],[2.37200,48.84700],[2.36400,48.85300],[2.35600,48.85600],[2.35400,48.86200]],n:1,ph:'23 giugno',x:`23 giugno: l'insurrezione tiene i sobborghi del nord-est e dell'est, da Porte Saint-Denis e dal Clos Saint-Lazare fino al Faubourg Saint-Antoine, e spinge verso l'Hôtel de Ville.`},
 {t:'z',s:'ins',e:[2.34850,48.84150,850,650,0],n:2,ph:'23 giugno',x:`Rive gauche: Panthéon, rue Saint-Jacques, Faubourg Saint-Marcel.`},
 {t:'b',s:'ins',ph:'23 giugno',p:[[2.34124,48.84126,12],[2.34247,48.84524,20],[2.34405,48.84662,-66],[2.34967,48.84085,-4],[2.35257,48.83569,-26],[2.37080,48.85290,-70],[2.37945,48.85054,-78],[2.36664,48.86853,67],[2.37180,48.87023,66],[2.35622,48.87709,6],[2.35870,48.88229,22],[2.34958,48.87980,13],[2.36368,48.85433,-64],[2.35237,48.86300,19],[2.35443,48.86699,21],[2.37475,48.85556,59],[2.37875,48.86322,-82]]},
 {t:'p',s:'gov',at:'pbourbon',n:3,ph:'23–24 giugno',x:`Cavaignac, ministro della guerra e dal 24 capo dell'esecutivo, comanda dall'Assemblea. Il primo giorno lascia che l'insurrezione si estenda e concentra circa 30.000 soldati più la Guardia mobile, invece di disperderli in piccoli presidi come nel 1830 e nel febbraio 1848.`},
 {t:'a',s:'gov',r:'m1848g.lamoriciere',n:4,ph:'23–25 giugno',x:`Lamoricière lungo i boulevard: Porte Saint-Denis, Clos Saint-Lazare, Faubourg du Temple.`},
 {t:'a',s:'gov',r:'m1830.quais',n:5,ph:'23–25 giugno',x:`Bedeau lungo i lungosenna, a difesa dell'Hôtel de Ville.`},
 {t:'a',s:'gov',r:'m1848g.damesme',n:6,ph:'24 giugno',x:`Damesme dal Luxembourg: il 24 il Panthéon viene sfondato a cannonate.`},
 {t:'k',s:'gov',p:[[2.34250,48.84690],[2.35150,48.86980],[2.36600,48.85380]],ph:'24–26 giugno'},
 {t:'x',s:'ins',at:'fontaineb',n:7,ph:'25 giugno',x:`25 giugno: il generale Bréa, andato a parlamentare alla barrière de Fontainebleau, viene ucciso dagli insorti insieme al suo aiutante.`},
 {t:'a',s:'gov',r:'m1848g.fsa1',ph:'26 giugno'},
 {t:'a',s:'gov',p:[[2.36750,48.86100],[2.36850,48.85700],[2.36950,48.85420]],ph:'26 giugno'},
 {t:'x',s:'ins',p:[2.37050,48.85300],n:8,ph:'25–26 giugno',x:`Faubourg Saint-Antoine: la sera del 25 l'arcivescovo Affre sale sulla barricata all'imbocco del sobborgo per mediare e viene colpito a morte. Il 26 mattina, con l'artiglieria puntata e colonne da più lati, il sobborgo si arrende.`}
 ]},

m1851:{lm:['hdv','cde','bastille','fsa','stdenis','tuil','concorde','pantheon'],anc:{hdv:'s'},names:{gov:'Esercito e nuovi assi di Haussmann'},
 it:[
 {t:'x',s:'ins',p:[2.37760,48.85150],n:1,ph:'3 dicembre 1851',x:`3 dicembre 1851: il deputato Baudin cade su una barricata del Faubourg Saint-Antoine, all'angolo di rue Sainte-Marguerite. Gli operai non si muovono.`},
 {t:'x',s:'gov',p:[2.34400,48.87140],n:2,ph:'4 dicembre 1851',x:`4 dicembre: sui boulevard Montmartre e Poissonnière la truppa spara sulla folla e sulle facciate. Da circa cento a diverse centinaia di morti a seconda delle fonti, in gran parte passanti. Parigi non insorge.`},
 {t:'r',r:'m1851.ns',n:3,ph:'1852–59',x:`Asse nord-sud (boulevard de Strasbourg, de Sébastopol, Saint-Michel, 1852–59): taglia in rettilineo i quartieri Saint-Denis e Saint-Martin, culla delle barricate del 1830–48.`},
 {t:'r',r:'m1851.rivoli',n:4,ph:'1849–56',x:`Prolungamento di rue de Rivoli (1849–56): un corridoio diretto dalle Tuileries all'Hôtel de Ville e alla Bastiglia.`},
 {t:'r',r:'m1851.voltaire',n:5,ph:'1857–62',x:`Boulevard du Prince-Eugène, oggi Voltaire (1857–62): diagonale dal Château-d'Eau alla barrière du Trône, alle spalle del Faubourg Saint-Antoine.`},
 {t:'r',r:'m1851.lenoir',n:6,ph:'1859–62',x:`Il canale Saint-Martin, nel giugno 1848 un fossato difensivo, viene coperto tra il 1859 e il 1862: nasce il boulevard Richard-Lenoir.`},
 {t:'r',r:'m1851.stgermain',n:7,ph:'1855–77',x:`Boulevard Saint-Germain (1855–77), attraverso la rive gauche e il Quartiere Latino.`},
 {t:'p',s:'gov',at:'prince',n:8,ph:'1854–58',x:`Caserma del Prince-Eugène (1854–58) al Château-d'Eau, nel cuore dell'est operaio; un'altra caserma, la Napoléon, sorge dietro l'Hôtel de Ville.`},
 {t:'p',s:'gov',at:'napoleon',ph:'1854–58'}
 ]},

m1871a:{lm:['montmartre','belleville','hdv','tuil','concorde','bastille','mtvalerien','rosiers'],anc:{rosiers:'e'},names:{gov:'Governo Thiers, esercito',ins:'Guardia nazionale, Comune',def:'Soldati che fraternizzano'},
 it:[
 {t:'k',s:'ins',p:[[2.34050,48.88660],[2.34200,48.88600],[2.34350,48.88650],[2.38250,48.87950],[2.38400,48.87880]],ph:'18 marzo'},
 {t:'z',s:'ins',e:[2.34200,48.88630,380,230,0],n:1,ph:'18 marzo',x:`Montmartre: il parco di circa 170 cannoni della Guardia nazionale, in parte pagati con sottoscrizioni popolari durante l'assedio.`},
 {t:'a',s:'gov',p:[[2.33750,48.88200],[2.33950,48.88400],[2.34150,48.88560]],n:2,ph:'18 marzo, alba',x:`18 marzo, all'alba: la brigata Lecomte sale sulla collina e prende i cannoni senza resistenza. Ma mancano i cavalli per portarli via, e le ore passano.`},
 {t:'x',s:'def',at:'rosiers',n:3,np:[2.33000,48.88800],ph:'18 marzo, mattina',x:`Il quartiere si sveglia: donne, guardie nazionali e ragazzi circondano i soldati. L'88° di linea rifiuta di sparare e fraternizza; Lecomte è arrestato. Nel pomeriggio, nel giardino di rue des Rosiers, vengono fucilati prima Clément-Thomas, ex comandante della Guardia nazionale riconosciuto in borghese, poi Lecomte.`},
 {t:'a',s:'gov',r:'m1871a.belleville',n:4,ph:'18 marzo, mattina',x:`Stessa scena a Belleville, alle Buttes-Chaumont e alla Villette: l'operazione fallisce ovunque.`},
 {t:'a',s:'gov',r:'m1871a.evac',dash:1,n:5,ph:'18 marzo, pomeriggio',x:`Pomeriggio: Thiers ordina l'evacuazione totale di Parigi, ministeri e forti compresi. Governo ed esercito ripiegano su Versailles. È il piano che lo stesso Thiers aveva proposto a Luigi Filippo nel febbraio 1848: lasciare la città e riprenderla da fuori, come farà Windischgrätz a Vienna nell'ottobre 1848.`},
 {t:'a',s:'ins',r:'m1871a.hdv',n:6,ph:'18 marzo, notte',x:`Sera: i battaglioni della Guardia nazionale occupano l'Hôtel de Ville, abbandonato dal governo; il Comitato centrale vi si insedia quasi senza averlo deciso. La Comune viene eletta il 26 marzo.`},
 {t:'p',s:'gov',at:'mtvalerien',n:7,ph:'20 marzo–3 aprile',x:`Il forte del Mont-Valérien, sgomberato il 19 marzo, è rioccupato dal governo il 20. Il 3 aprile la sua artiglieria spezza la sortita dei federati verso Versailles.`}
 ]},

m1871b:{lm:['pdj','etoile','concorde','hdv','montmartre','pantheon','bac','cde','bastille','belleville','murfed','roquette','haxo'],anc:{murfed:'e',haxo:'n',roquette:'s'},names:{gov:'Esercito di Versailles',ins:'Federati della Comune'},
 it:[
 {t:'x',s:'gov',at:'pdj',n:1,ph:'21 maggio',x:`21 maggio, pomeriggio: un informatore, Ducatel, segnala che la porta di Saint-Cloud, al Point-du-Jour, sotto il fuoco dell'artiglieria, è sguarnita. Le prime truppe entrano; nella notte ne passano decine di migliaia.`},
 {t:'l',s:'gov',pg:[[2.31350,48.89450],[2.32200,48.88300],[2.32500,48.87600],[2.32450,48.87010],[2.31950,48.86550],[2.31800,48.86100],[2.32250,48.85300],[2.32260,48.84240],[2.31500,48.83300],[2.30200,48.82700]],lab:'22',lp:[2.31350,48.89650],ph:'22 maggio'},
 {t:'l',s:'gov',pg:[[2.35800,48.89850],[2.35000,48.88700],[2.34000,48.87900],[2.33200,48.87200],[2.32900,48.86500],[2.33000,48.85600],[2.33300,48.84800],[2.33300,48.84000],[2.32600,48.82200]],lab:'23',lp:[2.35800,48.90050],ph:'23 maggio'},
 {t:'l',s:'gov',pg:[[2.37000,48.89800],[2.36200,48.88500],[2.35700,48.87600],[2.35600,48.86500],[2.35400,48.85600],[2.35000,48.84700],[2.34800,48.83500],[2.34600,48.82000]],lab:'24',lp:[2.37000,48.90000],ph:'24 maggio'},
 {t:'l',s:'gov',pg:[[2.38800,48.89900],[2.38000,48.88700],[2.37200,48.87800],[2.36600,48.86900],[2.37000,48.85400],[2.37800,48.84400],[2.39000,48.83600],[2.40000,48.83000]],lab:'26',lp:[2.38800,48.90100],n:2,ph:'26 maggio',x:`Linee tratteggiate: il fronte versagliese a fine giornata, 22–26 maggio, in modo indicativo. Montmartre cade il 23, il centro e il Panthéon il 24, la Butte-aux-Cailles e il Château-d'Eau il 25, la Bastiglia il 26. I versagliesi aggirano le barricate per le vie laterali e passando dentro le case.`},
 {t:'b',s:'ins',ph:'22–28 maggio',p:[[2.32270,48.86600,0],[2.32280,48.86720,80],[2.36500,48.86680,40],[2.36850,48.85380,-60],[2.35400,48.82900,10],[2.34400,48.84660,-66],[2.38000,48.87100,30],[2.33900,48.88400,0],[2.34950,48.85800,-70]]},
 {t:'p',s:'ins',p:[2.32270,48.86650],n:3,ph:'22–23 maggio',x:`Le grandi barricate preparate da settimane (rue Saint-Florentin, rue Royale) vengono aggirate invece che prese di fronte.`},
 {t:'f',p:[[2.33222,48.86180],[2.35253,48.85643],[2.32658,48.85992],[2.33620,48.86358],[2.34530,48.85600]],n:4,ph:'23–24 maggio',x:`23–24 maggio: bruciano le Tuileries, l'Hôtel de Ville, la Corte dei conti al palais d'Orsay, parte del Palais-Royal e del Palazzo di giustizia, incendiati soprattutto dai federati in ritirata.`},
 {t:'p',s:'ins',at:'cde',n:5,ph:'25 maggio',x:`25 maggio, sera: Delescluze, delegato alla guerra, va a farsi uccidere sulla barricata del Château-d'Eau.`},
 {t:'z',s:'ins',e:[2.39100,48.86900,1400,1100,0],dash:1,n:6,ph:'27–28 maggio',x:`27–28 maggio: l'ultima sacca, tra Belleville e il Père-Lachaise. Si combatte tra le tombe; l'ultima barricata cade il 28.`},
 {t:'x',s:'gov',at:'murfed',n:7,ph:'28 maggio',x:`Il muro dei Federati: 147 comunardi fucilati il 28 maggio. Le esecuzioni sommarie vanno avanti per giorni (parc Monceau, Luxembourg, caserma Lobau).`},
 {t:'p',s:'ins',at:'roquette',n:8,np:[2.40070,48.85550],ph:'24 maggio',x:`24 maggio: alla prigione della Roquette la Comune fucila sei ostaggi, tra cui l'arcivescovo Darboy; il 26, in rue Haxo, una cinquantina tra preti, gendarmi e civili.`},
 {t:'p',s:'ins',at:'haxo',ph:'26 maggio'}
 ]},

m1934:{lm:['concorde','pbourbon','madeleine','invalides','tuilg'],lab:{tuilg:'Tuileries'},names:{gov:'Polizia, Guardia mobile, governo'},
 it:[
 {t:'z',s:'gov',e:[2.31790,48.86155,120,70,0],n:1,ph:'6 febbraio, pomeriggio',x:`Palais-Bourbon: la Camera vota la fiducia al nuovo governo Daladier. La scintilla è stata la rimozione del prefetto di polizia Chiappe, vicino alla destra, nel pieno dello scandalo Stavisky.`},
 {t:'b',s:'gov',p:[[2.31975,48.86400,22],[2.31950,48.86340,22]],n:2,ph:'6 febbraio, sera',x:`Sbarramento sul ponte della Concorde: polizia, guardie mobili, guardie repubblicane a cavallo. È l'unico passaggio diretto verso la Camera.`},
 {t:'a',s:'right',p:[[2.32450,48.86960],[2.32330,48.86820],[2.32220,48.86680]],n:3,ph:'6 febbraio, sera',x:`Da rue Royale e dalle Tuileries: Action française e Camelots du roi, Jeunesses patriotes, Solidarité française.`},
 {t:'a',s:'right',p:[[2.33000,48.86400],[2.32550,48.86520],[2.32250,48.86590]],ph:'6 febbraio, sera'},
 {t:'a',s:'right',p:[[2.30600,48.87100],[2.31300,48.86870],[2.31900,48.86620]],n:4,ph:'6 febbraio, sera',x:`Dagli Champs-Élysées: l'UNC, l'associazione degli ex combattenti, di destra moderata.`},
 {t:'a',s:'right',r:'m1934.cdf',n:5,ph:'6 febbraio, sera',x:`Croix-de-Feu (La Rocque) sulla rive gauche: arrivano a ridosso della Camera da rue de Bourgogne, il lato meno difeso, poi si ritirano senza forzare.`},
 {t:'x',s:'gov',p:[2.32050,48.86520],n:6,ph:'19:30–24',x:`Dalle 19:30 a mezzanotte: cariche, un autobus incendiato, sassi e lame contro i cavalli. La polizia spara. Bilancio: 15 morti nella notte, quasi tutti manifestanti, altri nei giorni seguenti; oltre 1.400 feriti. Il giorno dopo Daladier si dimette.`}
 ]},

m1944:{lm:['pref','hdv','meurice','pbourbon','lux','ecolemil','majestic','denfert','porl','pital','mparn','etoile','nd'],anc:{pref:'w',nd:'s'},names:{ins:'FFI e polizia insorta'},
 it:[
 {t:'p',s:'ins',at:'pref',n:1,ph:'19 agosto',x:`19 agosto: dopo lo sciopero della polizia, iniziato il 15, circa 2.000 agenti occupano la Prefettura. È l'avvio dell'insurrezione, prima che gli Alleati abbiano deciso di entrare a Parigi.`},
 {t:'p',s:'ins',at:'hdv',n:2,ph:'20 agosto',x:`20 agosto: le FFI occupano l'Hôtel de Ville e i municipi. Una tregua negoziata dal console svedese Nordling divide la Resistenza; i comunisti la rompono il 21–22.`},
 {t:'p',s:'ins',at:'denfert',n:3,ph:'20–25 agosto',x:`Il comando delle FFI dell'Île-de-France, con il comunista Rol-Tanguy, nel rifugio sotterraneo sotto place Denfert-Rochereau.`},
 {t:'b',s:'ins',ph:'22–24 agosto',p:[[2.34950,48.85850,-70],[2.34400,48.85200,20],[2.34300,48.84800,20],[2.34700,48.85050,-60],[2.36600,48.86800,40],[2.37200,48.87050,66],[2.38000,48.87100,30],[2.37000,48.85300,-70],[2.32900,48.82900,0],[2.35200,48.83600,-26],[2.35800,48.86100,30],[2.33700,48.84300,0],[2.30900,48.84100,30],[2.31800,48.86800,-20]],n:4,x:`22–24 agosto: circa 600 barricate. Le FFI di Parigi hanno poche migliaia di armi in tutto: tendono imboscate, catturano veicoli, colpiscono pattuglie, assediano i presidi isolati.`},
 {t:'p',s:'ger',at:'meurice',n:5,ph:'19–25 agosto',x:`Presidi tedeschi: circa 16–20.000 uomini con alcuni carri. Von Choltitz, al Meurice, ha l'ordine di difendere Parigi e preparare la distruzione di ponti e impianti; tratta e prende tempo. Le distruzioni non avvengono: per i suoi mezzi limitati, per la rapidità degli eventi e, come scriverà nelle sue memorie, per sua scelta. Su quest'ultimo punto gli storici sono prudenti.`},
 {t:'p',s:'ger',at:'lux'},{t:'p',s:'ger',at:'pbourbon'},{t:'p',s:'ger',at:'ecolemil'},{t:'p',s:'ger',at:'majestic'},{t:'p',s:'ger',at:'prince'},{t:'p',s:'ger',p:[2.32150,48.86730]},
 {t:'a',s:'all',r:'m1944.dronne',n:6,ph:'24 agosto, sera',x:`24 agosto, sera: la colonna del capitano Dronne, della 2ª divisione corazzata (con la 9ª compagnia, la «Nueve», in gran parte di repubblicani spagnoli), entra da Porte d'Italie, passa il pont d'Austerlitz e alle 21:22 è all'Hôtel de Ville. Suonano le campane.`},
 {t:'a',s:'all',r:'m1944.leclerc',n:7,ph:'25 agosto, mattina',x:`25 agosto: il grosso della 2ª DB di Leclerc entra da Porte d'Orléans e pone il comando alla gare Montparnasse. Altre colonne entrano da Porte de Saint-Cloud verso l'Étoile, la 4ª divisione americana da Porte d'Italie verso est.`},
 {t:'a',s:'all',r:'m1944.langlade',ph:'25 agosto'},
 {t:'x',s:'all',at:'meurice',n:8,ph:'25 agosto, pomeriggio',x:`25 agosto, pomeriggio: il Meurice viene preso e Choltitz catturato. Firma la resa alla Prefettura con Leclerc, poi alla gare Montparnasse; accanto alla firma di Leclerc compare quella di Rol-Tanguy.`},
 {t:'a',s:'all',r:'m1944.degaulle',dash:1,n:9,ph:'26 agosto',x:`26 agosto: de Gaulle scende a piedi gli Champs-Élysées e va a Notre-Dame. La sera prima, all'Hôtel de Ville, si era rifiutato di proclamare la Repubblica: per lui non aveva mai smesso di esistere.`}
 ]},

m1968:{lm:['sorbonne','pantheon','odeon','cde','denfert','concorde','etoile','bourse','charlety'],anc:{sorbonne:'n',pantheon:'s'},lab:{cde:'République'},names:{ins:'Studenti, sindacati, sinistra',gov:'Governo e gollisti'},
 it:[
 {t:'x',s:'ins',at:'sorbonne',n:1,ph:'3 maggio',x:`3 maggio: la polizia sgombera il cortile della Sorbona, dove si è riunita un'assemblea di studenti contro la chiusura di Nanterre, e ne arresta alcune centinaia. Segue una settimana di scontri nel Quartiere Latino.`},
 {t:'b',s:'ins',p:[[2.34085,48.84655,-19],[2.34150,48.84540,-19],[2.34190,48.84460,-19],[2.34240,48.84360,-19],[2.34290,48.84250,-19],[2.34156,48.84659,27],[2.34195,48.84576,111],[2.34283,48.84586,20],[2.34160,48.84330,20],[2.34214,48.84266,90],[2.34477,48.84346,19]],n:2,ph:'10–11 maggio',x:`Notte del 10–11 maggio: circa 60 barricate attorno a rue Gay-Lussac. Poco dopo le 2 CRS e gendarmi mobili attaccano con lacrimogeni e granate; centinaia di feriti, nessun morto. Lo scontro conquista l'opinione pubblica, non il terreno.`},
 {t:'a',s:'ins',r:'m1968.march',n:3,ph:'13 maggio',x:`13 maggio: i sindacati e i partiti di sinistra si uniscono agli studenti. Corteo enorme dalla République a Denfert-Rochereau; poi lo sciopero generale arriva a 7–10 milioni di lavoratori, secondo le stime.`},
 {t:'p',s:'ins',at:'odeon',n:4,ph:'15 maggio',x:`15 maggio: occupazione del teatro dell'Odéon.`},
 {t:'x',s:'ins',at:'bourse',n:5,ph:'24 maggio',x:`24 maggio: notte di scontri e tentato incendio della Borsa.`},
 {t:'p',s:'ins',at:'charlety',n:6,ph:'27 maggio',x:`27 maggio: comizio allo stadio Charléty, con Mendès France presente: la sinistra non comunista sonda un governo provvisorio. Lo stesso giorno gli operai di Renault-Billancourt respingono gli accordi di Grenelle.`},
 {t:'a',s:'gov',r:'m1968.gaullist',n:7,ph:'30 maggio',x:`30 maggio: dopo il volo a Baden-Baden e il discorso alla radio con lo scioglimento dell'Assemblea, il corteo gollista sale dalla Concorde all'Étoile, centinaia di migliaia di persone. A giugno i gollisti stravincono le elezioni.`}
 ]}
,
m1789o:{lm:['hdv','tuil','chaillot','passy','auteuil','sevres','chaville','viroflay','versailles','menus'],anc:{versailles:'n',menus:'s',hdv:'e',tuil:'n'},lab:{menus:'Menus-Plaisirs'},
 names:{ins:'Donne dei mercati e folla parigina',def:'Guardia nazionale di Lafayette',gov:'Il re e la corte'},
 it:[
 {t:'p',s:'ins',at:'hdv',n:1,ph:'5 ottobre, 7–10',x:`5 ottobre 1789: il pane manca, e da Versailles arriva la voce di un banchetto di ufficiali in cui la coccarda tricolore sarebbe stata calpestata. Dalle 7 le donne dei mercati e dei sobborghi si radunano in place de Grève e invadono l'Hôtel de Ville in cerca di pane e di armi. Verso le 10 partono per Versailles, alcune migliaia, guidate in parte da Stanislas Maillard, uno dei «vincitori della Bastiglia», con qualche cannone al traino.`},
 {t:'a',s:'ins',p:VERS,o:-9,n:2,ph:'5 ottobre, 10–16',x:`Lungo i lungosenna fino a place Louis XV, poi per Chaillot, Passy e Auteuil sulla strada di Sèvres, sotto la pioggia: circa sei ore di marcia. Verso le 16 sono in place d'Armes, davanti alla reggia.`},
 {t:'p',s:'ins',at:'menus',n:3,np:[2.13382,48.79050],ph:'5 ottobre, sera',x:`Una parte delle donne entra nella sala dell'Assemblea, ai Menus-Plaisirs. Il presidente Mounier porta una delegazione dal re, che promette grano per Parigi. In serata Luigi XVI accetta anche i decreti di agosto e la Dichiarazione dei diritti, che fino ad allora aveva lasciato in sospeso.`},
 {t:'a',s:'def',p:VERS,n:4,ph:'5 ottobre, 17–24',x:`Lafayette esita per ore, poi cede ai suoi uomini: verso le 17 parte con la Guardia nazionale parigina, da 10 a 20.000 uomini secondo le fonti, e arriva verso mezzanotte. Non viene a reprimere ma a «proteggere» il re: in pratica, a portarlo a Parigi.`},
 {t:'x',s:'ins',at:'versailles',n:5,ph:'6 ottobre, alba',x:`6 ottobre, all'alba: un gruppo entra nei cortili e sale verso gli appartamenti della regina. Due guardie del corpo vengono uccise e le loro teste issate su picche; la regina si rifugia dal re. La Guardia nazionale sgombera il palazzo. Il re si affaccia con la famiglia al balcone sulla cour de Marbre e accetta di trasferirsi a Parigi.`},
 {t:'a',s:'gov',p:VERS.slice().reverse(),o:-9,dash:1,n:6,ph:'6 ottobre, 13–22',x:`Verso le 13 parte il corteo: la famiglia reale in carrozza, decine di migliaia di guardie nazionali e di parigini, carri di farina («il fornaio, la fornaia e il garzoncello»). All'Hôtel de Ville verso le 20, alle Tuileries verso le 22. Da qui in poi il re vive a Parigi, sotto gli occhi delle sezioni.`},
 {t:'p',s:'gov',at:'tuil',n:7,ph:'19 ottobre',x:`L'Assemblea segue il re: il 19 ottobre tiene la prima seduta parigina nella cappella dell'arcivescovado, dal 9 novembre siede nella sala del Manège, accanto alle Tuileries.`}
 ]},

m1793s:{lm:['hdv','tuil','jacobins','pontneuf'],anc:{hdv:'n'},names:{ins:'Comune, sezioni, sanculotti',gov:'Convenzione'},
 it:[
 {t:'z',s:'ins',e:[2.35220,48.85640,120,85,0],n:1,ph:'4 settembre',x:`4 settembre 1793: operai dei cantieri e delle manifatture e sanculotti delle sezioni si radunano davanti all'Hôtel de Ville per il pane. Chaumette, procuratore della Comune, promette un'«armata rivoluzionaria» che vada nelle campagne a far uscire il grano; Hébert propone di portare le richieste alla Convenzione il giorno dopo.`},
 {t:'a',s:'ins',r:'m1793s.march',n:2,ph:'5 settembre',x:`5 settembre: il sindaco Pache e Chaumette guidano alla Convenzione, che siede alle Tuileries, la Comune e le delegazioni delle sezioni; la folla riempie la sala. Anche i giacobini fanno pressione.`},
 {t:'p',s:'ins',at:'jacobins',ph:'5 settembre'},
 {t:'x',s:'gov',at:'tuil',n:3,ph:'5 settembre',x:`La Convenzione cede su quasi tutto: vota il principio dell'armata rivoluzionaria (6.000 uomini e 1.200 cannonieri, organizzata il 9), l'arresto dei sospetti, un'indennità di 40 soldi ai sanculotti poveri che partecipano alle assemblee di sezione, ridotte a due la settimana. Barère riprende la formula chiesta da una petizione giacobina: mettere «il terrore all'ordine del giorno». Non è un decreto, e gli storici discutono quanto quel giorno segni davvero l'inizio del Terrore. Seguono: il 6 settembre Billaud-Varenne e Collot d'Herbois entrano nel Comitato di salute pubblica, il 17 la legge dei sospetti, il 29 il maximum generale di prezzi e salari.`}
 ]},

m1827:{lm:['saintleu','grandcerf','innocents'],anc:{innocents:'w'},names:{ins:'Folla del quartiere Saint-Denis',gov:'Truppa e gendarmeria'},
 it:[
 {t:'z',s:'ins',e:[2.35010,48.86420,170,320,-20],dash:1,n:1,np:[2.34880,48.86480],ph:'19 novembre',x:`19 novembre 1827: a Parigi le elezioni le ha vinte l'opposizione liberale, una sconfitta per il governo Villèle. Nei quartieri Saint-Denis e Saint-Martin si festeggia con luminarie e petardi; la polizia ordina di smettere, la folla resiste.`},
 {t:'b',s:'ins',p:[[2.34972,48.86302,16],[2.34995,48.86345,16],[2.35030,48.86480,9],[2.35062,48.86561,20]],n:2,ph:'19–20 novembre',x:`In serata giovani del quartiere rovesciano carretti e botti degli acquaioli e alzano barricate in rue Saint-Denis, davanti a Saint-Leu e vicino al passage du Grand-Cerf. Sono le prime barricate viste a Parigi da decenni: tre anni dopo, a luglio, ce ne saranno migliaia.`},
 {t:'a',s:'gov',r:'m1827.sud',n:3,ph:'19–20 novembre',x:`Truppa di linea e gendarmeria risalgono rue Saint-Denis dal lato degli Innocenti e la scendono dal boulevard, chiudendo il quartiere tra due fuochi.`},
 {t:'a',s:'gov',r:'m1827.nord',ph:'19–20 novembre'},
 {t:'x',s:'gov',p:[2.35015,48.86420],n:4,ph:'19–20 novembre',x:`I soldati sparano sulle barricate e sulla folla, il 19 e di nuovo il 20. Ci sono morti, almeno quattro secondo i conti più prudenti, e molti feriti. L'opposizione accusa la polizia di aver provocato i disordini. A gennaio Villèle si dimette.`}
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

d1848:{lm:['bastille','fsa'],lab:{bastille:'Place de la Bastille',fsa:'Faubourg Saint-Antoine'},anc:{bastille:'n',fsa:'s'},names:{ins:'Insorti del faubourg',gov:'Esercito e Guardia mobile'},
 it:[
 {t:'z',s:'ins',e:[2.37900,48.85130,900,330,-8],dash:1,n:1,ph:'23–26 giugno',x:`Il Faubourg Saint-Antoine, roccaforte dell'insurrezione: falegnami, ebanisti, operai degli Ateliers nationaux appena chiusi. Ogni strada che sbocca sulla Bastiglia è chiusa da una barricata; dietro, altre barricate e case trasformate in fortini.`},
 {t:'b',s:'ins',p:[[2.37085,48.85268,-69],[2.37200,48.85130,-43],[2.37075,48.85370,34],[2.37419,48.85239,29],[2.37371,48.85194,-69],[2.37745,48.85098,-69],[2.37800,48.84715,-43],[2.37475,48.85556,59],[2.38054,48.85044,-86],[2.38341,48.85023,-80]],n:2,ph:'23–26 giugno',x:`La grande barricata all'imbocco di rue du Faubourg-Saint-Antoine, alta fino al primo piano, e quelle di rue de Charenton, rue de la Roquette e rue de Charonne: le più solide di Parigi.`},
 {t:'z',s:'gov',e:[2.36800,48.85330,150,110,0],n:3,ph:'25 giugno',x:`Il 25 l'esercito, avanzato da ovest lungo rue Saint-Antoine e i boulevard, occupa place de la Bastille e punta i cannoni sul faubourg. Il generale Négrier cade nei combattimenti di quel giorno.`},
 {t:'k',s:'gov',p:[[2.36930,48.85300],[2.36940,48.85250],[2.36910,48.85350]],ph:'25–26 giugno'},
 {t:'x',s:'ins',p:[2.37085,48.85268],n:4,ph:'25 giugno, sera',x:`La sera del 25 l'arcivescovo Affre sale sulla barricata all'imbocco del faubourg per fermare il combattimento. Nel fuoco che riprende viene colpito; muore il 27.`},
 {t:'a',s:'gov',p:[[2.36850,48.85330],[2.37050,48.85280],[2.37450,48.85170],[2.37850,48.85080]],n:5,ph:'26 giugno, mattina',x:`Nella notte i delegati del faubourg trattano; Cavaignac vuole la resa senza condizioni. Il 26 mattina, dopo un ultimatum e un breve bombardamento, il faubourg si arrende. È la fine delle giornate di giugno.`},
 {t:'a',s:'gov',p:[[2.38050,48.85820],[2.37480,48.85560],[2.37150,48.85400]],n:6,ph:'26 giugno',x:`Da nord premono le truppe di Lamoricière, che nei giorni precedenti hanno ripreso il faubourg du Temple e Popincourt: il faubourg è preso tra due fuochi.`}
 ]},

d1968:{lm:['sorbonne','pantheon','lux','rostand'],anc:{rostand:'w',sorbonne:'n'},names:{ins:'Studenti e giovani del Quartiere Latino',gov:'CRS e gendarmi mobili'},
 it:[
 {t:'z',s:'ins',e:[2.34230,48.84450,330,240,-20],dash:1,n:1,ph:'10 maggio, 21',x:`10 maggio 1968, sera: dopo il corteo partito da Denfert-Rochereau, migliaia di studenti si fermano nel Quartiere Latino, davanti alla Sorbona chiusa e presidiata dalla polizia. Dalle 21 si scalza il selciato: nasce un quartiere trincerato tra boulevard Saint-Michel, rue Gay-Lussac e rue Saint-Jacques.`},
 {t:'b',s:'ins',p:[[2.34098,48.84638,-22],[2.34144,48.84553,-18],[2.34187,48.84468,-18],[2.34230,48.84383,-18],[2.34273,48.84298,-18],[2.34316,48.84212,-18],[2.34152,48.84654,27],[2.34083,48.84357,-66],[2.34133,48.84271,6],[2.34236,48.84488,19],[2.34214,48.84266,-81],[2.34514,48.84418,18],[2.34561,48.84512,18]],n:2,ph:'10–11 maggio',x:`Circa 60 barricate, molte in rue Gay-Lussac: pavé, automobili rovesciate, grate e tavole dei cantieri. Le radio trasmettono in diretta; dalle finestre gli abitanti calano acqua e viveri.`},
 {t:'p',s:'ins',at:'sorbonne',n:3,ph:'10 maggio, notte',x:`Nella notte il rettore Roche riceve una delegazione con Cohn-Bendit, Geismar e Sauvageot: chiedono la riapertura della Sorbona, il ritiro della polizia, la liberazione dei condannati del 3 maggio. Non c'è accordo.`},
 {t:'a',s:'gov',p:[[2.33980,48.84740],[2.34098,48.84638],[2.34187,48.84468],[2.34273,48.84298]],n:4,ph:'11 maggio, 2–6',x:`Poco dopo le 2 arriva l'ordine di sgomberare. CRS e gendarmi mobili attaccano da place Edmond-Rostand lungo rue Gay-Lussac e dal lato di rue Saint-Jacques e rue d'Ulm, con granate lacrimogene e offensive; le barricate cadono una per una, diverse in fiamme. Verso le 6 è finita.`},
 {t:'a',s:'gov',p:[[2.34560,48.84650],[2.34330,48.84660],[2.34260,48.84530],[2.34180,48.84360]],ph:'11 maggio, 2–6'},
 {t:'a',s:'gov',p:[[2.34620,48.84700],[2.34600,48.84560],[2.34540,48.84420],[2.34380,48.84330]],ph:'11 maggio, 3–6'},
 {t:'f',p:[[2.34144,48.84553],[2.34230,48.84383],[2.34316,48.84212]],n:5,ph:'11 maggio',x:`All'alba: 367 feriti ricoverati (251 tra le forze dell'ordine), centinaia di feriti lievi, circa 460 fermati, 60 auto bruciate e più di cento danneggiate. Nessun morto. L'indignazione per la violenza della polizia porta i sindacati a proclamare lo sciopero generale per il 13 maggio.`}
 ]},

mberlin:{lm:['bschloss','bzeughaus','balex','bgendarmen','bbrtor','bspittel','bfriedhof'],anc:{bschloss:'n',bgendarmen:'s'},names:{ins:'Insorti (artigiani, operai, studenti)',gov:'Esercito prussiano'},
 it:[
 {t:'z',s:'ins',e:[13.40248,52.51671,130,95,0],n:1,ph:'18 marzo, 13–14:30',x:`18 marzo 1848: dopo le notizie di Parigi e di Vienna, dove Metternich è caduto il 13, oltre 10.000 persone riempiono lo Schlossplatz. Il re ha appena annunciato riforme: fine della censura, convocazione della Dieta, una costituzione. Verso le 13:30 si affaccia al balcone.`},
 {t:'x',s:'gov',p:[13.40180,52.51630],n:2,ph:'18 marzo, 14:30',x:`Il re fa sgomberare la piazza. I dragoni avanzano a sciabole sguainate, dalla fanteria partono due colpi, quasi certamente per errore, che non colpiscono nessuno. Ma si grida al tradimento, e in poche ore la città si copre di barricate: centinaia.`},
 {t:'b',s:'ins',p:[[13.40661,52.51818,55],[13.40852,52.51900,55],[13.41043,52.51982,55],[13.41250,52.52130,30],[13.40540,52.51425,-39],[13.38930,52.51120,2],[13.38935,52.51297,2],[13.39700,52.51400,4],[13.40420,52.51125,20],[13.40750,52.51330,70],[13.39500,52.52450,-73]],n:3,ph:'18–19 marzo',x:`Le barricate principali: Königstraße (oggi Rathausstraße) e Alexanderplatz, Breite Straße, Friedrichstraße all'angolo con Kronenstraße, Taubenstraße e Jägerstraße, Spittelmarkt, Oranienburger Straße. Le difendono soprattutto artigiani, garzoni e operai delle fabbriche di macchine fuori porta.`},
 {t:'a',s:'gov',p:[[13.40300,52.51690],[13.40431,52.51720],[13.40862,52.51907],[13.41196,52.52048]],n:4,ph:'18 marzo, notte',x:`Il generale von Prittwitz ha circa 14.000 uomini e 36 cannoni. Le truppe avanzano dal castello lungo la Königstraße verso l'Alexanderplatz e nelle vie della Friedrichstadt, prendendo le barricate a cannonate e le case una per una. Si combatte tutta la notte.`},
 {t:'a',s:'gov',p:[[13.40254,52.51648],[13.40274,52.51626],[13.40520,52.51440]],ph:'18 marzo, notte'},
 {t:'a',s:'gov',p:[[13.39313,52.51738],[13.38900,52.51700],[13.38925,52.51420],[13.38930,52.51170]],ph:'18 marzo, notte'},
 {t:'p',s:'gov',at:'bschloss',n:5,ph:'19 marzo',x:`Nella notte il re scrive il proclama «An meine lieben Berliner»: ritirerà le truppe se le barricate verranno smontate. Una delegazione di cittadini chiede il ritiro completo e verso le 10:30 del 19 il re cede: l'esercito lascia la città alla milizia civica. Nel pomeriggio i caduti vengono portati nel cortile del castello e il re deve scoprirsi il capo davanti a loro.`},
 {t:'p',s:'ins',at:'bgendarmen',n:6,ph:'22 marzo',x:`22 marzo: 183 bare davanti al Deutscher Dom, sul Gendarmenmarkt, poi il corteo fino al cimitero dei caduti di marzo nel Friedrichshain. I morti civili sono più di 200; tra i soldati meno di 50 secondo i conti ufficiali, molti di più secondo le voci di allora.`},
 {t:'p',s:'ins',at:'bfriedhof',ph:'22 marzo'},
 {t:'a',s:'gov',p:[[13.37770,52.51628],[13.38500,52.51680],[13.38960,52.51700],[13.39050,52.51500],[13.39200,52.51350]],dash:1,n:7,ph:'10 novembre',x:`10 novembre 1848: il generale Wrangel rientra con le truppe dalla Porta di Brandeburgo senza incontrare resistenza e caccia l'Assemblea nazionale prussiana dallo Schauspielhaus, sul Gendarmenmarkt. Il 12 proclama lo stato d'assedio; a dicembre il re concede una costituzione dall'alto.`}
 ]},

mwien:{lm:['wstephan','whofburg','wburgtor','whof','wzeughaus','wlandhaus','wtabor','wnordbahn','wmariahilf','wwieden','wlandstrasse','wleopoldstadt'],anc:{whof:'n',wzeughaus:'w',wlandhaus:'w',wburgtor:'w'},
 names:{ins:'Insorti, Guardia nazionale, Legione accademica',gov:'Esercito imperiale (Windischgrätz, Jelačić)'},
 it:[
 {t:'p',s:'ins',at:'wlandhaus',n:1,ph:'13 marzo',x:`13 marzo 1848: studenti e cittadini davanti al Landhaus, in Herrengasse, dove si riuniscono gli Stati della Bassa Austria. La truppa spara; ci sono morti in città e nei sobborghi operai, dove si incendiano fabbriche e uffici daziari. In serata Metternich si dimette e fugge.`},
 {t:'q',s:'neu',np:[16.35560,48.20650],n:2,x:`La Vienna del 1848: la città interna dentro i bastioni (linea continua), poi gli spalti, una fascia libera larga diverse centinaia di metri (in verde), poi i sobborghi fino al Linienwall (tratteggio, lungo l'attuale Gürtel). Dopo il 1857 al posto di bastioni e spalti nascerà il Ring.`},
 {t:'x',s:'ins',at:'wtabor',n:3,ph:'6 ottobre',x:`6 ottobre: un battaglione di granatieri deve partire contro l'Ungheria in rivolta. Studenti della Legione accademica, guardie nazionali e operai lo fermano al ponte del Tabor e parte dei soldati passa con loro. Il generale Bredy viene ucciso.`},
 {t:'x',s:'ins',at:'whof',n:4,ph:'6 ottobre',x:`Lo stesso giorno la folla entra nel ministero della Guerra, Am Hof, e lincia il ministro Latour, che aveva ordinato la partenza: il corpo viene appeso a un lampione.`},
 {t:'p',s:'ins',at:'wzeughaus',n:5,ph:'6–7 ottobre',x:`Gli insorti prendono lo Zeughaus imperiale in Renngasse e si dividono le armi. L'esercito esce dalla città; il 7 la corte fugge a Olmütz, in Moravia, e a fine mese il parlamento viene trasferito a Kremsier.`},
 {t:'z',s:'ins',e:[16.36900,48.20850,1200,1000,0],dash:1,n:6,ph:'ottobre',x:`La città insorta si organizza: Guardia nazionale comandata da Messenhauser, Legione accademica, compagnie di operai, e il generale polacco Bem per la difesa. Molti armati, poco addestrati, senza un comando unico.`},
 {t:'b',s:'ins',p:[[16.38700,48.21600,52],[16.38600,48.20450,-64],[16.35300,48.19930,62],[16.36740,48.19690,2]],ph:'26–28 ottobre'},
 {t:'a',s:'gov',p:[[16.40107,48.19051],[16.39763,48.19404],[16.39392,48.19957],[16.39173,48.20166],[16.38755,48.20501],[16.38264,48.20663]],n:7,ph:'26–28 ottobre',x:`Windischgrätz, ora feldmaresciallo, chiude l'assedio con le truppe venute dalla Boemia e con i croati di Jelačić: alla fine 33 battaglioni, 52 squadroni, quasi 200 cannoni. Dal 26 ottobre bombardamento e assalto ai sobborghi; Jelačić attacca da sud-est, Landstraße ed Erdberg, altre colonne da Mariahilf e dalla Wieden.`},
 {t:'a',s:'gov',p:[[16.33240,48.19194],[16.33588,48.19461],[16.34062,48.19605],[16.34759,48.19747],[16.35149,48.19888]],ph:'28 ottobre'},
 {t:'a',s:'gov',p:[[16.36672,48.19135],[16.36716,48.19373],[16.36704,48.19557],[16.36744,48.19697]],ph:'28 ottobre'},
 {t:'a',s:'gov',p:[[16.39074,48.21754],[16.39010,48.21763],[16.38470,48.21484],[16.38100,48.21330]],n:8,ph:'26–27 ottobre',x:`A nord il generale Hartlieb prende una dopo l'altra le barricate della Jägerzeile (oggi Praterstraße) fino al Donaukanal.`},
 {t:'a',s:'gov',p:[[16.35400,48.20300],[16.35900,48.20450],[16.36170,48.20530]],ph:'31 ottobre'},
 {t:'x',s:'gov',at:'wburgtor',n:9,ph:'31 ottobre',x:`Il 29 la Guardia nazionale offre la resa; il 30 un'armata ungherese arriva in soccorso, la città riprende le armi, ma gli ungheresi vengono battuti a Schwechat. Il 31 le truppe imperiali entrano nella città interna dal Burgtor; un incendio colpisce la Hofburg. Morti in tutto: circa 2.000. Il 9 novembre viene fucilato Robert Blum, deputato del parlamento di Francoforte; dopo di lui Messenhauser e altri.`}
 ]}
};
}
