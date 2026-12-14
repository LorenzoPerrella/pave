/* Chi è chi: le persone che le pagine nominano, con il ruolo che vi hanno. Come il glossario, riprende
   quello che gli episodi dicono; niente date di nascita e di morte, che andrebbero verificate a parte.
   m: le forme del nome da collegare nel testo (predefinita: n), una volta per episodio (gloss.ts). */

export interface Person {
  readonly id: string;
  readonly n: string;
  readonly m?: readonly string[];
  readonly only?: readonly string[];
  readonly d: string;
}

export const PEOPLE: readonly Person[] = [
  // Parigi, 1789–1795
  {id:'desmoulins', n:'Camille Desmoulins', m:['Desmoulins'], d:'Giornalista; il 12 luglio 1789, su un tavolo del Palais-Royal, chiama la folla alle armi.'},
  {id:'mandat', n:'Mandat', m:['Mandat'], d:'Comandante della Guardia nazionale di Parigi; il 10 agosto 1792 è arrestato e ucciso all’alba, e il palazzo resta senza capo.'},
  {id:'robespierre', n:'Maximilien Robespierre', m:['Robespierre'], d:'Capo della Montagna; il 26 maggio 1793 chiama il popolo all’insurrezione contro i deputati «corrotti», cade il 9 termidoro.'},
  {id:'hebert', n:'Jacques-René Hébert', m:['Hébert'], d:'I girondini lo fanno arrestare nel maggio 1793; le sezioni rispondono con un comitato insurrezionale.'},
  {id:'bonaparte', n:'Napoleone Bonaparte', m:['Bonaparte'], only:['e1795'], d:'Il «generale di vendemmiaio»: nel 1795 difende la Convenzione contro le sezioni e ne esce, a ventisei anni, generale di divisione.'},
  // 1827–1851
  {id:'carlox', n:'Carlo X', d:'Re di Francia dal 1824; scioglie la Guardia nazionale nel 1827, cade con le Tre Gloriose nel 1830.'},
  {id:'marmont', n:'Auguste de Marmont', m:['Marmont'], d:'Maresciallo; nel luglio 1830 comanda le truppe di Carlo X e le disperde in colonne nelle vie strette.'},
  {id:'luigifilippo', n:'Luigi Filippo', d:'Re dei francesi dal 1830, portato al trono dalle Tre Gloriose; abdica il 24 febbraio 1848.'},
  {id:'thiers', n:'Adolphe Thiers', m:['Thiers'], d:'Giornalista nel 1830; nel febbraio 1848 propone al re di lasciare Parigi per riprenderla da fuori, e nel 1871 lo fa: porta governo ed esercito a Versailles e riprende la città nella Settimana di sangue.'},
  {id:'bugeaud', n:'Thomas-Robert Bugeaud', m:['Bugeaud'], d:'Maresciallo, veterano della guerra d’Algeria; nel febbraio 1848 ha l’esercito ma non il via libera, nel 1849 scrive il manuale della guerra di strada.'},
  {id:'blanqui', n:'Auguste Blanqui', m:['Blanqui'], d:'Il rivoluzionario dei colpi di mano: la Société des Saisons nel 1839, il 15 maggio 1848, l’Hôtel de Ville nel 1870; scrive le «Istruzioni per una presa d’armi». Passa la Comune in prigione.'},
  {id:'barbes', n:'Armand Barbès', m:['Barbès'], d:'Con Blanqui capo della Société des Saisons nel 1839; in prigione di nuovo dopo il 15 maggio 1848.'},
  {id:'lamartine', n:'Alphonse de Lamartine', m:['Lamartine'], d:'Poeta e ministro del governo provvisorio del febbraio 1848; il 25 convince la folla a rinunciare alla bandiera rossa.'},
  {id:'cavaignac', n:'Louis-Eugène Cavaignac', m:['Cavaignac'], d:'Generale; nel giugno 1848 concentra le truppe e prende le barricate con l’artiglieria.'},
  {id:'luiginapoleone', n:'Luigi Napoleone Bonaparte', m:['Luigi Napoleone','Luigi Bonaparte'], d:'Presidente della Repubblica dal 1848; il 2 dicembre 1851 scioglie l’Assemblea, un anno dopo è l’imperatore Napoleone III.'},
  {id:'baudin', n:'Alphonse Baudin', m:['Baudin'], d:'Deputato; muore su una barricata del Faubourg Saint-Antoine il 3 dicembre 1851.'},
  {id:'haussmann', n:'Georges-Eugène Haussmann', m:['Haussmann'], d:'Prefetto della Senna dal 1853 al 1870: rifà Parigi con i boulevard, anche contro le barricate.'},
  // 1870–1968
  {id:'delescluze', n:'Charles Delescluze', m:['Delescluze'], d:'Ultimo delegato alla guerra della Comune; nella Settimana di sangue chiama a battersi ciascuno nel proprio quartiere.'},
  {id:'daladier', n:'Édouard Daladier', m:['Daladier'], d:'Radicale, presidente del consiglio nel febbraio 1934; si dimette il giorno dopo la sommossa, pur avendo la fiducia.'},
  {id:'larocque', n:'François de La Rocque', m:['La Rocque'], d:'Capo dei Croix-de-Feu; il 6 febbraio 1934 tiene i suoi lontani dallo scontro decisivo.'},
  {id:'roltanguy', n:'Henri Rol-Tanguy', m:['Rol-Tanguy'], d:'Comunista, comandante delle FFI dell’Île-de-France nell’agosto 1944; firma anche lui la resa tedesca.'},
  {id:'choltitz', n:'Dietrich von Choltitz', m:['Choltitz'], d:'Comandante tedesco di Parigi nell’agosto 1944; tratta e non distrugge la città, firma la resa il 25.'},
  {id:'leclerc', n:'Philippe Leclerc', m:['Leclerc'], only:['e1944'], d:'Generale, comandante della 2ª divisione corazzata; manda avanti Dronne su Parigi il 24 agosto 1944.'},
  {id:'degaulle', n:'Charles de Gaulle', m:['de Gaulle','De Gaulle'], d:'Capo della Francia libera e nel 1944 del governo provvisorio; nel maggio 1968 presidente, scioglie l’Assemblea e vince le elezioni.'},
  {id:'cohnbendit', n:'Daniel Cohn-Bendit', m:['Cohn-Bendit'], d:'Studente di Nanterre, volto del Movimento del 22 marzo; espulso dalla Francia il 21 maggio 1968.'},
  {id:'grimaud', n:'Maurice Grimaud', m:['Grimaud'], d:'Prefetto di polizia di Parigi nel 1968: ordina di evitare il sangue.'},
  // Berlino, Vienna, Milano 1848
  {id:'fgiv', n:'Federico Guglielmo IV', m:['Federico Guglielmo IV'], d:'Re di Prussia; il 19 marzo 1848 ritira la truppa da Berlino, a novembre la fa rientrare con Wrangel.'},
  {id:'prittwitz', n:'Karl von Prittwitz', m:['Prittwitz'], d:'Generale; il 18 marzo 1848 ha a Berlino quasi 15.000 uomini e l’artiglieria, e all’alba tiene il centro.'},
  {id:'wrangel', n:'Friedrich von Wrangel', m:['Wrangel'], d:'Generale; il 10 novembre 1848 rientra a Berlino senza resistenza e caccia l’assemblea.'},
  {id:'metternich', n:'Klemens von Metternich', m:['Metternich'], d:'Cancelliere d’Austria per quasi quarant’anni; si dimette la sera del 13 marzo 1848.'},
  {id:'windischgraetz', n:'Alfred di Windischgrätz', m:['Windischgrätz'], d:'Feldmaresciallo; bombarda Praga nel giugno 1848 e riprende Vienna a cannonate a fine ottobre.'},
  {id:'latour', n:'Theodor Baillet von Latour', m:['Latour'], only:['e1848v'], d:'Ministro austriaco della Guerra; il 6 ottobre 1848 la folla lo lincia nel ministero, Am Hof.'},
  {id:'blum', n:'Robert Blum', m:['Robert Blum','Blum'], only:['e1848v'], d:'Deputato del parlamento di Francoforte; fucilato alla Brigittenau il 9 novembre 1848 nonostante l’immunità.'},
  {id:'messenhauser', n:'Wenzel Messenhauser', m:['Messenhauser'], d:'Comandante della Guardia nazionale di Vienna nell’ottobre 1848; fucilato dopo Blum.'},
  {id:'radetzky', n:'Josef Radetzky', m:['Radetzky'], d:'Feldmaresciallo, comandante austriaco in Lombardia; lascia Milano nella notte tra il 22 e il 23 marzo 1848 per salvare l’esercito e rientra il 6 agosto.'},
  {id:'cattaneo', n:'Carlo Cattaneo', m:['Cattaneo'], d:'Guida il Consiglio di guerra delle Cinque giornate e respinge la tregua; l’anno dopo ne scrive la storia.'},
  // Dublino, Pietrogrado, Berlino 1919
  {id:'pearse', n:'Patrick Pearse', m:['Pearse'], d:'Del consiglio militare dell’IRB; legge la Proclamazione della Repubblica davanti al GPO, è fucilato.'},
  {id:'connolly', n:'James Connolly', m:['Connolly'], d:'Comandante della Irish Citizen Army, del consiglio militare del 1916; fucilato.'},
  {id:'macneill', n:'Eoin MacNeill', m:['MacNeill'], d:'Capo dei Volontari irlandesi; dà il contrordine alla vigilia della Pasqua del 1916.'},
  {id:'lenin', n:'Lenin', m:['Lenin'], d:'Capo dei bolscevichi; la sera del 24 ottobre 1917 arriva a Smol’nyj dal nascondiglio del lato di Vyborg. Nel 1906 aveva scritto le lezioni dell’insurrezione di Mosca.'},
  {id:'trockij', n:'Lev Trockij', m:['Trockij'], d:'Presidente del Soviet di Pietrogrado nell’ottobre 1917; ne scrive poi la storia, con il capitolo «L’arte dell’insurrezione».'},
  {id:'kerenskij', n:'Aleksandr Kerenskij', m:['Kerenskij'], d:'Capo del governo provvisorio nell’ottobre 1917; la mattina del 25 lascia Pietrogrado in automobile.'},
  {id:'ebert', n:'Friedrich Ebert', m:['Ebert'], only:['e1919b'], d:'Socialdemocratico, alla testa del governo della rivoluzione tedesca dal novembre 1918; il 10 novembre si accorda con il comando supremo dell’esercito.'},
  {id:'noske', n:'Gustav Noske', m:['Noske'], d:'Socialdemocratico, al governo dal dicembre 1918; forma i Freikorps e nel marzo 1919 ordina di fucilare chi combatte con le armi.'},
  {id:'liebknecht', n:'Karl Liebknecht', m:['Liebknecht'], d:'Della Lega di Spartaco e del comitato rivoluzionario del gennaio 1919; ucciso la sera del 15 gennaio dagli uomini della divisione di Waldemar Pabst.'},
  {id:'luxemburg', n:'Rosa Luxemburg', m:['Rosa Luxemburg','Luxemburg'], d:'Della Lega di Spartaco, tra i fondatori della KPD; uccisa con Liebknecht la sera del 15 gennaio 1919.'},
  // Barcellona, Napoli, Varsavia
  {id:'companys', n:'Lluís Companys', m:['Companys'], d:'Presidente della Generalitat di Catalogna nel 1936; la sera del 20 luglio riceve i dirigenti della CNT e della FAI.'},
  {id:'goded', n:'Manuel Goded', m:['Goded'], d:'Generale; il 19 luglio 1936 arriva da Maiorca in idrovolante a guidare il golpe a Barcellona, e il pomeriggio la sua Capitanía è presa a cannonate.'},
  {id:'kesselring', n:'Albert Kesselring', m:['Kesselring'], d:'Comandante tedesco in Italia; nel settembre 1943 decide di ripiegare sul Volturno.'},
  {id:'borkomorowski', n:'Tadeusz Bór-Komorowski', m:['Bór-Komorowski'], d:'Comandante dell’AK; il 31 luglio 1944 dà l’ordine dell’insurrezione di Varsavia.'},
  // Le idee
  {id:'marx', n:'Karl Marx', m:['Marx'], d:'Scrive sul giugno 1848, sul colpo di Stato del 1851 e sulla Comune.'},
  {id:'engels', n:'Friedrich Engels', m:['Engels'], d:'Compagno di Marx; nel 1895 scrive che la barricata vale più per il suo effetto morale sulla truppa che per quello materiale.'},
  {id:'gramsci', n:'Antonio Gramsci', m:['Gramsci'], d:'Dirigente comunista italiano; in carcere distingue la guerra di movimento, possibile a Pietrogrado, dalla guerra di posizione dell’Occidente.'},
];
