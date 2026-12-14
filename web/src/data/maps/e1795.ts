/* 1794–95: termidoro, pratile, vendemmiaio. */
import type { MapDef } from '../../atlas/types';

export const maps = {
m1794:{lm:['tuil','hdv','fsa','bastille','arts'],lab:{arts:'Sezione dei Gravilliers'},names:{gov:'Convenzione e sue truppe'},
 phases:[
  {id:'9 termidoro',t:'9 termidoro (27 luglio 1794)'},
  {id:'notte',h:'notte',t:'Notte tra 9 e 10 termidoro'},
  {id:'1° pratile',t:'1° pratile (20 maggio 1795)'},
  {id:'4 pratile',t:'4 pratile (23 maggio 1795)'},
 ],
 it:[
 {t:'p',s:'ins',at:'hdv',n:1,ph:'9 termidoro',to:'notte',x:`9 termidoro anno II (27 luglio 1794): la Comune robespierrista chiama le sezioni alle armi. In serata in place de Grève ci sono alcune migliaia di guardie nazionali e decine di cannoni, ma nessuno dà ordini.`},
 {t:'a',s:'gov',r:'m1794.barras',n:2,ph:'notte',u:'inf',x:`Notte: la Convenzione mette fuori legge i ribelli e manda le sue colonne, con Barras al comando. Sotto la pioggia, senza ordini, le forze della Comune si sono già disperse. Verso le 2 Léonard Bourdon entra all'Hôtel de Ville con gli uomini dei Gravilliers: nessuna battaglia, Robespierre e i suoi vengono presi.`},
 {t:'a',u:'inf',s:'gov',r:'m1794.bourdon',ph:'notte'},
 {t:'a',s:'ins',r:'m1792.fsa',n:3,ph:'1° pratile',u:'fol',x:`1° pratile anno III (20 maggio 1795): i sobborghi affamati invadono la Convenzione chiedendo «pane e Costituzione del '93». Il deputato Féraud viene ucciso e la sua testa portata su una picca davanti al presidente Boissy d'Anglas.`},
 {t:'z',s:'ins',e:[2.38300,48.85000,850,420,-8],dash:1,ph:'4 pratile'},
 {t:'a',s:'gov',p:[[2.35900,48.85540],[2.36400,48.85430],[2.36800,48.85350]],n:4,ph:'4 pratile',u:'inf',x:`4 pratile (23 maggio): il generale Menou, con circa 20.000 uomini tra truppa di linea e guardie delle sezioni borghesi, circonda il Faubourg Saint-Antoine. Il sobborgo cede senza combattere e consegna armi, cannoni e gli assassini di Féraud. È la fine dei sanculotti come forza armata.`},
 {t:'a',u:'inf',s:'gov',p:[[2.37000,48.86200],[2.37350,48.85800],[2.37600,48.85450]],ph:'4 pratile'},
 {t:'a',u:'inf',s:'gov',p:[[2.37200,48.84350],[2.37650,48.84650],[2.38000,48.84850]],ph:'4 pratile'}
 ]},

m1795:{lm:['stroch','concorde','invalides','lepeletier','tuil','pontroyal','etoile'],lab:{concorde:'Place de la Révolution',etoile:"Barrière de l'Étoile"},anc:{tuil:'s',pontroyal:'s'},names:{gov:'Convenzione (Barras, Bonaparte)'},
 phases:[
  {id:'notte',h:'notte',t:'Notte tra 12 e 13 vendemmiaio'},
  {id:'mattina',t:'13 vendemmiaio, mattina'},
  {id:'pomeriggio',t:'13 vendemmiaio, pomeriggio'},
  {id:'16:30',t:'13 vendemmiaio, 16:30',v:[2.32200,48.85700,2.34000,48.86800]},
 ],
 it:[
 {t:'z',s:'right',e:[2.34000,48.86880,380,200,0],n:1,ph:'mattina',x:`La sezione Lepeletier, con sede nel convento delle Filles-Saint-Thomas (dove oggi c'è la Borsa), e le altre sezioni moderate e realiste dei quartieri ricchi: 20–25.000 guardie nazionali, comandate dal generale Danican.`},
 {t:'a',s:'right',r:'m1795.honore',n:2,ph:'pomeriggio',u:'inf',x:`13 vendemmiaio anno IV (5 ottobre 1795): la colonna principale avanza verso le Tuileries per rue Saint-Honoré e si attesta davanti a Saint-Roch.`},
 {t:'a',s:'right',r:'m1795.quai',n:3,ph:'pomeriggio',u:'inf',x:`Una seconda colonna, con Lafond, arriva dalla rive gauche lungo i lungosenna e cerca di forzare il Pont-Royal.`},
 {t:'a',s:'gov',p:[[2.27050,48.88280],[2.28260,48.87800],[2.29500,48.87380],[2.30800,48.86970],[2.31900,48.86620],[2.32600,48.86400]],n:4,ph:'notte',u:'cav',x:`Nella notte Murat, con 260 cavalieri, galoppa al campo dei Sablons, a Neuilly, e porta alla Convenzione i 40 cannoni del parco d'artiglieria, prima degli insorti.`},
 {t:'z',s:'gov',e:[2.33191,48.86211,140,200,26],n:5,ph:'mattina',x:`La Convenzione ha circa 6.000 difensori tra truppa, gendarmi e «patrioti dell'89». Barras ha il comando, Bonaparte dispone l'artiglieria.`},
 {t:'k',s:'gov',p:[[2.33150,48.86440],[2.33000,48.86090],[2.33331,48.86142]],ph:'pomeriggio'},
 {t:'x',s:'gov',at:'stroch',n:6,ph:'16:30',x:`Mitraglia a bruciapelo sulla scalinata di Saint-Roch e al Pont-Royal. In poche ore è finita: alcune centinaia di morti e feriti. La repressione è mite (due condanne a morte eseguite, tra cui Lafond); Bonaparte ne esce generale di divisione.`}
 ]},
} satisfies Record<string, MapDef>;
