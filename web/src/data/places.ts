/* Luoghi: chiave -> [lon, lat, etichetta, ancora preferita dell'etichetta (e|w|n|s|ne|nw|se|sw)].
   Coordinate WGS84, verificate su OpenStreetMap (edifici esistenti: centroide) e, per i luoghi
   scomparsi, sugli isolati del 1791 e del catasto Vasserot (ALPAGE) e sul Plan IGN (web/debug.html).
   Per cercarne di nuovi: uv run pave where name "..." | street "..." --era 1791|1830|osm */
import type { Place } from '../atlas/types';

export const PLACES = {
 /* centro del potere */
 hdv:[2.35253,48.85643,'Hôtel de Ville','s'],
 greve:[2.35144,48.85650,'Place de Grève','w'],
 tuil:[2.33148,48.86217,'Tuileries','w'],          // palazzo (bruciato 1871, demolito 1883): padiglione dell'Orologio, dalla pianta di Verniquet
 carrousel:[2.33420,48.86160,'Carrousel','e'],
 tuilg:[2.32700,48.86350,'Giardino delle Tuileries','s'],
 manege:[2.32935,48.86480,'Manège','n'],           // Salle du Manège, lungo la terrazza dei Foglianti (oggi rue de Rivoli, angolo rue de Castiglione)
 louvre:[2.33760,48.86060,'Louvre','s'],
 pr:[2.33776,48.86491,'Palais-Royal','n'],          // giardino
 cdepr:[2.33640,48.86250,"Château-d'Eau",'s'],     // posto di guardia in place du Palais-Royal (demolito 1848)
 concorde:[2.32122,48.86557,'Place de la Concorde','w'],
 pbourbon:[2.31791,48.86160,'Palais-Bourbon','s'],
 qorsay:[2.31480,48.86250,"Quai d'Orsay",'s'],      // ministero degli Esteri (dal 1853)
 invalides:[2.31265,48.85640,'Invalides','w'],
 cdm:[2.29950,48.85550,'Champ de Mars','w'],
 ecolemil:[2.30476,48.85185,'École militaire','s'],
 etoile:[2.29504,48.87378,'Étoile','n'],
 madeleine:[2.32454,48.87013,'Madeleine','w'],
 capucines:[2.32900,48.86975,'Capucines','n'],      // ministero degli Esteri nel 1848, boulevard des Capucines
 vendome:[2.32943,48.86746,'Place Vendôme','n'],
 bourse:[2.34137,48.86914,'Borsa','n'],
 lepeletier:[2.34137,48.86914,'Sezione Lepeletier','n'], // convento delle Filles-Saint-Thomas, oggi la Borsa
 victoires:[2.34120,48.86560,'Place des Victoires','e'],
 innocents:[2.34843,48.86057,'Innocenti','e'],
 stroch:[2.33265,48.86538,'Saint-Roch','n'],
 pontroyal:[2.33000,48.85995,'Pont-Royal','s'],
 meurice:[2.32822,48.86528,'Hôtel Meurice','n'],
 majestic:[2.29331,48.87074,'Hôtel Majestic','w'],
 orsay:[2.32658,48.85992,'Corte dei conti','s'],   // palais d'Orsay, oggi museo
 /* Cité e rive gauche */
 cite:[2.34700,48.85500,'Cité','s'],
 nd:[2.35005,48.85294,'Notre-Dame','s'],
 eveche:[2.35100,48.85230,'Évêché','s'],            // palazzo arcivescovile (demolito 1831)
 pref:[2.34622,48.85435,'Prefettura','s'],
 justice:[2.34530,48.85600,'Palazzo di giustizia','n'],
 pontneuf:[2.34155,48.85717,'Pont-Neuf','n'],
 cordeliers:[2.34140,48.85050,'Cordeliers','w'],
 odeon:[2.33873,48.84945,'Odéon','w'],
 lux:[2.33715,48.84830,'Luxembourg','w'],
 sorbonne:[2.34340,48.84870,'Sorbona','w'],
 pantheon:[2.34605,48.84619,'Panthéon','e'],
 fsm:[2.35130,48.83900,'Faubourg Saint-Marcel','e'],
 italie:[2.35560,48.83110,"Place d'Italie",'e'],
 fontaineb:[2.35560,48.83110,'Barrière de Fontainebleau','e'], // barrière d'Italie, oggi place d'Italie
 bac:[2.35050,48.82700,'Butte-aux-Cailles','e'],
 denfert:[2.33236,48.83397,'Denfert-Rochereau','w'],
 mparn:[2.32260,48.84240,'Gare Montparnasse','w'],  // la stazione del 1944, oggi Tour Montparnasse
 porl:[2.32600,48.82190,"Porte d'Orléans",'w'],
 pital:[2.35670,48.81880,"Porte d'Italie",'e'],
 charlety:[2.34614,48.81805,'Stadio Charléty','e'],
 /* est e nord */
 bastille:[2.36900,48.85320,'Bastiglia','e'],
 fsa:[2.38236,48.85050,'Faubourg Saint-Antoine','s'],
 trone:[2.39587,48.84837,'Barrière du Trône','e'],
 vosges:[2.36540,48.85560,'Place Royale','n'],
 stmerry:[2.35080,48.85908,'Saint-Merry','w'],
 transnonain:[2.35390,48.86300,'Rue Transnonain','e'],
 arts:[2.35542,48.86678,'Arts-et-Métiers','e'],
 stdenis:[2.35269,48.86979,'Porte Saint-Denis','n'],
 cde:[2.36396,48.86754,"Château-d'Eau",'e'],       // place du Château-d'Eau, oggi place de la République
 prince:[2.36351,48.86851,'Caserma Prince-Eugène','n'],
 napoleon:[2.35460,48.85730,'Caserma Napoléon','n'],
 fdt:[2.37200,48.87050,'Faubourg du Temple','e'],
 stlazare:[2.35300,48.88000,'Clos Saint-Lazare','e'],
 roquette:[2.38750,48.85880,'La Roquette','e'],     // prigione della Grande Roquette (demolita 1900)
 pere:[2.39401,48.86113,'Père-Lachaise','e'],
 murfed:[2.40008,48.85968,'Muro dei Federati','e'],
 belleville:[2.38800,48.87300,'Belleville','e'],
 haxo:[2.40309,48.87452,'Rue Haxo','e'],
 montmartre:[2.34200,48.88620,'Montmartre','n'],
 rosiers:[2.34250,48.88720,'Rue des Rosiers','e'],  // oggi rue du Chevalier-de-La-Barre
 /* fuori città */
 pdj:[2.25650,48.83780,'Point-du-Jour','e'],        // porte de Saint-Cloud
 mtvalerien:[2.21231,48.87346,'Mont-Valérien','s'],
 /* strada di Versailles (5–6 ottobre 1789) */
 versailles:[2.12230,48.80470,'Reggia di Versailles','w'],   // cour de Marbre, al centro della facciata est
 armes:[2.12500,48.80330,"Place d'Armes",'s'],
 menus:[2.13382,48.80058,'Menus-Plaisirs (Assemblea)','s'],
 sevres:[2.21271,48.82474,'Sèvres','s'],
 chaville:[2.18829,48.80863,'Chaville','n'],
 viroflay:[2.17306,48.79960,'Viroflay','s'],
 auteuil:[2.26900,48.84750,'Auteuil','w'],
 passy:[2.28400,48.85700,'Passy','w'],
 chaillot:[2.29700,48.86450,'Chaillot','n'],
 /* dettagli */
 jacobins:[2.33240,48.86690,'Club dei Giacobini','n'],     // convento dei domenicani, rue Saint-Honoré (oggi place du Marché-Saint-Honoré)
 saintleu:[2.35005,48.86345,'Saint-Leu','e'],
 grandcerf:[2.34960,48.86480,'Passage du Grand-Cerf','w'],
 rostand:[2.34030,48.84690,'Place Edmond-Rostand','w'],
 /* città, sulla tavola d'Europa della home */
 cparigi:[2.35220,48.85660,'Parigi','w'],
 cmilano:[9.19000,45.46420,'Milano','w'],
 cberlino:[13.40500,52.52000,'Berlino','n'],
 cvienna:[16.37250,48.20830,'Vienna','e'],
 cnapoli:[14.25000,40.84500,'Napoli','s'],
 cpietrogrado:[30.31500,59.93900,'Pietrogrado','w'],
 cbarcellona:[2.17000,41.38700,'Barcellona','s'],
 cdublino:[-6.26030,53.34980,'Dublino','w'],
 /* Berlino */
 bschloss:[13.40123,52.51703,'Castello','n'],
 bschlossplatz:[13.40248,52.51671,'Schlossplatz','s'],
 bzeughaus:[13.39696,52.51810,'Zeughaus','n'],
 bsing:[13.39520,52.51895,'Sing-Akademie','w'],
 balex:[13.41300,52.52160,'Alexanderplatz','e'],
 bgendarmen:[13.39271,52.51273,'Gendarmenmarkt','s'],
 bbrtor:[13.37770,52.51628,'Brandenburger Tor','e'],
 bspittel:[13.40420,52.51125,'Spittelmarkt','s'],
 bfriedhof:[13.43670,52.52458,'Friedhof der Märzgefallenen','s'],
 bkronen:[13.38930,52.51120,'Friedrichstr. / Kronenstr.','w'],
 /* Vienna */
 wstephan:[16.37313,48.20849,'Santo Stefano','e'],
 whof:[16.36766,48.21111,'Am Hof (ministero della Guerra)','n'],
 wzeughaus:[16.36680,48.21300,'Zeughaus','n'],
 wreit:[16.36700,48.20712,'Winterreitschule','e'],
 wlandhaus:[16.36575,48.20950,'Landhaus (Herrengasse)','w'],
 wburgtor:[16.36270,48.20565,'Burgtor','w'],
 whofburg:[16.36530,48.20660,'Hofburg','s'],
 wtabor:[16.38330,48.22450,'Taborbrücke','e'],
 wnordbahn:[16.39211,48.21901,'Nordbahnhof','e'],
 wmariahilf:[16.34700,48.19750,'Mariahilf','s'],
 wwieden:[16.36700,48.19300,'Wieden','e'],
 wlandstrasse:[16.39200,48.20150,'Landstraße','e'],
 wleopoldstadt:[16.38000,48.21900,'Leopoldstadt','w'],
 wuni:[16.37715,48.20895,'Università','e'],          // Alte Universität, oggi Dr.-Ignaz-Seipel-Platz: sede dell'università fino al 1884
 wprater:[16.39580,48.21524,'Prater','e'],         // inizio della Hauptallee, oltre il Praterstern
 /* Milano */
 miduomo:[9.19161,45.46417,'Duomo','s'],
 micastello:[9.17950,45.47035,'Castello','w'],
 migoverno:[9.20207,45.46759,'Palazzo del Governo','n'],   // borgo Monforte (corso Monforte 31, oggi prefettura)
 mibroletto:[9.18486,45.46667,'Broletto (municipio)','w'],  // palazzo Carmagnola, via Rovello: sede del municipio fino al 1861
 mitaverna:[9.19350,45.46873,'Casa Taverna','n'],           // contrada dei Bigli: posizione indicativa a metà della via
 migenio:[9.18991,45.46888,'Genio militare','n'],          // via Monte di Pietà, demolito nel 1868 per la Ca' de Sass
 micomando:[9.18728,45.47085,'Comando militare','n'],       // palazzo Cusani, via Brera
 misanbabila:[9.19838,45.46697,'San Babila','s'],
 mimartinitt:[9.20330,45.46275,'Martinitt','n'],            // orfanotrofio nell'ex convento di San Pietro in Gessate (1772–1932)
 misanpietro:[9.20151,45.46310,'San Pietro in Gessate','n'],
 miptosa:[9.20715,45.46226,'Porta Tosa','e'],               // poi Porta Vittoria; oggi piazza Cinque Giornate
 miporientale:[9.20502,45.47439,'Porta Orientale','e'],     // caselli del 1827–33, oggi Porta Venezia
 mipnuova:[9.19269,45.47986,'Porta Nuova','n'],
 mipcomasina:[9.18697,45.48076,'Porta Comasina','n'],       // arco del 1826–28, oggi Porta Garibaldi
 miptenaglia:[9.18091,45.47760,'Porta Tenaglia','w'],
 mipticinese:[9.18021,45.45249,'Porta Ticinese','s'],
 mipromana:[9.20206,45.45224,'Porta Romana','s'],
 /* Napoli (sulla pianta del War Office del 1943) */
 navomero:[14.23100,40.84560,'Vomero','n'],
 naelmo:[14.23925,40.84371,"Castel Sant'Elmo",'n'],
 nastadio:[14.22410,40.84640,'Campo del Littorio','w'],      // campo sportivo inaugurato nel 1929, oggi stadio Arturo Collana
 nafloridiana:[14.23024,40.83948,'Villa Floridiana','s'],
 nasannazaro:[14.23456,40.84152,'Liceo Sannazaro','s'],      // via Puccini, dove sta la lapide delle Quattro giornate
 napagliarone:[14.22434,40.84231,'Pagliarone','s'],          // masseria in via Belvedere (lapide): posizione indicativa
 namaterdei:[14.24380,40.85480,'Materdei','w'],
 nasanita:[14.24842,40.85950,'Ponte della Sanità','e'],      // il ponte del 1809 sulla via della Sanità
 nascalzi:[14.24839,40.85614,'Via S. Teresa degli Scalzi','e'],
 namazzini:[14.24277,40.85139,'Piazza Mazzini','w'],
 naportacapuana:[14.26539,40.85445,'Porta Capuana','e'],
 nauniv:[14.25795,40.84556,'Università','s'],                // sede centrale sul Rettifilo (corso Umberto I)
 naborsa:[14.25514,40.84424,'Piazza Bovio','s'],
 namunicipio:[14.25277,40.83961,'Piazza Municipio','n'],
 nacastelnuovo:[14.25373,40.83832,'Maschio Angioino','e'],
 natrieste:[14.24893,40.83714,'Piazza Trieste e Trento','w'],
 naplebiscito:[14.24857,40.83586,'Piazza del Plebiscito','s'],
 nacapodimonte:[14.25035,40.86740,'Capodimonte','n'],         // la reggia
 namuseo:[14.25115,40.85361,'Museo','n'],
 nagaribaldi:[14.26881,40.85197,'Piazza Garibaldi','e'],
 /* Pietrogrado 1917 (sulla pianta di Suvorin, 1916–17) */
 pgzimny:[30.31519,59.94046,"Palazzo d'Inverno",'n'],
 pgpiazza:[30.31565,59.93904,'Piazza del Palazzo','s'],
 pgstato:[30.31726,59.93807,'Stato maggiore','s'],         // l'arco sulla Bol'šaja Morskaja
 pgammir:[30.30879,59.93799,'Ammiragliato','w'],
 pgpp:[30.31642,59.95020,'Fortezza di Pietro e Paolo','n'],
 pgtrubeckoj:[30.31370,59.94930,'Bastione Trubeckoj','w'],  // la prigione nel bastione sud-ovest della fortezza
 pgkronverk:[30.31300,59.95400,'Arsenale del Kronverk','n'],
 pgsmolnyj:[30.39653,59.94595,"Smol'nyj",'e'],              // l'Istituto, sede del Soviet e del Comitato militare rivoluzionario
 pgtauride:[30.37593,59.94794,'Palazzo di Tauride','n'],
 pgfinl:[30.35607,59.95632,'Stazione di Finlandia','n'],
 pgznam:[30.36140,59.93100,'Piazza Znamenskaja','s'],       // oggi piazza Vosstanija
 pgnikvok:[30.36232,59.92936,'Stazione Nikolaevskij','e'], // oggi stazione di Mosca
 pglitmost:[30.34970,59.95200,'Ponte Litejnyj','e'],
 pgtroickij:[30.32700,59.94800,'Ponte Troickij','w'],
 pgdvormost:[30.30880,59.94200,'Ponte del Palazzo','w'],    // aperto al traffico nel dicembre 1916
 pgnikmost:[30.28950,59.93530,'Ponte Nikolaevskij','s'],   // oggi ponte Blagoveščenskij
 pgarsenale:[30.34900,59.94870,'Arsenale e Tribunale','e'], // Litejnyj, all'incrocio con la Špalernaja
 pgkresty:[30.36434,59.95388,'Kresty','e'],
 pgkiroch:[30.37050,59.94340,'Caserme della Kiročnaja','s'], // Kiročnaja 37: Volynskij, Preobraženskij, Litovskij
 pgkonjus:[30.32600,59.94160,'Scuderie imperiali','n'],      // piazza Konjušennaja 1, la 4ª compagnia del Pavlovskij
 pggoroch:[30.31100,59.93620,'Gorochovaja 2','e'],           // il governatorato della città (gradonačal'stvo)
 pgnevsad:[30.33500,59.93423,'Nevskij e Sadovaja','s'],
 pgkazan:[30.32464,59.93446,'Cattedrale di Kazan','s'],
 pgmarte:[30.33147,59.94353,'Campo di Marte','s'],
 pgvyborg:[30.34500,59.96550,'Lato di Vyborg','n'],
 pglitovskij:[30.29250,59.92480,'Castello lituano','w'],     // la prigione sul canale Krjukov, bruciata il 27 febbraio
 pgmariinskij:[30.30984,59.93070,'Palazzo Mariinskij','s'],
 pgbanca:[30.32470,59.93060,'Banca di Stato','e'],          // Sadovaja 21, sul canale Ekaterininskij
 pgtelefono:[30.31510,59.93414,'Centrale telefonica','e'],  // Bol'šaja Morskaja 22 (sulla pianta: «Телеф. ст.»)
 pgposta:[30.30078,59.93243,'Posta centrale','s'],          // Počtamtskaja 9
 pgbaltico:[30.29872,59.90682,'Stazione Baltica','w'],
 pgvarsavia:[30.30800,59.90700,'Stazione di Varsavia','e'],
 pgrabput:[30.38270,59.94450,'Kavalergardskaja 40','e'],    // tipografia del «Rabočij put'»: posizione indicativa sulla via
 /* Barcellona 1936 (sulla pianta dell'Army Map Service del 1943) */
 bcbruc:[2.11000,41.38620,'Caserma del Bruc','s'],            // Pedralbes, fanteria Badajoz; «Barracks» sulla pianta
 bctarr:[2.14500,41.38000,'Caserme di carrer Tarragona','w'], // cavalleria Montesa e comando della brigata (Burriel)
 bclepant:[2.16950,41.40920,'Caserma di Lepant','e'],         // cavalleria Santiago; «Barracks» sulla pianta, indicativa
 bcsandreu:[2.19000,41.44380,'Caserme di Sant Andreu','w'],   // 7º artiglieria leggera, parco d'artiglieria e armeria
 bcdocks:[2.19120,41.38950,'Caserma dei Docks','e'],          // artiglieria da montagna, all'inizio dell'avinguda Icària
 bcespanya:[2.14920,41.37510,"Plaça d'Espanya",'w'],
 bcuniv:[2.16450,41.38580,'Plaça de la Universitat','w'],
 bccat:[2.17008,41.38687,'Plaça de Catalunya','s'],
 bccolon:[2.16980,41.38800,'Hotel Colón','n'],                // all'angolo con il passeig de Gràcia (oggi rifatto)
 bctelef:[2.17152,41.38730,'Telefónica','e'],                 // l'edificio del 1926–28, all'angolo del Portal de l'Àngel
 bccinc:[2.15953,41.39628,"Cinc d'Oros",'n'],                 // la Diagonal sul passeig de Gràcia
 bccarmel:[2.16330,41.39724,'Carmelitani','e'],               // convento sulla Diagonal all'angolo con Llúria
 bcbrecha:[2.16750,41.37515,'Brecha de Sant Pau','s'],        // il Paral·lel sulla ronda de Sant Pau
 bcarc:[2.17530,41.37845,"Arc del Teatre",'w'],               // posto di comando del comitato di difesa della CNT
 bcdrass:[2.17643,41.37550,'Drassanes','w'],
 bcdepmil:[2.17830,41.37640,'Dependencias Militares','e'],    // il governo militare, sul passeig de Colom
 bccapit:[2.17985,41.37905,'Capitanía','s'],                  // passeig de Colom 14, accanto alla Mercè
 bcpalau:[2.18401,41.38258,'Pla de Palau','e'],               // consiglieria degli Interni della Generalitat
 bcgen:[2.17660,41.38300,'Generalitat','n'],
 bccomiss:[2.17700,41.38530,'Commissariato','e'],             // via Laietana 43, comisaría general de orden público
 bcurq:[2.17317,41.38924,"Plaça d'Urquinaona",'e'],
 bcritz:[2.17227,41.39117,'Hotel Ritz','n'],
 bcradio:[2.17060,41.38960,'Radio Barcelona','w'],            // carrer de Casp 12: posizione indicativa sulla via
 bcarctri:[2.18064,41.39104,'Arc de Triomf','e'],
 /* Dublino 1916 (OSM; sulla pianta dell'Ordnance Survey del 1906–08) */
 dugpo:[-6.26105,53.34928,'GPO','w'],                       // General Post Office, Sackville Street (O'Connell Street)
 dulib:[-6.25535,53.34846,'Liberty Hall','e'],               // sede dell'ITGWU e della Citizen Army (l'edificio di oggi è del 1965, sullo stesso sito)
 dufour:[-6.27376,53.34612,'Four Courts','s'],
 dujacob:[-6.26724,53.33839,"Jacob's",'w'],                 // la fabbrica di biscotti di Bishop Street (oggi Archivio nazionale)
 dubolands:[-6.24145,53.33964,"Boland's",'n'],               // il panificio di Grand Canal Street (lapide), accanto al mulino
 dusdu:[-6.29558,53.34012,'South Dublin Union','s'],         // l'ospizio, oggi St James's Hospital
 dustephen:[-6.25902,53.33805,"St Stephen's Green",'s'],
 dusurg:[-6.26270,53.33916,'College of Surgeons','w'],
 dushel:[-6.25560,53.33890,'Shelbourne','e'],                // l'albergo sul lato nord del parco: posizione indicativa
 ducityhall:[-6.26717,53.34384,'City Hall','n'],
 ducastle:[-6.26700,53.34266,'Castello','s'],
 dumend:[-6.28199,53.34594,'Mendicity','n'],                 // Mendicity Institution, Usher's Island
 dumag:[-6.31619,53.34863,'Magazine Fort','n'],              // Phoenix Park
 dutrinity:[-6.25443,53.34371,'Trinity College','s'],
 dukilm:[-6.30957,53.34169,'Kilmainham','s'],                // il carcere
 durotunda:[-6.26347,53.35297,'Rotonda','e'],
 ducustom:[-6.25317,53.34868,'Custom House','e'],
 dumsb:[-6.24030,53.33742,'Mount Street Bridge','e'],
 duclan:[-6.24075,53.33780,'Clanwilliam House','n'],         // all'angolo con Clanwilliam Place, sul lato della città
 dunorth25:[-6.23813,53.33614,'25 Northumberland Road','s'], // all'angolo con Haddington Road
 dukings:[-6.29406,53.34644,'Kingsbridge','s'],              // la stazione, oggi Heuston
 duroyalb:[-6.28668,53.34886,'Royal Barracks','n'],          // oggi Collins Barracks
 dunks:[-6.27427,53.35043,'North King Street','n'],          // all'incrocio con Church Street
 dumoore:[-6.26262,53.35040,'16 Moore Street','e'],          // vicino a Henry Place: posizione indicativa sulla via
 dumetro:[-6.26080,53.34880,'Metropole','e'],                // l'albergo accanto al GPO, distrutto: posizione indicativa
 /* Berlino 1919 (OSM; sulla pianta di Straube del 1910) */
 b19vorw:[13.39330,52.49990,'Vorwärts','e'],                // Lindenstraße 3, sulla pianta di Straube
 b19mosse:[13.39590,52.50859,'Mosse','n'],                  // Mossehaus, Schützenstraße 25–32, rifatto nel 1921–23
 b19dragoner:[13.38845,52.49476,'Caserma dei dragoni','w'], // Garde-Dragoner-Kaserne, Mehringdamm 20–28
 b19belle:[13.39178,52.49890,'Belle-Alliance-Platz','w'],    // oggi Mehringplatz
 b19polizei:[13.41560,52.51900,'Polizeipräsidium','e'],     // la «Rote Burg», demolita; sul sito oggi l'Alexa
 b19marstall:[13.40393,52.51630,'Marstall','s'],            // il nuovo Marstall, sede della Volksmarinedivision
 b19telegraf:[13.39459,52.52429,'Haupttelegrafenamt','n'],  // Oranienburger Straße 73–76
 b19druck:[13.40184,52.50804,'Reichsdruckerei','e'],        // Oranienstraße: oggi Bundesdruckerei, sullo stesso isolato
 b19eden:[13.34059,52.50562,'Eden-Hotel','s'],              // Kurfürstendamm 246/247, oggi Olof-Palme-Platz
 b19canale:[13.34336,52.50893,'Landwehrkanal','n'],         // il monumento a Rosa Luxemburg, presso il ponte Lichtenstein
 b19tiergarten:[13.35400,52.51400,'Tiergarten','n'],
 b19reichstag:[13.37610,52.51865,'Reichstag','n'],
 /* Varsavia 1944 */
 cvarsavia:[21.01200,52.23000,'Varsavia','e'],
 wawrynek:[21.01217,52.24980,'Città vecchia','n'],          // Rynek Starego Miasta (ricostruito dopo il 1945 sul disegno di prima)
 wawzamek:[21.01528,52.24790,'Castello','e'],               // Zamek Królewski
 wawzamkowy:[21.01377,52.24815,'Plac Zamkowy','s'],
 wawkras:[21.00384,52.24926,'Plac Krasińskich','n'],        // palazzo Krasiński
 wawwlaz:[21.00616,52.24868,'Tombino','sw'],                // ingresso del canale all'angolo di Długa e Miodowa (oggi il monumento all'insurrezione)
 wawdanil:[21.00638,52.24445,'Daniłowiczowska','e'],        // ingresso secondario dei canali, all'incrocio con Bielańska
 wawwarecka:[21.01813,52.23557,'Warecka','e'],              // uscita dei canali, vicino a Nowy Świat
 wawbank:[21.00625,52.24474,'Banca di Polonia','w'],        // ridotta di Bielańska 10 (rudere conservato)
 wawbankowy:[21.00305,52.24305,'Plac Bankowy','w'],
 wawteatr:[21.01043,52.24348,'Teatro Grande','s'],          // e municipio in plac Teatralny
 wawraczyn:[21.00830,52.24996,'Palazzo Raczyński','n'],     // Długa 7, ospedale degli insorti
 wawjacek:[21.00941,52.25140,'San Giacinto','n'],           // chiesa dei domenicani in Freta, ospedale
 wawkilin:[21.00938,52.24924,'Kilińskiego','e'],            // il carro esploso del 13 agosto, incrocio con Podwale
 wawsimons:[21.00420,52.24880,'Pasaż Simonsa','w'],         // Długa 50 / Nalewki: oggi il palazzo della Corte suprema, posizione indicativa
 wawmirow:[20.99853,52.23874,'Hale Mirowskie','w'],
 wawsaski:[21.00850,52.24071,'Giardino Sassone','s'],
 wawgdanski:[20.99419,52.25806,'Stazione di Danzica','w'],  // Dworzec Gdański
 wawcytad:[20.99983,52.26448,'Cittadella','e'],
 wawzolib:[20.98543,52.26877,'Żoliborz','n'],               // plac Wilsona
 wawwola:[20.97273,52.23505,'Wola','s'],                    // Wolska all'incrocio con Młynarska
 wawgesia:[20.98517,52.24625,'Gęsiówka','w'],               // campo di Gęsia (oggi Anielewicza), tra Okopowa e Zamenhofa: posizione indicativa
 wawzielen:[20.97579,52.20884,'Zieleniak','w'],             // mercato di Grójecka, a Ochota
 wawpast:[21.00631,52.23630,'PAST','w'],                    // centrale telefonica di Zielna 37
 wawprud:[21.01231,52.23566,'Prudential','e'],              // plac Napoleona, oggi plac Powstańców Warszawy
 wawelektr:[21.02783,52.24077,'Centrale elettrica','e'],    // Powiśle
 wawkierb:[21.02098,52.24884,'Ponte Kierbedź','n'],         // sui piloni del ponte del 1864 corre oggi il ponte Śląsko-Dąbrowski
 wawponiat:[21.04078,52.23588,'Ponte Poniatowski','s'],
 wawczern:[21.04109,52.23084,'Czerniaków','e'],             // Wilanowska all'incrocio con Solec
 wawmokot:[21.02303,52.20526,'Mokotów','s'],                // Puławska all'incrocio con Dworkowa
 wawpraga:[21.03800,52.25200,'Praga','e'],
 wawszucha:[21.02365,52.21762,'Aleja Szucha','e'],          // comando della polizia di sicurezza
 /* Epilogo: le piazze, per la tavola da Lisbona a Pechino */
 clisbona:[-9.14050,38.71210,'Lisbona','s'],                // Largo do Carmo
 cbucarest:[26.09680,44.43960,'Bucarest','e'],              // piața Revoluției, già piazza del Palazzo, davanti al Comitato centrale
 ckiev:[30.52340,50.45010,'Kiev','n'],                      // Majdan Nezaležnosti
 ccairo:[31.23570,30.04440,'Il Cairo','s'],                 // midan Tahrir
 cpechino:[116.39750,39.90420,'Pechino','w'],               // piazza Tiananmen
} satisfies Record<string, Place>;

/* Anni in cui il luogo esisteva (o portava quel nome), per il controllo degli anacronismi di pave check.
   Si dà solo per i luoghi nati o scomparsi nel periodo dell'atlante; 2100 = esiste ancora. */
export const SPAN: Partial<Record<keyof typeof PLACES, readonly [since: number, until: number]>> = {
 cdepr:[1719,1848],        // posto di guardia del Palais-Royal, distrutto il 24 febbraio 1848
 tuil:[1564,1871],         // palazzo delle Tuileries, incendiato nel maggio 1871
 manege:[1720,1803],       // Salle du Manège, sede delle assemblee 1789–98, demolita nel 1803–04
 qorsay:[1853,2100],       // ministero degli Esteri al quai d'Orsay
 capucines:[1820,1853],    // ministero degli Esteri sul boulevard des Capucines
 bourse:[1826,2100],       // palazzo Brongniart
 lepeletier:[1790,1795],   // le sezioni di Parigi
 meurice:[1835,2100],
 majestic:[1908,2100],
 orsay:[1840,1871],        // palazzo d'Orsay (Corte dei conti), incendiato nel 1871
 pref:[1871,2100],         // prefettura di polizia nella caserma della Cité
 odeon:[1782,2100],
 pantheon:[1790,2100],
 denfert:[1879,2100],      // il nome
 mparn:[1840,2100],
 porl:[1845,2100],         // porte della cinta di Thiers
 pital:[1845,2100],
 charlety:[1939,2100],
 trone:[1787,1860],        // barriera del muro dei Fermiers généraux
 transnonain:[1300,1851],  // poi rue Beaubourg
 arts:[1798,2100],         // Conservatoire des arts et métiers a Saint-Martin-des-Champs
 cde:[1811,1879],          // place du Château-d'Eau, poi place de la République
 prince:[1854,2100],       // caserma costruita nel 1854–57
 napoleon:[1853,2100],
 murfed:[1871,2100],
 haxo:[1864,2100],
 mtvalerien:[1841,2100],
 jacobins:[1789,1794],
 grandcerf:[1825,2100],
 bfriedhof:[1848,2100],
 wnordbahn:[1838,2100],
 migenio:[1700,1868],      // palazzo del Genio militare, demolito per la Ca' de Sass
 mimartinitt:[1772,1932],  // i Martinitt a San Pietro in Gessate
 miporientale:[1827,2100],
 mipcomasina:[1826,2100],
 nastadio:[1929,2100],     // campo sportivo del Littorio, poi stadio Collana
 pgdvormost:[1916,2100],   // ponte del Palazzo, aperto al traffico nel dicembre 1916
};
