# Parigi in armi, 1789–1968

Un atlante illustrato, in italiano, delle insurrezioni di Parigi dal 1789 al 1968, con un
confronto con Berlino e Vienna nel 1848. Si concentra sugli aspetti tattici e militari: chi aveva
le armi, chi passò dall'altra parte, dove si combatté. Le tavole sono disegnate sulla geografia
reale di ogni epoca e si possono ingrandire.

Pubblicato come artifact di claude.ai: https://claude.ai/artifact/DoZvPPmY9r2brvwFf5RwxE

## Aprire la pagina

La pagina carica i fondi delle tavole con `fetch`, quindi va servita via HTTP e non aperta con
doppio clic:

```sh
cd site && python3 -m http.server 8000     # poi http://localhost:8000/
```

## Struttura

```
site/                  la pagina pubblicata
  index.html           testo, markup e stili delle sezioni
  css/atlas.css        stili delle tavole
  js/places.js         luoghi: chiave -> [lon, lat, etichetta, ancora]
  js/routes.js         percorsi lungo le vie dell'epoca (generato)
  js/maps.js           definizioni delle tavole (elementi in lon/lat, testi della chiave, fasi)
  js/atlas.js          renderer SVG: fondo, simboli, etichette, zoom
  js/page.js           tema, schema tattico, gallerie e vista grande delle immagini
  js/images.js         elenco delle immagini con i crediti (generato)
  data/base/<id>.json  fondi delle tavole già proiettati (generati)
  img/                 immagini d'epoca e credits.json (generati)
src/pave/              pipeline in Python (pacchetto pave, CLI `pave`)
  geo/                 dati geografici: download, estratti OSM, fondi, percorsi, ricerca di luoghi
  images/              immagini da Wikimedia Commons e crediti
  qa/                  screenshot e controlli delle tavole
tests/                 test pytest
config/images.json     elenco delle immagini: file Commons, sezione, didascalia
geo/maps.json          per ogni tavola: epoca del fondo, anno, bbox, etichette delle vie
geo/routes.json        punti di passaggio dei percorsi
geo/raw/               dati grezzi scaricati (ignorata da git)
LICENSES/              licenze e attribuzioni dei dati e delle immagini
```

## Rigenerare

Serve [uv](https://docs.astral.sh/uv/). `uv sync` crea il venv `.venv` con Python 3.14 e le
dipendenze di `pyproject.toml`; poi ogni passo è un comando di `pave`:

```sh
uv sync                                   # venv e dipendenze (una volta)
uv run pave fetch-geo                     # ALPAGE e estratti OSM in geo/raw/ (circa 1 GB)
uv run pave osm paris                     # poi berlin e vienna: strati OSM in geojsonl
uv run pave build                         # fondi in site/data/base/ (o solo alcune tavole: m1792 d1968)
uv run pave route --all                   # percorsi di geo/routes.json -> site/js/routes.js
uv run pave images fetch                  # immagini di config/images.json -> site/img/, crediti
uv run pave shots                         # screenshot di controllo in shots/ e report delle sovrapposizioni
```

`uv run pave --help` elenca tutti i comandi. Per scrivere o correggere una tavola:

```sh
uv run pave where name "Hôtel de Ville"                     # coordinate di un luogo
uv run pave where x "Saint.Honoré" "Echelle" --era 1791     # incrocio di due vie (i nomi sono regex)
uv run pave route 1791 2.3860,48.8497 2.3523,48.8562        # percorso lungo le vie del 1791
uv run pave images search "Prise des Tuileries"             # candidati per le immagini
uv run pave fmt-maps                                        # riformatta geo/maps.json
```

`uv run pave build --debug` scarica anche il Plan IGN attuale e permette di controllare
luoghi e frecce in `site/debug.html`.

## Controlli del codice

```sh
uv run ruff check && uv run ruff format --check     # lint e formattazione
uv run mypy                                         # tipi, in modalità strict
uv run pytest                                       # test
```

## Licenze

I fondi delle tavole derivano da ALPAGE e da OpenStreetMap e sono sotto ODbL 1.0; le tavole fatte
con i dati ALPAGE sono CC BY-SA 2.0. Le immagini sono di pubblico dominio o CC0. I dettagli e le
attribuzioni sono in [LICENSES/DATI.md](LICENSES/DATI.md) e [LICENSES/IMMAGINI.md](LICENSES/IMMAGINI.md).
