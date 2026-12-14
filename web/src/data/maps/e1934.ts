/* 6 febbraio 1934. */
import type { MapDef } from '../../atlas/types';

export const maps = {
m1934:{lm:['concorde','pbourbon','madeleine','invalides','tuilg'],lab:{tuilg:'Tuileries'},names:{gov:'Polizia, Guardia mobile, governo'},
 scrolly:1,
 phases:[
  {id:'6 febbraio, pomeriggio'},
  {id:'6 febbraio, sera',h:'sera'},
  {id:'19:30–24',t:'6 febbraio, 19:30–24',h:'notte'},
 ],
 it:[
 {t:'z',s:'gov',e:[2.31790,48.86155,120,70,0],n:1,ph:'6 febbraio, pomeriggio',x:`Palais-Bourbon: la Camera vota la fiducia al nuovo governo Daladier. La scintilla è stata la rimozione del prefetto di polizia Chiappe, vicino alla destra, nel pieno dello scandalo Stavisky.`},
 {t:'b',s:'gov',p:[[2.31975,48.86400,22],[2.31950,48.86340,22]],n:2,ph:'6 febbraio, sera',x:`Sbarramento sul ponte della Concorde: polizia, guardie mobili, guardie repubblicane a cavallo. È l'unico passaggio diretto verso la Camera.`},
 {t:'a',s:'right',p:[[2.32450,48.86960],[2.32330,48.86820],[2.32220,48.86680]],n:3,ph:'6 febbraio, sera',u:'fol',x:`Da rue Royale e dalle Tuileries: Action française e Camelots du roi, Jeunesses patriotes, Solidarité française.`},
 {t:'a',u:'fol',s:'right',p:[[2.33000,48.86400],[2.32550,48.86520],[2.32250,48.86590]],ph:'6 febbraio, sera'},
 {t:'a',s:'right',p:[[2.30600,48.87100],[2.31300,48.86870],[2.31900,48.86620]],n:4,ph:'6 febbraio, sera',u:'fol',x:`Dagli Champs-Élysées: l'UNC, l'associazione degli ex combattenti, di destra moderata.`},
 {t:'a',s:'right',r:'m1934.cdf',n:5,ph:'6 febbraio, sera',u:'fol',x:`Croix-de-Feu (La Rocque) sulla rive gauche: arrivano a ridosso della Camera da rue de Bourgogne, il lato meno difeso, poi si ritirano senza forzare.`},
 {t:'x',s:'gov',p:[2.32050,48.86520],n:6,ph:'19:30–24',x:`Dalle 19:30 a mezzanotte: cariche, un autobus incendiato, sassi e lame contro i cavalli. La polizia spara. Bilancio: 15 morti nella notte, quasi tutti manifestanti, altri nei giorni seguenti; tra mille e duemila feriti secondo le fonti. Il giorno dopo Daladier si dimette.`}
 ]},
} satisfies Record<string, MapDef>;
