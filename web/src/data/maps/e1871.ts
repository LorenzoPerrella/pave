/* 1870–71: 4 settembre, 18 marzo, Settimana di sangue. */
import type { MapDef } from '../../atlas/types';

export const maps = {
m1871a:{lm:['montmartre','belleville','hdv','tuil','concorde','bastille','mtvalerien','rosiers'],anc:{rosiers:'e'},names:{gov:'Governo Thiers, esercito',ins:'Guardia nazionale, Comune',def:'Soldati che fraternizzano'},
 scrolly:1,
 phases:[
  {id:'18 marzo, alba',h:'alba',v:[2.32600,48.87800,2.35400,48.89300]},
  {id:'18 marzo, mattina'},
  {id:'18 marzo, pomeriggio'},
  {id:'18 marzo, notte',h:'notte',v:[2.33000,48.84800,2.37000,48.86600]},
  {id:'20 marzo–3 aprile'},
 ],
 it:[
 {t:'k',s:'ins',p:[[2.34050,48.88660],[2.34200,48.88600],[2.34350,48.88650],[2.38250,48.87950],[2.38400,48.87880]],ph:'18 marzo, alba'},
 {t:'z',s:'ins',e:[2.34200,48.88630,380,230,0],n:1,ph:'18 marzo, alba',x:`Montmartre: il parco di circa 170 cannoni della Guardia nazionale, in parte pagati con sottoscrizioni popolari durante l'assedio.`},
 {t:'a',s:'gov',p:[[2.33750,48.88200],[2.33950,48.88400],[2.34150,48.88560]],n:2,ph:'18 marzo, alba',u:'inf',to:'18 marzo, mattina',x:`18 marzo, all'alba: la brigata Lecomte sale sulla collina e prende i cannoni senza resistenza. Ma mancano i cavalli per portarli via, e le ore passano.`},
 {t:'x',s:'def',at:'rosiers',n:3,np:[2.33000,48.88800],ph:'18 marzo, mattina',x:`Il quartiere si sveglia: donne, guardie nazionali e ragazzi circondano i soldati. L'88° di linea rifiuta di sparare e fraternizza; Lecomte è arrestato. Nel pomeriggio, nel giardino di rue des Rosiers, vengono fucilati prima Clément-Thomas, ex comandante della Guardia nazionale riconosciuto in borghese, poi Lecomte.`},
 {t:'a',s:'gov',r:'m1871a.belleville',n:4,ph:'18 marzo, mattina',u:'inf',to:'18 marzo, mattina',x:`Stessa scena a Belleville, alle Buttes-Chaumont e alla Villette: l'operazione fallisce ovunque.`},
 {t:'a',s:'gov',r:'m1871a.evac',dash:1,n:5,ph:'18 marzo, pomeriggio',u:'inf',x:`Pomeriggio: Thiers ordina l'evacuazione totale di Parigi, ministeri e forti compresi. Governo ed esercito ripiegano su Versailles. È il piano che lo stesso Thiers aveva proposto a Luigi Filippo nel febbraio 1848: lasciare la città e riprenderla da fuori, come farà Windischgrätz a Vienna nell'ottobre 1848.`},
 {t:'a',s:'ins',r:'m1871a.hdv',n:6,ph:'18 marzo, notte',u:'inf',x:`Sera: i battaglioni della Guardia nazionale occupano l'Hôtel de Ville, abbandonato dal governo; il Comitato centrale vi si insedia quasi senza averlo deciso. La Comune viene eletta il 26 marzo.`},
 {t:'p',s:'gov',at:'mtvalerien',n:7,ph:'20 marzo–3 aprile',x:`Il forte del Mont-Valérien, sgomberato il 19 marzo, è rioccupato dal governo il 20. Il 3 aprile la sua artiglieria spezza la sortita dei federati verso Versailles.`}
 ]},

m1871b:{lm:['pdj','etoile','concorde','hdv','montmartre','pantheon','bac','cde','bastille','belleville','murfed','roquette','haxo'],anc:{murfed:'e',haxo:'n',roquette:'s'},names:{gov:'Esercito di Versailles',ins:'Federati della Comune'},
 phases:[
  {id:'21 maggio'},
  {id:'22 maggio'},
  {id:'23 maggio'},
  {id:'24 maggio'},
  {id:'25 maggio'},
  {id:'26 maggio'},
  {id:'27 maggio'},
  {id:'28 maggio'},
 ],
 it:[
 {t:'x',s:'gov',at:'pdj',n:1,ph:'21 maggio',x:`21 maggio, pomeriggio: un informatore, Ducatel, segnala che la porta di Saint-Cloud, al Point-du-Jour, sotto il fuoco dell'artiglieria, è sguarnita. Le prime truppe entrano; nella notte ne passano decine di migliaia.`},
 {t:'l',to:'22 maggio',s:'gov',pg:[[2.31350,48.89450],[2.32200,48.88300],[2.32500,48.87600],[2.32450,48.87010],[2.31950,48.86550],[2.31800,48.86100],[2.32250,48.85300],[2.32260,48.84240],[2.31500,48.83300],[2.30200,48.82700]],lab:'22',lp:[2.31350,48.89650],ph:'22 maggio'},
 {t:'l',to:'23 maggio',s:'gov',pg:[[2.35800,48.89850],[2.35000,48.88700],[2.34000,48.87900],[2.33200,48.87200],[2.32900,48.86500],[2.33000,48.85600],[2.33300,48.84800],[2.33300,48.84000],[2.32600,48.82200]],lab:'23',lp:[2.35800,48.90050],ph:'23 maggio'},
 {t:'l',to:'25 maggio',s:'gov',pg:[[2.37000,48.89800],[2.36200,48.88500],[2.35700,48.87600],[2.35600,48.86500],[2.35400,48.85600],[2.35000,48.84700],[2.34800,48.83500],[2.34600,48.82000]],lab:'24',lp:[2.37000,48.90000],ph:'24 maggio'},
 {t:'l',s:'gov',pg:[[2.38800,48.89900],[2.38000,48.88700],[2.37200,48.87800],[2.36600,48.86900],[2.37000,48.85400],[2.37800,48.84400],[2.39000,48.83600],[2.40000,48.83000]],lab:'26',lp:[2.38800,48.90100],n:2,ph:'26 maggio',x:`Linee tratteggiate: il fronte versagliese a fine giornata, 22–26 maggio, in modo indicativo. Montmartre cade il 23, il centro e il Panthéon il 24, la Butte-aux-Cailles e il Château-d'Eau il 25, la Bastiglia il 26. I versagliesi aggirano le barricate per le vie laterali e passando dentro le case.`},
 {t:'b',s:'ins',ph:'22 maggio',p:[[2.32270,48.86600,0],[2.32247,48.86731,26],[2.36500,48.86680,40],[2.36817,48.85381,-83],[2.35358,48.82915,28],[2.34400,48.84660,-66],[2.37986,48.87121,67],[2.33900,48.88400,0],[2.34950,48.85800,-70]]},
 {t:'p',s:'ins',p:[2.32270,48.86650],n:3,ph:'22 maggio',x:`Le grandi barricate preparate da settimane (rue Saint-Florentin, rue Royale) vengono aggirate invece che prese di fronte.`},
 {t:'f',p:[[2.33222,48.86180],[2.35253,48.85643],[2.32658,48.85992],[2.33620,48.86358],[2.34530,48.85600]],n:4,ph:'23 maggio',x:`23–24 maggio: bruciano le Tuileries, l'Hôtel de Ville, la Corte dei conti al palais d'Orsay, parte del Palais-Royal e del Palazzo di giustizia, incendiati soprattutto dai federati in ritirata.`},
 {t:'p',s:'ins',at:'cde',n:5,ph:'25 maggio',x:`25 maggio, sera: Delescluze, delegato alla guerra, va a farsi uccidere sulla barricata del Château-d'Eau.`},
 {t:'z',s:'ins',e:[2.39100,48.86900,1400,1100,0],dash:1,n:6,ph:'27 maggio',x:`27–28 maggio: l'ultima sacca, tra Belleville e il Père-Lachaise. Si combatte tra le tombe; l'ultima barricata cade il 28.`},
 {t:'x',s:'gov',at:'murfed',n:7,ph:'28 maggio',x:`Il muro dei Federati: 147 comunardi fucilati il 28 maggio. Le esecuzioni sommarie vanno avanti per giorni (parc Monceau, Luxembourg, caserma Lobau).`},
 {t:'p',s:'ins',at:'roquette',n:8,np:[2.40070,48.85550],ph:'24 maggio',x:`24 maggio: alla prigione della Roquette la Comune fucila sei ostaggi, tra cui l'arcivescovo Darboy; il 26, in rue Haxo, una cinquantina tra preti, gendarmi e civili.`},
 {t:'p',s:'ins',at:'haxo',ph:'26 maggio'}
 ]},
} satisfies Record<string, MapDef>;
