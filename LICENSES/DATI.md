# Dati cartografici, immagini e codice

Questo file dice da dove viene ogni componente pubblicato nel sito (sorgente in `web/`, build in `dist/`), con quale licenza, e
quali attribuzioni vanno mantenute. L'elenco delle immagini è in [IMMAGINI.md](IMMAGINI.md).

## Fondi delle tavole (`web/public/data/base/*.json`)

I fondi sono basi di dati derivate: isolati, acque, vie e mura proiettati, ritagliati e
semplificati da `pave build` (`src/pave/geo/build.py`). Sono quindi rilasciati con la stessa licenza delle fonti,
la **Open Database License 1.0** (https://opendatacommons.org/licenses/odbl/1-0/), e il loro
contenuto con la Database Contents License 1.0.

| Strato                                                                                                        | Fonte                                          | Licenza   | Attribuzione                                                |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | --------- | ----------------------------------------------------------- |
| Isolati, vie e acque del 1791 (da Verniquet), Bastiglia, mura dei Fermiers généraux                           | ALPAGE, «Données SIG»                          | ODbL 1.0  | © ALPAGE: P. Rouet, L. Hermenault; mura: A.-L. Bethe et al. |
| Isolati e acque del catasto Vasserot (1810–1836), vie del 1830                                                | ALPAGE, Vasserot 1 e 2                         | ODbL 1.0  | © ALPAGE: P. Rouet; A.-L. Bethe                             |
| Isolati, acque, parchi, ferrovie e vie di Parigi (1871–1968), Senna fuori Parigi, Versailles, Berlino, Vienna | OpenStreetMap, estratti BBBike                 | ODbL 1.0  | © OpenStreetMap contributors                                |
| Cinta di Thiers                                                                                               | ricostruita dai boulevards des Maréchaux (OSM) | ODbL 1.0  | © OpenStreetMap contributors                                |
| Milano 1848: isolati, vie, acque; mura spagnole e Naviglio interno ricostruiti dalle vie                      | OpenStreetMap, estratto Overpass               | ODbL 1.0  | © OpenStreetMap contributors                                |
| Vienna 1848: bastioni, cortine e rivellini                                                                    | Stadt Wien, «Stadtbefestigung 16.–19. Jh.»     | CC BY 4.0 | Stadt Wien – data.wien.gv.at                                |
| Napoli 1943: parchi, nomi delle vie; contorni del Castel Sant'Elmo e del campo sportivo                       | OpenStreetMap, estratto Overpass               | ODbL 1.0  | © OpenStreetMap contributors                                |
| Pietrogrado 1917: isolati, vie, acque, parchi; senza le vie e i ponti aperti dopo il 1917                     | OpenStreetMap, estratto Overpass               | ODbL 1.0  | © OpenStreetMap contributors                                |
| Barcellona 1936: isolati, vie, costa, parchi; senza le vie aperte dopo il 1936                                | OpenStreetMap, estratto Overpass               | ODbL 1.0  | © OpenStreetMap contributors                                |
| Varsavia 1944: isolati, vie, acque, parchi; senza le vie aperte dopo il 1944                                  | OpenStreetMap, estratto Overpass               | ODbL 1.0  | © OpenStreetMap contributors                                |
| Dublino 1916: isolati, vie, acque, parchi; senza i ponti e le vie aperti dopo il 1916                         | OpenStreetMap, estratto Overpass               | ODbL 1.0  | © OpenStreetMap contributors                                |
| Berlino 1919: isolati e acque fuori dalla pianta di Straube; nomi delle vie                                   | OpenStreetMap, estratti BBBike                 | ODbL 1.0  | © OpenStreetMap contributors                                |

Alcuni strati vengono dalle piante d'epoca georeferenziate (qui sotto), ricalcati da `pave hist`
(`src/pave/geo/hist.py`) in `geo/hist/<città>.geojson`: gli isolati di Berlino dalla pianta di Selter (1846), gli
spalti di Vienna dalla pianta di Guldenstein (1832), la piazza d'armi e la piazza del Duomo di Milano dalla pianta
della SDUK (1832), gli edifici e il mare di Napoli dalla pianta del War Office (1943), la città costruita e il mare di Barcellona
dalla pianta dell'Army Map Service (1943), la città costruita di Varsavia dalla pianta britannica del settembre 1944, la città costruita di Dublino dalla pianta dell'Ordnance Survey (1906–08, riveduta nel 1931), gli isolati e le acque di Berlino nel 1919 dalla pianta di Straube (1910). Le piante sono in pubblico dominio; le aree tracciate a mano, con il motivo, stanno in
`geo/hist/<città>.toml`. Il livello delle fortificazioni di Vienna (WFS `ogdwien:STADTBEFESTIGOGD`) è dell'Open
Government Data della città di Vienna, con licenza Creative Commons Attribuzione 4.0
(https://creativecommons.org/licenses/by/4.0/): l'attribuzione è nella tavola.

La tavola d'Europa della home (`meuropa`) non viene da OSM: coste, laghi e grandi fiumi sono di
**Natural Earth** (https://www.naturalearthdata.com/, scala 1:10m: `ne_10m_land`, `ne_10m_lakes`,
`ne_10m_rivers_lake_centerlines`), in **pubblico dominio**. L'attribuzione non è obbligatoria, ma la tavola la riporta.

ALPAGE è il consorzio «AnaLyse diachronique de l'espace urbain PArisien: approche GEomatique»
(Université Paris 1 Panthéon-Sorbonne, Université de La Rochelle, CNRS), https://alpage.huma-num.fr/.
Il consorzio chiede che ogni carta prodotta dai suoi dati abbia la licenza
**Creative Commons BY-SA 2.0** (https://creativecommons.org/licenses/by-sa/2.0/fr/) e la menzione
«© ALPAGE: nome degli autori dei dati». Per questo le tavole che usano i dati ALPAGE
(la pianta d'insieme, tutte quelle dal 1789 al 1851, compresa la tavola regionale di ottobre 1789) sono CC BY-SA 2.0. Ogni tavola
riporta in basso la propria attribuzione (`ATTR` in `src/pave/geo/build.py`), e la sezione «Fonti»
della pagina la ripete.

Anche `web/src/data/routes.gen.json` (percorsi calcolati sulle vie di ALPAGE e OSM) e le coordinate di
`web/src/data/places.ts` (verificate su OSM e sugli isolati ALPAGE) derivano da queste basi: valgono
la stessa licenza e la stessa attribuzione.

## Piante d'epoca (`web/public/tiles/<pianta>/`)

Tasselli WebP generati da `pave plans tiles` (`src/pave/geo/tiles.py`) e mostrati sotto le tavole
quando si accende «pianta d'epoca». Le scansioni sono state georeferenziate da `pave plans georef`
(`src/pave/geo/georef.py`): i punti e i coefficienti sono in `geo/gcp/<pianta>.json`.

| Pianta                                                                                                                                     | Fonte                                                               | Licenza                                    | Tavole                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ------------------------------------------ | ---------------------------------------- |
| E. Verniquet, _Plan de la ville de Paris_ (1789–1798), fac-simile dell'_Atlas des anciens plans_ (1880)                                    | Bibliothèque historique de la Ville de Paris, via Wikimedia Commons | pubblico dominio                           | 1789 (città), 1792, 1793, 1794–95        |
| X. Girard, _Plan de la ville de Paris_, ed. Goujon e Andriveau (1820, riveduta 1830)                                                       | Bibliothèque nationale de France (Gallica), via Wikimedia Commons   | pubblico dominio                           | pianta d'insieme, 1827, 1830, 1848, 1851 |
| A. Logerot e Ch. Smith, _Nouveau plan de Paris divisé en 20 arrondissements_ (1871)                                                        | University of Wisconsin–Milwaukee Libraries, via Wikimedia Commons  | pubblico dominio                           | 1870–71                                  |
| Ortofotografie storiche 1950–1965 (`ORTHOIMAGERY.ORTHOPHOTOS.1950-1965`)                                                                   | IGN, Géoplateforme (WMS `data.geopf.fr`)                            | Licence Ouverte Etalab 2.0                 | 1934, 1944, 1968                         |
| Carta di Cassini, «exemplaire du roi» (`AN-IGNF_GEOGRAPHICALGRIDSYSTEMS.CASSINI`)                                                          | IGN e Archives nationales, Géoplateforme                            | Licence Ouverte Etalab 2.0                 | 5–6 ottobre 1789 (Parigi–Versailles)     |
| J. C. Selter, _Grundriss von Berlin_ (1846)                                                                                                | Zentral- und Landesbibliothek Berlin, via Wikimedia Commons         | pubblico dominio                           | Berlino 1848                             |
| A. von Guldenstein, _Grundriss der Haupt- u. Residenz-Stadt Wien_ (1832), dal catasto                                                      | esemplare del Dorotheum, via Wikimedia Commons                      | pubblico dominio                           | Vienna 1848                              |
| W. B. Clarke, _Milan (Milano)_, Society for the Diffusion of Useful Knowledge (1832)                                                       | esemplare di Raremaps.com, via Wikimedia Commons                    | pubblico dominio                           | Milano 1848 (le due tavole)              |
| Geographical Section, General Staff, _Naples_ (G.S.G.S. 4380), 2ª edizione (War Office, 1943)                                              | Princeton University Library                                        | pubblico dominio (Crown copyright scaduto) | Napoli 1943 (le due tavole)              |
| _План Петрограда с ближайшими окрестностями_, allegata a «Весь Петроград на 1917 год» (Товарищество А. С. Суворина «Новое время», 1916–17) | scansione di q-map.ru, via Wikimedia Commons                        | pubblico dominio                           | Pietrogrado 1917 (le tre tavole)         |
| U.S. Army Map Service, _Barcelona_, Spain City Plans, 1:14.000 (Washington, 1943)                                                          | Perry-Castañeda Library, University of Texas, via Wikimedia Commons | pubblico dominio (opera federale USA)      | Barcellona 1936 (le due tavole)          |
| Geographical Section, General Staff, _Warsaw_, 1:50.000, le zone dell'insurrezione (War Office, 1° ottobre 1944)                           | scansione di q-map.ru, via Wikimedia Commons                        | CC0 (Crown copyright scaduto)              | Varsavia 1944 (le due tavole)            |
| Ordnance Survey, _Dublin and District_, 1:20.000, dal rilievo del 1906–08, riveduta in parte nel 1931 (Dublino, 1931; ristampa 1935)       | Bibliothèque nationale de France (Gallica), via Wikimedia Commons   | pubblico dominio                           | Dublino 1916 (le due tavole)             |
| J. Straube, _Übersichtsplan von Berlin_, 1:4000, 2ª edizione (Berlino, 1910)                                                               | Landesarchiv Berlin, WMS del Geoportale di Berlino (gdi.berlin.de)  | Datenlizenz Deutschland – Zero 2.0         | Berlino 1919 (le due tavole)             |

Le riproduzioni fotografiche fedeli di opere bidimensionali in pubblico dominio restano in pubblico
dominio (è anche la posizione di Wikimedia Commons). Le attribuzioni complete sono in `geo/plans.toml`
e compaiono sotto ogni tavola quando la pianta è accesa.

## Rilievo ombreggiato (`web/public/tiles/rilievo-<città>/`)

Tasselli WebP generati da `pave relief` (`src/pave/geo/relief.py`, configurazione in `geo/relief.toml`)
da modelli digitali del terreno: le quote sono ricampionate, smussate e ombreggiate per questo atlante.
L'attribuzione compare sotto ogni tavola quando il rilievo è acceso.

| Modello del terreno                                                                         | Fonte                                                            | Licenza                    | Tavole                          |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------- | ------------------------------- |
| RGE ALTI® (`ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES`)                                       | IGN, Géoplateforme (WMS `data.geopf.fr`, quote in `image/x-bil`) | Licence Ouverte Etalab 2.0 | tutte le tavole di Parigi       |
| TINITALY 1.1 (Tarquini, Isola, Favalli, Battistini, Dotta, 2023), doi:10.13127/tinitaly/1.1 | Istituto Nazionale di Geofisica e Vulcanologia (WCS)             | CC BY 4.0                  | Napoli 1943 (le due tavole)     |
| MDT05 (`Elevacion4258_5`)                                                                   | Instituto Geográfico Nacional, CNIG (WCS dell'IDEE)              | CC BY 4.0 scne.es          | Barcellona 1936 (le due tavole) |
| Numeryczny model terenu (`DTM_PL-KRON86-NH_TIFF`)                                           | Główny Urząd Geodezji i Kartografii (WCS di Geoportal.gov.pl)    | gratuiti e di libero uso   | Varsavia 1944 (le due tavole)   |

## Strati usati solo per controllare

- **IGN, Géoplateforme** (Plan IGN v2; WMS `data.geopf.fr`), Licence Ouverte
  Etalab 2.0. Si scarica solo con `uv run pave build --debug` in `web/debug/`, che git
  ignora e che non viene pubblicata. Serve a controllare che luoghi e frecce cadano sulle vie giuste.

## Immagini d'epoca (`web/public/img/`)

Sono copie ridotte di file di Wikimedia Commons, scelte solo tra pubblico dominio, CC0, CC BY e
CC BY-SA (`pave images fetch` rifiuta il resto e un test lo ricontrolla).
Autore, data, licenza e pagina Commons di ogni immagine sono in `web/public/img/credits.json`, in
[IMMAGINI.md](IMMAGINI.md) e nella didascalia in pagina.

## La guida, Pavé (`web/public/mascotte/`)

Le immagini della pietra, i tratti delle pose e l'icona li scrive `pave mascotte` (rendering 3D e disegno
dell'atlante, CC BY-SA 4.0 come le tavole). La grana della pietra viene dalla foto del trofeo della
Paris-Roubaix Challenge 2019 di Julien Massa, CC0
([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Troph%C3%A9e_du_Paris-Roubaix_Challenge_2019.jpg)),
scaricata da `pave mascotte fetch` in `geo/raw/mascotte/`.

## Testi e codice

- **Testi e tavole** (pagine in `web/`, simboli e chiavi delle tavole, registri in `docs/`):
  Creative Commons Attribuzione–Condividi allo stesso modo 4.0 ([TESTI.md](TESTI.md)). Le tavole
  costruite con i dati ALPAGE restano CC BY-SA 2.0, come chiede il consorzio.
- **Codice** (`web/src/`, `src/pave/`, `scripts/`, `tests/`, configurazione): MIT
  ([LICENSE](../LICENSE)).
