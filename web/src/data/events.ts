/* Le giornate dell'atlante: un'unica fonte per la tabella di sintesi, la cronologia di Parigi, le corsie
   per città della home e la striscia «sei qui» degli episodi. Ogni voce riassume ciò che la pagina
   dell'episodio racconta e verifica (docs/verifica/<episodio>.md): qui non si aggiungono fatti nuovi. */

export type CityId =
  | 'parigi'
  | 'milano'
  | 'berlino'
  | 'vienna'
  | 'dublino'
  | 'pietrogrado'
  | 'barcellona'
  | 'napoli'
  | 'varsavia';

export interface City {
  id: CityId;
  name: string;
  /** chiave di PLACES sulla tavola d'Europa */
  place: string;
  /** pagina della città, se ha un volume (Parigi) */
  page?: string;
}

/** Nell'ordine delle corsie della home. */
export const CITIES: City[] = [
  { id: 'parigi', name: 'Parigi', place: 'cparigi', page: 'parigi.html' },
  { id: 'milano', name: 'Milano', place: 'cmilano' },
  { id: 'berlino', name: 'Berlino', place: 'cberlino' },
  { id: 'vienna', name: 'Vienna', place: 'cvienna' },
  { id: 'dublino', name: 'Dublino', place: 'cdublino' },
  { id: 'pietrogrado', name: 'Pietrogrado', place: 'cpietrogrado' },
  { id: 'barcellona', name: 'Barcellona', place: 'cbarcellona' },
  { id: 'napoli', name: 'Napoli', place: 'cnapoli' },
  { id: 'varsavia', name: 'Varsavia', place: 'cvarsavia' },
];

/** Come si decide la giornata: la folla basta, si combatte, colpo di mano o pressione armata di una
    minoranza organizzata, repressione (la forza spara su una folla, o colpo di Stato dall'alto). */
export type Kind = 'folla' | 'battaglia' | 'colpo' | 'repressione';
/** Chi esce vincitore: gli insorti, il governo (o la forza dell'ordine), oppure esito misto. */
export type Winner = 'ins' | 'gov' | 'mix';

export interface Ev {
  id: string;
  city: CityId;
  /** episodio (EPISODES.id) */
  ep: string;
  /** inizio e fine, AAAA-MM-GG */
  d: string;
  end?: string;
  /** data leggibile */
  when: string;
  /** titolo breve */
  t: string;
  /** una riga: che cosa succede e come finisce */
  note: string;
  kind: Kind;
  win: Winner;
  /** insurrezione scelta deliberatamente da chi la lancia */
  chosen?: boolean;
  /** insorti di destra */
  right?: boolean;
  /** riga della tabella di sintesi: etichetta, chi aveva la forza decisiva, esito, per scelta? */
  syn?: { l: string; force: string; out: string; choice: string };
  /** morti, come li dà la pagina dell'episodio (con le fonti nel suo registro): da lo a hi; open se la cifra
      più alta è un minimo («almeno», «oltre»); w dice chi è contato */
  dead?: Dead;
}

export interface Dead {
  lo: number;
  hi?: number;
  open?: boolean;
  w: string;
}

export const EVENTS: Ev[] = [
  {
    id: '1789-bastiglia', city: 'parigi', ep: 'e1789', d: '1789-07-12', end: '1789-07-14', when: '12–14 luglio 1789',
    t: 'La Bastiglia', kind: 'folla', win: 'ins',
    note: 'Le Gardes françaises passano con la folla, le truppe reali restano ferme: la fortezza cade e il re cede.',
    syn: { l: 'Luglio 1789', force: 'Gardes françaises che disertano; truppe reali inerti', out: 'Il re cede, nasce la Guardia nazionale', choice: 'No, spontanea' },
    dead: { lo: 98, w: 'tra gli assalitori' },
  },
  {
    id: '1789-versailles', city: 'parigi', ep: 'e1789', d: '1789-10-05', end: '1789-10-06', when: '5–6 ottobre 1789',
    t: 'Le donne a Versailles', kind: 'folla', win: 'ins',
    note: 'Il corteo delle donne, e dietro la Guardia nazionale, riporta il re e l’Assemblea a Parigi.',
    syn: { l: '5–6 ottobre 1789', force: 'Guardia nazionale che segue la folla; reggimento di Fiandra inerte', out: 'Re e Assemblea portati a Parigi', choice: 'No, spontanea' },
  },
  {
    id: '1791-campo', city: 'parigi', ep: 'e1792', d: '1791-07-17', when: '17 luglio 1791',
    t: 'Il Campo di Marte', kind: 'repressione', win: 'gov',
    note: 'La Guardia nazionale di Lafayette spara sulla folla venuta a firmare una petizione che chiede di sostituire il re.',
    dead: { lo: 12, hi: 50, w: 'da una dozzina a una cinquantina' },
  },
  {
    id: '1792-giugno', city: 'parigi', ep: 'e1792', d: '1792-06-20', when: '20 giugno 1792',
    t: 'La folla nelle Tuileries', kind: 'folla', win: 'mix',
    note: 'I sobborghi invadono il palazzo; il re indossa il berretto rosso ma non ritira i veti.',
  },
  {
    id: '1792-agosto', city: 'parigi', ep: 'e1792', d: '1792-08-10', when: '10 agosto 1792',
    t: 'La presa delle Tuileries', kind: 'battaglia', win: 'ins', chosen: true,
    note: 'Sezioni e federati, con un piano e un comando, prendono il palazzo difeso dagli svizzeri: cade la monarchia.',
    syn: { l: '10 agosto 1792', force: 'Sezioni armate e federati', out: 'Caduta della monarchia', choice: 'Sì, pianificata, riuscita' },
    dead: { lo: 300, hi: 600, open: true, w: 'gli svizzeri, più gli assalitori' },
  },
  {
    id: '1793-giugno', city: 'parigi', ep: 'e1793', d: '1793-05-31', end: '1793-06-02', when: '31 maggio – 2 giugno 1793',
    t: 'La Convenzione sotto i cannoni', kind: 'colpo', win: 'ins', chosen: true,
    note: 'La Guardia nazionale delle sezioni circonda la Convenzione, che consegna i deputati girondini: il potere passa alla Montagna.',
    syn: { l: '2 giugno 1793', force: 'Guardia nazionale delle sezioni (Hanriot)', out: 'Arresto dei girondini, potere alla Montagna', choice: 'Sì, pressione armata, riuscita' },
  },
  {
    id: '1793-settembre', city: 'parigi', ep: 'e1793', d: '1793-09-04', end: '1793-09-05', when: '4–5 settembre 1793',
    t: 'La piazza detta il programma', kind: 'folla', win: 'ins', chosen: true,
    note: 'La Comune porta la folla alla Convenzione, che senza un colpo di fucile adotta il programma dei sanculotti.',
    syn: { l: '4–5 settembre 1793', force: 'Comune e sezioni, senza combattere', out: 'La Convenzione adotta il programma sanculotto', choice: 'Sì, pressione di piazza, riuscita' },
  },
  {
    id: '1794-termidoro', city: 'parigi', ep: 'e1795', d: '1794-07-27', when: '9 termidoro (27 luglio 1794)',
    t: 'Termidoro', kind: 'colpo', win: 'gov', chosen: true,
    note: 'La Comune robespierrista chiama all’insurrezione; le guardie nazionali radunate in place de Grève restano senza ordini e si disperdono.',
  },
  {
    id: '1795-germinale', city: 'parigi', ep: 'e1795', d: '1795-04-01', when: '12 germinale (1° aprile 1795)',
    t: 'Germinale', kind: 'folla', win: 'gov',
    note: 'La fame porta i sanculotti dentro la Convenzione, senza un piano né un comando.',
  },
  {
    id: '1795-pratile', city: 'parigi', ep: 'e1795', d: '1795-05-20', end: '1795-05-23', when: '1–4 pratile (20–23 maggio 1795)',
    t: 'Pratile', kind: 'battaglia', win: 'gov',
    note: 'Per la prima volta dal 1789 la truppa di linea entra nei sobborghi: il Faubourg Saint-Antoine viene disarmato.',
    syn: { l: 'Pratile 1795', force: 'Esercito regolare', out: 'Disarmo dei sobborghi', choice: 'Rivolta della fame, fallita' },
  },
  {
    id: '1795-vendemmiaio', city: 'parigi', ep: 'e1795', d: '1795-10-05', when: '13 vendemmiaio (5 ottobre 1795)',
    t: 'Vendemmiaio', kind: 'battaglia', win: 'gov', chosen: true, right: true,
    note: 'Le sezioni realiste marciano sulle Tuileries; la Convenzione ha l’artiglieria e un generale che la usa.',
    syn: { l: 'Vendemmiaio 1795', force: 'Artiglieria della Convenzione', out: 'Sezioni realiste schiacciate', choice: 'Sì, da destra, fallita' },
  },
  {
    id: '1827-saintdenis', city: 'parigi', ep: 'e1827', d: '1827-11-19', end: '1827-11-20', when: '19–20 novembre 1827',
    t: 'Rue Saint-Denis', kind: 'battaglia', win: 'gov',
    note: 'La festa per la vittoria elettorale dei liberali diventa sommossa; gendarmeria e truppa prendono le barricate sparando.',
    syn: { l: 'Novembre 1827', force: 'Gendarmeria e truppa fedeli', out: 'Sommossa repressa; Villèle cade due mesi dopo, per il voto', choice: 'No, spontanea' },
    dead: { lo: 4, open: true, w: 'almeno quattro, nei conti più prudenti' },
  },
  {
    id: '1830-luglio', city: 'parigi', ep: 'e1830', d: '1830-07-27', end: '1830-07-29', when: '27–29 luglio 1830',
    t: 'Le Tre gloriose', kind: 'battaglia', win: 'ins',
    note: 'Tre giorni di barricate nelle vie medievali; reggimenti di linea fraternizzano e Carlo X cade.',
    syn: { l: 'Luglio 1830', force: 'Truppe di linea che fraternizzano', out: 'Caduta di Carlo X', choice: 'No, spontanea' },
    dead: { lo: 650, hi: 1000, w: 'insorti 500–800, soldati 150–200' },
  },
  {
    id: '1832-saintmerri', city: 'parigi', ep: 'e1839', d: '1832-06-05', end: '1832-06-06', when: '5–6 giugno 1832',
    t: 'Il chiostro di Saint-Merri', kind: 'battaglia', win: 'gov',
    note: 'Ai funerali del generale Lamarque i repubblicani alzano barricate; l’ultimo nucleo viene annientato.',
  },
  {
    id: '1834-transnonain', city: 'parigi', ep: 'e1839', d: '1834-04-13', end: '1834-04-14', when: '13–14 aprile 1834',
    t: 'Rue Transnonain', kind: 'battaglia', win: 'gov',
    note: 'Una breve insurrezione finisce con il massacro degli abitanti di un palazzo da cui si era sparato.',
  },
  {
    id: '1839-saisons', city: 'parigi', ep: 'e1839', d: '1839-05-12', end: '1839-05-13', when: '12–13 maggio 1839',
    t: 'Blanqui e Barbès', kind: 'colpo', win: 'gov', chosen: true,
    note: 'Qualche centinaio di cospiratori della Société des Saisons attacca di sorpresa e occupa per poco l’Hôtel de Ville; in un giorno è finita.',
    syn: { l: 'Maggio 1839', force: 'Esercito e Guardia nazionale fedeli', out: 'Schiacciata in un giorno', choice: 'Sì, colpo di mano, fallito' },
  },
  {
    id: '1848-febbraio', city: 'parigi', ep: 'e1848f', d: '1848-02-22', end: '1848-02-24', when: '22–24 febbraio 1848',
    t: 'Febbraio', kind: 'folla', win: 'ins',
    note: 'La Guardia nazionale si schiera con la piazza, il re non usa l’esercito: in tre giorni cade la monarchia di luglio.',
    syn: { l: 'Febbraio 1848', force: 'Guardia nazionale contro il governo', out: 'Caduta di Luigi Filippo', choice: 'No, spontanea' },
    dead: { lo: 35, open: true, w: 'solo la fucilata dei Capucines: da 35 a oltre 50' },
  },
  {
    id: '1848-vienna-marzo', city: 'vienna', ep: 'e1848v', d: '1848-03-13', when: '13 marzo 1848',
    t: 'Cade Metternich', kind: 'folla', win: 'ins',
    note: 'Gli studenti al Landhaus, la truppa spara, i sobborghi bruciano i caselli: in serata Metternich si dimette.',
  },
  {
    id: '1848-milano', city: 'milano', ep: 'e1848m', d: '1848-03-18', end: '1848-03-22', when: '18–22 marzo 1848',
    t: 'Le Cinque giornate', kind: 'battaglia', win: 'ins',
    note: 'Una città quasi disarmata isola una guarnigione dispersa; Radetzky lascia Milano per salvare l’esercito.',
    syn: { l: 'Milano, 18–22 marzo 1848', force: 'Tutta la città contro una guarnigione dispersa; Radetzky sceglie di salvare l’esercito', out: 'Gli austriaci lasciano Milano; tornano ad agosto, dopo Custoza', choice: 'No, spontanea, poi diretta dal Consiglio di guerra' },
    dead: { lo: 400, hi: 425, open: true, w: 'i milanesi; gli austriaci alcune centinaia' },
  },
  {
    id: '1848-berlino-marzo', city: 'berlino', ep: 'e1848b', d: '1848-03-18', end: '1848-03-19', when: '18–19 marzo 1848',
    t: 'Le barricate di marzo', kind: 'battaglia', win: 'ins',
    note: 'La truppa prende le barricate una a una, poi il re la ritira dalla città.',
    syn: { l: 'Berlino, marzo–novembre 1848', force: 'Esercito prussiano, ritirato dal re e poi riportato in città', out: 'A marzo il re cede; a novembre la reazione vince senza combattere', choice: 'No, spontanea' },
    dead: { lo: 270, open: true, w: 'i civili; i soldati alcune decine' },
  },
  {
    id: '1848-maggio', city: 'parigi', ep: 'e1848g', d: '1848-05-15', when: '15 maggio 1848',
    t: 'L’Assemblea invasa', kind: 'colpo', win: 'gov', chosen: true,
    note: 'I club radicali invadono l’Assemblea e proclamano un governo all’Hôtel de Ville; la Guardia nazionale li arresta.',
    syn: { l: '15 maggio 1848', force: 'Guardia nazionale fedele all’Assemblea', out: 'Capi radicali arrestati', choice: 'Sì, fallita' },
  },
  {
    id: '1848-vienna-maggio', city: 'vienna', ep: 'e1848v', d: '1848-05-26', when: '26 maggio 1848',
    t: 'Le barricate dell’università', kind: 'folla', win: 'ins',
    note: 'Il governo vuole sciogliere la Legione accademica; la città risponde con le barricate e il governo cede.',
  },
  {
    id: '1848-berlino-zeughaus', city: 'berlino', ep: 'e1848b', d: '1848-06-14', when: '14 giugno 1848',
    t: 'L’assalto allo Zeughaus', kind: 'colpo', win: 'gov',
    note: 'Operai e artigiani prendono l’arsenale per armare il popolo; nella notte esercito e milizia civica, insieme, lo riprendono.',
  },
  {
    id: '1848-giugno', city: 'parigi', ep: 'e1848g', d: '1848-06-23', end: '1848-06-26', when: '23–26 giugno 1848',
    t: 'Le giornate di giugno', kind: 'battaglia', win: 'gov',
    note: 'Chiusi gli Ateliers nationaux, l’est operaio insorge; Cavaignac concentra truppe e cannoni e lo schiaccia.',
    syn: { l: 'Giugno 1848', force: 'Esercito, Guardia mobile, guardie di provincia', out: 'Massacro degli insorti', choice: 'Difensiva, fallita' },
    dead: { lo: 2000, hi: 4000, open: true, w: 'gli insorti, alcune migliaia; le forze dell’ordine fino a 1.600' },
  },
  {
    id: '1848-prater', city: 'vienna', ep: 'e1848v', d: '1848-08-23', when: '23 agosto 1848',
    t: 'La battaglia del Prater', kind: 'repressione', win: 'gov',
    note: 'La Guardia nazionale dei quartieri borghesi carica e spara sugli operai dei lavori pubblici: una ventina di morti.',
    dead: { lo: 20, w: 'una ventina' },
  },
  {
    id: '1848-vienna-ottobre', city: 'vienna', ep: 'e1848v', d: '1848-10-06', end: '1848-10-31', when: '6–31 ottobre 1848',
    t: 'L’insurrezione e l’assedio', kind: 'battaglia', win: 'gov',
    note: 'La città insorge per fermare la guerra all’Ungheria; Windischgrätz e Jelačić la assediano, la bombardano e la riprendono.',
    syn: { l: 'Vienna, ottobre 1848', force: 'Esercito imperiale (Windischgrätz, Jelačić)', out: 'Città assediata, bombardata e ripresa', choice: 'Difensiva, fallita' },
    dead: { lo: 2000, w: 'circa 2.000 in tutto' },
  },
  {
    id: '1848-berlino-ottobre', city: 'berlino', ep: 'e1848b', d: '1848-10-16', when: '16 ottobre 1848',
    t: 'I canalisti e la milizia', kind: 'repressione', win: 'gov',
    note: 'Gli operai del canale di Luisenstadt temono di perdere il lavoro per le macchine; la milizia civica spara: una decina di morti.',
  },
  {
    id: '1848-berlino-novembre', city: 'berlino', ep: 'e1848b', d: '1848-11-10', when: '10 novembre 1848',
    t: 'Wrangel rientra', kind: 'repressione', win: 'gov',
    note: 'L’esercito torna in città senza incontrare resistenza; la milizia civica viene sciolta e consegna le armi.',
  },
  {
    id: '1849-giugno', city: 'parigi', ep: 'e1848g', d: '1849-06-13', when: '13 giugno 1849',
    t: 'Il corteo della Montagna', kind: 'colpo', win: 'gov', chosen: true,
    note: 'La sinistra chiama alla piazza contro la spedizione di Roma; Changarnier disperde il corteo.',
    syn: { l: '13 giugno 1849', force: 'Esercito (Changarnier)', out: 'Corteo disperso', choice: 'Sì, fallita' },
  },
  {
    id: '1851-colpo', city: 'parigi', ep: 'e1851', d: '1851-12-02', end: '1851-12-04', when: '2–4 dicembre 1851',
    t: 'Il colpo di Stato', kind: 'repressione', win: 'gov',
    note: 'Luigi Napoleone scioglie l’Assemblea con l’esercito; i deputati repubblicani provano a sollevare i sobborghi, ma le masse non si muovono.',
    syn: { l: 'Dicembre 1851', force: 'Esercito', out: 'Colpo di Stato riuscito', choice: 'Resistenza, fallita' },
    dead: { lo: 100, open: true, w: 'il 4 dicembre, da un centinaio a diverse centinaia' },
  },
  {
    id: '1870-settembre', city: 'parigi', ep: 'e1871', d: '1870-09-04', when: '4 settembre 1870',
    t: 'Cade l’Impero', kind: 'folla', win: 'ins',
    note: 'Due giorni dopo Sedan la folla entra nel Corps législatif: nessuno difende l’Impero, nasce la Repubblica.',
    syn: { l: '4 settembre 1870', force: 'Nessuno difende l’Impero', out: 'Repubblica', choice: 'No' },
  },
  {
    id: '1870-blanquisti', city: 'parigi', ep: 'e1871', d: '1870-10-31', end: '1871-01-22', when: '31 ottobre 1870 – 22 gennaio 1871',
    t: 'I tentativi blanquisti', kind: 'colpo', win: 'gov', chosen: true,
    note: 'Durante l’assedio i blanquisti provano due volte a rovesciare il governo; la Guardia nazionale borghese e i mobili bretoni li fermano.',
    syn: { l: 'Ottobre 1870 – gennaio 1871', force: 'Guardia nazionale borghese, mobili bretoni', out: 'Tentativi blanquisti falliti', choice: 'Sì, falliti' },
  },
  {
    id: '1871-marzo', city: 'parigi', ep: 'e1871', d: '1871-03-18', when: '18 marzo 1871',
    t: 'I cannoni di Montmartre', kind: 'folla', win: 'ins',
    note: 'Il governo manda la truppa a prendere i cannoni della Guardia nazionale; l’88° di linea rifiuta di sparare e fraternizza, Thiers lascia Parigi.',
  },
  {
    id: '1871-maggio', city: 'parigi', ep: 'e1871', d: '1871-05-21', end: '1871-05-28', when: '21–28 maggio 1871',
    t: 'La Settimana di sangue', kind: 'battaglia', win: 'gov',
    note: 'L’esercito ricostruito di Versailles riprende Parigi quartiere per quartiere: migliaia di morti, decine di migliaia di arresti.',
    syn: { l: 'Marzo–maggio 1871', force: 'Esercito ricostruito di Versailles', out: 'Comune schiacciata', choice: 'Difensiva, poi guerra' },
    dead: { lo: 5700, hi: 20000, open: true, w: 'da circa 5.700–7.400 a 20.000 e oltre, secondo le stime' },
  },
  {
    id: '1916-dublino', city: 'dublino', ep: 'e1916d', d: '1916-04-24', end: '1916-04-29', when: '24–29 aprile 1916',
    t: 'La rivolta di Pasqua', kind: 'colpo', win: 'gov', chosen: true,
    note: 'Il consiglio militare dell’IRB fa insorgere circa 1.250 Volontari e uomini della Citizen Army; la città non si muove, l’esercito britannico arriva a 16.000 uomini con l’artiglieria. Resa dopo sei giorni, sedici giustiziati.',
    syn: { l: 'Dublino, aprile 1916', force: 'Esercito britannico, rinforzato fino a 16.000 uomini, con l’artiglieria', out: 'Resa dopo sei giorni, sedici giustiziati; nel 1918 il Sinn Féin vince le elezioni', choice: 'Sì: decisa da sette uomini del consiglio militare dell’IRB, contro il contrordine del capo dei Volontari' },
    dead: { lo: 485, hi: 488, w: 'in tutto, civili 260–262' },
  },
  {
    id: '1917-pietrogrado-febbraio', city: 'pietrogrado', ep: 'e1917p', d: '1917-03-08', end: '1917-03-13', when: '23–28 febbraio (8–13 marzo) 1917',
    t: 'La rivoluzione di febbraio', kind: 'folla', win: 'ins',
    note: 'Scioperi e cortei per tre giorni; il 26 la truppa spara, il 27 i battaglioni di riserva della guarnigione passano con gli operai. Il 2 marzo lo zar abdica.',
    syn: { l: 'Pietrogrado, febbraio 1917', force: 'La guarnigione: i battaglioni di riserva si ammutinano e passano con la folla', out: 'Cade lo zar; nascono il governo provvisorio e il Soviet', choice: 'No: sciopero e cortei, poi l’ammutinamento' },
    dead: { lo: 300, open: true, w: 'più di 300' },
  },
  {
    id: '1917-pietrogrado-ottobre', city: 'pietrogrado', ep: 'e1917p', d: '1917-11-06', end: '1917-11-08', when: '24–26 ottobre (6–8 novembre) 1917',
    t: 'L’insurrezione d’ottobre', kind: 'colpo', win: 'ins', chosen: true,
    note: 'Il Comitato militare rivoluzionario del Soviet occupa ponti, stazioni, posta e telefoni con la Guardia rossa, i reparti della guarnigione e i marinai, poi il palazzo d’Inverno. I morti sono 46.',
    syn: { l: 'Pietrogrado, ottobre 1917', force: 'Il Comitato militare rivoluzionario: Guardia rossa, buona parte della guarnigione, marinai del Baltico', out: 'Il governo provvisorio è arrestato; i bolscevichi al potere', choice: 'Sì: votata dal comitato centrale bolscevico il 10 ottobre' },
    dead: { lo: 46, w: 'in tutta la città' },
  },
  {
    id: '1919-berlino-gennaio', city: 'berlino', ep: 'e1919b', d: '1919-01-05', end: '1919-01-12', when: '5–12 gennaio 1919',
    t: 'La rivolta di gennaio', kind: 'colpo', win: 'gov', chosen: true,
    note: 'Contro la destituzione del capo della polizia un comitato rivoluzionario occupa i giornali e dichiara deposto il governo; non dà ordini alla folla, la guarnigione resta neutrale. Noske e i Freikorps riprendono la città in una settimana, poi uccidono Luxemburg e Liebknecht.',
    syn: { l: 'Berlino, gennaio 1919', force: 'Truppe di Noske e Freikorps; la guarnigione e la Volksmarinedivision neutrali', out: 'Rivolta schiacciata in una settimana; Luxemburg e Liebknecht uccisi', choice: 'Sì, decisa la sera del 5 da un comitato senza piano; la KPD non la prepara' },
    dead: { lo: 156, hi: 165, w: 'in tutto' },
  },
  {
    id: '1919-berlino-marzo', city: 'berlino', ep: 'e1919b', d: '1919-03-03', end: '1919-03-13', when: '3–13 marzo 1919',
    t: 'I combattimenti di marzo', kind: 'repressione', win: 'gov',
    note: 'Sciopero generale e stato d’assedio; Noske ordina di fucilare chiunque combatta con le armi in pugno. I morti sono più di mille.',
    dead: { lo: 1000, hi: 1200, w: 'più di mille, 1.200' },
  },
  {
    id: '1934-febbraio', city: 'parigi', ep: 'e1934', d: '1934-02-06', when: '6 febbraio 1934',
    t: 'Le leghe contro la Camera', kind: 'battaglia', win: 'mix', right: true,
    note: 'Leghe di destra ed ex combattenti convergono sulla Concorde, davanti alla Camera; la polizia spara. Cade Daladier, non il regime.',
    syn: { l: '6 febbraio 1934', force: 'Polizia e Guardia mobile', out: 'Cade Daladier, non il regime', choice: 'Sommossa di destra' },
    dead: { lo: 15, open: true, w: '15 nella notte, altri nei giorni seguenti' },
  },
  {
    id: '1936-barcellona', city: 'barcellona', ep: 'e1936b', d: '1936-07-19', end: '1936-07-20', when: '19–20 luglio 1936',
    t: 'Il golpe battuto in strada', kind: 'battaglia', win: 'ins',
    note: 'La guarnigione esce dalle caserme per il colpo di Stato; operai della CNT, guardie d’assalto e Guardia civil la fermano e la vincono in trentatré ore. La città passa di fatto ai comitati operai.',
    syn: { l: 'Barcellona, luglio 1936', force: 'Operai della CNT e forza pubblica rimasta fedele (guardie d’assalto, Guardia civil) contro la guarnigione insorta', out: 'Il golpe fallisce; le armi e la città passano alla CNT', choice: 'No: risposta a un colpo militare, preparata dai comitati di difesa' },
    dead: { lo: 500, w: 'circa 500 in due giorni' },
  },
  {
    id: '1943-napoli-assedio', city: 'napoli', ep: 'e1943n', d: '1943-09-12', when: '12 settembre 1943',
    t: 'Lo stato d’assedio', kind: 'repressione', win: 'gov',
    note: 'Il colonnello Scholl prende il comando: coprifuoco, consegna delle armi, fucilazioni in pubblico. Poi lo sgombero della costa e i rastrellamenti per il lavoro in Germania.',
  },
  {
    id: '1943-napoli', city: 'napoli', ep: 'e1943n', d: '1943-09-27', end: '1943-09-30', when: '27–30 settembre 1943',
    t: 'Le Quattro giornate', kind: 'battaglia', win: 'ins',
    note: 'Contro i rastrellamenti insorgono i quartieri, senza un comando unico; Scholl tratta la libera uscita e se ne va. Il 1° ottobre gli Alleati trovano la città libera.',
    syn: { l: 'Napoli, 27–30 settembre 1943', force: 'Gruppi di quartiere armati con le armi dei depositi, contro una guarnigione che già si ritira', out: 'I tedeschi trattano e lasciano la città un giorno prima degli Alleati', choice: 'No: nasce contro i rastrellamenti, senza un comando unico' },
    dead: { lo: 295, hi: 327, w: 'insorti 155–168, civili 140–159' },
  },
  {
    id: '1944-varsavia', city: 'varsavia', ep: 'e1944w', d: '1944-08-01', end: '1944-10-02', when: '1° agosto – 2 ottobre 1944',
    t: 'L’insurrezione di Varsavia', kind: 'battaglia', win: 'gov', chosen: true,
    note: 'L’Armia Krajowa insorge mentre l’Armata rossa arriva alla Vistola; i soccorsi non vengono, e dopo sessantatré giorni capitola. Tra i civili i morti sono tra 150.000 e 200.000; la città è rasa al suolo.',
    syn: { l: 'Varsavia, agosto–ottobre 1944', force: 'Armia Krajowa, poche armi, contro SS, polizia e Wehrmacht; l’Armata rossa ferma sulla Vistola', out: 'Capitolazione dopo 63 giorni; la città distrutta', choice: 'Sì: decisa dal comando dell’AK per liberare la città prima dell’arrivo sovietico' },
    dead: { lo: 165200, hi: 218000, w: 'insorti 15.200–18.000, civili 150.000–200.000' },
  },
  {
    id: '1944-agosto', city: 'parigi', ep: 'e1944', d: '1944-08-19', end: '1944-08-25', when: '19–25 agosto 1944',
    t: 'La Liberazione', kind: 'battaglia', win: 'ins', chosen: true,
    note: 'Le FFI insorgono contro la guarnigione tedesca; la 2ª divisione corazzata entra in città e Choltitz si arrende.',
    syn: { l: 'Agosto 1944', force: 'FFI e 2ª divisione corazzata contro la guarnigione tedesca', out: 'Liberazione', choice: 'Sì, riuscita con l’aiuto esterno' },
    dead: { lo: 4700, open: true, w: 'circa 1.700 francesi, oltre 3.000 tedeschi' },
  },
  {
    id: '1968-maggio', city: 'parigi', ep: 'e1968', d: '1968-05-03', end: '1968-05-30', when: '3–30 maggio 1968',
    t: 'Maggio', kind: 'folla', win: 'gov',
    note: 'Barricate nel Quartiere latino, poi lo sciopero generale e le fabbriche occupate; PCF e CGT non insorgono, de Gaulle vince le elezioni.',
    syn: { l: 'Maggio 1968', force: 'Polizia, con l’esercito in riserva', out: 'Il regime regge, vittoria elettorale gollista', choice: 'La sinistra organizzata sceglie di non insorgere' },
  },
];

/** Regimi della Francia, per la cronologia di Parigi. */
export interface Regime {
  t: string;
  /** chi governa, in breve */
  who?: string;
  from: string;
  to: string;
  /** forma: monarchia, repubblica, impero, occupazione */
  form: 'mon' | 'rep' | 'imp' | 'occ';
}

export const REGIMES: Regime[] = [
  { t: 'Monarchia', who: 'Luigi XVI; dal 1791 costituzionale', from: '1774-05-10', to: '1792-08-10', form: 'mon' },
  { t: 'Prima Repubblica: la Convenzione', from: '1792-09-21', to: '1795-10-26', form: 'rep' },
  { t: 'Direttorio', from: '1795-10-26', to: '1799-11-09', form: 'rep' },
  { t: 'Consolato e Primo Impero', who: 'Napoleone Bonaparte', from: '1799-11-09', to: '1814-04-06', form: 'imp' },
  { t: 'Restaurazione', who: 'Luigi XVIII, Carlo X', from: '1814-04-06', to: '1830-08-02', form: 'mon' },
  { t: 'Monarchia di luglio', who: 'Luigi Filippo', from: '1830-08-09', to: '1848-02-24', form: 'mon' },
  { t: 'Seconda Repubblica', from: '1848-02-24', to: '1852-12-02', form: 'rep' },
  { t: 'Secondo Impero', who: 'Napoleone III', from: '1852-12-02', to: '1870-09-04', form: 'imp' },
  { t: 'Terza Repubblica', from: '1870-09-04', to: '1940-07-10', form: 'rep' },
  { t: 'Occupazione tedesca e Vichy', from: '1940-06-14', to: '1944-08-25', form: 'occ' },
  { t: 'Governo provvisorio e Quarta Repubblica', from: '1944-08-25', to: '1958-10-04', form: 'rep' },
  { t: 'Quinta Repubblica', who: 'de Gaulle', from: '1958-10-04', to: '1969-04-28', form: 'rep' },
];

/** Svolte e guerre, intercalate nella cronologia di Parigi (in grigio). */
export interface Context {
  d: string;
  when: string;
  t: string;
}

export const CONTEXT: Context[] = [
  { d: '1789-05-05', when: '5 maggio 1789', t: 'Si aprono a Versailles gli Stati generali.' },
  { d: '1792-04-20', when: '20 aprile 1792', t: 'La Francia dichiara guerra all’Austria.' },
  { d: '1793-01-21', when: '21 gennaio 1793', t: 'Luigi XVI viene ghigliottinato.' },
  { d: '1799-11-09', when: '9 novembre 1799', t: 'Colpo di Stato del 18 brumaio: Bonaparte primo console.' },
  { d: '1815-06-18', when: '18 giugno 1815', t: 'Waterloo: fine dell’Impero dei cento giorni.' },
  { d: '1841-04-03', when: '1841–1844', t: 'Si costruisce la cinta fortificata di Thiers.' },
  { d: '1853-06-22', when: '1853', t: 'Haussmann prefetto della Senna: cominciano i grandi lavori.' },
  { d: '1870-07-19', when: '19 luglio 1870', t: 'Guerra con la Prussia.' },
  { d: '1870-09-19', when: '19 settembre 1870', t: 'Comincia l’assedio di Parigi.' },
  { d: '1914-08-03', when: '3 agosto 1914', t: 'La Germania dichiara guerra alla Francia.' },
  { d: '1940-06-14', when: '14 giugno 1940', t: 'I tedeschi entrano a Parigi.' },
];
