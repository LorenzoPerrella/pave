/* 1851: il colpo di Stato; Haussmann. */
import type { MapDef } from '../../atlas/types';

export const maps = {
m1851:{lm:['hdv','cde','bastille','fsa','stdenis','tuil','concorde','pantheon'],anc:{hdv:'s'},names:{gov:'Esercito e nuovi assi di Haussmann'},
 phases:[
  {id:'3 dicembre 1851'},
  {id:'4 dicembre 1851'},
  {id:'1849–56'},
  {id:'1852–59'},
  {id:'1854–58'},
  {id:'1855–77'},
  {id:'1857–62'},
  {id:'1859–62'},
 ],
 it:[
 {t:'x',s:'ins',p:[2.37760,48.85150],n:1,ph:'3 dicembre 1851',x:`3 dicembre 1851: il deputato Baudin cade su una barricata del Faubourg Saint-Antoine, all'angolo di rue Sainte-Marguerite. Gli operai non si muovono.`},
 {t:'x',s:'gov',p:[2.34400,48.87140],n:2,ph:'4 dicembre 1851',x:`4 dicembre: sui boulevard Montmartre e Poissonnière la truppa spara sulla folla e sulle facciate. Da circa cento a diverse centinaia di morti a seconda delle fonti, in gran parte passanti. Parigi non insorge.`},
 {t:'r',r:'m1851.ns',n:3,ph:'1852–59',x:`Asse nord-sud (boulevard de Strasbourg, de Sébastopol, Saint-Michel, 1852–59): taglia in rettilineo i quartieri Saint-Denis e Saint-Martin, culla delle barricate del 1830–48.`},
 {t:'r',r:'m1851.rivoli',n:4,ph:'1849–56',x:`Prolungamento di rue de Rivoli (1849–56): un corridoio diretto dalle Tuileries all'Hôtel de Ville e alla Bastiglia.`},
 {t:'r',r:'m1851.voltaire',n:5,ph:'1857–62',x:`Boulevard du Prince-Eugène, oggi Voltaire (1857–62): diagonale dal Château-d'Eau alla barrière du Trône, alle spalle del Faubourg Saint-Antoine.`},
 {t:'r',r:'m1851.lenoir',n:6,ph:'1859–62',x:`Il canale Saint-Martin, nel giugno 1848 un fossato difensivo, viene coperto tra il 1859 e il 1862: nasce il boulevard Richard-Lenoir.`},
 {t:'r',r:'m1851.stgermain',n:7,ph:'1855–77',x:`Boulevard Saint-Germain (1855–77), attraverso la rive gauche e il Quartiere Latino.`},
 {t:'p',s:'gov',at:'prince',n:8,ph:'1854–58',x:`Caserma del Prince-Eugène (1854–58) al Château-d'Eau, nel cuore dell'est operaio; un'altra caserma, la Napoléon, sorge dietro l'Hôtel de Ville.`},
 {t:'p',s:'gov',at:'napoleon',ph:'1854–58'}
 ]},
} satisfies Record<string, MapDef>;
