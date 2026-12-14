/* Elenco ordinato degli episodi: barra di navigazione, indici, precedente e successivo.
   Il titolo e la data devono coincidere con quelli della pagina (un test lo controlla). */
import type { CityId } from './data/events';

export interface Episode {
  /** id della sezione e delle immagini (config/images.json: sec) */
  id: string;
  /** file in episodi/, senza estensione */
  file: string;
  /** etichetta breve nella barra */
  nav: string;
  date: string;
  title: string;
  /** città dell'episodio: Parigi è il volume I, le altre sono i confronti */
  city: CityId;
  /** tavole dell'episodio */
  maps: string[];
}

export const EPISODES: Episode[] = [
  {
    id: 'e1789',
    file: '1789',
    nav: '1789',
    date: '12–14 luglio, 5–6 ottobre 1789',
    title: 'La Bastiglia: decidono i soldati che non sparano',
    city: 'parigi',
    maps: ['m1789', 'm1789o'],
  },
  {
    id: 'e1792',
    file: '1792',
    nav: '1792',
    date: '17 luglio 1791 – 10 agosto 1792',
    title: 'Dal Campo di Marte alle Tuileries: la prima insurrezione pianificata',
    city: 'parigi',
    maps: ['m1792', 'd1792'],
  },
  {
    id: 'e1793',
    file: '1793',
    nav: '1793',
    date: '31 maggio – 2 giugno e 4–5 settembre 1793',
    title: "La Convenzione sotto i cannoni: l'insurrezione come pressione armata",
    city: 'parigi',
    maps: ['m1793', 'm1793s'],
  },
  {
    id: 'e1795',
    file: '1794-95',
    nav: '1794–95',
    date: '27 luglio 1794 – 5 ottobre 1795',
    title: "Il riflusso: quando l'esercito torna in città",
    city: 'parigi',
    maps: ['m1794', 'm1795'],
  },
  {
    id: 'e1827',
    file: '1827',
    nav: '1827',
    date: '19–20 novembre 1827',
    title: 'Rue Saint-Denis: le barricate tornano in città',
    city: 'parigi',
    maps: ['m1827'],
  },
  {
    id: 'e1830',
    file: '1830',
    nav: '1830',
    date: '27–29 luglio 1830',
    title: 'Le Tre Gloriose: la barricata batte la colonna',
    city: 'parigi',
    maps: ['m1830'],
  },
  {
    id: 'e1839',
    file: '1832-39',
    nav: '1832–39',
    date: '1832 – 1839',
    title: 'Le insurrezioni dei repubblicani: coraggio, ma niente massa',
    city: 'parigi',
    maps: [],
  },
  {
    id: 'e1848f',
    file: '1848-febbraio',
    nav: 'Febbraio 1848',
    date: '22–24 febbraio 1848',
    title: 'Febbraio 1848: un regime cade perché la sua milizia lo abbandona',
    city: 'parigi',
    maps: ['m1848f'],
  },
  {
    id: 'e1848g',
    file: '1848-giugno',
    nav: 'Giugno 1848',
    date: '23–26 giugno 1848',
    title: "Le giornate di giugno: la prima battaglia di classe, vinta dall'artiglieria",
    city: 'parigi',
    maps: ['m1848g', 'd1848'],
  },
  {
    id: 'e1851',
    file: '1851',
    nav: '1851 e Haussmann',
    date: '2–4 dicembre 1851, 1853–1870',
    title: 'Il colpo di Stato e Haussmann: Parigi ridisegnata contro le barricate?',
    city: 'parigi',
    maps: ['m1851'],
  },
  {
    id: 'e1871',
    file: '1870-71',
    nav: '1870–71',
    date: '4 settembre 1870 – 28 maggio 1871',
    title: 'Dal 4 settembre alla Settimana di sangue',
    city: 'parigi',
    maps: ['m1871a', 'm1871b'],
  },
  {
    id: 'e1934',
    file: '1934',
    nav: '1934',
    date: '6 febbraio 1934',
    title: 'La sommossa delle leghe: far cadere un governo senza rovesciare il regime',
    city: 'parigi',
    maps: ['m1934'],
  },
  {
    id: 'e1944',
    file: '1944',
    nav: '1944',
    date: '19–26 agosto 1944',
    title: "La Liberazione: un'insurrezione scelta, e una corsa per il potere",
    city: 'parigi',
    maps: ['m1944'],
  },
  {
    id: 'e1968',
    file: '1968',
    nav: '1968',
    date: '3–30 maggio 1968',
    title: "Maggio '68: la piazza più grande, e la sinistra che non vuole il potere",
    city: 'parigi',
    maps: ['m1968', 'd1968'],
  },
  {
    id: 'e1848b',
    file: 'berlino-1848',
    nav: 'Berlino 1848',
    date: '18 marzo – 10 novembre 1848',
    title: 'Berlino: il re ritira la truppa, e a novembre basta mostrarla',
    city: 'berlino',
    maps: ['mberlin'],
  },
  {
    id: 'e1848v',
    file: 'vienna-1848',
    nav: 'Vienna 1848',
    date: '13 marzo – 31 ottobre 1848',
    title: "Vienna: la città che resiste all'assedio, e lo perde",
    city: 'vienna',
    maps: ['mwien', 'dwien'],
  },
  {
    id: 'e1848m',
    file: 'milano-1848',
    nav: 'Milano 1848',
    date: '18–22 marzo 1848',
    title: 'Le Cinque giornate: una città senza esercito batte una guarnigione',
    city: 'milano',
    maps: ['mmilano', 'dmilano'],
  },
  {
    id: 'e1917p',
    file: 'pietrogrado-1917',
    nav: 'Pietrogrado 1917',
    date: '23 febbraio – 26 ottobre 1917 (8 marzo – 8 novembre)',
    title: "Pietrogrado 1917: a febbraio la guarnigione passa con la folla, a ottobre l'insurrezione si sceglie",
    city: 'pietrogrado',
    maps: ['mpietro17f', 'mpietro17o', 'dzimny'],
  },
  {
    id: 'e1936b',
    file: 'barcellona-1936',
    nav: 'Barcellona 1936',
    date: '19–20 luglio 1936',
    title: 'Barcellona 1936: il golpe militare battuto in strada',
    city: 'barcellona',
    maps: ['mbarcellona', 'dbarcellona'],
  },
  {
    id: 'e1943n',
    file: 'napoli-1943',
    nav: 'Napoli 1943',
    date: '27–30 settembre 1943',
    title: "Le Quattro giornate: una città disarmata tratta con l'esercito che se ne va",
    city: 'napoli',
    maps: ['mnapoli', 'dnapoli'],
  },
  {
    id: 'e1944w',
    file: 'varsavia-1944',
    nav: 'Varsavia 1944',
    date: '1° agosto – 2 ottobre 1944',
    title: "Varsavia 1944: l'insurrezione scelta che nessuno viene a salvare",
    city: 'varsavia',
    maps: ['mvarsavia', 'dvarsavia'],
  },
];
