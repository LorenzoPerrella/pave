# Verifica automatica delle tavole

Generato da `uv run pave check` (`src/pave/qa/check.py`): non modificare a mano.

Tavole: 41. Problemi aperti: 0. Eccezioni motivate: 53.

Soglie: barricate a più di 20 m dalla via più vicina dell'epoca, vertici delle frecce disegnate a mano a più di 35 m, luoghi a più di 120 m. Le vie sono quelle del fondo della tavola (ALPAGE 1791, Vasserot 1810–36, OSM con le vie posteriori tolte).

| Tavola | Elementi | Numeri | Problemi | Eccezioni |
| --- | ---: | ---: | ---: | ---: |
| meuropa | 10 | 10 | 0 | 0 |
| m0 | 6 | 6 | 0 | 6 |
| m1789 | 8 | 8 | 0 | 4 |
| m1789o | 7 | 7 | 0 | 0 |
| m1792 | 7 | 7 | 0 | 2 |
| d1792 | 17 | 9 | 0 | 12 |
| m1793 | 8 | 5 | 0 | 0 |
| m1793s | 4 | 3 | 0 | 0 |
| m1794 | 8 | 4 | 0 | 5 |
| m1795 | 7 | 6 | 0 | 5 |
| m1827 | 5 | 4 | 0 | 0 |
| m1830 | 14 | 8 | 0 | 5 |
| m1848f | 10 | 9 | 0 | 8 |
| m1848g | 12 | 8 | 0 | 0 |
| d1848 | 7 | 6 | 0 | 1 |
| mberlin | 15 | 10 | 0 | 0 |
| mwien | 16 | 11 | 0 | 0 |
| dwien | 9 | 8 | 0 | 0 |
| mmilano | 17 | 13 | 0 | 0 |
| dmilano | 8 | 6 | 0 | 0 |
| mdublino | 30 | 21 | 0 | 0 |
| ddublino | 12 | 11 | 0 | 0 |
| mpietro17f | 21 | 14 | 0 | 0 |
| mpietro17o | 17 | 12 | 0 | 0 |
| dzimny | 13 | 10 | 0 | 0 |
| mberlin19 | 15 | 13 | 0 | 0 |
| dberlin19 | 9 | 8 | 0 | 0 |
| mbarcellona | 28 | 22 | 0 | 0 |
| dbarcellona | 19 | 12 | 0 | 0 |
| mnapoli | 19 | 17 | 0 | 0 |
| dnapoli | 9 | 8 | 0 | 0 |
| mvarsavia | 40 | 21 | 0 | 0 |
| dvarsavia | 18 | 10 | 0 | 0 |
| m1851 | 9 | 8 | 0 | 1 |
| m1871a | 8 | 7 | 0 | 0 |
| m1871b | 13 | 8 | 0 | 0 |
| m1934 | 7 | 6 | 0 | 2 |
| m1944 | 16 | 9 | 0 | 2 |
| m1968 | 7 | 7 | 0 | 0 |
| d1968 | 7 | 5 | 0 | 0 |
| mepilogo | 6 | 6 | 0 | 0 |

## m0

- luoghi-vie (eccezione): luogo concorde (Place de la Concorde) a 131 m dalla via più vicina (Avenue de Neuilly). _spazio aperto o edificio grande: il punto sta al centro, lontano dai bordi delle vie_
- luoghi-vie (eccezione): luogo invalides (Invalides) a 176 m dalla via più vicina (Boulevard des Invalides). _spazio aperto o edificio grande: il punto sta al centro, lontano dai bordi delle vie_
- luoghi-vie (eccezione): luogo cdm (Champ de Mars) a 196 m dalla via più vicina (Avenue de la Bourdonnaye). _spazio aperto o edificio grande: il punto sta al centro, lontano dai bordi delle vie_
- luoghi-vie (eccezione): luogo montmartre (Montmartre) a 389 m dalla via più vicina (Boulevard Extérieur). _fuori dal muro: il fondo dell'epoca non ha vie in quella zona_
- luoghi-vie (eccezione): luogo belleville (Belleville) a 687 m dalla via più vicina (Chemin de Ronde). _fuori dal muro: il fondo dell'epoca non ha vie in quella zona_
- luoghi-vie (eccezione): luogo pere (Père-Lachaise) a 392 m dalla via più vicina (Chemin de Ronde). _fuori dal muro: il fondo dell'epoca non ha vie in quella zona_

## m1789

- luoghi-vie (eccezione): luogo invalides (Invalides) a 181 m dalla via più vicina (avenue de l' Ecole Militaire des Invalides). _spazio aperto o edificio grande: il punto sta al centro, lontano dai bordi delle vie_
- luoghi-vie (eccezione): luogo cdm (Champ de Mars) a 189 m dalla via più vicina (rue Saint Dominique). _spazio aperto o edificio grande: il punto sta al centro, lontano dai bordi delle vie_
- frecce (eccezione): elemento 1 (a, n. 2): vertice [2.324, 48.8647] a 80 m dalla via più vicina (). _la carica del principe di Lambesc nel giardino delle Tuileries (12 luglio)_
- frecce (eccezione): elemento 1 (a, n. 2): vertice [2.3275, 48.8637] a 139 m dalla via più vicina (). _la carica del principe di Lambesc nel giardino delle Tuileries (12 luglio)_

## m1792

- frecce (eccezione): elemento 5 (a, n. 6): vertice [2.3315, 48.8623] a 40 m dalla via più vicina (cour des Suisses). _il re attraversa il giardino fino al Manège_
- frecce (eccezione): elemento 5 (a, n. 6): vertice [2.3302, 48.8633] a 92 m dalla via più vicina (). _il re attraversa il giardino fino al Manège_

## d1792

- frecce (eccezione): elemento 8 (a, n. 3): vertice [2.33111, 48.8621] a 76 m dalla via più vicina (cour des Suisses). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 8 (a, n. 3): vertice [2.33084, 48.86219] a 89 m dalla via più vicina (cour des Suisses). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 8 (a, n. 3): vertice [2.33011, 48.86306] a 119 m dalla via più vicina (). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 9 (a, n. 5): vertice [2.33207, 48.86185] a 63 m dalla via più vicina (place Carrousel). _nelle corti chiuse delle Tuileries (cour Royale, cour des Suisses), che il fondo non conta come vie_
- frecce (eccezione): elemento 13 (a, n. 7): vertice [2.33173, 48.86195] a 60 m dalla via più vicina (cour des Suisses). _nelle corti chiuse delle Tuileries (cour Royale, cour des Suisses), che il fondo non conta come vie_
- frecce (eccezione): elemento 14 (a, n. 8): vertice [2.33135, 48.86212] a 61 m dalla via più vicina (cour des Suisses). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 14 (a, n. 8): vertice [2.3297, 48.86249] a 167 m dalla via più vicina (cour des Suisses). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 14 (a, n. 8): vertice [2.3284, 48.8633] a 150 m dalla via più vicina (). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 15 (a): vertice [2.33135, 48.86212] a 61 m dalla via più vicina (cour des Suisses). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 15 (a): vertice [2.3297, 48.86249] a 167 m dalla via più vicina (cour des Suisses). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 15 (a): vertice [2.32716, 48.86359] a 161 m dalla via più vicina (). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 15 (a): vertice [2.3264, 48.86395] a 171 m dalla via più vicina (). _attraverso il giardino delle Tuileries, dove non ci sono vie_

## m1794

- frecce (eccezione): elemento 6 (a): vertice [2.37, 48.862] a 168 m dalla via più vicina (rue de Menil-montant). _accerchiamento del faubourg (4 pratile): freccia schematica dagli orti a nord_
- frecce (eccezione): elemento 6 (a): vertice [2.3735, 48.858] a 72 m dalla via più vicina (rue du Chemin Vert). _accerchiamento del faubourg (4 pratile): freccia schematica dagli orti a nord_
- frecce (eccezione): elemento 6 (a): vertice [2.376, 48.8545] a 124 m dalla via più vicina (rue de Charonne). _accerchiamento del faubourg (4 pratile): freccia schematica dagli orti a nord_
- frecce (eccezione): elemento 7 (a): vertice [2.372, 48.8435] a 62 m dalla via più vicina (quay de la Rapée). _accerchiamento del faubourg (4 pratile): freccia schematica dalla Rapée_
- frecce (eccezione): elemento 7 (a): vertice [2.38, 48.8485] a 79 m dalla via più vicina (rue de Beauvau). _accerchiamento del faubourg (4 pratile): freccia schematica dalla Rapée_

## m1795

- luoghi-vie (eccezione): luogo invalides (Invalides) a 181 m dalla via più vicina (avenue de l' Ecole Militaire des Invalides). _spazio aperto o edificio grande: il punto sta al centro, lontano dai bordi delle vie_
- frecce (eccezione): elemento 3 (a, n. 4): vertice [2.2705, 48.8828] a 1131 m dalla via più vicina (avenue de Neuilly à Paris). _i cannoni dal campo dei Sablons, fuori Parigi, poi i giardini delle Tuileries_
- frecce (eccezione): elemento 3 (a, n. 4): vertice [2.2826, 48.878] a 116 m dalla via più vicina (avenue de Neuilly à Paris). _i cannoni dal campo dei Sablons, fuori Parigi, poi i giardini delle Tuileries_
- frecce (eccezione): elemento 3 (a, n. 4): vertice [2.308, 48.8697] a 36 m dalla via più vicina (avenue des Champs Elisées). _i cannoni dal campo dei Sablons, fuori Parigi, poi i giardini delle Tuileries_
- frecce (eccezione): elemento 3 (a, n. 4): vertice [2.326, 48.864] a 193 m dalla via più vicina (). _i cannoni dal campo dei Sablons, fuori Parigi, poi i giardini delle Tuileries_

## m1830

- frecce (eccezione): elemento 7 (a, n. 7): vertice [2.3395, 48.8603] a 65 m dalla via più vicina (). _lungo il quai e attraverso il Louvre_
- frecce (eccezione): elemento 8 (a, n. 8): vertice [2.329, 48.8633] a 143 m dalla via più vicina (Rue de Rivoli). _ritirata attraverso il giardino delle Tuileries e oltre la barriera dell'Étoile_
- frecce (eccezione): elemento 8 (a, n. 8): vertice [2.3212, 48.8656] a 128 m dalla via più vicina (Avenue de Neuilly). _ritirata attraverso il giardino delle Tuileries e oltre la barriera dell'Étoile_
- frecce (eccezione): elemento 8 (a, n. 8): vertice [2.295, 48.8738] a 53 m dalla via più vicina (Boulevard Extérieur). _ritirata attraverso il giardino delle Tuileries e oltre la barriera dell'Étoile_
- frecce (eccezione): elemento 8 (a, n. 8): vertice [2.286, 48.877] a 751 m dalla via più vicina (Boulevard Extérieur). _ritirata attraverso il giardino delle Tuileries e oltre la barriera dell'Étoile_

## m1848f

- luoghi-vie (eccezione): luogo concorde (Place de la Concorde) a 131 m dalla via più vicina (Avenue de Neuilly). _spazio aperto o edificio grande: il punto sta al centro, lontano dai bordi delle vie_
- frecce (eccezione): elemento 6 (a, n. 6): vertice [2.341, 48.8621] a 37 m dalla via più vicina (Rue Saint Honoré). _37 m: la freccia taglia l'angolo di rue Saint-Honoré_
- frecce (eccezione): elemento 7 (a, n. 7): vertice [2.327, 48.8635] a 163 m dalla via più vicina (Quai des Tuileries). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 7 (a, n. 7): vertice [2.3215, 48.8652] a 158 m dalla via più vicina (Quai des Tuileries). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 7 (a, n. 7): vertice [2.305, 48.8639] a 61 m dalla via più vicina (Quai de la Conférence). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 8 (a, n. 8): vertice [2.326, 48.864] a 170 m dalla via più vicina (Rue de Rivoli). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 8 (a, n. 8): vertice [2.321, 48.8648] a 102 m dalla via più vicina (Quai des Tuileries). _attraverso il giardino delle Tuileries, dove non ci sono vie_
- frecce (eccezione): elemento 8 (a, n. 8): vertice [2.3186, 48.862] a 61 m dalla via più vicina (Rue de Bourgogne). _attraverso il giardino delle Tuileries, dove non ci sono vie_

## d1848

- frecce (eccezione): elemento 6 (a, n. 6): vertice [2.3805, 48.8582] a 55 m dalla via più vicina (Rue de la Roquette). _la freccia parte schematica da Popincourt, poi segue rue de la Roquette_

## m1851

- luoghi-vie (eccezione): luogo concorde (Place de la Concorde) a 131 m dalla via più vicina (Avenue de Neuilly). _spazio aperto o edificio grande: il punto sta al centro, lontano dai bordi delle vie_

## m1934

- luoghi-vie (eccezione): luogo tuilg (Giardino delle Tuileries) a 122 m dalla via più vicina (Terrasse du Bord de l'Eau). _spazio aperto o edificio grande: il punto sta al centro, lontano dai bordi delle vie_
- frecce (eccezione): elemento 4 (a, n. 4): vertice [2.313, 48.8687] a 64 m dalla via più vicina (Avenue des Champs-Élysées). _lungo gli Champs-Élysées, larghi 70 m_

## m1944

- luoghi-vie (eccezione): luogo ecolemil (École militaire) a 136 m dalla via più vicina (Avenue de Lowendal). _spazio aperto o edificio grande: il punto sta al centro, lontano dai bordi delle vie_
- bbox (eccezione): elemento 13 (a): 3 punti fuori dalla tavola, il primo (2.2566, 48.8378). _la freccia entra nella tavola da fuori_
