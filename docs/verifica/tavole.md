# Controllo visivo delle tavole sopra le piante d'epoca

Ogni tavola è stata fotografata con la pianta d'epoca accesa (`uv run pave shots prova.html?m=ID --plan`), a vista
intera e ingrandita sui punti delicati. Si guarda se palazzi, piazze, ponti, mura e frecce cadono dove la pianta
li disegna. Errore medio delle piante: Verniquet circa 2 m, Girard–Goujon–Andriveau circa 12 m, Logerot circa 18 m
(vedi `geo/gcp/*.json`); le ortofoto IGN e la carta di Cassini sono già georeferenziate dall'IGN.

| Tavola         | Pianta           | Esito                                                                                                                      |
| -------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| m0             | Goujon 1830      | Allineata: muro dei Fermiers généraux e Senna coincidono; la cinta di Thiers è oltre la pianta.                            |
| m1789          | Verniquet        | Allineata: Invalides, Champ de Mars, Palais-Royal, Bastiglia.                                                              |
| m1789o         | Cassini          | Allineata alla scala regionale: strada di Sèvres, reggia, Menus-Plaisirs.                                                  |
| m1792          | Verniquet        | **Corretta**: il palazzo delle Tuileries era circa 60 m troppo a est (vedi sotto).                                         |
| d1792          | Verniquet        | **Corretta** come m1792; ora palazzo, cortili, muri e Manège coincidono con la pianta.                                     |
| m1793          | Verniquet        | Allineata: Évêché, Hôtel de Ville, Tuileries, percorsi dai sobborghi.                                                      |
| m1793s         | Verniquet        | Allineata: club dei Giacobini in rue Saint-Honoré, Pont-Neuf.                                                              |
| m1794          | Verniquet        | Allineata; le due frecce dell'accerchiamento del 4 pratile sono schematiche (eccezione motivata).                          |
| m1795          | Verniquet        | **Corretta**: zona della Convenzione e cannone del Carrousel spostati con le Tuileries. Saint-Roch e Pont-Royal allineati. |
| m1827          | Goujon 1830      | Allineata: rue Saint-Denis, Saint-Leu, passage du Grand-Cerf.                                                              |
| m1830          | Goujon 1830      | Allineata, anche nel tema scuro e a zoom alto.                                                                             |
| m1848f         | Goujon 1830      | Allineata: ministero degli Esteri sul boulevard des Capucines, Château-d'Eau del Palais-Royal.                             |
| m1848g         | Goujon 1830      | Allineata; una barricata spostata sulla via (pave check).                                                                  |
| d1848          | Goujon 1830      | Allineata: imbocchi delle vie del Faubourg Saint-Antoine sulla Bastiglia.                                                  |
| m1851          | Goujon 1830      | Allineata; i nuovi assi di Haussmann tagliano la città del 1830 dove devono.                                               |
| m1871a         | Logerot 1871     | Allineata: Montmartre, Belleville, Buttes-Chaumont; scarti di qualche decina di metri a zoom massimo.                      |
| m1871b         | Logerot 1871     | Allineata; quattro barricate spostate sulle vie (pave check).                                                              |
| m1934          | Ortofoto 1950–65 | Allineata: ponte della Concorde, Palais-Bourbon, rue de Bourgogne.                                                         |
| m1944          | Ortofoto 1950–65 | Allineata; sette barricate spostate sulle vie (pave check).                                                                |
| m1968          | Ortofoto 1950–65 | Allineata: Sorbona, Odéon, Borsa, stadio Charléty.                                                                         |
| d1968          | Ortofoto 1950–65 | Allineata; la terza freccia del governo ora segue rue d'Ulm e rue Gay-Lussac.                                              |
| mberlin, mwien | –                | Nessuna pianta d'epoca: restano controllate sul Plan IGN e su OSM (`debug.html`).                                          |

## Le Tuileries

Il palazzo, bruciato nel 1871 e demolito nel 1883, era stato ricostruito nella wave 1 dai padiglioni superstiti e
dall'asse del giardino. Sopra la pianta di Verniquet risultava spostato di circa 60 m verso est e un po' più corto.
Una similitudine (scala 1,073, rotazione −0,22°) che porta i padiglioni di Flore e di Marsan sulla pianta ha
spostato insieme il tracciato `TUIL` (`web/src/data/tracks.ts`), i muri dei cortili, la zona degli svizzeri, i
cannoni, lo scontro e le frecce dentro il complesso in d1792, m1792 e m1795; il luogo `tuil` va al padiglione
dell'Orologio. Le frecce che attraversano il giardino partono ora dalla facciata ovest corretta.
