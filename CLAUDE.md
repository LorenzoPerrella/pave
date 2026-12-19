# Pavé, atlante delle insurrezioni urbane

Atlante illustrato in italiano delle insurrezioni urbane. Il volume I, «Parigi in armi, 1789–1968», segue le insurrezioni di Parigi attento agli aspetti tattici e militari e alle dinamiche di piazza; sotto «Altre città» ci sono i confronti (Berlino, Vienna e Milano nel 1848, Dublino nel 1916, Pietrogrado nel 1917, Berlino nel 1919, Barcellona nel 1936, Napoli nel 1943, Varsavia nel 1944). È un sito statico che si apre in locale, anche con doppio clic su `dist/index.html`; in futuro su GitHub Pages. È nato come artifact di claude.ai, fermo alla wave 1 e non più aggiornato: nessun vincolo di claude.ai vale più. Il repo è su GitHub, privato: `LorenzoPerrella/pave` (remoto `origin`). I messaggi di commit sono in italiano. Licenze: testi e tavole CC BY-SA 4.0 (le tavole con dati ALPAGE CC BY-SA 2.0), codice MIT (`LICENSE`, `LICENSES/`).

## Le domande di partenza

1. Quando una manifestazione oceanica bastava a far cadere un governo?
2. Quando si arrivava davvero al conflitto armato?
3. Ci sono stati momenti in cui la sinistra ha scelto deliberatamente l'insurrezione per andare al potere?

La tesi della pagina:

- La piazza basta quando la forza armata del regime (esercito o Guardia nazionale) non vuole o non può sparare: 1789, febbraio 1848, settembre 1870, Berlino nel marzo 1848, Pietrogrado nel febbraio 1917.
- Si combatte davvero quando una parte della truppa resta fedele e il comando accetta di usare l'artiglieria in città: 1792, 1830, giugno 1848, 1871, 1944, Vienna nell'ottobre 1848; rovesciata a Barcellona nel luglio 1936, dove si ribella l'esercito e la forza pubblica resta fedele.
- L'insurrezione per scelta vince solo se chi la lancia ha già una forza armata: le sezioni nel 1792–93, i bolscevichi a Pietrogrado nell'ottobre 1917 (Guardia rossa e guarnigione), le FFI con la 2ª DB nel 1944. La controprova è Varsavia nel 1944: l'AK, armata per un quarto, conta sull'Armata rossa, che si ferma sulla Vistola.
- I colpi di mano di minoranza falliscono tutti: 1839, maggio 1848, 1849, 1870; fuori da Parigi Dublino nella Pasqua del 1916 e Berlino nel gennaio 1919. Dublino mostra il limite delle regole: la sconfitta, con le esecuzioni, cambia l'opinione del paese.
- Nel '68 PCF e CGT scelgono di non insorgere.

## Episodi e tavole

Ogni episodio è una pagina `web/episodi/<file>.html`; l'elenco ordinato (id, file, etichetta, data, titolo, città, tavole) è in `web/src/episodes.ts`, e un test controlla che coincida con le pagine. Le pagine generali:

- `web/index.html`, la home: le tre domande, la tavola d'Europa con le città, le corsie del tempo (una per città), le regole generali e la tabella di sintesi di tutte le città;
- `web/parigi.html`, il volume di Parigi: pianta d'insieme, cronologia verticale con i regimi, indice degli episodi, regole e sintesi di Parigi;
- `web/idee.html`, «Le idee dell'insurrezione»: Bugeaud, Haussmann, Blanqui, Engels, Lenin, Trockij e Gramsci con le loro parole, messi alla prova delle tavole con i link diretti (un riquadro «Il verdetto delle tavole» per autore); poi il glossario e «Chi è chi», generati da `data/glossary.ts` e `data/people.ts`. Ha il suo registro, `docs/verifica/idee.md`;
- `web/percorso.html`, «Il percorso: le tre regole in dodici tappe»: dodici link diretti a tavola e fase, raggruppati per regola, da `data/tour.ts` (elenco generato in build da `tour.ts`, segnaposto `<!--pave:tour-->`); i testi riprendono chiavi ed episodi, niente fatti nuovi. Le tappe aprono la pagina con `?tappa=N`, e `page/tour.ts` mostra in basso la barra con la tappa precedente e la successiva;
- `web/epilogo.html`, «Dopo il '68: la regola regge?»: cinque schede (Lisbona 1974, Bucarest e Pechino 1989, Il Cairo 2011, Kiev 2014) con chi ha le armi, che cosa succede, i morti e «La regola, in una riga», la carta di localizzazione `mepilogo` e «Che cosa ne resta». Registro `docs/verifica/epilogo.md`, fonti nella sezione `epilogo` di `data/sources.ts`;
- `web/numeri.html`, «I numeri»: la matrice delle giornate per tipo ed esito e i morti in scala logaritmica (da `events.ts`, campo `dead`), e la larghezza delle vie del centro di Parigi nel 1830 e oggi (`pave analysis widths`); le figure le genera `analysis.ts` in build. Registro `docs/verifica/numeri.md`; i numeri della misura nel testo stanno in `<span data-w="…">` e un test li confronta con `widths.gen.json`;
- l'apparato, con una sotto-navigazione comune: `web/fonti.html` (bibliografia generata da `data/sources.ts`, cartografia, licenze), `web/metodo.html` («Come è fatto»: fondi, piante, simboli, controlli, limiti dichiarati, dati scaricabili, link diretti), `web/verifica.html` (i registri di `docs/verifica/` convertiti in build).

**Schema di un episodio.** Contesto e dinamica (con titoli propri), «Perché finisce così» con il riquadro «La regola, in una riga», «La voce» (testi d'epoca, tradotti da noi; l'originale sta nel registro con la riga «voce»; i testi non liberi solo in citazione breve), «La posta in gioco», «Che cosa dice delle tre regole» (le tre regole in grassetto, una voce ciascuna), «Confronto» con i link ad altri episodi, poi «Le tavole», la galleria e le note. Le opere citate nella voce stanno nella sezione `testi` di `data/sources.ts`.

**Le giornate** (`web/src/data/events.ts`) sono la fonte unica di corsie, cronologia, striscia «sei qui» e tabelle di sintesi: una voce per giornata con data, città, episodio, tipo (`folla|battaglia|colpo|repressione`: la forma del simbolo), chi vince (`ins|gov|mix`: il colore), `chosen` (insurrezione per scelta: l'anello) e, se va in tabella, la riga `syn`. Nello stesso file `CITIES`, `REGIMES` (i regimi francesi) e `CONTEXT` (guerre e svolte in grigio). `web/src/chronology.ts` genera l'HTML statico, inserito in build come le parti di `chrome.ts` (segnaposto `<!--pave:lanes-->`, `<!--pave:chrono-->`, `<!--pave:syn-->`, `<!--pave:syn:parigi-->`, `<!--pave:cities-->`). Il campo `dead` (`lo`, `hi`, `open`, `w`: chi è contato) riprende le cifre dei morti della pagina dell'episodio, per il grafico di `numeri.html`. Nuova giornata o nuovo episodio: prima `events.ts`; i test di `chronology.test.ts` controllano che ogni episodio abbia almeno una giornata della sua città.

**Navigazione.** Nelle pagine di Parigi la barra elenca gli episodi del volume e sotto c'è la striscia «sei qui» con tutte le giornate; altrove la barra elenca le città. Precedente e successivo restano dentro la città (Parigi) o tra le altre città; ai capi si torna al volume o alla home. In tutte e due le barre, in fondo, «Idee», «Numeri» e «Fonti»; l'epilogo è linkato dal piede del sito, dalla sintesi della home e dal «Confronto» del 1968.

**Ricerca e scorciatoie.** La lente nella barra (o «/») apre la ricerca (`page/search.ts`): l'indice si costruisce nel browser dai dati già nel bundle (pagine, episodi, giornate di `events.ts`, persone, parole del glossario, luoghi, voci della chiave con il link diretto alla fase), senza file a parte; tutte le parole della domanda devono esserci, senza badare ad accenti e maiuscole, e il titolo pesa più del resto. «?» (o il link nel piede) apre il pannello delle scorciatoie (`page/keys.ts`): una scorciatoia nuova va scritta anche lì.

**Glossario e «Chi è chi».** `data/glossary.ts` (parole: `t`, forme `m`, definizione `d`) e `data/people.ts` (persone: `n`, `m`, `d`, senza date di nascita e morte); le definizioni riprendono quello che le pagine già dicono, niente fatti nuovi. In build `gloss.ts` collega negli episodi la prima occorrenza di ogni voce, solo nel testo di paragrafi ed elenchi dentro `<main>` (non nei titoli, nei link, nelle citazioni, nelle didascalie, nelle tabelle), con confine di parola e le maiuscole; `only` limita le parole ambigue («Comune», «sezioni», «Soviet») agli episodi elencati. Il link porta alla voce di `idee.html` (`#g-ID`, `#p-ID`) e apre la scheda delle note (`data-g`); gli elenchi di `idee.html` dicono in quali episodi è collegata ogni voce. Un test controlla che ogni parola del glossario sia collegata almeno una volta.

| Sezione    | Episodio                                          | Tavole                                                                                 |
| ---------- | ------------------------------------------------- | -------------------------------------------------------------------------------------- |
| (home)     | le città d'Europa                                 | `meuropa`                                                                              |
| (Parigi)   | pianta d'insieme (parigi.html)                    | `m0`                                                                                   |
| `e1789`    | 14 luglio; 5–6 ottobre                            | `m1789`, `m1789o` (regionale Parigi–Versailles)                                        |
| `e1792`    | 1791, 20 giugno, 10 agosto                        | `m1792`, `d1792` (dettaglio: Tuileries e Carrousel)                                    |
| `e1793`    | 31 maggio–2 giugno; 4–5 settembre                 | `m1793`, `m1793s`                                                                      |
| `e1795`    | termidoro, pratile, vendemmiaio                   | `m1794`, `m1795`                                                                       |
| `e1827`    | rue Saint-Denis, novembre 1827                    | `m1827`                                                                                |
| `e1830`    | Tre Gloriose                                      | `m1830`                                                                                |
| `e1839`    | 1832, 1834, 1839, Bugeaud                         | schema tattico (`tactics()`)                                                           |
| `e1848f`   | febbraio 1848                                     | `m1848f`                                                                               |
| `e1848g`   | giugno 1848, 13 giugno 1849                       | `m1848g`, `d1848` (dettaglio: Faubourg Saint-Antoine)                                  |
| `e1848b`   | Berlino 1848                                      | `mberlin`                                                                              |
| `e1848v`   | Vienna 1848                                       | `mwien`, `dwien` (dettaglio: la città interna)                                         |
| `e1848m`   | Milano, Cinque giornate                           | `mmilano`, `dmilano` (dettaglio: Porta Tosa, 22 marzo)                                 |
| `e1916d`   | Dublino, Pasqua 1916                              | `mdublino`, `ddublino` (dettaglio: Sackville Street, il GPO e Moore Street)            |
| `e1917p`   | Pietrogrado, febbraio e ottobre 1917              | `mpietro17f`, `mpietro17o`, `dzimny` (dettaglio: il palazzo d'Inverno, 25–26 ottobre)  |
| `e1919b`   | Berlino, gennaio e marzo 1919                     | `mberlin19`, `dberlin19` (dettaglio: il quartiere dei giornali)                        |
| `e1936b`   | Barcellona, 19–20 luglio 1936                     | `mbarcellona`, `dbarcellona` (dettaglio: il centro, da plaça de Catalunya al porto)    |
| `e1943n`   | Napoli, Quattro giornate                          | `mnapoli`, `dnapoli` (dettaglio: il Vomero)                                            |
| `e1944w`   | Varsavia, 1° agosto – 2 ottobre 1944              | `mvarsavia` (fasi per settimane), `dvarsavia` (dettaglio: la Città vecchia e i canali) |
| `e1851`    | colpo di Stato, Haussmann                         | `m1851`                                                                                |
| `e1871`    | 4 settembre 1870, 18 marzo, Settimana di sangue   | `m1871a`, `m1871b`                                                                     |
| `e1934`    | 6 febbraio                                        | `m1934`                                                                                |
| `e1944`    | Liberazione                                       | `m1944`                                                                                |
| `e1968`    | maggio                                            | `m1968`, `d1968` (dettaglio: rue Gay-Lussac, 10–11 maggio)                             |
| `sintesi`  | regole e tabelle (home e parigi.html)             |                                                                                        |
| `fonti`    | bibliografia, cartografia e crediti (fonti.html)  |                                                                                        |
| (metodo)   | come è fatto, dati, link diretti (metodo.html)    |                                                                                        |
| (verifica) | registri di verifica (verifica.html)              |                                                                                        |
| (idee)     | le idee, glossario, «Chi è chi» (idee.html)       |                                                                                        |
| (numeri)   | matrice, morti, larghezza delle vie (numeri.html) |                                                                                        |
| (epilogo)  | dopo il '68: cinque piazze (epilogo.html)         | `mepilogo`                                                                             |

Precisazioni storiche già inserite in riquadri `.call`:

- il 10 agosto 1792 non porta al potere i giacobini come partito: all'inizio la Convenzione è guidata dai girondini, la Montagna arriva il 2 giugno 1793;
- il maximum: quello sul grano è del 4 maggio 1793, il maximum generale del 29 settembre 1793, dopo la giornata del 4–5 settembre; non c'entra il 2 giugno;
- la lezione comparata di Berlino e Vienna: decide l'esercito;
- Milano, Berlino, Vienna: Radetzky lascia la città per salvare l'esercito e ad agosto, dopo Custoza, rientra.
- Pietrogrado 1917: le date sono nel calendario giuliano, con il gregoriano tra parentesi; a febbraio decide la guarnigione che passa con la folla, a ottobre vince chi ha già la guarnigione dalla sua (la prima e la terza regola nella stessa città).
- Barcellona 1936: il golpe fallisce perché la forza pubblica (guardie d'assalto, poi Guardia civil) resta fedele e combatte con gli operai della CNT; non è un'insurrezione per scelta, ma alla fine le armi della città sono della CNT. Le versioni sulla resa dei Carmelitani (Paz e Aróstegui) sono date tutte e due.
- Dublino 1916: un colpo di mano di minoranza (poco più di mille uomini, il contrordine di MacNeill, nessuna forza capace di vincere); la regola vale per la battaglia, ma le esecuzioni cambiano l'opinione e nel 1918 vince il Sinn Féin.
- Berlino 1919: comitato rivoluzionario senza piano, guarnigione e marinai neutrali, KPD che non prepara la rivolta; la repressione la ordina un governo socialdemocratico con i Freikorps. Le cifre di morti di gennaio e marzo sono intervalli.
- Napoli 1943: decide l'esercito che se ne va (Kesselring sul Volturno), la città decide come se ne va (ostaggi, rastrellamenti); non è un'insurrezione per scelta.
- Varsavia 1944: insurrezione per scelta senza forza propria sufficiente, con l'esercito esterno che non arriva: la controprova di Parigi 1944. Perché l'Armata rossa si fermi è discusso (perdite e stanchezza, ma anche il rifiuto degli aeroporti agli Alleati): la pagina dà le due ragioni. Le zone della tavola d'insieme vengono dalla pianta britannica del 1944 e sono le notizie arrivate a Londra, non un rilievo.

## Struttura

```
web/                       sito: sorgente di Vite (TypeScript, CSS, HTML)
  index.html               home: domande, tavola d'Europa, corsie del tempo, regole, sintesi di tutte le città
  parigi.html              volume I: pianta d'insieme, cronologia con i regimi, indice, sintesi di Parigi
  episodi/<file>.html      una pagina per episodio
  fonti.html               bibliografia (da data/sources.ts), cartografia, licenze
  metodo.html              come è fatto: fondi, piante, controlli, limiti, dati scaricabili, link diretti
  verifica.html            registri di docs/verifica/ convertiti in build
  idee.html                le idee dell'insurrezione alla prova delle tavole, glossario, «Chi è chi»
  numeri.html              matrice delle giornate, morti, larghezza delle vie nel 1830 e oggi
  epilogo.html             dopo il '68: cinque piazze dal 1974 al 2014
  percorso.html            il percorso guidato: le tre regole in dodici tappe
  prova.html               una tavola alla volta: prova.html?m=ID (anche nella build, non linkata)
  pilota.html              i pilot della wave 4: che cosa provare (anche nella build, non linkata)
  trailer.html             trailer di un episodio: trailer.html?ep=ID (non linkata; pave video lo registra)
  debug.html               fondo e luoghi sopra il Plan IGN (solo npm run dev; raster in web/debug/)
  src/
    main.ts                ingresso unico: tema, schema tattico, gallerie, tavole, link diretti, note
    episodes.ts            elenco ordinato degli episodi
    chrome.ts              testa, barra, precedente/successivo, piede, indice: HTML statico inserito in build
    chronology.ts          corsie, cronologia verticale, striscia «sei qui», sintesi: HTML statico da data/events.ts
    md.ts verifica.ts      Markdown minimo e pagina dei registri di verifica
    minimap.ts             mini-carta in testa agli episodi (build)
    notes.ts               note con le fonti dai registri: nel testo (build) e nella chiave (virtual:pave-notes)
    gloss.ts               link del glossario negli episodi ed elenchi di idee.html (build)
    analysis.ts            figure di numeri.html: matrice, morti, piante delle vie (build)
    atlas/                 renderer delle tavole
      types.ts             MapDef, Item (unione su t), Side, Place, BaseData
      project.ts geom.ts   proiezione e geometria
      prepare.ts base.ts overlay.ts legend.ts zoom.ts load.ts index.ts
    anim/                  timeline.ts (motore), player.ts, scrolly.ts
    page/                  theme.ts gallery.ts tactics.ts root.ts notes.ts (scheda delle note e del glossario)
                           deeplink.ts hash.ts (link diretti #ID/fase/vista) tour.ts (barra del percorso)
                           search.ts (ricerca) keys.ts (pannello delle scorciatoie)
                           guide.ts pave-glyph.ts (Pavé, la guida: suggerimenti e pose)
                           world.ts preview.ts (la carta come mondo, scheda d'anteprima)
                           story.ts («Guarda la giornata»: tavola a schermo intero con i sottotitoli)
                           hud.ts (barra di lettura e indice a pallini degli episodi)
                           trailer.ts (trailer.html e la finestra del video dalla scheda d'anteprima)
    data/
      places.ts            PLACES: chiave -> [lon, lat, etichetta, ancora]
      tracks.ts            tracciati disegnati a mano usati da più tavole
      maps/<episodio>.ts   le tavole di ogni episodio (satisfies Record<string, MapDef>); europa.ts, parigi.ts ed epilogo.ts per home, volume ed epilogo
      events.ts            giornate, città, regimi e contesto: fonte di corsie, cronologia e sintesi
      sources.ts           bibliografia con id e nomi usati dai registri (k)
      glossary.ts people.ts glossario e «Chi è chi»
      export.ts            dati scaricabili: giornate (JSON, CSV), luoghi ed elementi delle tavole (GeoJSON)
      routes.gen.json      percorsi (generato da pave route --all)
      widths.gen.json      larghezza delle vie del centro di Parigi (generato da pave analysis widths)
      images.gen.json      immagini con crediti (generato da pave images fetch)
      trailers.json        trailer: domanda, tavola, fasi, immagini (letto anche dai test degli asset)
    styles/                base.css atlas.css page.css
  public/
    data/base/<id>.json    fondi già proiettati (generati da pave build)
    img/                   <id>.jpg (1600 px), <id>-t.jpg (520 px di altezza), credits.json
    dz/<id>/               piramidi DZI delle immagini a zoom profondo (generate da pave images fetch)
    tiles/<pianta>/<r>/    tasselli WebP delle piante d'epoca (generati da pave plans tiles)
    tiles/rilievo-<città>/ tasselli del rilievo ombreggiato (generati da pave relief)
    mascotte/              la guida Pavé: testa.webp, mano.webp, pose.js, icona.png (generati da pave mascotte)
    video/                 <episodio>.mp4 e la locandina <episodio>.jpg (generati da pave video trailer)
dist/                      build (npm run build, ignorata da git): si apre con doppio clic; dist/dati/ i dati scaricabili
src/pave/                  pacchetto Python, CLI unica `pave` (pyproject.toml, uv, venv .venv)
  cli.py paths.py          comandi e percorsi del repo
  geo/                     proj gpkg svg fetch osm build route where mapsfmt georef tiles plans hist analysis relief
  images/                  commons search fetch deepzoom
  mascot/                  la guida Pavé: scene (rendering 3D della pietra), strokes (tratti a fumetto), cli
  qa/                      shots check video mp4 (trailer in MP4, senza ffmpeg)
scripts/export-data.mjs    esporta tavole, luoghi ed episodi in JSON per pave check
tests/                     pytest (test_assets: nessun file orfano in web/public)
config/images.json         elenco delle immagini
geo/maps.json              per ogni tavola: era del fondo, anno, pianta d'epoca (plan), rilievo (relief), bbox, etichette delle vie (sl), bastille
geo/plans.toml             piante d'epoca: titolo, attribuzione, sorgente (scansione o WMS IGN), livelli
geo/relief.toml            rilievo ombreggiato per città: modello del terreno, smussamento, esagerazione, attribuzione
geo/gcp/<pianta>.toml      punti di partenza e punti fissi scelti a mano; <pianta>.json: modello e punti della georeferenziazione
geo/hist/<città>.toml      aree ricalcate a mano sulle piante d'epoca; <città>.geojson: fondo d'epoca (generato da pave hist)
geo/routes.json            punti di passaggio dei percorsi
geo/raw/                   dati grezzi (ignorata da git)
docs/verifica/             registro della verifica: auto.md (generato da pave check), tavole.md, un file per episodio
LICENSE                    MIT (codice)
LICENSES/                  TESTI.md (CC BY-SA 4.0), DATI.md (fonti e licenze), IMMAGINI.md (generato)
package.json tsconfig.json vite.config.ts biome.json
```

**Build per file://.** In sviluppo Vite serve `web/` con i moduli ES e i fondi in JSON. La build (`vite.config.ts`) produce un solo bundle IIFE (`dist/assets/pave.js`) e un CSS, copia le pagine con percorsi relativi (`<html data-root>`: `./` o `../`; i link puntano a `index.html` esplicito) e scrive i fondi come `data/base/<id>.js`, caricati come `<script>`. Niente moduli ES e niente `fetch` in produzione: è quello che permette il doppio clic.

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

- Proiezione: equirettangolare locale in metri, con il nord in alto. È la stessa in `src/pave/geo/proj.py` e in `web/src/atlas/project.ts` (un test vitest la confronta).
- `pave build` legge `geo/maps.json` e scrive per ogni tavola acque, ponti, isolati, parchi, mura, strade fuori città ed etichette di vie, ritagliati alla bbox.
- Le ere del fondo:
  - `1791`: ALPAGE, isolati e vie da Verniquet;
  - `1830`: ALPAGE, catasto Vasserot 1810–36;
  - `osm`: isolati ricavati togliendo le vie OSM, senza le vie aperte dopo `year`;
  - `region`: Parigi 1791, Senna, boschi e Versailles da OSM;
  - `berlin`: isolati ricalcati per colore dalla pianta di Selter del 1846 (`pave hist berlin`; i campi, tinti anch'essi, tengono solo le case), OSM fuori dalla pianta; acque e nomi da OSM. Mancano i canali interrati (Königsgraben, Grüner Graben) e il muro daziario.
  - `vienna`: cinta bastionata e rivellini dal livello comunale «Stadtbefestigung» (OGD, CC BY 4.0, scaricato da `fetch-geo`), con il fronte della Burg rifatto nel 1817–24 e senza la Burgbastei saltata nel 1809; spalti dal verde della pianta di Guldenstein del 1832 (`pave hist vienna`) più le aree a mano; isolati OSM fuori dagli spalti. Il Linienwall segue il Gürtel (indicativo).
  - `milano`: isolati OSM senza le vie aperte dopo il 1848 (`MI_EXCL`), mura spagnole dai viali dei Bastioni e, a nord-ovest, dal muro della piazza d'armi ricalcato sulla pianta della SDUK (`MI_NW`); cerchia del Naviglio dalle vie che la ricalcano, controllata sulla pianta; piazza d'armi, Foro e piazza del Duomo del 1848 dalle aree a mano di `geo/hist/milano.toml`. Proiezione con centro sul Duomo; le tavole scelgono la città con `city` in `geo/maps.json`.
  - `napoli`: edifici e mare ricalcati per colore dalla pianta del War Office del 1943 (`pave hist napoli`: edifici neri, mare celeste; tolte le scritte delle vie, i tratteggi delle colline e le scritte a mano di `geo/hist/napoli.toml`); Castel Sant'Elmo e il campo sportivo da OSM; parchi e nomi delle vie da OSM (estratto Overpass). `napoli_oggi` (isolati OSM di oggi) serve solo da riferimento alla georeferenziazione.
  - `pietrogrado`: isolati OSM (estratto Overpass) senza le vie e i ponti aperti dopo il 1917 (`PI_EXCL`), giardini dell'epoca (`PI_GREEN`); la piazza del Palazzo (`PI_PIAZZE`) e il Campo di Marte restano aperti. Negli estratti Overpass le aree grandi come la Neva hanno il punto interno fuori dal riquadro: `osm.py` le ritaglia al riquadro invece di scartarle.
  - `barcellona`: isolati OSM (estratto Overpass) senza le vie aperte dopo il 1936 (`BC_EXCL`), tenuti solo dove la pianta dell'Army Map Service del 1943 mostra la città costruita (`pave hist barcellona`: densità dell'inchiostro, più il nucleo a mano di `geo/hist/barcellona.toml`); mare dalla pianta più la costa OSM (`osm_sea`, che decide il lato del mare dal verso della linea di costa); la Rambla dai tratti pedonali (`BC_RAMBLA`); strade fuori città da `BC_ROADS`. `barcellona_oggi` serve solo da riferimento alla georeferenziazione.
  - `varsavia`: isolati OSM (estratto Overpass) senza le vie aperte dopo il 1944 (`VA_EXCL`), tenuti solo dove la pianta britannica dell'insurrezione mostra la città costruita (`pave hist varsavia`: rapporto tra luminanza e carta del dintorno, così le tinte delle zone non contano; più il nucleo a mano `citta` di `geo/hist/varsavia.toml`) e senza il ghetto raso al suolo nel 1943 (`rovine`, contorno indicativo); giardini dell'epoca (`VA_GREEN`). Il centro, ricostruito dopo il 1945, ha il disegno di oggi. `varsavia_oggi` serve solo da riferimento alla georeferenziazione.
  - `dublino`: isolati OSM (estratto Overpass) senza i ponti e le vie dei Docklands aperti dopo il 1916 (`DU_EXCL`), tenuti solo dove la pianta dell'Ordnance Survey (rilievo del 1906–08, riveduta nel 1931) mostra la città costruita (`pave hist dublino`: quanto la pianta è più scura della carta intorno, senza il rosso dei confini del borough). `dublino_oggi` serve solo da riferimento alla georeferenziazione.
  - `berlin1919`: isolati e acque ricalcati per colore dalla pianta di Straube del 1910 (1:4000), letta dal WMS del Landesarchiv già georeferenziata (`pave hist berlin1919`: le vie gialle e le piazze sopra 3000 m² sono aperte, i giardini verdi, l'acqua celeste); OSM fuori dalla pianta, nomi delle vie OSM (le tavole etichettano solo quelle con il nome di allora, con `sl`).
  - `europa`: tavola della home; coste, laghi (scalerank ≤ 6) e fiumi (≤ 8) di Natural Earth 1:10m in `geo/raw/ne/`, senza confini politici. Proiezione centrata su 12° E, 50° N: a scala di continente allunga il nord e schiaccia il sud (circa ±20% agli estremi). Il renderer scrive i testi oltre 4000 unità con una `transform`, perché i browser limitano il corpo del testo.
  - `mondo`: tavola dell'epilogo (`mepilogo`, anno 2014); come `europa`, con laghi (scalerank ≤ 3) e fiumi (≤ 4) di Natural Earth, dall'Atlantico alla Cina. Proiezione centrata su 55° E, 40° N: deforma molto ai margini e serve solo a dire dove.
- Mura: Fermiers généraux fino al 1860, cinta di Thiers dal 1844.

**Simboli.** Il fondo si ingrandisce con la viewBox. I simboli invece si ridisegnano a ogni livello di zoom, con dimensione costante sullo schermo: `k = PXK/scala`, con `PXK = 0.72`.

**Zoom (obbligatorio su ogni tavola).** Si può ingrandire in tutti questi modi:

- pulsanti;
- Ctrl/⌘ + rotella;
- pizzico;
- doppio clic;
- tastiera (`+ − 0` e frecce);
- clic su una voce della chiave, che porta la mappa su quell'elemento.

**Campi della tavola (`MapDef` in `web/src/atlas/types.ts`).** I tipi controllano anche le chiavi di `PLACES` e di `ROUTES`: un luogo o un percorso inesistente è un errore di `tsc`.

- `base`: id del fondo, se diverso dall'id della tavola.
- `lm`: chiavi di `PLACES` da etichettare.
- `anc`: ancora dell'etichetta per questa tavola (`e|w|n|s|ne|nw|se|sw`).
- `lab`: testo dell'etichetta.
- `names`: nomi in legenda per lato.
- `sx`: scorrimento orizzontale iniziale su telefono, frazione 0–1 (predefinita 0,5).
- `fs`: corpo delle etichette (predefinito 20).
- `phases`: le fasi in ordine, `{id, t, v, h}`: id (valore di `ph`), etichetta nel player, inquadratura `[lon0, lat0, lon1, lat1]`, momento del giorno (`alba|sera|notte`, solo se l'etichetta lo dice: un velo blu notte scurisce il fondo sotto i simboli). Obbligatorio se gli elementi hanno `ph`.
- `scrolly`: scrollytelling (la tavola resta ferma e la chiave diventa la sequenza dei passi); solo se la chiave segue l'ordine del tempo.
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
- `i`: immagine della galleria (`img`, id di `config/images.json`) appuntata in `at` o `p`: un riquadro con il segno della foto, il clic apre la vista grande. Solo dove la didascalia dice luogo e giorno; due riquadri troppo vicini si affiancano. Non sopra un luogo con etichetta e numero, se si può evitare.

**Campi comuni degli elementi.**

- `s`: lato, `ins|gov|def|right|ger|all|neu`.
- `n`: numero nella chiave.
- `x`: testo della chiave.
- `at`: chiave di `PLACES`.
- `np`: posizione forzata del numero.
- `ph`: fase in cui compare; `to`: fase dopo la quale si attenua (fronti superati, difese cadute).
- `u`: sulle frecce, reparto che si muove lungo il tracciato: `inf`, `cav`, `art`, `arm` (corazzati), `fol` (folla).

Coordinate sempre in `[lon, lat]` WGS84 con 5 decimali (circa 1 m).

**Ordine di posizionamento.**

1. Numeri con `np` manuale.
2. Etichette dei luoghi: l'ancora (di `PLACES` o di `anc`) è la preferita; se c'è collisione il renderer prova le altre otto posizioni.
3. Numeri automatici.

Prima di tutto viene riservato lo spazio della scala grafica (in basso a sinistra) e dei pulsanti di zoom (in alto a destra). Se aggiungi o sposti qualcosa, ricontrolla con `pave shots`: le sovrapposizioni le segnala lui.

**Strumenti per scrivere una tavola.**

- `pave where`: luoghi, vie, incroci, vie vicine, barricate lungo una via con l'angolo.
- `pave route`: percorso più breve sulle vie dell'epoca, attraverso punti dati. Si incolla in `geo/routes.json`, poi si lancia `pave route --all`.
- `pave fmt-maps`: riformatta `geo/maps.json` nel formato compatto (un test lo controlla).
- `pave check`: numeri e chiave, fasi, luoghi fuori tavola, distanza di luoghi (120 m), barricate (20 m) e vertici delle frecce (35 m) dalle vie dell'epoca, anacronismi (`SPAN` in `places.ts`, anni in cui il luogo esisteva). Le eccezioni verificate a mano vanno in `ALLOW` (`src/pave/qa/check.py`) con il motivo. Deve finire con 0 problemi aperti.

## Animazioni

`web/src/anim/`: `timeline.ts` (motore), `player.ts`, `scrolly.ts`.

- Lo stato è una funzione pura del tempo t ∈ [0, N] con N fasi: la fase j occupa [j, j+1), t = N è lo stato finale e statico, quello mostrato al caricamento. Nella fase corrente gli elementi compaiono e le frecce si disegnano (`pathLength=1` e `stroke-dasharray`, punta alla fine); le fasi passate restano attenuate, quelle future nascoste; il reparto (`u`) segue la freccia con `getPointAtLength`.
- Ogni elemento disegnato ha `data-i` (indice), `data-ph` e `data-pi`; lo stato si riapplica dopo ogni `overlay()` attraverso `A.hooks`, così zoom e animazione convivono.
- Player dentro `.mapwrap` (resta nello schermo intero): play/pausa, fase precedente e successiva, cursore, 1×/2×, «Tutto», «Segui». Spazio e frecce sulla barra. La camera va all'inquadratura della fase (le fasi senza `v` tornano alla vista intera se almeno una ce l'ha) e smette di seguire se si zooma a mano.
- Scrollytelling: con `scrolly` la colonna della mappa è sticky e ogni voce della chiave che attraversa il centro dello schermo porta la tavola alla sua fase; su telefono resta ferma solo la mappa con il player.
- `prefers-reduced-motion`: niente transizioni, le fasi compaiono intere, la camera salta.
- `ATLAS.anim(svg, t)` e `ATLAS.player(svg)` per gli strumenti; `pave shots --phases` (uno screenshot per fase) e `--video` (in `shots/video/`). I test nel browser sono in `tests/test_anim_e2e.py` e girano sulla build.

## Piante d'epoca

Sotto ogni tavola c'è il pulsante della pianta d'epoca (`raster.ts`, barra in `legend.ts`): accende i tasselli tra il fondo vettoriale e i simboli, con l'opacità regolabile. La scelta vale per tutte le tavole e resta in `localStorage` (`pave-plan`, `pave-plan-op`).

| Pianta        | Fonte                                                                   | Tavole                            | Errore medio |
| ------------- | ----------------------------------------------------------------------- | --------------------------------- | ------------ |
| `verniquet`   | Verniquet 1789–98, fac-simile BHVP (Commons)                            | 1789 (città), 1792, 1793, 1794–95 | circa 2 m    |
| `goujon1830`  | Girard, Goujon e Andriveau 1830 (Gallica, Commons)                      | m0, 1827, 1830, 1848, 1851        | circa 12 m   |
| `logerot1871` | Logerot e Smith 1871 (UWM, Commons)                                     | 1870–71                           | circa 18 m   |
| `ortho1950`   | IGN, ortofoto 1950–65 (WMS)                                             | 1934, 1944, 1968                  | –            |
| `cassini`     | Cassini, «exemplaire du roi» (IGN e Archives nationales)                | 5–6 ottobre 1789                  | –            |
| `berlin1846`  | Selter 1846, già raddrizzata (ZLB, Commons)                             | Berlino 1848                      | circa 21 m   |
| `wien1832`    | Guldenstein 1832, dal catasto (Dorotheum, Commons)                      | Vienna 1848                       | circa 14 m   |
| `milano1832`  | Clarke per la SDUK 1832 (Raremaps, Commons)                             | Milano 1848 (le due tavole)       | circa 12 m   |
| `pietro1917`  | Suvorin 1916–17, allegata a «Весь Петроград» (Commons)                  | Pietrogrado 1917 (le tre tavole)  | circa 18 m   |
| `napoli1943`  | War Office, G.S.G.S. 4380, 1943 (Princeton, `url`)                      | Napoli 1943 (le due tavole)       | circa 13 m   |
| `bcn1943`     | Army Map Service, 1:14.000, 1943 (UT Austin, Commons)                   | Barcellona 1936 (le due tavole)   | circa 13 m   |
| `waw1944`     | War Office, 1:50.000, le zone dell'insurrezione, 1944 (Commons, CC0)    | Varsavia 1944 (le due tavole)     | circa 19 m   |
| `dublin1931`  | Ordnance Survey 1:20.000, rilievo 1906–08, riveduta 1931 (BnF, Commons) | Dublino 1916 (le due tavole)      | circa 15 m   |
| `straube1910` | Straube 1910, 1:4000, WMS del Landesarchiv (dl-de/zero-2.0)             | Berlino 1919 (le due tavole)      | –            |

- **Griglia comune.** I tasselli sono 512 px nella proiezione della città (`city` in `plans.toml`, come in `geo/maps.json`): il tassello `(i, j)` al livello `r` (m/px) copre `x ∈ [i·512·r, (i+1)·512·r)`. Livelli da `finest` raddoppiando. Il fondo di ogni tavola (`R` nel JSON) elenca i tasselli che la toccano; il renderer sceglie il livello dai pixel dello schermo.
- **Georeferenziazione** (`pave plans georef`): da 2–5 punti scelti a mano (`geo/gcp/<pianta>.toml`) a un polinomio per foglio (il Verniquet ha 3×2 fogli con strisce bianche in mezzo), raffinato confrontando a finestre la scansione con gli isolati di riferimento (ALPAGE 1791, Vasserot, OSM) per correlazione di fase. Le maschere in pixel tolgono tabelle e cartigli; `clip` in `plans.toml` taglia fuori la campagna oltre il muro o la cinta. `deg` limita il grado del polinomio (Milano: 2, perché fuori dalle mura non ci sono finestre e un cubico si piega ai margini). I punti fissi (`anchors` nel `.toml`) entrano in ogni passata con peso 5 dove gli isolati di oggi non aiutano (a Milano Arena, Arco della Pace, Lazzaretto). Con `refine = false` (Berlino: la città è troppo cambiata per confrontarla con gli isolati di oggi) vale il polinomio dei soli punti a mano, e l'errore dichiarato è quello lasciandone fuori uno.
- **Fondi d'epoca** (`pave hist <città>`): dalla pianta raddrizzata a `geo/hist/<città>.geojson` (spalti di Vienna, isolati di Berlino, edifici e mare di Napoli, città costruita e mare di Barcellona, città costruita di Varsavia e di Dublino, isolati e acque di Berlino nel 1919), più le aree a mano di `geo/hist/<città>.toml` con il motivo (`kind`: `glacis`, `aperto`, `isolato`, `acqua`, `campo`, `citta`, `rovine`; `scritta` toglie una scritta della pianta dagli edifici); `pave build` la legge. Rigenerare dopo ogni nuova georeferenziazione della pianta.
- Le piante commerciali del 1830 e del 1871 sono meno precise del Verniquet: a zoom massimo si vedono scarti di qualche decina di metri. Il fondo vettoriale resta il riferimento per i simboli.
- `pave plans preview ID [bbox]` scrive in `shots/plans/` la pianta raddrizzata con sopra gli isolati di riferimento in rosso: è il controllo a occhio da fare dopo ogni georeferenziazione.

## Rilievo ombreggiato

Le tavole di Parigi, Napoli, Barcellona e Varsavia hanno sopra il fondo vettoriale (e sotto la pianta d'epoca e i simboli) un rilievo ombreggiato, acceso finché il lettore non lo spegne con «Rilievo» sotto la tavola (`localStorage` `pave-relief`). Le tavole lo scelgono con `relief` in `geo/maps.json`; il fondo lo elenca in `H` (come `R` per la pianta), l'attribuzione compare sotto la tavola quando è acceso.

- **Sorgenti** (`geo/relief.toml`): modelli digitali del terreno, senza edifici (a scala di città gli edifici di oggi sarebbero un anacronismo; niente DSM come Copernicus GLO-30). Parigi: RGE ALTI dal WMS della Géoplateforme con le quote in `image/x-bil;bits=32` (Licence Ouverte); Napoli: TINITALY 1.1 (WCS dell'INGV, UTM 32, CC BY 4.0); Barcellona: MDT05 dell'IGN spagnolo (WCS dell'IDEE, `Elevacion4258_5`, CC BY 4.0); Varsavia: NMT del GUGiK (WCS, EPSG:2180, `SCALEFACTOR` 0.2, richieste piccole con `chunk` perché i fogli mancanti tornano pieni di zeri: `zmin`). I GeoTIFF si leggono con PIL (tag 34264 o 33922/33550, nodata 42113), senza GDAL; le risposte restano in `geo/raw/relief/`.
- **Calcolo** (`pave relief`, `src/pave/geo/relief.py`): quote ricampionate sulla griglia della città, smussate (`sigma`, normalizzato sui vuoti: via trincee, riporti, muri dei quai, le faccette della TIN di TINITALY), ombreggiate con luce da nord-ovest a 45° ed esagerazione `z`. Il tassello è nero (ombra) o bianco (luce) con l'alfa nello scarto dal piano: il piano è trasparente, va bene sui due temi. Stessa griglia e stessi livelli delle piante (`build_tiles` con `render`).
- **Renderer**: gruppo `.rlf` subito dopo `.base`; i tasselli del rilievo non si sovrappongono (`eps = 0`), perché con l'alfa nei pixel la sovrapposizione raddoppierebbe l'ombra sulle giunte.
- `pave relief --preview ID` scrive l'ombreggiatura intera in `shots/relief/`: guardarla dopo ogni cambio di parametri. Il terreno è quello di oggi: lo dicono `metodo.html` e i limiti dichiarati.

## Apparato: note, registri, dati, link diretti

- **Registri di verifica** (`docs/verifica/`): `README.md`, `tavole.md`, un file per episodio (`<id>.md`), uno per le pagine generali con note (`idee.md`), `auto.md` (generato da `pave check`). Le tabelle con le colonne Affermazione | Dove | Fonti | Esito sono la fonte delle note. `verifica.html` li mostra tutti, in build (`md.ts`: titoli, paragrafi, elenchi, tabelle, grassetto, corsivo, codice, link; i link a `*.md` diventano ancore della pagina); ogni riga di affermazione ha l'ancora `v-<episodio>-<n>`. Sono pubblici: niente gergo di lavoro (branch, wave).
- **Note nel testo.** `<sup class="sn" data-v="Inizio dell'affermazione"></sup>` subito dopo la frase, prima della punteggiatura; più righe con `|`. In build diventano numeri, con l'elenco «Note: fonti e verifica» al segnaposto `<!--pave:note-->` in fondo a ogni episodio; senza JavaScript il numero porta all'elenco. I test controllano che ogni rimando trovi una riga sola e che ogni riga il cui «Dove» dice testo, contesto, pagina, riquadro o dinamica abbia la sua nota: una riga nuova di quel tipo vuole la sua nota.
- **Note nella chiave.** Nessun lavoro a mano: «m1830 n. 8», «m1848g n. 8, d1848 n. 3, 4», «mwien n. 5–7» nella colonna «Dove» mettono il ✓ sulla voce (le note arrivano al bundle da `virtual:pave-notes`, in `vite.config.ts`); un test controlla che le voci esistano.
- **Scheda.** `page/notes.ts`: al passaggio del mouse, al clic, al tocco, con Invio; Esc o un clic fuori la chiudono. Il ✓ non porta la tavola sulla voce.
- **Fonti.** Nella colonna «Fonti» i nomi di `k` in `data/sources.ts` (il più lungo vince: «Tombs 2012», «Traugott, _Armies of the Poor_») diventano link alla voce di `fonti.html` (`#f-<id>`). Un'opera nuova va prima in `sources.ts`, poi nel registro. «Traugott» senza titolo resta senza link: le opere sono due.
- **Dati scaricabili** (`data/export.ts`; la build li scrive in `dist/dati/`, in sviluppo sono serviti al volo): `eventi.json`, `eventi.csv`, `luoghi.geojson`, `tavole/<id>.geojson`, `LEGGIMI.txt`. CC BY-SA 4.0; i fondi non sono inclusi.
- **Link diretti** (`page/hash.ts`, `page/deeplink.ts`): `pagina.html#ID`, `#ID/FASE` (da 1; `0` o `tutto` = stato finale), `#ID/FASE/O,S,E,N`. La pagina disegna le tavole che precedono, scorre alla tavola, va alla fase e allarga la vista quanto serve a contenere il rettangolo; lo scrollytelling resta fermo finché il lettore non tocca, scorre o preme un tasto. Il pulsante «Link» sotto ogni tavola copia l'indirizzo dello stato corrente.

## Immagini

- `config/images.json` elenca le immagini, una per riga, nell'ordine della galleria: id, sezione, file Commons, didascalia, autore, data e, se serve, `dz`.
- `pave images search` aiuta a trovare i candidati.
- `pave images fetch` legge licenza e metadati dall'API di Commons e accetta solo PD, CC0, CC BY e CC BY-SA. Scarica con curl: `upload.wikimedia.org` risponde 429 a Python `requests`, e gli originali hanno limiti più stretti, perciò usa le miniature standard da 1920 o 1280 px. Poi scrive le copie ridotte in `web/public/img/`, `credits.json`, `web/src/data/images.gen.json` e `LICENSES/IMMAGINI.md`, e cancella le copie delle immagini tolte dall'elenco.
- **Zoom profondo.** Con `"dz": true` (o `"dz": N`, lato lungo in px, per le piante) scarica anche l'originale (sopra i 120 MB, o se non è JPEG o PNG, la miniatura da 3840 px) in `geo/raw/img/` e scrive una piramide DZI (`src/pave/images/deepzoom.py`: tasselli 510 + 1 px di sovrapposizione, JPEG q80) in `web/public/dz/<id>/<livello>/<c>_<r>.jpg`. Il lato lungo predefinito è 5000 px. Conviene solo su originali da 3500 px in su, dove il dettaglio conta: piante, stampe affollate, foto grandi.
- In pagina ogni sezione ha `<div class="gal" data-gal="SEZIONE">`: una striscia con scroll-snap, il pulsante «Tutte» per la griglia e la vista grande in un `<dialog>` (frecce, Esc). Per le immagini `dz` la vista grande è OpenSeadragon (caricato a richiesta da `assets/openseadragon.js`, `drawer: 'canvas'`, sorgente DZI passata come oggetto: funziona anche da file://), con rotella, pizzico, doppio clic e i pulsanti − ⌂ +.
- `<figure class="inl" data-img="ID"></figure>` mette un'immagine della sezione nel testo, a destra del paragrafo che segue; il clic apre la vista grande della galleria.
- Didascalie e autori sono in italiano. Prima di aggiungere un'immagine, guardala: deve corrispondere alla didascalia. Niente manifesti dell'Atelier populaire del '68 (non sono liberi).

## Vincoli e scelte

- **Sito locale.** Deve funzionare con doppio clic (file://) e su un hosting statico. Uniche risorse remote: i font di Google. Immagini, fondi e dati stanno nel repo.
- **Asset pesanti in git.** Tasselli delle piante d'epoca e immagini a zoom profondo (fino a 100–250 MB) si versionano.
- **Cifre.** Morti e combattenti sono stime: dove le fonti divergono molto, la pagina dà un intervallo. Non presentare come certe cifre contestate. Ogni dato nuovo va controllato su una fonte solida e, se è il caso, aggiunto alla sezione `fonti`.
- **Telefono.** Su telefono le tavole hanno `min-width: 680px` e scorrono di lato dentro `.mapbox`, partendo dal centro (`sx`).
- **Licenze.** Testi e tavole CC BY-SA 4.0, codice MIT. Fondi ODbL; tavole con dati ALPAGE CC BY-SA 2.0 con «© ALPAGE: autori»; attribuzione in ogni tavola (`ATTR` in `src/pave/geo/build.py`). Vedi `LICENSES/DATI.md`.
- **Privacy.** Non mettere dati personali negli User-Agent o nelle richieste a servizi esterni: gli script usano un nome di client generico.

## Rigenerare e verificare

```sh
uv sync                                # Python: venv .venv e dipendenze
npm install                            # Node (LTS, ≥ 24): Vite, TypeScript, Biome, Vitest
uv run pave fetch-geo                  # ALPAGE, estratti OSM BBBike, Overpass (Milano, Napoli, Pietrogrado, Barcellona, Varsavia, Dublino), Natural Earth, bastioni di Vienna in geo/raw/
uv run pave osm paris                  # e berlin, vienna, milano, napoli, pietrogrado, barcellona, varsavia, dublino (le ultime sei: estratti Overpass)
uv run pave build [ID ...]             # fondi in web/public/data/base/; --debug scarica il Plan IGN in web/debug/
uv run pave route --all                # web/src/data/routes.gen.json
uv run pave plans fetch                # scansioni delle piante d'epoca in geo/raw/plans/
uv run pave plans georef ID            # geo/gcp/ID.json (pochi minuti per pianta)
uv run pave plans tiles [ID ...]       # web/public/tiles/; poi di nuovo pave build
uv run pave relief [ID ...]            # rilievo ombreggiato in web/public/tiles/rilievo-<città>/ (--preview: shots/relief/); poi pave build
uv run pave hist vienna berlin milano napoli barcellona varsavia dublino berlin1919  # geo/hist/<città>.geojson dalle piante raddrizzate; poi pave build
uv run pave images fetch               # immagini, crediti e piramidi dello zoom profondo
uv run pave analysis widths            # web/src/data/widths.gen.json (estrae una volta gli edifici OSM del centro)
uv run pave mascotte [fetch] [--render] # la guida: grana da Commons, rendering in cache in geo/raw/mascotte/, web/public/mascotte/
uv run pave video trailer [ID]          # trailer in web/public/video/ (dalla build: prima npm run build; dura quanto il trailer)
npm run dev                            # sviluppo: http://localhost:5173/ (anche /prova.html?m=ID, /debug.html)
npm run build                          # dist/
uv run pave shots [--file] [--compare] # tutte le pagine generali ed episodi a 1280 e 390 px, chiaro e scuro, sulla build
uv run pave shots prova.html?m=ID --w 1280 --themes light [--zoom N | --view o,s,e,n] [--plan]
uv run pave shots --gal [SEZIONI]      # gallerie e vista grande
uv run pave shots prova.html?m=ID --phases [--video]  # una foto per fase; video del player
uv run pave check                      # controllo delle tavole; report in docs/verifica/auto.md
uv run ruff check && uv run ruff format --check && uv run mypy && uv run pytest
npm run check                          # tsc, biome, vitest, build
```

Python: ruff (regole E F W I UP B SIM RUF PTH N, righe da 120), mypy `--strict` su `src/pave` e `tests`, pytest. TypeScript: `strict`, Biome (lint e formattazione; i file di `web/src/data` non si riformattano), Vitest. Il codice nuovo va tipizzato e deve passare tutti i controlli. Le rigenerazioni sono deterministiche: dopo `pave build` e `pave route --all` non deve esserci diff sui dati, salvo modifiche volute.

`pave shots` serve `dist/` in HTTP (o la apre da file:// con `--file`) e salva gli screenshot in `shots/` (`fig-<tavola>-…`, `gal-<sezione>-…`, `page-<pagina>-…-full`). Stampa errori di console, richieste fallite, risorse esterne diverse dai font, immagini mancanti e sovrapposizioni tra numeri, etichette e controlli. `--compare` confronta in pixel con `shots/ref/` e scrive le differenze in `shots/diff/`. Guarda sempre gli screenshot, non solo il report. Per le posizioni, `debug.html` sovrappone tutto al Plan IGN attuale.

**Node e certificati.** Il Node di Homebrew cerca le CA nel `cert.pem` di openssl@3, che su questa macchina manca: se npm dà `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`, usare `NODE_OPTIONS=--use-bundled-ca npm install` (oppure `brew postinstall ca-certificates openssl@3`).

## Stato

Le wave 1–3 sono chiuse e tutto è in `main` (unico branch). La wave 3 ha portato le altre città, le piante d'epoca per ogni città, l'apparato (note, registri, metodo, dati, link diretti), le idee, i numeri, il rilievo, l'epilogo, il momento del giorno delle fasi, il percorso, la ricerca e le scorciatoie. La pagina «Confronta» (due tavole alla stessa scala) è stata scartata dall'utente. Qualità (accessibilità, stampa, hook) e pubblicazione passano alla wave 4.

La cartella va rinominata da `paris` a `pave` a sessione chiusa (`mv paris pave`, copiando la memoria di Claude Code nella cartella del progetto nuovo).

## Wave 4: esperienza (pilot)

Obiettivo dell'utente: «impressionare e divertire degli amici curiosi». Una navigazione piacevole, quasi da videogioco, che resti seria e rigorosa: niente fatti nuovi senza due fonti, media solo con licenze libere, file:// e telefono, `prefers-reduced-motion` rispettato.

Prima i pilot, sul branch `pilot/esperienza`, provati su uno o due casi e descritti in `web/pilota.html` (pagina non linkata); in `main` solo dopo il riscontro dell'utente, che sceglie che cosa estendere a tutto il sito.

- **La mascotte: Pavé, un sanpietrino simpatico che fa da guida alla navigazione.** Occhi e sopracciglia, berretto da monello parigino, poche pose (saluta, indica, pensa, legge, raccolto). Parla del «tu», con frasi brevi e calde; indica dove andare (carta, ▶, tappe del percorso, che cosa guardare dopo, ricerca vuota), mai nel contenuto. Niente battute su morti e repressioni: nelle pagine gravi compare raccolto e in silenzio, o non compare. Si spegne con «Faccio da solo» (`localStorage`).
- **La carta come mondo:** città cliccabili sulla carta d'Europa (scheda d'anteprima, camera verso la città, poi l'episodio); episodi come «livelli» sulla pianta d'insieme di Parigi; cursore del tempo; apertura della home con le giornate che si accendono dal 1789 al 1968; mini-carta in testa agli episodi.
- **Strati senza ridondanza:** ogni strato ha un compito. Il trailer sta fuori dalla scheda (anteprima, condivisione) e invita senza dare la risposta; l'apertura dell'episodio pone la domanda sopra un'immagine; «Guarda la giornata» mostra la tavola che avanza da sola con la chiave come sottotitoli; il corpo argomenta. Niente sintesi «in 30 secondi».
- **Multimedia al posto giusto:** un medio entra solo se dice qualcosa che tavole e testo non dicono, nel luogo e nel momento giusti: immagini e voci appuntate sulla tavola, canti d'epoca da registrazioni libere, filmati d'archivio liberi per il Novecento. Fuori: effetti sonori di spari, voce sintetica, musica di sottofondo.
- **Navigazione da gioco:** anteprime dei link agli episodi, barra di avanzamento e indice laterale, briciole con il pulsante «Carta», transizioni tra pagine.
- **Prestazioni su telefono:** gli amici apriranno il sito dal telefono.
- Esclusi dall'utente: il telefono «come console» (gesti sulle fasi) e il quiz di previsione.

Fatto sul branch: **P5, Pavé** (`page/guide.ts`, `page/pave-glyph.ts`, `pave mascotte`). La pietra è un rendering 3D (raymarching in numpy, grana dalla foto CC0 del trofeo della Paris-Roubaix), viso e braccia sono tratti SVG proiettati sulla faccia: sei pose (saluta, indica, ferma, pensa, legge, raccolto), con palpebre che battono. Suggerimenti: carta d'Europa, primo player in vista (con il pulsante che lo fa partire), fine riproduzione e fondo dell'episodio («E adesso?» dai link del «Confronto», senza il precedente e il successivo), tappe del percorso, ricerca vuota. Una volta per pagina (`pave-guida-visti`); nelle pagine gravi (`GRAVE`: giugno 1848, 1871, Berlino 1919, Varsavia 1944, epilogo) tace e compare raccolto in fondo. Con `window.PAVE_STATIC` (pave shots) non parla. È anche logo e favicon.

Fatto sul branch: **P1, la carta come mondo** (`page/world.ts`, `page/preview.ts`, `data/levels.ts`, `minimap.ts`). Sulla carta d'Europa le città hanno un segno che pulsa: scheda d'anteprima al passaggio (o al primo tocco), clic = camera sulla città e poi la pagina; cursore del tempo sotto la carta (anni di `EVENTS`); la prima volta per sessione l'apertura accende le giornate dal 1789 al 1968 (`pave:aperto` sveglia Pavé). Sulla pianta `m0` gli episodi di Parigi sono livelli sul luogo chiave (`LEVELS`). In testa agli episodi la mini-carta, generata in build da `vite.config.ts` con le acque semplificate di `meuropa`. Eventi delle tavole: `pave:ready`, `pave:player`, `pave:play`, `pave:played`.

Fatto sul branch: **P2, apertura e racconto** (`page/story.ts`, `initHero` in `page/gallery.ts`), provato su 1830 e Varsavia 1944. L'apertura è `<header class="hero" data-img="ID" data-pos="x% y%" data-go="Guarda …">` in testa alla sezione, con data, titolo e la domanda (`p.ask`: riformula il problema, senza risposta e senza fatti nuovi); la mini-carta va dentro l'apertura. «Guarda» (nell'apertura e sotto ogni tavola con le fasi, solo nelle pagine con l'apertura) porta la tavola a schermo intero: le voci della chiave diventano sottotitoli fase per fase, `blockquote[data-story="ID"][data-at="FASE|inizio|fine"]` mette la «voce» al suo momento; alla fine «Perché finisce così ↓». Lo schermo intero delle tavole con lo scrollytelling ora funziona anche su telefono.

Fatto sul branch: **P3, navigazione da gioco**, in tutto il sito. Anteprime dei link agli episodi e al volume (`initPeek` e `linkTarget` in `page/preview.ts`: dopo 300 ms, solo con il mouse; non nel pager né nelle briciole). Briciole degli episodi (`crumbs` in `chrome.ts`): a Parigi sono la riga di testa della striscia «sei qui», altrove la fascia `.crumbs-band`; «Carta» porta a `parigi.html#m0` o a `index.html#citta`. `page/hud.ts`: barra di lettura e, da 1400 px, indice a pallini dagli h3 dell'episodio. Transizioni tra pagine con `@view-transition` (la barra e la mini-carta hanno un `view-transition-name`); da file:// non ci sono.

Fatto sul branch: **P4, multimedia al posto giusto**, provato su 1830, Varsavia 1944 e Parigi 1944. Immagini sulla tavola: elemento `t:'i'` (riquadro con la foto in `overlay.ts`, evento `pave:image`, `openImage` in `gallery.ts`), solo dove la didascalia dice luogo e giorno; nel racconto («Guarda») le immagini della fase sono miniature accanto ai sottotitoli, il clic mette in pausa e apre la vista grande (Esc chiude l'immagine, non il racconto). Trailer (`trailer.html?ep=ID`, `page/trailer.ts`, `data/trailers.json`): la domanda, la tavola nelle prime fasi (fino a `phases`, prima della risposta) con la prima frase della chiave, tre immagini con un lento zoom (`z` toglie il cartoncino delle stampe), Pavé con la carta in mano. `pave video trailer` lo registra dalla build: fotogrammi JPEG dallo screencast di Chromium, rimessi in tempo reale su un canvas e codificati con MediaRecorder in H.264; `qa/mp4.py` riscrive l'MP4 frammentato di MediaRecorder come MP4 normale con il moov in testa (durata giusta su iPhone, QuickTime, WhatsApp). Il trailer sta fuori dalla scheda: «▶ Trailer» nella scheda d'anteprima (episodio, e volume di Parigi sulla carta d'Europa) apre il video in una finestra; con la riduzione del movimento non parte da solo. Esclusi, con il motivo in `pilota.html`: le voci appuntate sulla tavola (le pagine non dicono il luogo), il canto (l'unico citato, «Warszawskie dzieci», non è libero), il filmato «La Libération de Paris» (licenza incerta: commento di Pierre Bost, marchio INA; da decidere con l'utente).

Fatto sul branch: **P7, il sito sul telefono**, misurato con Playwright (4G lento, CPU ×4). OpenSeadragon fuori dal bundle: `vite.config.ts` copia `openseadragon.min.js` in `dist/assets/openseadragon.js` e `loadOSD` in `page/gallery.ts` lo inserisce come `<script>` alla prima immagine con zoom profondo (in sviluppo `import()`); il bundle passa da 978 a 630 KB (178 KB compresso, un test lo tiene sotto i 220). L'immagine dell'apertura è nell'HTML (`heroes` in `chrome.ts`) con la miniatura, e `initHero` passa a quella grande quando è decodificata: LCP da 8,6 a circa 1,3 s. Il rilievo resta com'è: l'alfa compresso con perdita fa gradini nell'ombra.
