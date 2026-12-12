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
