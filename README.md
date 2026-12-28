# Pavé, atlante delle insurrezioni urbane

[![CI](https://github.com/LorenzoPerrella/pave/actions/workflows/ci.yml/badge.svg)](https://github.com/LorenzoPerrella/pave/actions/workflows/ci.yml)

**Il sito: <https://lorenzoperrella.github.io/pave/>**

Un atlante illustrato, in italiano, delle insurrezioni urbane. Non racconta le rivoluzioni in
generale: guarda la piazza. Chi aveva le armi, chi le ha voltate, dove si è alzata una barricata
e dove l'ha spazzata via un cannone.

Parte da tre domande:

1. Quando una folla basta a far cadere un governo?
2. Quando si arriva davvero al combattimento?
3. Chi ha scelto deliberatamente l'insurrezione per andare al potere, e con quale esito?

Il volume I, **Parigi in armi, 1789–1968**, segue Parigi dalla Bastiglia al maggio '68. Sotto
«Altre città» ci sono i confronti: Berlino, Vienna e Milano nel 1848, Dublino nel 1916, Pietrogrado nel 1917,
Berlino nel 1919, Barcellona nel 1936, Napoli nel 1943, Varsavia nel 1944.

La home mette le città sulla carta d'Europa e le giornate su una corsia del tempo per città; il
volume di Parigi ha una cronologia con i regimi che si succedono. Le tavole sono disegnate sulla
geografia di ogni epoca: isolati del 1791 e del 1830, Berlino ricalcata dalla pianta del 1846, i bastioni e
gli spalti di Vienna, la piazza d'armi e la piazza del Duomo di Milano prima delle demolizioni, la Pietrogrado del 1917
senza i ponti posteriori, la Barcellona del 1936 ritagliata sulla città costruita della pianta americana del 1943, la Napoli del 1943 ricalcata dalla pianta del War Office, la Varsavia del 1944 ritagliata sulla città costruita della pianta britannica dell'insurrezione, la Dublino del 1916 ritagliata sulla pianta dell'Ordnance Survey, la Berlino del 1919 ricalcata dalla pianta di Straube del 1910; sotto ogni tavola si accende la pianta d'epoca georeferenziata (Parigi
1789–1871, Berlino 1846 e 1910, Vienna e Milano 1832, Dublino 1906–08, Pietrogrado 1916–17, Barcellona e Napoli 1943, Varsavia 1944).
Si possono ingrandire e si animano fase per fase; ogni tavola, a una fase e con un'inquadratura, ha il suo link diretto.
Le fasi della sera e della notte scuriscono la tavola. Il percorso (`percorso.html`) attraversa le tre regole in dodici
tappe, ognuna un link diretto a una fase; la lente in alto (o «/») cerca in tutto l'atlante, «?» elenca le scorciatoie.

Ogni cifra e ogni affermazione che regge il ragionamento ha una nota con le fonti e l'esito della verifica,
nel testo e nella chiave delle tavole. I registri di verifica sono pubblicati nel sito (`verifica.html`), insieme a
una pagina sul metodo (`metodo.html`) e ai dati scaricabili: le giornate in JSON e CSV, i luoghi e gli elementi di
ogni tavola in GeoJSON.

La pagina «Le idee dell'insurrezione» (`idee.html`) mette alla prova delle tavole le tesi di Bugeaud, Haussmann,
Blanqui, Engels, Lenin, Trockij e Gramsci, con le loro parole; lì stanno anche il glossario e «Chi è chi», che negli
episodi si aprono in una scheda dalla prima occorrenza di ogni parola e di ogni nome. «I numeri» (`numeri.html`) mette
a confronto le giornate (come si decidono, chi vince, quanti morti) e misura la larghezza delle vie del centro di
Parigi nel 1830 e oggi, per rispondere alla domanda se Haussmann abbia ucciso la barricata. «Dopo il '68»
(`epilogo.html`) mette alla prova delle stesse regole cinque piazze più vicine a noi: Lisbona 1974, Bucarest e Pechino
1989, Il Cairo 2011, Kiev 2014.

## Aprire il sito

Il sito è pubblicato su GitHub Pages: <https://lorenzoperrella.github.io/pave/>. Ogni push su
`main` lo ricompila e lo ripubblica, se i controlli passano.

In locale, dopo la build basta un doppio clic su `dist/index.html`. Il sito non usa moduli ES né `fetch`,
quindi funziona anche da file://. Le uniche risorse remote sono i font di Google.

```sh
npm install            # una volta (Node LTS, ≥ 24)
npm run build          # -> dist/
open dist/index.html
```

Per lavorarci: `npm run dev` (http://localhost:5173/, con ricarica automatica). Con
`/prova.html?m=ID` si apre una tavola sola.

## Struttura

```
web/                   il sito (sorgente di Vite, TypeScript)
  index.html           home: le città d'Europa, le corsie del tempo, la sintesi
  parigi.html          volume I: pianta d'insieme, cronologia, indice degli episodi
  episodi/*.html       una pagina per episodio
  fonti.html           bibliografia (generata da src/data/sources.ts), cartografia e licenze
  metodo.html          come è fatto: fondi, piante, controlli, limiti, dati scaricabili, link diretti
  verifica.html        i registri di docs/verifica/, convertiti in build
  idee.html            le idee dell'insurrezione alla prova delle tavole, glossario, «Chi è chi»
  numeri.html          le giornate a confronto e la larghezza delle vie (pave analysis widths)
  epilogo.html         dopo il '68: cinque piazze dal 1974 al 2014, con la carta di localizzazione
  percorso.html        il percorso guidato: le tre regole in dodici tappe, con i link diretti alle fasi
  src/atlas/           renderer SVG delle tavole: fondo, simboli, etichette, zoom, piante d'epoca
  src/anim/            animazione per fasi, player, scrollytelling
  src/data/            giornate (events.ts), luoghi, tavole, bibliografia (sources.ts), dati scaricabili
                       (export.ts), percorsi e immagini (questi ultimi generati)
  src/notes.ts         note con le fonti, dai registri di verifica
  src/gloss.ts         link del glossario e di «Chi è chi» negli episodi (src/data/glossary.ts, people.ts)
  src/chronology.ts    corsie, cronologia e sintesi generate dalle giornate
  src/page/            tema, gallerie, schema tattico, scheda delle note, link diretti, percorso, ricerca, scorciatoie
  public/              fondi delle tavole (data/base), immagini (img, dz), piante d'epoca e rilievo (tiles)
src/pave/              pipeline in Python (CLI `pave`)
  geo/                 download, estratti OSM, fondi, percorsi, georeferenziazione, tasselli e rilievo
  images/              immagini da Wikimedia Commons, crediti, zoom profondo
  qa/                  controllo delle tavole e screenshot
tests/                 pytest (i test del sito sono accanto al codice, *.test.ts)
.github/workflows/     CI: controlli a ogni push, pubblicazione su GitHub Pages da main
config/images.json     elenco delle immagini
geo/                   tavole (maps.json), percorsi, piante d'epoca (plans.toml, gcp/), rilievo (relief.toml)
docs/verifica/         registri della verifica storica e geografica (anche in verifica.html)
LICENSES/              licenze e attribuzioni
```

## Rigenerare i dati

Serve [uv](https://docs.astral.sh/uv/). `uv sync` crea il venv `.venv` con Python 3.14. Poi ogni
passo è un comando di `pave` (`uv run pave --help` li elenca tutti):

```sh
uv sync                        # venv e dipendenze (una volta)
uv run pave fetch-geo          # ALPAGE, estratti OSM, Overpass di Milano, Napoli, Pietrogrado, Barcellona, Varsavia e Dublino, bastioni di Vienna in geo/raw/ (circa 1 GB)
uv run pave osm paris          # e berlin, vienna, milano, napoli, pietrogrado, barcellona, varsavia, dublino
uv run pave build              # fondi in web/public/data/base/ (o solo alcune tavole: m1792 d1968)
uv run pave route --all        # percorsi di geo/routes.json
uv run pave images fetch       # immagini, crediti e piramidi dello zoom profondo
uv run pave analysis widths    # larghezza delle vie del centro di Parigi (numeri.html)
uv run pave plans fetch        # scansioni delle piante d'epoca
uv run pave plans georef ID    # georeferenziazione di una pianta
uv run pave plans tiles        # tasselli (poi di nuovo pave build)
uv run pave relief             # rilievo ombreggiato dai modelli del terreno (poi di nuovo pave build)
uv run pave hist vienna berlin milano napoli barcellona varsavia dublino berlin1919  # fondi d'epoca dalle piante (poi di nuovo pave build)
```

Le rigenerazioni sono deterministiche: dopo `pave build` e `pave route --all` non deve cambiare
nulla, salvo modifiche volute.

Per scrivere o correggere una tavola:

```sh
uv run pave where name "Hôtel de Ville"                     # coordinate di un luogo
uv run pave where x "Saint.Honoré" "Echelle" --era 1791     # incrocio di due vie (i nomi sono regex)
uv run pave route 1791 2.3860,48.8497 2.3523,48.8562        # percorso lungo le vie del 1791
uv run pave check                                           # luoghi, barricate e frecce contro le vie dell'epoca
uv run pave shots prova.html?m=m1792 --phases               # una foto per fase, con il report delle sovrapposizioni
```

## Controlli

```sh
uv run ruff check && uv run ruff format --check && uv run mypy && uv run pytest   # Python
npm run check                                                                     # tsc, Biome, Vitest, build
uv run pave check                                                                 # tavole: 0 problemi aperti
```

La CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) lancia i primi due a ogni push, con i test nel
browser sulla build; `pave check` resta in locale, perché legge i dati grezzi di `geo/raw/`.

## Licenze

- **Codice:** MIT ([LICENSE](LICENSE)).
- **Testi e tavole:** CC BY-SA 4.0 ([LICENSES/TESTI.md](LICENSES/TESTI.md)). Le tavole costruite
  con i dati ALPAGE restano CC BY-SA 2.0, come richiede la fonte.
- **Fondi:** derivano da ALPAGE e da OpenStreetMap, sotto ODbL 1.0
  ([LICENSES/DATI.md](LICENSES/DATI.md)).
- **Immagini:** pubblico dominio, CC0, CC BY o CC BY-SA, ciascuna con autore e licenza in
  [LICENSES/IMMAGINI.md](LICENSES/IMMAGINI.md).
