/* Tavole. Coordinate in [lon, lat] (WGS84) o chiavi di PLACES.
   Campi della tavola: base (id del fondo in data/base, se diverso), lm (luoghi da etichettare),
   anc/lab (ancora o testo dell'etichetta per questa tavola), names (nomi in legenda), it (elementi).
   Elementi: t = a freccia | z zona (e:[lon,lat,rx_m,ry_m,rot] o pg:[[lon,lat]...]) | b barricate ([lon,lat,angolo]) |
   k cannoni | f incendi | x scontro | p punto | l fronte (pg, lab, lp) | r nuovo asse (pg) | q solo numero.
   Comuni: s lato (ins gov def right ger all neu), n numero, np posizione del numero (facoltativa: se manca
   il renderer la sceglie evitando le collisioni), x testo nella chiave, ph fase (per l'animazione, wave 2). */
self.MAPS={

m1792:{lm:['hdv','tuil','manege','fsa','fsm','cordeliers','concorde','bastille','pontneuf'],
 lab:{concorde:'Place Louis XV',bastille:'Bastiglia (in demolizione)'},anc:{tuil:'w',manege:'n'},
 it:[
 {t:'p',s:'ins',at:'hdv',n:1,ph:'notte',x:`Notte tra 9 e 10 agosto: i commissari delle sezioni si insediano all'Hôtel de Ville come Comune insurrezionale. Mandat, comandante della Guardia nazionale, viene convocato, arrestato e ucciso: la difesa delle Tuileries resta senza capo.`},
 {t:'z',s:'gov',e:[2.33300,48.86190,120,165,26],n:2,ph:'alba',x:`Tuileries: circa 900 Guardie svizzere, qualche centinaio di gentiluomini, battaglioni della Guardia nazionale e gendarmi di fedeltà incerta.`},
 {t:'a',s:'ins',ph:'mattina',n:3,x:`Colonna del Faubourg Saint-Antoine (Santerre e Westermann) con i battaglioni dell'est: rue Saint-Antoine, place de Grève, i lungosenna fino al Louvre.`,
  p:[[2.38600,48.84970],[2.37800,48.85120],[2.37023,48.85322],[2.36695,48.85351],[2.36143,48.85501],[2.35579,48.85586],[2.35353,48.85599],[2.35196,48.85620],[2.34900,48.85705],[2.34658,48.85738],[2.34248,48.85837],[2.33950,48.85925],[2.33640,48.86020],[2.33470,48.86120]]},
 {t:'a',s:'ins',ph:'mattina',n:4,x:`Colonna della rive gauche: il Faubourg Saint-Marcel e i federati di Marsiglia e di Brest, acquartierati ai Cordeliers, passano la Senna al Pont-Neuf.`,
  p:[[2.35500,48.83420],[2.35141,48.83778],[2.34940,48.84497],[2.34861,48.84724],[2.34600,48.84930],[2.34281,48.85028],[2.33896,48.85216],[2.33858,48.85350],[2.34060,48.85600],[2.34200,48.85790],[2.33980,48.85960],[2.33700,48.86080],[2.33480,48.86160]]},
 {t:'k',s:'def',p:[[2.33380,48.86150],[2.33420,48.86210]],n:5,ph:'mattina',x:`I cannonieri della Guardia nazionale schierati nei cortili girano i pezzi verso il palazzo.`},
 {t:'a',s:'gov',ph:'8:30',n:6,x:`Verso le 8, dopo una rivista fredda e ostile, il re lascia il palazzo e attraversa il giardino lungo la terrazza dei Foglianti fino all'Assemblea, al Manège.`,
  p:[[2.33140,48.86240],[2.33020,48.86340],[2.32900,48.86440],[2.32850,48.86485]]},
 {t:'x',s:'ins',p:[2.33270,48.86200],n:7,ph:'10',x:`Gli insorti entrano nei cortili; gli svizzeri sparano e respingono il primo assalto. Poi arriva l'ordine scritto del re di cessare il fuoco, e ritirandosi vengono massacrati. Svizzeri uccisi: circa 300 in combattimento o subito dopo, altri in prigione e a settembre; tra gli assalitori 200–400 morti.`}
 ]},

};
