# Controllo visivo delle tavole sopra le piante d'epoca

Ogni tavola è stata fotografata con la pianta d'epoca accesa (`uv run pave shots prova.html?m=ID --plan`), a vista
intera e ingrandita sui punti delicati. Si guarda se palazzi, piazze, ponti, mura e frecce cadono dove la pianta
li disegna. Errore medio delle piante: Verniquet circa 2 m, Girard–Goujon–Andriveau circa 12 m, Logerot circa 18 m,
Guldenstein (Vienna) circa 14 m, SDUK (Milano) circa 12 m, Selter (Berlino, solo punti a mano) circa 21 m lasciandone
fuori uno (vedi `geo/gcp/*.json`); le ortofoto IGN e la carta di Cassini sono già georeferenziate dall'IGN.

Per Berlino, Vienna e Milano il controllo è elemento per elemento: `uv run pave shots prova.html?m=ID --plan --items`
fa uno zoom su ogni numero della chiave sopra la pianta e li mette in un foglio (`shots/items-ID-….jpg`).

| Tavola  | Pianta           | Esito                                                                                                                                                                                                                                                                                                                                                                         |
| ------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| m0      | Goujon 1830      | Allineata: muro dei Fermiers généraux e Senna coincidono; la cinta di Thiers è oltre la pianta.                                                                                                                                                                                                                                                                               |
| m1789   | Verniquet        | Allineata: Invalides, Champ de Mars, Palais-Royal, Bastiglia.                                                                                                                                                                                                                                                                                                                 |
| m1789o  | Cassini          | Allineata alla scala regionale: strada di Sèvres, reggia, Menus-Plaisirs.                                                                                                                                                                                                                                                                                                     |
| m1792   | Verniquet        | **Corretta**: il palazzo delle Tuileries era circa 60 m troppo a est (vedi sotto).                                                                                                                                                                                                                                                                                            |
| d1792   | Verniquet        | **Corretta** come m1792; ora palazzo, cortili, muri e Manège coincidono con la pianta.                                                                                                                                                                                                                                                                                        |
| m1793   | Verniquet        | Allineata: Évêché, Hôtel de Ville, Tuileries, percorsi dai sobborghi.                                                                                                                                                                                                                                                                                                         |
| m1793s  | Verniquet        | Allineata: club dei Giacobini in rue Saint-Honoré, Pont-Neuf.                                                                                                                                                                                                                                                                                                                 |
| m1794   | Verniquet        | Allineata; le due frecce dell'accerchiamento del 4 pratile sono schematiche (eccezione motivata).                                                                                                                                                                                                                                                                             |
| m1795   | Verniquet        | **Corretta**: zona della Convenzione e cannone del Carrousel spostati con le Tuileries. Saint-Roch e Pont-Royal allineati.                                                                                                                                                                                                                                                    |
| m1827   | Goujon 1830      | Allineata: rue Saint-Denis, Saint-Leu, passage du Grand-Cerf.                                                                                                                                                                                                                                                                                                                 |
| m1830   | Goujon 1830      | Allineata, anche nel tema scuro e a zoom alto.                                                                                                                                                                                                                                                                                                                                |
| m1848f  | Goujon 1830      | Allineata: ministero degli Esteri sul boulevard des Capucines, Château-d'Eau del Palais-Royal.                                                                                                                                                                                                                                                                                |
| m1848g  | Goujon 1830      | Allineata; una barricata spostata sulla via (pave check).                                                                                                                                                                                                                                                                                                                     |
| d1848   | Goujon 1830      | Allineata: imbocchi delle vie del Faubourg Saint-Antoine sulla Bastiglia.                                                                                                                                                                                                                                                                                                     |
| m1851   | Goujon 1830      | Allineata; i nuovi assi di Haussmann tagliano la città del 1830 dove devono.                                                                                                                                                                                                                                                                                                  |
| m1871a  | Logerot 1871     | Allineata: Montmartre, Belleville, Buttes-Chaumont; scarti di qualche decina di metri a zoom massimo.                                                                                                                                                                                                                                                                         |
| m1871b  | Logerot 1871     | Allineata; quattro barricate spostate sulle vie (pave check).                                                                                                                                                                                                                                                                                                                 |
| m1934   | Ortofoto 1950–65 | Allineata: ponte della Concorde, Palais-Bourbon, rue de Bourgogne.                                                                                                                                                                                                                                                                                                            |
| m1944   | Ortofoto 1950–65 | Allineata; sette barricate spostate sulle vie (pave check).                                                                                                                                                                                                                                                                                                                   |
| m1968   | Ortofoto 1950–65 | Allineata: Sorbona, Odéon, Borsa, stadio Charléty.                                                                                                                                                                                                                                                                                                                            |
| d1968   | Ortofoto 1950–65 | Allineata; la terza freccia del governo ora segue rue d'Ulm e rue Gay-Lussac.                                                                                                                                                                                                                                                                                                 |
| mberlin | Selter 1846      | **Fondo rifatto** dalla pianta (vedi sotto). Allineati Schloss, Schlossplatz, Zeughaus, Königstraße fino ad Alexanderplatz, Breite Straße, Friedrichstraße, Gendarmenmarkt, Brandenburger Tor. Nuove voci: Sing-Akademie (oggi Maxim Gorki Theater, segnata sulla pianta), zona del 16 ottobre sul tracciato del canale di Luisenstadt, già disegnato come progetto nel 1846. |
| mwien   | Guldenstein 1832 | **Fondo rifatto** (vedi sotto). Allineati Burgtor, Hofburg, Am Hof, Landhaus, Stephansdom, Università, Zeughaus, Jägerzeile e Praterstern; la Taborbrücke cade su «Am Tabor».                                                                                                                                                                                                 |
| dwien   | Guldenstein 1832 | Nuova (città interna). Allineati Landhaus, Am Hof, Santo Stefano e Hofburg; spostati dentro gli edifici della pianta lo Zeughaus imperiale (circa 45 m a nord), la Winterreitschule (sull'ala tra Michaelerplatz e Josefsplatz) e l'Aula (sul corpo giallo dell'università, accanto alla chiesa dei Gesuiti).                                                                 |
| mmilano | SDUK 1832        | **Corretta** (vedi sotto). Allineati Duomo, San Babila, Palazzo del Governo, Broletto, casa Taverna, Genio e Comando militare, porte; le frecce seguono le vie della pianta.                                                                                                                                                                                                  |
| dmilano | SDUK 1832        | Allineata: Porta Tosa, San Pietro in Gessate (Martinitt), borgo della Fontana, bastione.                                                                                                                                                                                                                                                                                      |
| mnapoli | War Office 1943  | **Nuova**, fondo ricalcato dalla stessa pianta (vedi sotto). Ingranditi uno per uno tutti i numeri: Università, piazza Municipio, Santa Teresa degli Scalzi, Materdei, ponte della Sanità, Porta Capuana, piazza Mazzini, piazza Trieste e Trento, Capodimonte; le frecce della ritirata tedesca sono solo direzioni.                                                         |
| dnapoli | War Office 1943  | **Nuova** (il Vomero). Allineati Castel Sant'Elmo, Villa Floridiana, campo sportivo del Littorio, liceo Sannazaro; la masseria Pagliarone è indicativa (lapide in via Belvedere).                                                                                                                                                                                             |

## Le Tuileries

Il palazzo, bruciato nel 1871 e demolito nel 1883, era stato ricostruito nella prima versione dell'atlante dai padiglioni superstiti e
dall'asse del giardino. Sopra la pianta di Verniquet risultava spostato di circa 60 m verso est e un po' più corto.
Una similitudine (scala 1,073, rotazione −0,22°) che porta i padiglioni di Flore e di Marsan sulla pianta ha
spostato insieme il tracciato `TUIL` (`web/src/data/tracks.ts`), i muri dei cortili, la zona degli svizzeri, i
cannoni, lo scontro e le frecce dentro il complesso in d1792, m1792 e m1795; il luogo `tuil` va al padiglione
dell'Orologio. Le frecce che attraversano il giardino partono ora dalla facciata ovest corretta.

## Berlino: il fondo dalla pianta di Selter

Il fondo del 1848 era la città di OSM meno due vie: il centro ridisegnato dopo il 1945 (Fischerinsel, Alexanderplatz,
Spittelmarkt) era anacronistico. Ora gli isolati vengono dalla pianta di J. C. Selter (1846), raddrizzata con undici
punti a mano (porte della cinta daziaria, chiese, ponte dell'Oberbaum; errore circa 21 m lasciandone fuori uno) e
classificata per colore (`pave hist berlin`): Selter tinge gli isolati per quartiere e lascia vie, piazze e acqua
del colore della carta; nei campi fuori città restano solo le case. Il confronto con la pianta (`shots/plans/`) è
stretto anche nella Dorotheenstadt e nella Friedrichstadt. Limiti dichiarati: mancano i canali interrati dopo il
1848 (Königsgraben, Grüner Graben) e il muro daziario; il cartiglio in alto a destra della pianta copre un angolo
senza isolati.

## Vienna: bastioni, spalti e la Burg

La cinta bastionata e i rivellini vengono dal livello comunale «Stadtbefestigung 16.–19. Jh.» (Stadt Wien, CC BY 4.0),
che combacia con la pianta di Guldenstein per rivellini, controscarpa e porte: è anche un controllo indipendente della
georeferenziazione. Il livello comunale mescola le epoche: davanti alla Burg disegna il fronte di prima del 1809,
quando i francesi fecero saltare la Burgbastei. Il fronte del 1817–24, con il nuovo Burgtor (OSM) e i due giardini, è
ricostruito dal Volksgarten e dal Burggarten. Gli spalti sono il verde della pianta (`pave hist vienna`); la Holzstätte
della Rossau è un'area aperta tracciata a mano. Limiti: gli edifici sui bastioni (Albertina, palazzo Coburg, case
della Mölkerbastei) non sono disegnati; il Linienwall segue il Gürtel ed è indicativo; il Danubio è quello di oggi, non
i rami di prima della regolazione del 1870–75.

## Milano: il muro della piazza d'armi e la piazza del Duomo

Sopra la pianta della SDUK le mura ricavate dai viali dei Bastioni coincidono a nord, a est e a sud (entro una
ventina di metri), e così la cerchia del Naviglio. A nord-ovest no: la spezzata da porta Vercellina all'Arco della
Pace tagliava a metà la fascia di orti e canali fuori dal muro, scostandosi fino a 300 m al Portello. Il muro del 1832
chiudeva la piazza d'armi con una rientranza al Portello, il varco dell'Arco della Pace (in costruzione) e un dente
vicino all'Arena: ora è ricalcato sulla pianta (`MI_NW` in `build.py`). Per ricalcarlo la georeferenziazione ha avuto
bisogno di tre punti fissi (Arena, Arco della Pace, cappella del Lazzaretto): la piazza d'armi è il parco Sempione di
oggi e non dà finestre di confronto, e senza punti fissi la pianta raddrizzata scivolava di 30–50 m verso sud.

Dentro il muro la spianata e i viali del Foro erano vuoti: gli isolati di corso Sempione, della Triennale e del Foro
Buonaparte (dopo il 1880) sono tolti. Piazza del Duomo, che OSM tratta come area pedonale e il fondo riempiva come un
isolato unico, ha ora la forma di prima di Mengoni: un quarto di quella di oggi, chiusa dal Coperto dei Figini, dal
Rebecchino e dagli isolati verso la Dogana e la corsia del Duomo (`geo/hist/milano.toml`). Nella pianta la Rotonda
della Besana (il Foppone) è disegnata una settantina di metri più a ovest rispetto alle mura: non è usata come punto.

## Napoli 1943

La pianta del War Office (G.S.G.S. 4380, 2ª edizione, 1943, 1:10.000) è della Princeton University Library. Raddrizzata
da tre punti a mano (Museo archeologico, centro della stella di Sant'Elmo, Castel Nuovo) e poi dal confronto con gli
isolati di oggi: 76 punti, errore medio 13 m. Nel rione Carità, sventrato e ricostruito negli anni
Trenta, la pianta e gli isolati di oggi non coincidono: le tavole seguono la pianta. Gli edifici sono ricalcati per colore (nero pieno),
il mare per il celeste; via le scritte delle vie, i tratteggi delle colline e cinque scritte grandi tolte a mano
(`geo/hist/napoli.toml`). Il Castel Sant'Elmo e il campo sportivo, disegnati sulla pianta solo a contorno, vengono da
OpenStreetMap: la stella del forte e il campo non sono cambiati.
