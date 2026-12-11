/* Luoghi: chiave -> [lon, lat, etichetta, ancora dell'etichetta (e|w|n|s|ne|nw|se|sw)].
   Coordinate WGS84. Fonti: OpenStreetMap per gli edifici esistenti (centroide);
   ALPAGE, vie e isolati del 1791 e catasto Vasserot per i luoghi scomparsi.
   Per cercarne di nuovi: uv run tools/where.py name "..." | street "..." --era 1791 */
self.PLACES={
 hdv:[2.35225,48.85640,'Hôtel de Ville','s'],
 greve:[2.35200,48.85615,'Place de Grève','s'],
 tuil:[2.33175,48.86205,'Tuileries','w'],          // palazzo (demolito 1883): asse tra i padiglioni di Flore e di Marsan
 carrousel:[2.33330,48.86170,'Carrousel','e'],
 manege:[2.32830,48.86500,'Manège','n'],          // Salle du Manège, lungo la terrazza dei Foglianti (oggi rue de Rivoli)
 louvre:[2.33760,48.86060,'Louvre','s'],
 pr:[2.33680,48.86360,'Palais-Royal','n'],
 concorde:[2.32122,48.86557,'Place de la Concorde','w'],
 pbourbon:[2.31791,48.86160,'Palais-Bourbon','s'],
 invalides:[2.31250,48.85560,'Invalides','w'],
 cdm:[2.29782,48.85614,'Champ de Mars','w'],
 ecolemil:[2.30476,48.85185,'École militaire','s'],
 bastille:[2.36900,48.85320,'Bastiglia','e'],
 fsa:[2.38236,48.85050,'Faubourg Saint-Antoine','s'],
 fsm:[2.35130,48.83900,'Faubourg Saint-Marcel','e'],
 cordeliers:[2.34140,48.85050,'Cordeliers','w'],
 pontneuf:[2.34155,48.85717,'Pont-Neuf','n'],
 nd:[2.35005,48.85294,'Notre-Dame','s'],
 pantheon:[2.34605,48.84619,'Panthéon','e'],
 vendome:[2.32943,48.86746,'Place Vendôme','n'],
 stroch:[2.33265,48.86538,'Saint-Roch','n'],
 madeleine:[2.32454,48.87013,'Madeleine','w'],
 stmerry:[2.35080,48.85908,'Saint-Merry','w'],
 pref:[2.34622,48.85435,'Prefettura','s'],
 lux:[2.33778,48.84854,'Luxembourg','w'],
 stdenis:[2.35269,48.86979,'Porte Saint-Denis','n'],
 cde:[2.36396,48.86754,"Château-d'Eau",'e'],
 bourse:[2.34137,48.86914,'Borsa','n'],
 vosges:[2.36540,48.85560,'Place Royale','n'],
};
