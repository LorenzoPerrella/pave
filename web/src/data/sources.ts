/* Bibliografia con id: la pagina fonti.html si genera da qui (chronology.ts non c'entra: chrome.ts, segnaposto
   <!--pave:fonti-->), e le note delle pagine e delle chiavi collegano i nomi dei registri di verifica
   (docs/verifica/*.md, colonna «Fonti») alla voce giusta attraverso k. */

export interface Source {
  /** autori, come in bibliografia */
  a: string;
  /** titolo in corsivo; se c'è in, titolo dell'articolo o della voce, tra caporali */
  t: string;
  /** rivista o opera che contiene il titolo */
  in?: string;
  /** curatela, editore */
  ed?: string;
  y: string;
  url?: string;
  /** a che cosa è servita, se non è ovvio */
  note?: string;
  /** nomi con cui la citano i registri di verifica: il più lungo vince */
  k: readonly string[];
}

export interface Section {
  id: string;
  t: string;
  /** nota in coda alla sezione */
  note?: string;
  items: Readonly<Record<string, Source>>;
}

export const BIBLIO: readonly Section[] = [
  {
    id: 'generale',
    t: 'Barricate e insurrezioni in generale',
    items: {
      traugott2010: {
        a: 'Mark Traugott',
        t: 'The Insurgent Barricade',
        ed: 'University of California Press',
        y: '2010',
        k: ['Traugott, _The Insurgent Barricade_'],
      },
      hazan2013: {
        a: 'Eric Hazan',
        t: "La Barricade. Histoire d'un objet révolutionnaire",
        ed: 'Autrement',
        y: '2013',
        k: ['Hazan'],
      },
      harsin2002: {
        a: 'Jill Harsin',
        t: 'Barricades: The War of the Streets in Revolutionary Paris, 1830–1848',
        ed: 'Palgrave',
        y: '2002',
        k: ['Harsin'],
      },
    },
  },
  {
    id: 'r1789',
    t: '1789–1795',
    items: {
      godechot1965: { a: 'Jacques Godechot', t: 'La Prise de la Bastille', ed: 'Gallimard', y: '1965', k: ['Godechot'] },
      rude1959: {
        a: 'George Rudé',
        t: 'The Crowd in the French Revolution',
        ed: 'Oxford University Press',
        y: '1959',
        k: ['Rudé'],
      },
      reinhard1969: {
        a: 'Marcel Reinhard',
        t: 'La Chute de la royauté. 10 août 1792',
        ed: 'Gallimard',
        y: '1969',
        k: ['Reinhard'],
      },
      soboul1958: { a: 'Albert Soboul', t: "Les Sans-culottes parisiens en l'an II", y: '1958', k: ['Soboul'] },
      cobb1961: { a: 'Richard Cobb', t: 'Les Armées révolutionnaires', ed: 'Mouton', y: '1961–63', k: ['Cobb'] },
      tonnesson1959: { a: 'Kåre Tønnesson', t: 'La Défaite des sans-culottes', y: '1959', k: ['Tønnesson'] },
      zivy1898: { a: 'Henry Zivy', t: 'Le Treize vendémiaire an IV', y: '1898', k: ['Zivy'] },
      tulard1987: {
        a: 'Jean Tulard, Jean-François Fayard, Alfred Fierro',
        t: 'Histoire et dictionnaire de la Révolution française',
        ed: 'Laffont',
        y: '1987',
        k: ['Tulard, Fayard, Fierro', 'Tulard'],
      },
    },
  },
  {
    id: 'r1827',
    t: '1827–1839',
    items: {
      pinkney1972: {
        a: 'David H. Pinkney',
        t: 'The French Revolution of 1830',
        ed: 'Princeton University Press',
        y: '1972',
        k: ['Pinkney'],
      },
      bouchet2000: {
        a: 'Thomas Bouchet',
        t: 'Le Roi et les barricades. Une histoire des 5 et 6 juin 1832',
        ed: 'Seuil',
        y: '2000',
        k: ['Bouchet'],
      },
      bugeaud1997: {
        a: 'Thomas-Robert Bugeaud',
        t: 'La Guerre des rues et des maisons',
        ed: 'a cura di Maïté Bouyssy, Jean-Paul Rocher',
        y: '1997',
        k: ['Bugeaud, ed. Bouyssy', 'Bugeaud'],
      },
    },
  },
  {
    id: 'r1848',
    t: '1848 a Parigi e in Europa',
    note: 'Sulle trasportazioni in Algeria dopo giugno: la rivista <i>Criminocorpus</i>.',
    items: {
      agulhon1973: {
        a: 'Maurice Agulhon',
        t: "1848 ou l'apprentissage de la République",
        ed: 'Seuil',
        y: '1973',
        k: ['Agulhon'],
      },
      traugott1985: {
        a: 'Mark Traugott',
        t: 'Armies of the Poor',
        ed: 'Princeton University Press',
        y: '1985',
        k: ['Traugott, _Armies of the Poor_'],
      },
      hincker2008: {
        a: 'Louis Hincker',
        t: 'Citoyens-combattants à Paris, 1848–1851',
        ed: 'Presses universitaires du Septentrion',
        y: '2008',
        k: ['Hincker'],
      },
      sperber2005: {
        a: 'Jonathan Sperber',
        t: 'The European Revolutions, 1848–1851',
        ed: 'Cambridge University Press',
        y: '2005',
        k: ['Sperber'],
      },
      rapport2008: { a: 'Mike Rapport', t: '1848: Year of Revolution', ed: 'Little, Brown', y: '2008', k: ['Rapport'] },
      clark2023: { a: 'Christopher Clark', t: 'Revolutionary Spring', ed: 'Allen Lane', y: '2023', k: ['Clark'] },
      chastain: {
        a: 'James Chastain (a cura di)',
        t: 'Encyclopedia of 1848 Revolutions',
        ed: 'Ohio University',
        y: 'consultata nel 2026',
        url: 'https://sites.ohio.edu/chastain/',
        k: ['Ohio', 'Chastain, Encyclopedia of 1848'],
      },
    },
  },
  {
    id: 'berlino',
    t: 'Berlino 1848',
    items: {
      siemann1985: {
        a: 'Wolfram Siemann',
        t: 'Die deutsche Revolution von 1848/49',
        ed: 'Suhrkamp',
        y: '1985',
        k: ['Siemann'],
      },
      hachtmann1997: {
        a: 'Rüdiger Hachtmann',
        t: 'Berlin 1848. Eine Politik- und Gesellschaftsgeschichte der Revolution',
        ed: 'Dietz',
        y: '1997',
        k: ['Hachtmann'],
      },
      rimpler1883: {
        a: 'Otto Rimpler',
        t: 'Die Berliner Bürgerwehr im Jahre 1848',
        y: '1883',
        k: ['O. Rimpler', 'Rimpler'],
      },
      lemo: {
        a: 'Deutsches Historisches Museum',
        t: 'März 1848: Revolution in Berlin',
        in: 'LeMO, Lebendiges Museum Online',
        y: 'consultato nel 2026',
        url: 'https://www.dhm.de/lemo/rueckblick/maerz-1848-revolution-in-berlin.html',
        k: ['DHM, LeMO'],
      },
    },
  },
  {
    id: 'vienna',
    t: 'Vienna 1848',
    items: {
      hausler1979: {
        a: 'Wolfgang Häusler',
        t: 'Von der Massenarmut zur Arbeiterbewegung. Demokratie und soziale Frage in der Wiener Revolution von 1848',
        ed: 'Jugend und Volk',
        y: '1979',
        k: ['Häusler'],
      },
      reschauer1872: {
        a: 'Heinrich Reschauer e Moritz Smets',
        t: 'Das Jahr 1848. Geschichte der Wiener Revolution',
        y: '1872',
        k: ['Reschauer e Smets'],
      },
      bach1898: {
        a: 'Max Bach',
        t: 'Geschichte der Wiener Revolution im Jahre 1848',
        y: '1898',
        k: ['M. Bach', 'Bach'],
      },
      austriaforum: {
        a: 'Austria-Forum',
        t: 'Revolution 1848',
        y: 'consultato nel 2026',
        url: 'https://austria-forum.org/af/AEIOU/Revolution_1848',
        k: ['Austria-Forum, Revolution 1848'],
      },
      fes: {
        a: 'Friedrich-Ebert-Stiftung',
        t: 'Karl Marx und der Wiener Prater',
        y: 'consultato nel 2026',
        url: 'https://www.fes.de/e/karl-marx-und-der-wiener-prater',
        note: 'sulla Praterschlacht',
        k: ['FES, Karl Marx und der Wiener Prater'],
      },
    },
  },
  {
    id: 'milano',
    t: 'Milano 1848',
    note: 'Le cifre delle perdite e della guarnigione divergono tra le fonti: il testo dà intervalli.',
    items: {
      cattaneo1849: {
        a: 'Carlo Cattaneo',
        t: "Dell'insurrezione di Milano nel 1848 e della successiva guerra",
        y: '1849',
        k: ['Cattaneo'],
      },
      torelli1883: {
        a: 'Luigi Torelli',
        t: 'Ricordi intorno alle Cinque giornate di Milano',
        ed: 'Dumolard',
        y: '1883',
        note: 'testimone e protagonista: il palazzo del Governo, casa Taverna, il Genio, Porta Tosa',
        k: ['Torelli'],
      },
      vismara1873: {
        a: 'Antonio Vismara',
        t: 'Storia delle cinque gloriose giornate di Milano nel 1848',
        ed: 'Pagnoni',
        y: '1873',
        note: 'forze e posti austriaci il 18 marzo, il Broletto',
        k: ['Vismara'],
      },
      sked1979: {
        a: 'Alan Sked',
        t: 'The Survival of the Habsburg Empire: Radetzky, the Imperial Army and the Class War, 1848',
        ed: 'Longman',
        y: '1979',
        k: ['Sked'],
      },
      lombardiabc: {
        a: 'Regione Lombardia',
        t: 'Lombardia Beni Culturali',
        y: 'consultato nel 2026',
        note: 'schede di edifici e fotografie',
        k: ['Lombardia Beni Culturali'],
      },
    },
  },
  {
    id: 'r1851',
    t: '1851 e Haussmann',
    items: {
      margadant1979: {
        a: 'Ted W. Margadant',
        t: 'French Peasants in Revolt: The Insurrection of 1851',
        ed: 'Princeton University Press',
        y: '1979',
        k: ['Margadant'],
      },
      haussmann1890: { a: 'Georges-Eugène Haussmann', t: 'Mémoires', y: '1890–93', k: ['Haussmann'] },
      harvey2003: { a: 'David Harvey', t: 'Paris, Capital of Modernity', ed: 'Routledge', y: '2003', k: ['Harvey'] },
    },
  },
  {
    id: 'r1871',
    t: '1870–1871',
    items: {
      lissagaray1876: {
        a: 'Prosper-Olivier Lissagaray',
        t: 'Histoire de la Commune de 1871',
        y: '1876',
        k: ['Lissagaray'],
      },
      rougerie1971: { a: 'Jacques Rougerie', t: 'Paris libre 1871', ed: 'Seuil', y: '1971', k: ['Rougerie'] },
      tombs1981: {
        a: 'Robert Tombs',
        t: 'The War against Paris, 1871',
        ed: 'Cambridge University Press',
        y: '1981',
        k: ['Tombs 1981'],
      },
      tombs2012: {
        a: 'Robert Tombs',
        t: 'How Bloody was la Semaine sanglante of 1871? A Revision',
        in: 'The Historical Journal, 55',
        y: '2012',
        k: ['Tombs 2012'],
      },
      deluermoz2020: {
        a: 'Quentin Deluermoz',
        t: 'Commune(s), 1870–1871',
        ed: 'Seuil',
        y: '2020',
        k: ['Deluermoz'],
      },
    },
  },
  {
    id: 'pietrogrado',
    t: 'Pietrogrado 1917',
    note: 'Date nel calendario giuliano, come nelle fonti russe. Le perdite di febbraio sono contese: il testo dà le cifre delle fonti e dice che cosa contano. Le memorie di Suchanov e gli studi di Hasegawa e Rabinowitch non sono ancora stati letti.',
    items: {
      kulegin_f: {
        a: 'A. M. Kulegin',
        t: 'Февральская революция 1917 (La rivoluzione di febbraio 1917)',
        in: 'Энциклопедия Санкт-Петербурга',
        y: 's.d.',
        url: 'https://encspb.ru/object/2855697652',
        note: 'le giornate dal 23 febbraio al 3 marzo, con gli indirizzi delle caserme e le cifre dei soldati in rivolta',
        k: ['Kulegin (febbraio)'],
      },
      kulegin_o: {
        a: 'A. M. Kulegin',
        t: 'Октябрьское вооружённое восстание 1917 (L’insurrezione armata d’ottobre 1917)',
        in: 'Энциклопедия Санкт-Петербурга',
        y: 's.d.',
        url: 'https://encspb.ru/object/2855711270',
        note: 'gli obiettivi occupati ora per ora, le forze delle due parti, i 46 morti',
        k: ['Kulegin (ottobre)'],
      },
      trotsky1932: {
        a: 'Lev Trockij',
        t: 'The History of the Russian Revolution',
        ed: 'trad. di Max Eastman, Londra, Gollancz',
        y: '1932–33',
        url: 'https://www.marxists.org/archive/trotsky/1930/hrr/',
        note: 'i capitoli sulle cinque giornate di febbraio (VII) e sull’insurrezione (XLI–XLVI): la versione di un protagonista, da leggere come tale',
        k: ['Trockij'],
      },
      reed1919: {
        a: 'John Reed',
        t: 'Ten Days that Shook the World',
        ed: 'New York, Boni & Liveright',
        y: '1919',
        url: 'https://www.marxists.org/archive/reed/1919/10days/10days/',
        note: 'il capitolo IV: l’ingresso nel palazzo d’Inverno visto da un testimone',
        k: ['Reed'],
      },
      martjanov2017: {
        a: 'A. Mart’janov, con S. Litvinov',
        t: 'Март 1917: мнимая бескровность революции (Marzo 1917: la falsa incruenza della rivoluzione)',
        in: 'Fontanka.ru',
        y: '2017',
        url: 'https://www.fontanka.ru/longreads/68425849/',
        note: 'la commissione d’inchiesta del governo provvisorio e le perdite di febbraio',
        k: ["Mart'janov"],
      },
      suvorin1917: {
        a: 'Товарищество А. С. Суворина «Новое время»',
        t: 'План Петрограда с ближайшими окрестностями (Pianta di Pietrogrado con i dintorni)',
        in: 'Весь Петроград на 1917 год',
        y: '1916–17',
        url: 'https://commons.wikimedia.org/wiki/File:Plan_Petrograd_Suvorin_1917.jpg',
        note: 'la pianta d’epoca sotto le tavole, scala 1:21.000 circa',
        k: ['pianta di Suvorin'],
      },
    },
  },
  {
    id: 'r1934',
    t: '1934',
    items: {
      berstein1975: { a: 'Serge Berstein', t: 'Le 6 février 1934', ed: 'Gallimard-Julliard', y: '1975', k: ['Berstein'] },
      jenkins2015: {
        a: 'Brian Jenkins e Chris Millington',
        t: 'France and Fascism: February 1934 and the Dynamics of Political Crisis',
        ed: 'Routledge',
        y: '2015',
        k: ['Jenkins e Millington'],
      },
    },
  },
  {
    id: 'barcellona',
    t: 'Barcellona 1936',
    note: 'La cronaca ora per ora viene da Abel Paz, militante della CNT e testimone, che cita i rapporti dei comandanti delle due parti (Guarner, Escofet, López Amor): le sue ore e le sue cifre sono confrontate con l’Enciclopèdia Catalana e con le opere citate da Wikipedia, che non abbiamo letto direttamente. Restano da leggere Escofet, Guillamón e Martínez Bande.',
    items: {
      paz2007: {
        a: 'Abel Paz',
        t: 'Durruti in the Spanish Revolution',
        ed: 'trad. di Chuck Morse, Oakland, AK Press',
        y: '2007 (ed. orig. 1996)',
        url: 'https://theanarchistlibrary.org/library/abel-paz-durruti-in-the-spanish-revolution',
        note: 'parte III, capitoli 1–3: le forze, la notte del 18, le due giornate caserma per caserma; la versione di un militante, con le fonti di entrambe le parti',
        k: ['Paz'],
      },
      ec_companys: {
        a: 'Enciclopèdia Catalana',
        t: 'Lluís Companys, president de Catalunya: entre la revolució i la guerra (1936–1939)',
        in: 'Enciclopèdia.cat',
        y: 's.d.',
        url: 'https://www.enciclopedia.cat/lluis-companys-president-de-catalunya/entre-la-revolucio-i-la-guerra-1936-1939',
        note: 'il 19 luglio visto dalla Generalitat: Companys al commissariato, la Guardia civil di Escobar, la resa di Goded, l’incontro con la CNT',
        k: ['Enciclopèdia Catalana'],
      },
      thomas1976: {
        a: 'Hugh Thomas',
        t: 'Historia de la Guerra Civil Española',
        ed: 'Barcellona, Círculo de Lectores',
        y: '1976',
        note: 'non letta direttamente: le cifre (morti, feriti, forze, fucili di Sant Andreu) con le pagine citate dalla voce di Wikipedia in spagnolo',
        k: ['Thomas'],
      },
      preston2013: {
        a: 'Paul Preston',
        t: 'El holocausto español: odio y exterminio en la Guerra Civil y después',
        ed: 'Barcellona, Debolsillo',
        y: '2013 (ed. orig. 2011)',
        note: 'non letto direttamente: la cifra di 50.000 fucili, citata dalla voce di Wikipedia in spagnolo',
        k: ['Preston'],
      },
      martinezbande2007: {
        a: 'José Manuel Martínez Bande',
        t: 'Los años críticos: República, conspiración, revolución y alzamiento',
        ed: 'Madrid, Encuentro',
        y: '2007',
        note: 'storico militare franchista; non letto direttamente: gli effettivi della guarnigione e l’arresto di López Amor, citati dalla voce di Wikipedia in spagnolo',
        k: ['Martínez Bande'],
      },
      eswp_bcn: {
        a: 'Wikipedia in spagnolo',
        t: 'Golpe de Estado de julio de 1936 en Barcelona',
        in: 'Wikipedia',
        y: 'consultata nel 2026',
        url: 'https://es.wikipedia.org/wiki/Golpe_de_Estado_de_julio_de_1936_en_Barcelona',
        note: 'punto di partenza, non fonte: serve per le opere che cita con le pagine (Thomas, Martínez Bande, Preston, Aróstegui)',
        k: ['Wikipedia (es)'],
      },
      cawp_bcn: {
        a: 'Wikipedia in catalano',
        t: 'Cop d’estat del juliol de 1936 a Barcelona',
        in: 'Viquipèdia',
        y: 'consultata nel 2026',
        url: 'https://ca.wikipedia.org/wiki/Cop_d%27estat_del_juliol_de_1936_a_Barcelona',
        note: 'punto di partenza: un’altra lettura della stessa pagina di Thomas sui morti e i feriti',
        k: ['Wikipedia (ca)'],
      },
      hurtado2011: {
        a: 'Víctor Hurtado',
        t: 'La sublevación',
        ed: 'Barcellona, DAU',
        y: '2011',
        url: 'https://commons.wikimedia.org/wiki/File:VictorHurtado-LaSublevacion-Bcn1.jpg',
        note: 'atlante della guerra civile; le due tavole di Barcellona (p. 55, CC BY-SA) sono il confronto con le nostre',
        k: ['Hurtado'],
      },
      ams1943: {
        a: 'U.S. Army Map Service',
        t: 'Barcelona (Spain City Plans), 1:14.000',
        ed: 'Washington, Army Map Service; esemplare della Perry-Castañeda Library, University of Texas',
        y: '1943',
        url: 'https://commons.wikimedia.org/wiki/File:Map_by_the_US_Army_Map_Service_-_Barcelona_-_spain_city_plans_-_txu-pclmaps-oclc-6478271-barcelona.jpg',
        note: 'la pianta d’epoca sotto le tavole: le caserme («Barracks»), i depositi militari, la città costruita, il porto',
        k: ['pianta dell’Army Map Service'],
      },
    },
  },
  {
    id: 'napoli',
    t: 'Napoli 1943',
    note: 'Date, età dei caduti e cifre delle perdite divergono tra le fonti: il testo dà intervalli e dice dove una notizia ha una fonte sola. Le schede dell’Atlante delle stragi naziste e fasciste e i saggi di Gribaudi in PDF non sono ancora stati letti.',
    items: {
      gribaudi2015: {
        a: 'Gabriella Gribaudi',
        t: 'Guerra, catastrofi e memorie del territorio',
        in: 'L’Italia e le sue Regioni',
        ed: 'Istituto della Enciclopedia Italiana',
        y: '2015',
        url: "https://www.treccani.it/enciclopedia/catastrofi-e-memorie-del-territorio-guerra_(L'Italia-e-le-sue-Regioni)/",
        note: 'la memoria contesa: la medaglia del 1948, gli «scugnizzi», la tesi riduttiva, Napolitano nel 2013',
        k: ['Gribaudi'],
      },
      baris2015: {
        a: 'Tommaso Baris',
        t: 'La memoria della Seconda guerra mondiale nel Mezzogiorno d’Italia',
        in: 'L’Italia e le sue Regioni',
        ed: 'Istituto della Enciclopedia Italiana',
        y: '2015',
        url: "https://www.treccani.it/enciclopedia/la-memoria-della-seconda-guerra-mondiale-nel-mezzogiorno-d-italia_(L'Italia-e-le-sue-Regioni)/",
        note: 'non una jacquerie ma «una prima forma di resistenza organizzata dal basso»; i partiti non dirigono',
        k: ['Baris'],
      },
      treccani2010: {
        a: 'Dizionario di Storia',
        t: 'Napoli',
        ed: 'Istituto della Enciclopedia Italiana',
        y: '2010',
        url: 'https://www.treccani.it/enciclopedia/napoli_(Dizionario-di-Storia)/',
        k: ['Dizionario di Storia'],
      },
      soverina2023: {
        a: 'Francesco Soverina',
        t: 'Napoli, il Mezzogiorno e le Quattro Giornate nella prima Resistenza',
        in: 'Patria Indipendente',
        y: '2023',
        url: 'https://www.patriaindipendente.it/persone-e-luoghi/anniversari/napoli-il-mezzogiorno-e-le-quattro-giornate-nella-prima-resistenza/',
        note: 'lo sgombero della costa, i rastrellamenti, i fascisti in città, i gruppi che non si conoscono',
        k: ['Soverina'],
      },
      rizza2025: {
        a: 'Francesco Rizza',
        t: 'Settembre 1943. Ecco come i napoletani si liberarono dai nazifascisti (da soli)',
        in: 'Patria Indipendente',
        y: '2025',
        url: 'https://www.patriaindipendente.it/servizi/settembre-1943-ecco-come-i-napoletani-si-liberarono-dai-nazifascisti-da-soli/',
        note: 'le donne, Maddalena Cerasuolo, i «femminielli», la testimonianza di Antonio Amoretti',
        k: ['Rizza'],
      },
      congiu2026: {
        a: 'Massimo Congiu',
        t: 'Le Quattro Giornate di Napoli, capitolo eroico della lotta al nazifascismo',
        in: 'Patria Indipendente',
        y: '2026',
        url: 'https://www.patriaindipendente.it/servizi/le-quattro-giornate-di-napoli-capitolo-eroico-della-lotta-al-nazifascismo/',
        k: ['Congiu'],
      },
      ilpost2023: {
        a: 'Il Post',
        t: 'Le «Quattro Giornate» che liberarono Napoli dai nazisti',
        y: '2023',
        url: 'https://www.ilpost.it/2023/09/27/quattro-giornate-napoli-liberazione/',
        k: ['Il Post'],
      },
      comune: {
        a: 'Comune di Napoli',
        t: 'Quattro Giornate',
        in: 'Lapidi commemorative del Palazzo comunale',
        y: 'consultato nel 2026',
        url: 'https://www.comune.napoli.it/articolo_tematico/vivere-la-citta/cultura/lo-storico-palazzo-comunale/la-memoria-e-i-suoi-segni/lapidi-commemorative/quattro-giornate/',
        note: 'cronologia, caduti, medaglie',
        k: ['Comune di Napoli'],
      },
      maresca2026: {
        a: 'Fabio Maresca',
        t: 'Napoli, la storia dimenticata dello stadio trasformato in prigione dai nazisti',
        in: 'ilSud24',
        y: '2026',
        url: 'https://www.ilsud24.it/2026/10/12/napoli-la-storia-dimenticata-dello-stadio-trasformato-in-prigione-dai-nazisti/',
        k: ['Maresca'],
      },
      blumenson1969: {
        a: 'Martin Blumenson',
        t: 'Salerno to Cassino',
        ed: 'United States Army, Center of Military History',
        y: '1969',
        url: 'https://www.ibiblio.org/hyperwar/USA/USA-MTO-Salerno/USA-MTO-Salerno-10.html',
        note: 'cap. X: la ritirata sul Volturno, le distruzioni del porto, l’ingresso degli Alleati',
        k: ['Blumenson'],
      },
      quirinale: {
        a: 'Presidenza della Repubblica',
        t: 'Onorificenze: motivazioni delle medaglie al valor militare',
        y: 'consultato nel 2026',
        url: 'https://www.quirinale.it/onorificenze',
        note: 'letto attraverso i risultati di ricerca: il sito rifiuta la lettura automatica',
        k: ['Quirinale'],
      },
      gsgs4380: {
        a: 'Geographical Section, General Staff',
        t: 'Naples (G.S.G.S. 4380), 2ª edizione, 1:10.000',
        ed: 'War Office',
        y: '1943',
        url: 'https://maps.princeton.edu/catalog/princeton-8g84mn997',
        note: 'il fondo delle tavole e la pianta d’epoca commutabile; Princeton University Library',
        k: ['pianta del War Office'],
      },
    },
  },
  {
    id: 'varsavia',
    t: 'Varsavia 1944',
    note: 'Le cifre delle forze e dei morti divergono molto tra le fonti: il testo dà intervalli e dice di chi è una cifra quando la fonte è una sola. La cronaca giorno per giorno viene dal calendario del Museo di storia della Polonia e dalle schede del Museo dell’insurrezione; Davies e gli storici militari polacchi (Borkiewicz, Przygoński, Krzyczkowski) sono citati attraverso Wikipedia e non sono stati letti direttamente.',
    items: {
      ushmm_waw: {
        a: 'United States Holocaust Memorial Museum',
        t: 'Warsaw Uprising',
        in: 'Holocaust Encyclopedia',
        y: 'ultima revisione 2019',
        url: 'https://encyclopedia.ushmm.org/content/en/article/the-warsaw-polish-uprising',
        note: 'forze, Wola, Gęsiówka, i canali, la capitolazione, le vittime',
        k: ['USHMM'],
      },
      popowycz2021: {
        a: 'Jennifer Popowycz',
        t: 'Warsaw Burning: The German Response to the Warsaw Uprising',
        ed: 'The National WWII Museum',
        y: '2021',
        url: 'https://www.nationalww2museum.org/war/articles/german-response-warsaw-uprising',
        note: 'la parte tedesca: Reinefarth, Dirlewanger, Kaminski, le stragi di Wola e Ochota, Zieleniak, l’assedio della Città vecchia',
        k: ['Popowycz'],
      },
      mhp_kal: {
        a: 'PAP e Muzeum Historii Polski',
        t: 'Kalendarium Powstania Warszawskiego',
        ed: 'dzieje.pl',
        y: '2026',
        url: 'https://dzieje.pl/wiadomosci/kalendarium-powstania-warszawskiego-0',
        note: 'il calendario dell’insurrezione, giorno per giorno',
        k: ['Kalendarium (dzieje.pl)'],
      },
      replewicz2024: {
        a: 'Maciej Replewicz (PAP)',
        t: 'Powstanie Warszawskie dzień po dniu',
        ed: 'dzieje.pl',
        y: '2024',
        url: 'https://dzieje.pl/node/160067',
        note: 'le schede del 22 agosto (la stazione di Danzica) e del 18 settembre (il lancio americano)',
        k: ['Replewicz'],
      },
      pap2019_kilinskiego: {
        a: 'PAP',
        t: 'Powstanie Warszawskie: eksplozja transportera na Starówce – 300 zabitych',
        ed: 'dzieje.pl',
        y: '2019',
        url: 'https://dzieje.pl/node/107156',
        note: 'il carro esploso in Kilińskiego; cita Łukasz Mieszkowski, Tajemnicza rana. Mit czołgu-pułapki w powstaniu warszawskim',
        k: ['PAP 2019', 'Mieszkowski'],
      },
      mpw_kartki: {
        a: 'Muzeum Powstania Warszawskiego',
        t: 'Kartki z kalendarza: 30 sierpnia – 5 września',
        ed: '1944.pl (letto nella copia di Teologia Polityczna)',
        y: 'consultato nel 2026',
        url: 'http://www.1944.pl/historia/kartki_z_kalendarza/30_sierpnia_5_wrzesnia/',
        note: 'lo sfondamento del 30–31 agosto, il Pasaż Simonsa, l’evacuazione per i canali',
        k: ['MPW'],
      },
      muzeumwarszawy2024: {
        a: 'Muzeum Warszawy, sezione didattica',
        t: 'The Warsaw Uprising of 1944',
        ed: 'Muzeum Warszawy',
        y: '2024',
        url: 'https://muzeumwarszawy.pl/en/the-warsaw-uprising-of-1944/',
        note: 'i canali dalla Città vecchia, Kilińskiego, il palazzo Raczyński, San Giacinto, le vittime',
        k: ['Museo di Varsavia'],
      },
      wojcicka2024: {
        a: 'Ewa Wójcicka',
        t: 'Kanały w Powstaniu Warszawskim',
        ed: 'Instytut Pamięci Narodowej',
        y: '2024',
        url: 'https://archiwum.ipn.gov.pl/pl/historia-z-ipn/206235,Ewa-Wojcicka-Kanaly-w-Powstaniu-Warszawskim',
        note: 'i canali: Ochota l’11 agosto, i percorsi, le piante della direzione degli acquedotti',
        k: ['Wójcicka'],
      },
      zpe_dzieci: {
        a: 'Zintegrowana Platforma Edukacyjna',
        t: 'Warszawskie dzieci, pójdziemy w bój',
        ed: 'Ministerstwo Edukacji',
        y: 'consultata nel 2026',
        url: 'https://zpe.gov.pl/b/PKp0ooV5n',
        note: 'la canzone: parole di Dobrowolski, musica di Panufnik, pubblicata il 4 luglio 1944',
        k: ['ZPE'],
      },
      gp_dzieci: {
        a: 'Gazeta Prawna',
        t: '„Warszawskie dzieci pójdziemy w bój”. Słynna piosenka miała dodawać sił walczącej stolicy',
        y: 'consultato nel 2026',
        url: 'https://www.gazetaprawna.pl/wiadomosci/artykuly/10743960,warszawskie-dzieci-piosenka-powstania-warszawskiego.html',
        k: ['Gazeta Prawna'],
      },
      davies2003: {
        a: 'Norman Davies',
        t: 'Rising ’44. The Battle for Warsaw',
        ed: 'Macmillan',
        y: '2003',
        note: 'non letto direttamente: citato dalla voce di Wikipedia in inglese',
        k: ['Davies'],
      },
      enwp_waw: {
        a: 'Wikipedia in inglese',
        t: 'Warsaw Uprising; Warsaw airlift; Insurgent attacks on Warszawa Gdańska railway station',
        in: 'Wikipedia',
        y: 'consultata nel 2026',
        url: 'https://en.wikipedia.org/wiki/Warsaw_Uprising',
        note: 'punto di partenza, non fonte: serve per le stime delle forze e delle perdite e per le opere che cita',
        k: ['Wikipedia (en)'],
      },
      gsgs_waw: {
        a: 'Geographical Section, General Staff',
        t: 'Warsaw, 1:50.000: le zone dell’insurrezione',
        ed: 'War Office, sulla carta 1:25.000 della Sezione geografica dello Stato maggiore polacco',
        y: '1944',
        url: 'https://commons.wikimedia.org/wiki/File:MapWarsawaSept_1944-1324.jpg',
        note: 'datata 1° ottobre 1944: il fondo, la pianta d’epoca commutabile e le zone della tavola d’insieme',
        k: ['pianta del settembre 1944'],
      },
    },
  },
  {
    id: 'r1944',
    t: '1944',
    items: {
      dansette1946: {
        a: 'Adrien Dansette',
        t: 'Histoire de la libération de Paris',
        ed: 'Fayard',
        y: '1946',
        k: ['Dansette'],
      },
      levisse1994: {
        a: 'Christine Levisse-Touzé',
        t: 'Paris libéré, Paris retrouvé',
        ed: 'Gallimard',
        y: '1994',
        k: ['Levisse-Touzé'],
      },
    },
  },
  {
    id: 'r1968',
    t: '1968',
    items: {
      zancarini2008: {
        a: 'Michelle Zancarini-Fournel',
        t: 'Le Moment 68',
        ed: 'Seuil',
        y: '2008',
        k: ['Zancarini-Fournel'],
      },
      bantigny2018: {
        a: 'Ludivine Bantigny',
        t: '1968. De grands soirs en petits matins',
        ed: 'Seuil',
        y: '2018',
        k: ['Bantigny'],
      },
      ross2002: {
        a: 'Kristin Ross',
        t: "May '68 and Its Afterlives",
        ed: 'University of Chicago Press',
        y: '2002',
        k: ['Ross'],
      },
    },
  },
];

/** Tutte le voci, per id. */
export const SOURCES: Readonly<Record<string, Source>> = Object.assign({}, ...BIBLIO.map((s) => s.items));

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** La voce come in bibliografia: autori, titolo, contenitore, editore, anno. */
export function cite(s: Source): string {
  const t = s.in ? `«${esc(s.t)}», <i>${esc(s.in)}</i>` : `<i>${esc(s.t)}</i>`;
  const title = s.url ? `<a href="${s.url}" rel="noopener">${t}</a>` : t;
  return [esc(s.a), title, s.ed && esc(s.ed), esc(s.y)].filter(Boolean).join(', ') + (s.note ? ` (${s.note})` : '');
}

/** Bibliografia per fonti.html: una sezione per periodo o città, una voce per opera con il suo id come ancora. */
export function bibliography(): string {
  return BIBLIO.map(
    (s) =>
      `<dt id="f-${s.id}">${esc(s.t)}</dt>\n<dd><ul class="bib">${Object.entries(s.items)
        .map(([id, x]) => `<li id="f-${id}">${cite(x)}.</li>`)
        .join('')}</ul>${s.note ? `<p class="bibnote">${s.note}</p>` : ''}</dd>`,
  ).join('\n');
}

/** Nome del registro → id; i nomi più lunghi prima, così «Tombs 2012» non diventa «Tombs». */
export const BY_NAME: readonly (readonly [string, string])[] = Object.entries(SOURCES)
  .flatMap(([id, s]) => s.k.map((k) => [k, id] as const))
  .sort((a, b) => b[0].length - a[0].length);
