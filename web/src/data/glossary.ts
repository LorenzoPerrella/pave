/* Glossario: le parole delle insurrezioni, come le usano le pagine dell'atlante.
   Le definizioni riprendono quello che gli episodi già dicono, con le loro fonti: niente fatti nuovi qui.
   m: le forme da cercare nel testo (predefinita: t), con le maiuscole; la build collega la prima che trova
   in ogni episodio (gloss.ts). only: per le parole ambigue, gli episodi in cui collegarle. */

export interface Term {
  readonly id: string;
  readonly t: string;
  readonly m?: readonly string[];
  readonly only?: readonly string[];
  readonly d: string;
}

export const GLOSSARY: readonly Term[] = [
  {id:'barricata', t:'barricata', m:['barricate','barricata'], d:'Sbarramento di una via fatto con quello che c’è: selciato divelto (i pavé), botti, carretti, mobili, vetture rovesciate. Quasi assente nelle giornate della Rivoluzione, torna in rue Saint-Denis nel 1827 e domina le insurrezioni di Parigi fino al 1871; il ’68 la ripete quasi come un rito.'},
  {id:'giornata', t:'giornata (journée)', m:['journée'], d:'Nella Rivoluzione, il giorno in cui la folla armata delle sezioni impone qualcosa all’assemblea senza prenderne il posto: il 10 agosto 1792, il 2 giugno 1793, pratile 1795.'},
  {id:'sanculotti', t:'sanculotti', m:['sanculotti'], d:'I popolani di Parigi della Rivoluzione, artigiani, bottegai e garzoni, con i calzoni lunghi al posto delle culottes dei signori: la forza delle sezioni e delle giornate fino a pratile 1795, l’ultima.'},
  {id:'sezioni', t:'sezioni', m:['sezioni'], only:['e1792','e1793','e1795'], d:'Le assemblee di quartiere della Parigi rivoluzionaria, in seduta permanente dal 1792 e aperte anche ai cittadini «passivi» senza diritto di voto, ciascuna con il suo battaglione. Preparano il 10 agosto 1792 e il 2 giugno 1793; nel 1795 le sezioni moderate insorgono contro la Convenzione.'},
  {id:'federati', t:'federati', m:['federati'], only:['e1792','e1871'], d:'Nel 1792 i volontari venuti dalle province e accampati a Parigi, i marsigliesi e i bretoni in testa: con le sezioni sono la forza del 10 agosto. Nel 1871 si chiamano federati i combattenti della Comune.'},
  {id:'comune1792', t:'Comune insurrezionale', d:'Il governo della città che le sezioni insediano all’Hôtel de Ville nella notte del 10 agosto 1792, al posto del municipio legale; domina Parigi nelle settimane che seguono.'},
  {id:'montagna', t:'Montagna', m:['Montagna','montagnardi'], only:['e1792','e1793','e1795','e1848g','e1851'], d:'I deputati giacobini più radicali della Convenzione: con Robespierre governano dal 2 giugno 1793 al 9 termidoro. Nel 1849–51 si chiamano Montagna i democratici di Ledru-Rollin.'},
  {id:'girondini', t:'girondini', m:['girondini','Girondini'], d:'I repubblicani che guidano la Convenzione dal settembre 1792; il 2 giugno 1793 le sezioni ne fanno arrestare i capi.'},
  {id:'gardes', t:'Gardes françaises', d:'Il reggimento della guardia del re a Parigi, circa 3.600 uomini che conoscono la città e sanno usare i cannoni: la loro defezione è il fatto militare decisivo del luglio 1789.'},
  {id:'linea', t:'truppa di linea', m:['truppa di linea','reggimenti di linea'], d:'La fanteria dell’esercito regolare, distinta dalle milizie. Quando passa con la folla, come due reggimenti in place Vendôme nel 1830, il regime cade; quando resta fedele e la si usa, come in pratile 1795 e nel giugno 1848, vince.'},
  {id:'gn', t:'Guardia nazionale', m:['Guardia nazionale','guardie nazionali'], d:'Milizia di cittadini armati. A Parigi nasce nel 1789 come milizia borghese, è sciolta da Carlo X nel 1827, nel febbraio 1848 non difende il re; durante l’assedio del 1870–71 diventa un esercito popolare di circa 300.000 uomini, da cui nasce la Comune. A Vienna è concessa nel marzo 1848.'},
  {id:'gloriose', t:'Tre Gloriose', d:'Le tre giornate del 27, 28 e 29 luglio 1830 che rovesciano Carlo X: il modello della barricata vincente.'},
  {id:'blanquisti', t:'blanquisti', m:['blanquisti','blanquista'], d:'I seguaci di Auguste Blanqui: una minoranza organizzata in società segrete che prova a prendere il potere di sorpresa, nel 1839, il 15 maggio 1848, il 31 ottobre 1870 e il 22 gennaio 1871. Fallisce sempre.'},
  {id:'ateliers', t:'Ateliers nationaux', d:'I laboratori nazionali aperti dopo il febbraio 1848 per dare lavoro ai disoccupati: arrivano a pagare un salario a oltre 100.000 persone. La loro chiusura, il 21 giugno, apre l’insurrezione di giugno.'},
  {id:'mobile', t:'Guardia mobile', d:'A Parigi nel 1848 i battaglioni di giovani proletari arruolati a febbraio e pagati dallo Stato: a giugno combattono contro gli insorti dei loro stessi quartieri. Nel 1870–71 «mobili» sono anche i reparti venuti dalle province, come i bretoni che sparano il 22 gennaio.'},
  {id:'comune1871', t:'Comune', m:['Comune'], only:['e1871'], d:'Il governo che Parigi si dà dopo il 18 marzo 1871, con la Guardia nazionale al posto dell’esercito; finisce nella Settimana di sangue, il 28 maggio.'},
  {id:'settimana', t:'Settimana di sangue', d:'Dal 21 al 28 maggio 1871: l’esercito di Versailles riprende Parigi quartiere per quartiere. I morti vanno da circa 5.700–7.400 a 20.000 e oltre, secondo le stime.'},
  {id:'buergerwehr', t:'milizia civica', m:['milizia civica','Bürgerwehr'], only:['e1848b'], d:'A Berlino, dal 19 marzo 1848, la milizia dei cittadini con casa e bottega che presidia la città al posto della truppa. Spara sugli operai a giugno e a ottobre; il re la scioglie l’11 novembre.'},
  {id:'legione', t:'Legione accademica', d:'A Vienna nel 1848 gli studenti in armi: con la Guardia nazionale e gli operai detta legge in città da maggio ad agosto e la difende a ottobre.'},
  {id:'spalti', t:'spalti', m:['spalti'], only:['e1848v'], d:'A Vienna la fascia di prati, larga diverse centinaia di metri, tra i bastioni della città interna e i sobborghi.'},
  {id:'linienwall', t:'Linienwall', d:'La cinta daziaria esterna di Vienna, oltre i sobborghi; fuori ci sono le fabbriche e i quartieri operai.'},
  {id:'quadrilatero', t:'Quadrilatero', d:'Le quattro fortezze austriache tra Lombardia e Veneto: Verona, Mantova, Peschiera e Legnago. Lì Radetzky porta l’esercito intatto dopo le Cinque giornate.'},
  {id:'volontari', t:'Volontari irlandesi', d:'La milizia nazionalista irlandese nata nel 1913. Nel 1914 la grande maggioranza segue Redmond e la guerra; restano poche migliaia di contrari, e sono loro, con la Irish Citizen Army, a insorgere nella Pasqua del 1916.'},
  {id:'ica', t:'Irish Citizen Army', d:'La milizia nata dai sindacati durante la serrata di Dublino del 1913, comandata da James Connolly.'},
  {id:'irb', t:'IRB', m:['IRB','Fratellanza repubblicana irlandese'], d:'La Fratellanza repubblicana irlandese, società segreta dentro i Volontari: il suo consiglio militare di sette uomini prepara l’insurrezione del 1916.'},
  {id:'soviet', t:'Soviet', m:['Soviet'], only:['e1917p'], d:'Il consiglio dei delegati degli operai e dei soldati di Pietrogrado, nato nel palazzo di Tauride nel febbraio 1917; a ottobre lo presiede Trockij.'},
  {id:'cmr', t:'Comitato militare rivoluzionario', d:'L’organo del Soviet di Pietrogrado che dal 20 ottobre 1917, dall’Istituto Smol’nyj, conquista la guarnigione e dirige l’insurrezione: ha la Guardia rossa, buona parte della guarnigione e i marinai del Baltico.'},
  {id:'guardiarossa', t:'Guardia rossa', m:['Guardia rossa'], only:['e1917p'], d:'A Pietrogrado nel 1917 le squadre armate degli operai delle fabbriche: più di 20.000 uomini a ottobre.'},
  {id:'freikorps', t:'Freikorps', d:'I reparti di volontari comandati da ufficiali che Noske comincia a formare a fine dicembre 1918; nel gennaio e nel marzo 1919 schiacciano le rivolte di Berlino.'},
  {id:'spartaco', t:'Lega di Spartaco', m:['Lega di Spartaco','KPD'], only:['e1919b'], d:'Il gruppo di Karl Liebknecht e Rosa Luxemburg, da cui a fine dicembre 1918 nasce il Partito comunista tedesco, la KPD.'},
  {id:'obleute', t:'Obleute rivoluzionari', m:['Obleute'], d:'I fiduciari delle grandi fabbriche di Berlino: nel gennaio 1919 chiamano alla piazza con l’USPD e la KPD.'},
  {id:'cnt', t:'CNT e FAI', m:['CNT'], only:['e1936b'], d:'La CNT è il sindacato anarcosindacalista, a Barcellona il sindacato degli operai; la FAI è la Federazione anarchica iberica. Nel luglio 1936 i loro militanti combattono accanto alla forza pubblica, e alla fine le armi della città sono loro.'},
  {id:'asalto', t:'guardie d’assalto', m:['guardie d\'assalto','guardie di sicurezza e d\'assalto'], d:'La polizia urbana della Repubblica spagnola. A Barcellona, con le guardie di sicurezza, 1.960 uomini agli ordini della Generalitat nel luglio 1936: restano fedeli e combattono contro i militari.'},
  {id:'guardiacivil', t:'Guardia civil', d:'La gendarmeria spagnola: in Catalogna 3.000 uomini nel 1936, di lealtà incerta. A Barcellona il 19 luglio si schiera con la Generalitat.'},
  {id:'ak', t:'AK', m:['AK'], only:['e1944w'], d:'L’Armia Krajowa, l’esercito clandestino polacco fedele al governo in esilio a Londra: il 1° agosto 1944 insorge a Varsavia, armata per un quarto.'},
  {id:'ffi', t:'FFI', m:['FFI'], d:'Le Forze francesi dell’interno, i combattenti della Resistenza; in Île-de-France le comanda il comunista Rol-Tanguy. Entro l’ottobre 1944 entrano nell’esercito.'},
  {id:'db', t:'2ª DB', m:['2ª DB','2ª divisione corazzata'], d:'La 2ª divisione corazzata del generale Leclerc, francese, nell’esercito alleato: entra a Parigi la sera del 24 agosto 1944.'},
  {id:'leghe', t:'leghe', m:['leghe'], only:['e1934'], d:'Le organizzazioni della destra e dell’estrema destra francese degli anni Trenta: Action française, Jeunesses patriotes, Solidarité française, Croix-de-Feu.'},
  {id:'crs', t:'CRS', m:['CRS'], d:'Le Compagnie repubblicane di sicurezza, la polizia antisommossa francese. Nel maggio 1968 la loro violenza contro gli studenti volge l’opinione pubblica.'},
];
