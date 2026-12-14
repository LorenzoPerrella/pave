# Verifica delle tavole e dei testi

Il registro di come sono stati controllati tavole e testi. Tre livelli:

1. **Controllo automatico** (`uv run pave check`, report in [auto.md](auto.md)): numeri e chiave, fasi, luoghi
   fuori dalla tavola o lontani dalle vie dell'epoca, barricate e frecce disegnate a mano lontane dalle vie,
   anacronismi dei luoghi (`SPAN` in `web/src/data/places.ts`). Ogni eccezione accettata ha un motivo scritto in
   `src/pave/qa/check.py` (`ALLOW`). Lo stato aggiornato è in testa al report.
2. **Controllo visivo** sopra le piante d'epoca georeferenziate: [tavole.md](tavole.md).
3. **Revisione storica** per episodio: un file per sezione, con le affermazioni chiave del testo e della chiave delle
   tavole, dove si trovano, le fonti, l'esito e l'eventuale correzione.

| Episodio                                    | File                     |
| ------------------------------------------- | ------------------------ |
| 1789: Bastiglia e giornate di ottobre       | [e1789.md](e1789.md)     |
| 1791–1792: Campo di Marte e 10 agosto       | [e1792.md](e1792.md)     |
| 1793: 2 giugno e 4–5 settembre              | [e1793.md](e1793.md)     |
| 1794–1795: termidoro, pratile, vendemmiaio  | [e1795.md](e1795.md)     |
| 1827: rue Saint-Denis                       | [e1827.md](e1827.md)     |
| 1830: Tre Gloriose                          | [e1830.md](e1830.md)     |
| 1832–1839 e Bugeaud                         | [e1839.md](e1839.md)     |
| Febbraio 1848                               | [e1848f.md](e1848f.md)   |
| Giugno 1848 e 13 giugno 1849                | [e1848g.md](e1848g.md)   |
| Berlino 1848                                | [e1848b.md](e1848b.md)   |
| Vienna 1848                                 | [e1848v.md](e1848v.md)   |
| Milano 1848: Cinque giornate                | [e1848m.md](e1848m.md)   |
| Dublino 1916: la rivolta di Pasqua          | [e1916d.md](e1916d.md)   |
| Pietrogrado 1917: febbraio e ottobre        | [e1917p.md](e1917p.md)   |
| Berlino 1919: gennaio e marzo               | [e1919b.md](e1919b.md)   |
| Barcellona 1936: il golpe battuto in strada | [e1936b.md](e1936b.md)   |
| Napoli 1943: Quattro giornate               | [e1943n.md](e1943n.md)   |
| Varsavia 1944: l'insurrezione               | [e1944w.md](e1944w.md)   |
| 1851 e Haussmann                            | [e1851.md](e1851.md)     |
| 1870–1871                                   | [e1871.md](e1871.md)     |
| 6 febbraio 1934                             | [e1934.md](e1934.md)     |
| Agosto 1944                                 | [e1944.md](e1944.md)     |
| Maggio 1968                                 | [e1968.md](e1968.md)     |
| Le idee dell'insurrezione                   | [idee.md](idee.md)       |
| I numeri                                    | [numeri.md](numeri.md)   |
| Dopo il '68                                 | [epilogo.md](epilogo.md) |

## Metodo della revisione storica

- Le affermazioni scelte sono quelle che reggono il ragionamento della pagina (chi aveva la forza, chi non sparò) e
  tutte le cifre: date, ore, effettivi, morti.
- Fonti: le opere della pagina [Fonti](../../web/fonti.html) in cui il dato si trova; le voci di Wikipedia in
  francese, inglese e tedesco solo come punto di partenza. Per le cifre contese i controlli in rete sono citati con
  il link.
- Esiti: **confermato**; **intervallo** (le fonti divergono e il testo dà già un intervallo o una formula prudente);
  **corretto** (il testo è stato cambiato in questa revisione).
- Le cifre di morti e combattenti restano stime. Dove le fonti divergono molto il testo dà un intervallo e non sceglie.

## Correzioni della revisione di dicembre 2026

| Dove                         | Prima                                                | Dopo                                                                                               |
| ---------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1789, contesto               | circa 20.000 soldati                                 | tra 20.000 e 30.000 soldati secondo le stime                                                       |
| 1870–71, Settimana di sangue | Tombs: circa 6.000–7.500; tradizionali 17.000–20.000 | Tombs: circa 5.700–7.400; 10.000–15.000 per molti storici; 20.000 e oltre nelle stime tradizionali |
| m1934, n. 6                  | oltre 1.400 feriti                                   | tra mille e duemila feriti secondo le fonti                                                        |
| mberlin, n. 4                | circa 14.000 uomini e 36 cannoni                     | quasi 15.000 uomini, con l'artiglieria (Hachtmann)                                                 |
| mberlin, n. 6                | soldati: meno di 50 secondo i conti ufficiali        | alcune decine, con cifre molto diverse secondo le fonti                                            |
| d1792, m1792, m1795          | Tuileries circa 60 m a est                           | palazzo, cortili e simboli sulla pianta di Verniquet                                               |
| m1848g, m1871b, m1944        | 12 barricate fuori dalle vie                         | sul punto più vicino della via dell'epoca                                                          |
| d1968, freccia del governo   | tagliava gli isolati                                 | rue d'Ulm, poi rue Gay-Lussac                                                                      |
| Fonti                        | –                                                    | Hachtmann (Berlino), Häusler (Vienna), piante d'epoca                                              |
