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
tools/                 pipeline in Python, da lanciare con uv run
geo/maps.json          per ogni tavola: epoca del fondo, anno, bbox, etichette delle vie
geo/routes.json        punti di passaggio dei percorsi
geo/raw/               dati grezzi scaricati (ignorata da git)
LICENSES/              licenze e attribuzioni dei dati e delle immagini
```

## Rigenerare

Serve [uv](https://docs.astral.sh/uv/): ogni script dichiara da sé le proprie dipendenze.

```sh
uv run tools/fetch_geo.py                 # ALPAGE e estratti OSM in geo/raw/ (circa 1 GB)
uv run tools/osm_extract.py paris         # poi berlin e vienna: strati OSM in geojsonl
uv run tools/build_geo.py                 # fondi in site/data/base/ (o solo alcune tavole: m1792 d1968)
uv run tools/route.py --all               # percorsi di geo/routes.json -> site/js/routes.js
uv run tools/fetch_images.py              # immagini di tools/images.json -> site/img/, crediti
uv run tools/shots.py                     # screenshot di controllo in shots/ e report delle sovrapposizioni
```

Per scrivere o correggere una tavola:

```sh
uv run tools/where.py name "Hôtel de Ville"                     # coordinate di un luogo
uv run tools/where.py x "Saint-Honoré" "Échelle" --era 1791     # incrocio di due vie
uv run tools/route.py 1791 2.3860,48.8497 2.3523,48.8562        # percorso lungo le vie del 1791
uv run tools/commons_search.py "Prise des Tuileries"            # candidati per le immagini
```

`uv run tools/build_geo.py --debug` scarica anche il Plan IGN attuale e permette di controllare
luoghi e frecce in `site/debug.html`.

## Licenze

I fondi delle tavole derivano da ALPAGE e da OpenStreetMap e sono sotto ODbL 1.0; le tavole fatte
con i dati ALPAGE sono CC BY-SA 2.0. Le immagini sono di pubblico dominio o CC0. I dettagli e le
attribuzioni sono in [LICENSES/DATI.md](LICENSES/DATI.md) e [LICENSES/IMMAGINI.md](LICENSES/IMMAGINI.md).
