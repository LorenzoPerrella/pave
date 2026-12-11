# Parigi in armi, 1789–1968

Pagina HTML unica (`index.html`), in italiano: un atlante illustrato delle insurrezioni di Parigi dal 1789 al 1968, con particolare attenzione agli aspetti tattici e militari e alle dinamiche di piazza. Nata da una conversazione su claude.ai e pubblicata come artifact: https://claude.ai/artifact/DoZvPPmY9r2brvwFf5RwxE (slug `67ae2a50-4cf3-49f5-9918-a090109b6d5b`).

## Le domande di partenza

1. Quando una manifestazione oceanica bastava a far cadere un governo?
2. Quando si arrivava davvero al conflitto armato?
3. Ci sono stati momenti in cui la sinistra ha scelto deliberatamente l'insurrezione per andare al potere?

La tesi della pagina: la piazza basta quando la forza armata del regime (esercito o Guardia nazionale) non vuole o non può sparare (1789, febbraio 1848, settembre 1870). Si combatte davvero quando una parte della truppa resta fedele e il comando accetta di usare l'artiglieria in città (1792, 1830, giugno 1848, 1871, 1944). L'insurrezione per scelta vince solo se chi la lancia ha già una forza armata (sezioni nel 1792–93, FFI con la 2ª DB nel 1944). I colpi di mano di minoranza (1839, maggio 1848, 1849, 1870) falliscono tutti, e nel '68 PCF e CGT scelgono di non insorgere.

## Episodi coperti (id delle sezioni)

`e1789`, `e1792` (con il 1791), `e1793`, `e1795` (termidoro, pratile, vendemmiaio), `e1830`, `e1839` (1832, 1834, 1839 e Bugeaud, con lo schema tattico), `e1848f`, `e1848g` (con il 13 giugno 1849), `e1851` (colpo di Stato e Haussmann), `e1871` (4 settembre, 18 marzo, Settimana di sangue), `e1934`, `e1944`, `e1968`, `sintesi` (tre regole e tabella riassuntiva).

Due precisazioni storiche già inserite, in riquadri `.call`:
- il 10 agosto 1792 non porta al potere i giacobini come partito (all'inizio la Convenzione è guidata dai girondini; la Montagna arriva il 2 giugno 1793);
- il maximum: quello sul grano è del 4 maggio 1793, il maximum generale del 29 settembre 1793, dopo la giornata del 4–5 settembre. Non c'entra il 2 giugno.

## Com'è fatto il file

- Tutto in un file: CSS a blocchi per sezione, HTML, uno script alla fine dentro `{ }`.
- Font: Spectral (testo) e IBM Plex Sans Condensed (mappe, legende, tabelle), da Google Fonts.
- Colori come variabili CSS con `light-dark()`: `--ins` rosso (insorti), `--gov` blu (governo), `--def` ocra (truppe che passano con la folla), `--rgt` marrone (leghe e realisti), `--ger` grigio (tedeschi), `--all` verde acqua (2ª DB e Alleati). Il tema scuro funziona sia con `prefers-color-scheme` sia con `data-theme` sulla radice.

### Le mappe (generate in JS)

Ogni `<svg class="map" data-map="ID">` viene disegnato da `render(id, svg)` a partire da `MAPS[ID]`. La legenda va in `[data-legend=ID]`, la chiave numerata in `[data-key=ID]`.

- `P`: luoghi in un sistema di coordinate schematico, 1000 × ~720, con il nord in alto: `[x, y, etichetta, ancora]`, dove l'ancora `e|w|n|s` indica dove va l'etichetta.
- `WALL.f` è il muro dei Fermiers généraux (1785–1860), `WALL.t` la cinta di Thiers (1841–44). `SEINE` è il tracciato della Senna; `STREETS` sono gli assi principali, disegnati in grigio chiaro.
- Una mappa ha: `view` (ritaglio `[x, y, w, h]`; testi e simboli scalano con `k = w/1000`), `wall` (`'f'`, `'t'`, `'ft'` o `''`), `lm` (chiavi di `P` da etichettare), `anc` (ancore sostituite solo per quella mappa), `lab` (etichette sostituite), `names` (nomi in legenda sostituiti per lato), `it` (elementi).
- Tipi di elemento in `it`, con il campo `t`:
  - `a`: freccia (`p`: punti, smussati con curve quadratiche; `dash` per il tratteggio)
  - `z`: zona (`e: [cx, cy, rx, ry]` oppure `d`: path)
  - `b`: barricate
  - `k`: cannoni
  - `f`: incendi
  - `x`: scontro (stella)
  - `p`: punto
  - `l`: linea di fronte, con `lab` e `lp`
  - `r`: nuovo boulevard di Haussmann
  - `q`: solo il numero, senza simbolo
- Campi comuni: `s` (lato: `ins | gov | def | right | ger | all | neu`), `n` (numero nella chiave), `np` (posizione del numero; va messa a mano per non coprire le etichette), `x` (testo nella chiave), `at` (chiave di `P`, in alternativa a `p` per i punti).
- Schema tattico: `tactics()` con il testo in `TACT`.

Le sovrapposizioni tra etichette e numeri sono state sistemate a mano guardando gli screenshot. Se aggiungi o sposti qualcosa, ricontrolla.

## Vincoli e scelte

- Come artifact di claude.ai la pagina gira sotto una CSP: nessuna immagine remota (solo data: URI o file dell'artifact), niente fetch esterni. Per questo le immagini d'epoca sono link a Wikimedia Commons (`a[data-c]` → ricerca MediaSearch) e a it.wikipedia (`a[data-w]`). Gli href vengono generati dallo script. Se la pagina vivrà fuori da claude.ai, si possono incorporare immagini di pubblico dominio scaricate da Commons (per esempio Houël, Duplessis-Bertaux, Delacroix, Daumier, i dagherrotipi di Thibault del 1848, le foto della Comune).
- Le cifre (morti, combattenti) sono stime: dove le fonti divergono molto, la pagina dà un intervallo. Non presentare come certe cifre contestate.
- Su telefono le mappe hanno `min-width: 680px` e scorrono di lato dentro `.mapbox`.

## Anteprima e verifica

Apri `index.html` nel browser. Per controllare le mappe si può usare Playwright con Chrome e fare uno screenshot di ogni `.fig`, a 1280 px e a 390 px, sia in tema chiaro sia in tema scuro.

## Idee per i prossimi passi (non ancora fatte)

- Incorporare immagini d'epoca di pubblico dominio come file locali.
- Mappe di dettaglio: il Carrousel il 10 agosto 1792, la barricata del Faubourg Saint-Antoine nel giugno 1848, rue Gay-Lussac il 10–11 maggio 1968.
- Possibili episodi aggiunti: 5–6 ottobre 1789 e 4–5 settembre 1793 con una mappa propria, 1827, Vienna e Berlino nel 1848 come confronto.
