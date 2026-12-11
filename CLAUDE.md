# Parigi in armi, 1789–1968

Atlante illustrato in italiano delle insurrezioni di Parigi dal 1789 al 1968, attento agli aspetti tattici e militari e alle dinamiche di piazza, con un confronto con Berlino e Vienna nel 1848. È nato da una conversazione su claude.ai ed è pubblicato come artifact multi-file: https://claude.ai/artifact/DoZvPPmY9r2brvwFf5RwxE (slug `67ae2a50-4cf3-49f5-9918-a090109b6d5b`). Il repo git è solo locale, senza remoto. I messaggi di commit sono in italiano.

## Le domande di partenza

1. Quando una manifestazione oceanica bastava a far cadere un governo?
2. Quando si arrivava davvero al conflitto armato?
3. Ci sono stati momenti in cui la sinistra ha scelto deliberatamente l'insurrezione per andare al potere?

La tesi della pagina:
- La piazza basta quando la forza armata del regime (esercito o Guardia nazionale) non vuole o non può sparare: 1789, febbraio 1848, settembre 1870, Berlino nel marzo 1848.
- Si combatte davvero quando una parte della truppa resta fedele e il comando accetta di usare l'artiglieria in città: 1792, 1830, giugno 1848, 1871, 1944, Vienna nell'ottobre 1848.
- L'insurrezione per scelta vince solo se chi la lancia ha già una forza armata: le sezioni nel 1792–93, le FFI con la 2ª DB nel 1944.
- I colpi di mano di minoranza falliscono tutti: 1839, maggio 1848, 1849, 1870.
- Nel '68 PCF e CGT scelgono di non insorgere.

## Episodi (id delle sezioni) e tavole (`data-map`)

| Sezione | Episodio | Tavole |
|---|---|---|
| (intro) | pianta d'insieme | `m0` |
| `e1789` | 14 luglio; 5–6 ottobre | `m1789`, `m1789o` (regionale Parigi–Versailles) |
| `e1792` | 1791, 20 giugno, 10 agosto | `m1792`, `d1792` (dettaglio: Tuileries e Carrousel) |
| `e1793` | 31 maggio–2 giugno; 4–5 settembre | `m1793`, `m1793s` |
| `e1795` | termidoro, pratile, vendemmiaio | `m1794`, `m1795` |
| `e1827` | rue Saint-Denis, novembre 1827 | `m1827` |
| `e1830` | Tre Gloriose | `m1830` |
| `e1839` | 1832, 1834, 1839, Bugeaud | schema tattico (`tactics()`) |
| `e1848f` | febbraio 1848 | `m1848f` |
| `e1848g` | giugno 1848, 13 giugno 1849 | `m1848g`, `d1848` (dettaglio: Faubourg Saint-Antoine) |
| `e1848x` | Berlino e Vienna 1848 | `mberlin`, `mwien` |
| `e1851` | colpo di Stato, Haussmann | `m1851` |
| `e1871` | 4 settembre 1870, 18 marzo, Settimana di sangue | `m1871a`, `m1871b` |
| `e1934` | 6 febbraio | `m1934` |
| `e1944` | Liberazione | `m1944` |
| `e1968` | maggio | `m1968`, `d1968` (dettaglio: rue Gay-Lussac, 10–11 maggio) |
| `sintesi` | tre regole e tabella riassuntiva | |
| `fonti` | bibliografia per episodio, cartografia e crediti | |

Precisazioni storiche già inserite in riquadri `.call`:
- il 10 agosto 1792 non porta al potere i giacobini come partito: all'inizio la Convenzione è guidata dai girondini, la Montagna arriva il 2 giugno 1793;
- il maximum: quello sul grano è del 4 maggio 1793, il maximum generale del 29 settembre 1793, dopo la giornata del 4–5 settembre; non c'entra il 2 giugno;
- la lezione comparata di Berlino e Vienna: decide l'esercito.

## Struttura

```
site/                  è ciò che si pubblica (tranne debug/, debug.html, prova.html)
  index.html           testo e markup, CSS a blocchi per sezione
  css/atlas.css        stili delle tavole, colori, tema
  js/places.js         PLACES: chiave -> [lon, lat, etichetta, ancora]
  js/routes.js         ROUTES: percorsi lungo le vie dell'epoca (generato da `pave route --all`)
  js/maps.js           MAPS: le tavole
  js/atlas.js          renderer SVG, zoom, posizionamento di etichette e numeri
  js/page.js           tema chiaro/scuro, schema tattico (TACT), gallerie e vista grande
  js/images.js         IMAGES (generato da `pave images fetch`)
  data/base/<id>.json  fondi già proiettati (generati da `pave build`)
  img/                 <id>.jpg (1600 px), <id>-t.jpg (galleria, 520 px di altezza), credits.json
  debug.html           fondo e simboli sopra il Plan IGN (solo locale)
  prova.html           una tavola alla volta: prova.html?m=ID
src/pave/              pacchetto Python, CLI unica `pave` (pyproject.toml, uv, venv .venv)
  cli.py paths.py      comandi e percorsi del repo
  geo/                 proj gpkg svg fetch osm build route where mapsfmt
  images/              commons search fetch
  qa/                  shots
tests/                 pytest
config/images.json     elenco delle immagini
geo/maps.json          per ogni tavola: era del fondo, anno, bbox, etichette delle vie (sl), bastille
geo/routes.json        punti di passaggio dei percorsi
geo/raw/               dati grezzi (ignorata da git)
LICENSES/              DATI.md (fonti e licenze), IMMAGINI.md (generato)
```

Font: Spectral (testo) e IBM Plex Sans Condensed (mappe, legende, tabelle), da Google Fonts.

Colori come variabili CSS con `light-dark()`:
- `--ins` rosso: insorti;
- `--gov` blu: governo;
- `--def` ocra: truppe che passano con la folla;
- `--rgt` marrone: leghe e realisti;
- `--ger` grigio: tedeschi;
- `--all` verde acqua: 2ª DB e Alleati.

Il tema scuro funziona sia con `prefers-color-scheme` sia con `data-theme` sulla radice.

## Le tavole

**Fondo.**
- Proiezione: equirettangolare locale in metri, con il nord in alto. È la stessa in `src/pave/geo/proj.py` e in `atlas.js`.
- `build_geo.py` legge `geo/maps.json` e scrive per ogni tavola acque, ponti, isolati, parchi, mura, strade fuori città ed etichette di vie, ritagliati alla bbox.
- Le ere del fondo:
  - `1791`: ALPAGE, isolati e vie da Verniquet;
  - `1830`: ALPAGE, catasto Vasserot 1810–36;
  - `osm`: isolati ricavati togliendo le vie OSM, senza le vie aperte dopo `year`;
  - `region`: Parigi 1791, Senna, boschi e Versailles da OSM;
  - `berlin` e `vienna`.
- Mura: Fermiers généraux fino al 1860, cinta di Thiers dal 1844.

**Simboli.** Il fondo si ingrandisce con la viewBox. I simboli invece si ridisegnano a ogni livello di zoom, con dimensione costante sullo schermo: `k = PXK/scala`, con `PXK = 0.72`.

**Zoom (obbligatorio su ogni tavola).** Si può ingrandire in tutti questi modi:
- pulsanti;
- Ctrl/⌘ + rotella;
- pizzico;
- doppio clic;
- tastiera (`+ − 0` e frecce);
- clic su una voce della chiave, che porta la mappa su quell'elemento.

**Campi della tavola in `MAPS[ID]`.**
- `base`: id del fondo, se diverso dall'id della tavola.
- `lm`: chiavi di `PLACES` da etichettare.
- `anc`: ancora dell'etichetta per questa tavola (`e|w|n|s|ne|nw|se|sw`).
- `lab`: testo dell'etichetta.
- `names`: nomi in legenda per lato.
- `sx`: scorrimento orizzontale iniziale su telefono, frazione 0–1 (predefinita 0,5).
- `phases`: elenco delle fasi.
- `it`: gli elementi.

**Elementi (`t`).**
- `a`: freccia. `p` punti, oppure `r` chiave di `ROUTES`. `o` spostamento laterale, `dash` tratteggio, `cut:[da,a]` per tagliare il percorso.
- `z`: zona, `e:[lon,lat,rx_m,ry_m,rot]` oppure `pg`.
- `b`: barricate, `[lon,lat,angolo]`.
- `k`: cannoni.
- `f`: incendi.
- `x`: scontro.
- `p`: punto.
- `l`: fronte, con `pg`, `lab`, `lp`.
- `r`: nuovo asse di Haussmann, con `pg` o `r`.
- `g`: edificio, poligono pieno.
- `w`: muro o cancellata.
- `q`: solo il numero.

**Campi comuni degli elementi.**
- `s`: lato, `ins|gov|def|right|ger|all|neu`.
- `n`: numero nella chiave.
- `x`: testo della chiave.
- `at`: chiave di `PLACES`.
- `np`: posizione forzata del numero.
- `ph`: fase.

Coordinate sempre in `[lon, lat]` WGS84 con 5 decimali (circa 1 m).

**Ordine di posizionamento.**
1. Numeri con `np` manuale.
2. Etichette dei luoghi: l'ancora è una preferenza; se c'è collisione il renderer prova le altre, salvo quelle fissate in `anc`.
3. Numeri automatici.

Prima di tutto viene riservato lo spazio della scala grafica (in basso a sinistra) e dei pulsanti di zoom (in alto a destra). Se aggiungi o sposti qualcosa, ricontrolla con `shots.py`: le sovrapposizioni le segnala lui.

**Strumenti per scrivere una tavola.**
- `pave where`: luoghi, vie, incroci, vie vicine, barricate lungo una via con l'angolo.
- `pave route`: percorso più breve sulle vie dell'epoca, attraverso punti dati. Si incolla in `geo/routes.json`, poi si lancia `pave route --all`.
- `pave fmt-maps`: riformatta `geo/maps.json` nel formato compatto (un test lo controlla).

## Immagini

- `config/images.json` elenca le immagini: id, sezione, file Commons, didascalia, autore, data.
- `pave images search` aiuta a trovare i candidati.
- `pave images fetch` legge licenza e metadati dall'API di Commons e accetta solo PD, CC0, CC BY e CC BY-SA. Scarica con curl: `upload.wikimedia.org` risponde 429 a Python `requests`, e gli originali hanno limiti più stretti, perciò usa le miniature standard da 1920 o 1280 px. Poi scrive le copie ridotte, `credits.json`, `js/images.js` e `LICENSES/IMMAGINI.md`.
- In pagina ogni sezione ha `<div class="gal" data-gal="SEZIONE">`: una striscia con scroll-snap e la vista grande in un `<dialog>` (frecce, Esc).
- Didascalie e autori sono in italiano. Prima di aggiungere un'immagine, guardala: deve corrispondere alla didascalia.

## Vincoli e scelte

- **CSP di claude.ai.** Nessuna risorsa remota tranne Google Fonts. Le immagini e i fondi sono file dell'artifact. I link a Commons (`a[data-c]`) e a it.wikipedia (`a[data-w]`) li genera lo script.
- **Cifre.** Morti e combattenti sono stime: dove le fonti divergono molto, la pagina dà un intervallo. Non presentare come certe cifre contestate. Ogni dato nuovo va controllato su una fonte solida e, se è il caso, aggiunto alla sezione `fonti`.
- **Telefono.** Su telefono le tavole hanno `min-width: 680px` e scorrono di lato dentro `.mapbox`, partendo dal centro (`sx`).
- **Licenze.** Fondi ODbL; tavole con dati ALPAGE CC BY-SA 2.0 con «© ALPAGE: autori»; attribuzione in ogni tavola (`ATTR` in `build_geo.py`). Vedi `LICENSES/DATI.md`.
- **Privacy.** Non mettere dati personali negli User-Agent o nelle richieste a servizi esterni: gli script usano un nome di client generico.

## Rigenerare e verificare

```sh
uv sync                                # venv .venv e dipendenze
uv run pave fetch-geo                  # ALPAGE + estratti OSM BBBike in geo/raw/
uv run pave osm paris                  # e berlin, vienna
uv run pave build [ID ...]             # fondi; --debug scarica anche il Plan IGN per debug.html
uv run pave route --all                # routes.js
uv run pave images fetch               # immagini e crediti
uv run pave shots                      # tutte le .fig a 1280 e 390 px, chiaro e scuro
uv run pave shots prova.html?m=ID --w 1280 --themes light [--zoom N | --view o,s,e,n]
uv run pave shots --gal [SEZIONI]      # gallerie e vista grande
uv run ruff check && uv run ruff format --check && uv run mypy && uv run pytest
```

Python: ruff (regole E F W I UP B SIM RUF PTH N, righe da 120), mypy `--strict` su `src/pave` e `tests`, pytest. Il codice nuovo va tipizzato e deve passare tutti e quattro i controlli. Le rigenerazioni sono deterministiche: dopo `pave build` e `pave route --all` non deve esserci diff sui dati, salvo modifiche volute.

`shots.py` serve `site/` con una CSP simile a quella di claude.ai e salva gli screenshot in `shots/`. Stampa poi errori di console, risorse bloccate e sovrapposizioni tra numeri, etichette e controlli. Guarda sempre gli screenshot, non solo il report. Per le posizioni, `debug.html` sovrappone tutto al Plan IGN attuale.

Pubblicazione con `publish_files` sull'artifact esistente: `index.html`, `css/`, `js/`, `data/base/` e `img/`, senza `debug/`, `debug.html` e `prova.html`.

## Prossima wave: tavole animate e interattive

Il modello dei dati è già pronto:
- ogni elemento, numero e voce della chiave ha `data-n`, `data-ph` (fase) e `data-pi` (indice della fase);
- `ATLAS.phases(svg)` restituisce le fasi;
- `ATLAS.zoom(svg, viewBox)` e `ATLAS.focusItem(svg, n)` muovono la vista.

Metodo consigliato, senza librerie:
- un cursore temporale per tavola, con play e pausa, che mostra le fasi una dopo l'altra;
- Web Animations API con `stroke-dashoffset` per disegnare le frecce, e dissolvenze per zone e simboli;
- zoom animato interpolando la viewBox;
- scrollytelling con IntersectionObserver, cioè il testo che guida la tavola;
- tutto spento con `prefers-reduced-motion`.

Attenzione: il livello dei simboli si ridisegna a ogni zoom, quindi lo stato dell'animazione va riapplicato dopo `overlay()`.

## Idee ancora aperte

- Animazione delle fasi (vedi sopra).
- Tavole regionali per il 1870–71 (assedio prussiano, forti) e per il 1944 (avanzata della 2ª DB da Rambouillet).
- Fondi più fedeli per il 1871: oggi sono isolati OSM con le vie posteriori tolte, non una pianta del 1871.
- Scelta di una licenza per testi e codice.
