/* Tavola d'Europa (home): le città dell'atlante. */
import type { MapDef } from '../../atlas/types';

export const maps = {
meuropa:{lm:['cparigi','cmilano','cberlino','cvienna','cdublino','cpietrogrado','cbarcellona','cnapoli','cvarsavia'],names:{ins:'Città con episodi nell’atlante'},fs:22,sx:0.42,
 it:[
 {t:'p',s:'ins',at:'cparigi',n:1,x:`Parigi, volume I: dal 1789 al 1968 la stessa città insorge quasi trenta volte, contro re, imperatori e repubbliche. È il laboratorio dove si vede meglio quando la piazza basta, quando si combatte e chi sceglie l’insurrezione.`},
 {t:'p',s:'ins',at:'cmilano',n:2,x:`Milano, 18–22 marzo 1848: le Cinque giornate. Una città quasi disarmata isola una guarnigione dispersa e costringe Radetzky a lasciarla; ad agosto, vinta la guerra in campo aperto, l’esercito torna.`},
 {t:'p',s:'ins',at:'cberlino',n:3,x:`Berlino, marzo–novembre 1848: dopo una notte di barricate il re ritira la truppa dalla capitale; a novembre l’esercito rientra e nessuno gli spara. Gennaio 1919: un comitato rivoluzionario occupa i giornali e dichiara deposto il governo socialdemocratico, ma non guida la folla; il governo chiama i Freikorps, che in una settimana riprendono la città e uccidono Rosa Luxemburg e Karl Liebknecht.`},
 {t:'p',s:'ins',at:'cvienna',n:4,x:`Vienna, marzo–ottobre 1848: cade Metternich, la città in armi detta legge fino ad agosto, quando si spacca tra borghesi e operai. A ottobre l’esercito imperiale la assedia, la bombarda e la riprende.`},
 {t:'p',s:'ins',at:'cpietrogrado',n:5,x:`Pietrogrado, 1917: a febbraio cinque giorni di scioperi e cortei, poi la guarnigione passa con gli operai e cade lo zar. A ottobre i bolscevichi scelgono l’insurrezione e la fanno con una forza armata già pronta: Guardia rossa, reggimenti, marinai.`},
 {t:'p',s:'ins',at:'cbarcellona',n:6,x:`Barcellona, 19–20 luglio 1936: la guarnigione esce per il colpo di Stato dei generali e in trentatré ore è battuta dagli operai della CNT e dalla forza pubblica rimasta fedele. Le armi delle caserme passano agli operai, e la città alla rivoluzione.`},
 {t:'p',s:'ins',at:'cnapoli',n:7,x:`Napoli, 27–30 settembre 1943: le Quattro giornate. Contro i rastrellamenti per il lavoro in Germania insorgono i quartieri, senza un comando unico; i tedeschi, che già si ritirano verso il Volturno, trattano la libera uscita. Gli Alleati trovano la città libera.`},
 {t:'p',s:'ins',at:'cvarsavia',n:8,x:`Varsavia, 1° agosto – 2 ottobre 1944: l’Armia Krajowa sceglie di insorgere mentre l’Armata rossa arriva alla Vistola, per liberare la città da sé. L’Armata rossa si ferma; dopo sessantatré giorni gli insorti capitolano, e i tedeschi radono al suolo la città.`},
 {t:'p',s:'ins',at:'cdublino',n:9,x:`Dublino, 24–29 aprile 1916: la rivolta di Pasqua. Poco più di mille insorti, scelti e guidati da un consiglio segreto, prendono il centro e proclamano la Repubblica; la città non si muove, e in sei giorni l’esercito britannico li costringe alla resa. Le esecuzioni dei capi cambiano l’opinione: due anni dopo il Sinn Féin, il partito dell’indipendenza, vince 73 seggi irlandesi su 105.`},
 {t:'q',s:'neu',np:[-6.50000,45.50000],n:10,x:`La carta non ha confini politici: tra il 1789 e il 1968 cambiano troppe volte. Coste, laghi e grandi fiumi vengono da Natural Earth; la proiezione è la stessa delle tavole di città, a scala di continente.`}
 ]},
} satisfies Record<string, MapDef>;
