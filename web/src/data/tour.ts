/* Il percorso guidato (percorso.html): le tre regole in dodici tappe, ognuna un link diretto a una tavola e a
   una fase. I testi riprendono le chiavi delle tavole e le pagine degli episodi, con le loro fonti: niente fatti
   nuovi. Sulle pagine degli episodi aperte da una tappa (?tappa=N) una barra porta alla precedente e alla
   successiva (page/tour.ts). */

export type Rule = 1 | 2 | 3;

export const RULES: Readonly<Record<Rule, string>> = {
  1: 'La piazza basta quando chi ha le armi non spara',
  2: 'Si combatte davvero quando la truppa resta fedele e il comando usa l’artiglieria',
  3: 'L’insurrezione per scelta vince solo se chi la lancia ha già una forza armata',
};

/** Link diretto a una tavola: fase da 1, come in page/hash.ts (0 = stato finale). */
export interface Shot {
  map: string;
  ph: number;
}

export interface Stop extends Shot {
  rule: Rule;
  /** luogo e date */
  t: string;
  /** che cosa guardare, e perché */
  x: string;
  /** tavola da mettere accanto */
  vs?: Shot & { t: string };
}

export const TOUR: readonly Stop[] = [
  {
    rule: 1,
    t: 'Parigi, 14 luglio 1789',
    map: 'm1789',
    ph: 2,
    x: 'Decine di migliaia di persone invadono gli Invalides e portano via circa 30.000 fucili, a poche centinaia di metri dalle truppe del Champ de Mars, che non si muovono. Nel pomeriggio cade la Bastiglia; nella notte le truppe ripiegano. Guarda il Champ de Mars: la forza c’è, e resta ferma.',
  },
  {
    rule: 1,
    t: 'Parigi, 23–24 febbraio 1848',
    map: 'm1848f',
    ph: 2,
    x: 'Le legioni della Guardia nazionale gridano «Viva la riforma!» e si mettono tra la truppa e la folla. La sera la fucilata del boulevard des Capucines accende la città; il 24 il re fa cessare il fuoco, e prima di sera c’è un governo provvisorio. Guarda dove sta la Guardia nazionale.',
  },
  {
    rule: 1,
    t: 'Pietrogrado, 26–27 febbraio 1917',
    map: 'mpietro17f',
    ph: 4,
    x: 'Il 26 la truppa spara sulla folla in piazza Znamenskaja. Il 27 mattina si ammutina la squadra d’istruzione del Volynskij, e i soldati scendono sul Litejnyj con gli operai: prendono l’Arsenale, aprono la Casa di detenzione preventiva. In un giorno la guarnigione è passata, e lo zar non ha più chi spari per lui.',
  },
  {
    rule: 2,
    t: 'Parigi, 28–29 luglio 1830',
    map: 'm1830',
    ph: 2,
    x: 'Le colonne di Marmont si infilano in vie larghe pochi metri, bersagliate da finestre e tetti, e la sera ripiegano senza viveri. Il 29 il 5° e il 53° di linea fraternizzano in place Vendôme e il fronte si apre. Le vie strette aiutano chi insorge; decide la truppa che smette di combattere.',
  },
  {
    rule: 2,
    t: 'Parigi, 23–26 giugno 1848',
    map: 'd1848',
    ph: 4,
    x: 'Cavaignac lascia che l’insurrezione si estenda, concentra le truppe e poi la prende quartiere per quartiere. Il 25 l’esercito punta i cannoni da place de la Bastille sul Faubourg Saint-Antoine; il 26 mattina, dopo un ultimatum e un breve bombardamento, il sobborgo è preso tra due fuochi.',
  },
  {
    rule: 2,
    t: 'Vienna, 26–31 ottobre 1848',
    map: 'mwien',
    ph: 7,
    x: 'Windischgrätz chiude l’assedio con le truppe venute dalla Boemia e con i croati di Jelačić; a nord Hartlieb prende una dopo l’altra le barricate della Jägerzeile. Il 31 le truppe imperiali entrano nella città interna dal Burgtor: circa 2.000 morti. Una città armata e organizzata, contro un esercito che accetta di usare l’artiglieria.',
  },
  {
    rule: 2,
    t: 'Parigi, 21–28 maggio 1871',
    map: 'm1871b',
    ph: 2,
    x: 'L’esercito di Versailles entra dalla porta di Saint-Cloud, sguarnita, e nella notte ne passano decine di migliaia. Le grandi barricate preparate da settimane vengono aggirate invece che prese di fronte; l’ultima cade il 28 maggio, tra Belleville e il Père-Lachaise. La Parigi di Haussmann si prende in una settimana.',
  },
  {
    rule: 2,
    t: 'Barcellona, 19–20 luglio 1936',
    map: 'mbarcellona',
    ph: 3,
    x: 'La regola rovesciata: qui si ribella la guarnigione, e la forza pubblica resta con la Repubblica. Guardie d’assalto e operai della CNT fermano le colonne; nel pomeriggio la Guardia civil sale la via Laietana, l’artiglieria spara sulla Capitanía e i congiurati alzano bandiera bianca. Poi le caserme cadono una dopo l’altra.',
  },
  {
    rule: 3,
    t: 'Parigi, 10 agosto 1792',
    map: 'd1792',
    ph: 4,
    x: 'Nella notte le sezioni si sono date una Comune insurrezionale; la mattina marciano sulle Tuileries con i loro battaglioni, i federati di Marsiglia e di Brest e i cannoni. Gli svizzeri respingono il primo assalto, poi arriva l’ordine scritto del re di cessare il fuoco. Chi insorge ha già una forza armata.',
  },
  {
    rule: 3,
    t: 'Pietrogrado, 24–26 ottobre 1917',
    map: 'dzimny',
    ph: 3,
    x: 'Il Comitato militare rivoluzionario ha dalla sua la guarnigione e la fortezza di Pietro e Paolo: prende stazioni, telegrafo e centrale telefonica, e la sera circa 11.000 uomini si stringono intorno al palazzo d’Inverno. Alle 2.10 del 26 i ministri sono arrestati. I tram e i teatri funzionano; in tutta la città, 46 morti secondo Kulegin.',
  },
  {
    rule: 3,
    t: 'Dublino, 24–29 aprile 1916',
    map: 'mdublino',
    ph: 5,
    x: 'Il contrordine di MacNeill riduce gli insorti a circa 1.250: un colpo di mano di minoranza, senza una forza capace di vincere. L’artiglieria britannica dà fuoco a Sackville Street, e il sabato Pearse firma la resa senza condizioni. Ma le fucilazioni di Kilmainham cambiano l’opinione del paese.',
  },
  {
    rule: 3,
    t: 'Varsavia, agosto–ottobre 1944',
    map: 'mvarsavia',
    ph: 4,
    x: 'La controprova. L’Armia Krajowa sceglie l’insurrezione con una forza armata per un quarto, e conta sull’Armata rossa. L’Armata rossa arriva sulla Vistola a metà settembre, e lì si ferma; il 2 ottobre l’AK capitola, e la città viene distrutta. Nelle stesse settimane, a Parigi, le FFI hanno con sé la 2ª divisione corazzata.',
    vs: { t: 'Parigi, 24 agosto 1944, sera', map: 'm1944', ph: 4 },
  },
];
