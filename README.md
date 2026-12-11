# Pavé, atlante delle insurrezioni urbane

Un atlante illustrato, in italiano, delle insurrezioni urbane. Il volume I, **Parigi in armi,
1789–1968**, segue le insurrezioni di Parigi dal 1789 al 1968; sotto «Altre città» ci sono i
confronti, per ora Berlino e Vienna nel 1848. Si concentra sugli aspetti tattici e militari: chi
aveva le armi, chi passò dall'altra parte, dove si combatté. Le tavole sono disegnate sulla
geografia reale di ogni epoca e si possono ingrandire.

## Aprire il sito

Dopo la build basta un doppio clic su `dist/index.html`: il sito non usa moduli ES né `fetch` e
funziona anche da file://.

```sh
npm install            # una volta (Node LTS, ≥ 24)
npm run build          # -> dist/
open dist/index.html
```

Per lavorarci: `npm run dev` (http://localhost:5173/, con ricarica automatica).

## Struttura

```
web/                   il sito (sorgente di Vite)
  index.html           home: volume I, pianta d'insieme, indice degli episodi, sintesi
  episodi/*.html       una pagina per episodio
  fonti.html           bibliografia, cartografia e licenze
  src/atlas/           renderer SVG delle tavole: fondo, simboli, etichette, zoom (TypeScript)
  src/data/            luoghi, tavole per episodio, percorsi e immagini (generati)
  src/page/            tema, gallerie, schema tattico
  src/styles/          CSS
  public/              fondi delle tavole (data/base), immagini d'epoca (img), piante d'epoca (tiles)
src/pave/              pipeline in Python (pacchetto pave, CLI `pave`)
  geo/                 dati geografici: download, estratti OSM, fondi, percorsi, ricerca di luoghi
  images/              immagini da Wikimedia Commons e crediti
  qa/                  screenshot e controlli delle tavole
tests/                 test pytest (quelli del sito sono accanto al codice, *.test.ts)
config/images.json     elenco delle immagini: file Commons, sezione, didascalia
geo/maps.json          per ogni tavola: epoca del fondo, anno, bbox, etichette delle vie
geo/routes.json        punti di passaggio dei percorsi
geo/plans.toml         piante d'epoca commutabili (Verniquet, Goujon 1830, Logerot 1871, IGN 1950, Cassini)
geo/gcp/               georeferenziazione delle piante: punti scelti a mano e modello calcolato
geo/raw/               dati grezzi scaricati (ignorata da git)
LICENSES/              licenze e attribuzioni dei dati e delle immagini
```

## Rigenerare i dati

Serve [uv](https://docs.astral.sh/uv/). `uv sync` crea il venv `.venv` con Python 3.14 e le
dipendenze di `pyproject.toml`; poi ogni passo è un comando di `pave`:

```sh
uv sync                                   # venv e dipendenze (una volta)
uv run pave fetch-geo                     # ALPAGE e estratti OSM in geo/raw/ (circa 1 GB)
uv run pave osm paris                     # poi berlin e vienna: strati OSM in geojsonl
uv run pave build                         # fondi in web/public/data/base/ (o solo alcune tavole: m1792 d1968)
uv run pave route --all                   # percorsi di geo/routes.json -> web/src/data/routes.gen.json
uv run pave images fetch                  # immagini di config/images.json -> web/public/img/, crediti
uv run pave plans fetch                   # scansioni delle piante d'epoca (Commons) in geo/raw/plans/
uv run pave plans georef verniquet        # georeferenziazione -> geo/gcp/verniquet.json
uv run pave plans tiles                   # tasselli in web/public/tiles/ (poi di nuovo pave build)
uv run pave shots                         # screenshot della build in shots/ e report (--file: da file://)
```

`uv run pave --help` elenca tutti i comandi. Per scrivere o correggere una tavola:

```sh
uv run pave where name "Hôtel de Ville"                     # coordinate di un luogo
uv run pave where x "Saint.Honoré" "Echelle" --era 1791     # incrocio di due vie (i nomi sono regex)
uv run pave route 1791 2.3860,48.8497 2.3523,48.8562        # percorso lungo le vie del 1791
uv run pave images search "Prise des Tuileries"             # candidati per le immagini
uv run pave fmt-maps                                        # riformatta geo/maps.json
```

`uv run pave build --debug` scarica anche il Plan IGN attuale in `web/debug/`: con `npm run dev`,
`/debug.html` mostra luoghi e frecce sopra la pianta di oggi.

## Controlli

```sh
uv run ruff check && uv run ruff format --check && uv run mypy && uv run pytest   # Python
npm run check                                                                     # tsc, Biome, Vitest, build
```

## Licenze

I fondi delle tavole derivano da ALPAGE e da OpenStreetMap e sono sotto ODbL 1.0; le tavole fatte
con i dati ALPAGE sono CC BY-SA 2.0. Le immagini sono di pubblico dominio o CC0. I dettagli e le
attribuzioni sono in [LICENSES/DATI.md](LICENSES/DATI.md) e [LICENSES/IMMAGINI.md](LICENSES/IMMAGINI.md).
