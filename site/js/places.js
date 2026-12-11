/* Luoghi: chiave -> [lon, lat, etichetta, ancora preferita dell'etichetta (e|w|n|s|ne|nw|se|sw)].
   Coordinate WGS84, verificate su OpenStreetMap (edifici esistenti: centroide) e, per i luoghi
   scomparsi, sugli isolati del 1791 e del catasto Vasserot (ALPAGE) e sul Plan IGN (site/debug.html).
   Per cercarne di nuovi: uv run tools/where.py name "..." | street "..." --era 1791|1830|osm */
self.PLACES={
 /* centro del potere */
 hdv:[2.35253,48.85643,'Hôtel de Ville','s'],
 greve:[2.35144,48.85650,'Place de Grève','w'],
 tuil:[2.33222,48.86180,'Tuileries','w'],          // palazzo (bruciato 1871, demolito 1883): tra i padiglioni di Flore e di Marsan
 carrousel:[2.33420,48.86160,'Carrousel','e'],
 tuilg:[2.32700,48.86350,'Giardino delle Tuileries','s'],
 manege:[2.32935,48.86480,'Manège','n'],           // Salle du Manège, lungo la terrazza dei Foglianti (oggi rue de Rivoli, angolo rue de Castiglione)
 louvre:[2.33760,48.86060,'Louvre','s'],
 pr:[2.33776,48.86491,'Palais-Royal','n'],          // giardino
 cdepr:[2.33640,48.86250,"Château-d'Eau",'s'],     // posto di guardia in place du Palais-Royal (demolito 1848)
 concorde:[2.32122,48.86557,'Place de la Concorde','w'],
 pbourbon:[2.31791,48.86160,'Palais-Bourbon','s'],
 qorsay:[2.31480,48.86250,"Quai d'Orsay",'s'],      // ministero degli Esteri (dal 1853)
 invalides:[2.31265,48.85640,'Invalides','w'],
 cdm:[2.29950,48.85550,'Champ de Mars','w'],
 ecolemil:[2.30476,48.85185,'École militaire','s'],
 etoile:[2.29504,48.87378,'Étoile','n'],
 madeleine:[2.32454,48.87013,'Madeleine','w'],
 capucines:[2.32900,48.86975,'Capucines','n'],      // ministero degli Esteri nel 1848, boulevard des Capucines
 vendome:[2.32943,48.86746,'Place Vendôme','n'],
 bourse:[2.34137,48.86914,'Borsa','n'],
 lepeletier:[2.34137,48.86914,'Sezione Lepeletier','n'], // convento delle Filles-Saint-Thomas, oggi la Borsa
 victoires:[2.34120,48.86560,'Place des Victoires','e'],
 innocents:[2.34843,48.86057,'Innocenti','e'],
 stroch:[2.33265,48.86538,'Saint-Roch','n'],
 pontroyal:[2.33000,48.85995,'Pont-Royal','s'],
 meurice:[2.32822,48.86528,'Hôtel Meurice','n'],
 majestic:[2.29331,48.87074,'Hôtel Majestic','w'],
 orsay:[2.32658,48.85992,'Corte dei conti','s'],   // palais d'Orsay, oggi museo
 /* Cité e rive gauche */
 cite:[2.34700,48.85500,'Cité','s'],
 nd:[2.35005,48.85294,'Notre-Dame','s'],
 eveche:[2.35100,48.85230,'Évêché','s'],            // palazzo arcivescovile (demolito 1831)
 pref:[2.34622,48.85435,'Prefettura','s'],
 justice:[2.34530,48.85600,'Palazzo di giustizia','n'],
 pontneuf:[2.34155,48.85717,'Pont-Neuf','n'],
 cordeliers:[2.34140,48.85050,'Cordeliers','w'],
 odeon:[2.33873,48.84945,'Odéon','w'],
 lux:[2.33715,48.84830,'Luxembourg','w'],
 sorbonne:[2.34340,48.84870,'Sorbona','w'],
 pantheon:[2.34605,48.84619,'Panthéon','e'],
 fsm:[2.35130,48.83900,'Faubourg Saint-Marcel','e'],
 italie:[2.35560,48.83110,"Place d'Italie",'e'],
 fontaineb:[2.35560,48.83110,'Barrière de Fontainebleau','e'], // barrière d'Italie, oggi place d'Italie
 bac:[2.35050,48.82700,'Butte-aux-Cailles','e'],
 denfert:[2.33236,48.83397,'Denfert-Rochereau','w'],
 mparn:[2.32260,48.84240,'Gare Montparnasse','w'],  // la stazione del 1944, oggi Tour Montparnasse
 porl:[2.32600,48.82190,"Porte d'Orléans",'w'],
 pital:[2.35670,48.81880,"Porte d'Italie",'e'],
 charlety:[2.34614,48.81805,'Stadio Charléty','e'],
 /* est e nord */
 bastille:[2.36900,48.85320,'Bastiglia','e'],
 fsa:[2.38236,48.85050,'Faubourg Saint-Antoine','s'],
 trone:[2.39587,48.84837,'Barrière du Trône','e'],
 vosges:[2.36540,48.85560,'Place Royale','n'],
 stmerry:[2.35080,48.85908,'Saint-Merry','w'],
 transnonain:[2.35390,48.86300,'Rue Transnonain','e'],
 arts:[2.35542,48.86678,'Arts-et-Métiers','e'],
 stdenis:[2.35269,48.86979,'Porte Saint-Denis','n'],
 cde:[2.36396,48.86754,"Château-d'Eau",'e'],       // place du Château-d'Eau, oggi place de la République
 prince:[2.36351,48.86851,'Caserma Prince-Eugène','n'],
 napoleon:[2.35460,48.85730,'Caserma Napoléon','n'],
 fdt:[2.37200,48.87050,'Faubourg du Temple','e'],
 stlazare:[2.35300,48.88000,'Clos Saint-Lazare','e'],
 roquette:[2.38750,48.85880,'La Roquette','e'],     // prigione della Grande Roquette (demolita 1900)
 pere:[2.39401,48.86113,'Père-Lachaise','e'],
 murfed:[2.40008,48.85968,'Muro dei Federati','e'],
 belleville:[2.38800,48.87300,'Belleville','e'],
 haxo:[2.40309,48.87452,'Rue Haxo','e'],
 montmartre:[2.34200,48.88620,'Montmartre','n'],
 rosiers:[2.34250,48.88720,'Rue des Rosiers','e'],  // oggi rue du Chevalier-de-La-Barre
 /* fuori città */
 pdj:[2.25650,48.83780,'Point-du-Jour','e'],        // porte de Saint-Cloud
 mtvalerien:[2.21231,48.87346,'Mont-Valérien','s'],
};
