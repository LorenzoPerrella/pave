# Dati cartografici, immagini e codice

Questo file dice da dove viene ogni componente pubblicato nel sito (sorgente in `web/`, build in `dist/`), con quale licenza, e
quali attribuzioni vanno mantenute. L'elenco delle immagini è in [IMMAGINI.md](IMMAGINI.md).

## Fondi delle tavole (`web/public/data/base/*.json`)

I fondi sono basi di dati derivate: isolati, acque, vie e mura proiettati, ritagliati e
semplificati da `pave build` (`src/pave/geo/build.py`). Sono quindi rilasciati con la stessa licenza delle fonti,
la **Open Database License 1.0** (https://opendatacommons.org/licenses/odbl/1-0/), e il loro
contenuto con la Database Contents License 1.0.

| Strato                                                                                                        | Fonte                                          | Licenza  | Attribuzione                                                |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | -------- | ----------------------------------------------------------- |
| Isolati, vie e acque del 1791 (da Verniquet), Bastiglia, mura dei Fermiers généraux                           | ALPAGE, «Données SIG»                          | ODbL 1.0 | © ALPAGE: P. Rouet, L. Hermenault; mura: A.-L. Bethe et al. |
| Isolati e acque del catasto Vasserot (1810–1836), vie del 1830                                                | ALPAGE, Vasserot 1 e 2                         | ODbL 1.0 | © ALPAGE: P. Rouet; A.-L. Bethe                             |
| Isolati, acque, parchi, ferrovie e vie di Parigi (1871–1968), Senna fuori Parigi, Versailles, Berlino, Vienna | OpenStreetMap, estratti BBBike                 | ODbL 1.0 | © OpenStreetMap contributors                                |
| Cinta di Thiers                                                                                               | ricostruita dai boulevards des Maréchaux (OSM) | ODbL 1.0 | © OpenStreetMap contributors                                |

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

## Strati usati solo per controllare

- **IGN, Géoplateforme** (Plan IGN v2, État-major, Cassini; WMS `data.geopf.fr`), Licence Ouverte
  Etalab 2.0. Si scarica solo con `uv run pave build --debug` in `web/debug/`, che git
  ignora e che non viene pubblicata. Serve a controllare che luoghi e frecce cadano sulle vie giuste.

## Immagini d'epoca (`web/public/img/`)

Sono copie ridotte di file di Wikimedia Commons, scelte solo tra pubblico dominio, CC0, CC BY e
CC BY-SA (`pave images fetch` rifiuta il resto). Oggi sono 30 in pubblico dominio e 16 CC0.
Autore, data, licenza e pagina Commons di ogni immagine sono in `web/public/img/credits.json`, in
[IMMAGINI.md](IMMAGINI.md) e nella didascalia in pagina.

## Testi e codice

Non è stata ancora scelta una licenza per i testi della pagina e per il codice (`web/`,
`src/pave/`). Finché non la si sceglie, valgono i diritti d'autore ordinari.
