/* Tavola dell'epilogo (epilogo.html): le cinque piazze dopo il '68, da Lisbona a Pechino. */
import type { MapDef } from '../../atlas/types';

export const maps = {
mepilogo:{lm:['clisbona','cbucarest','ckiev','ccairo','cpechino'],names:{def:'L’esercito cambia parte o non spara: il regime cade',ins:'La polizia spara, poi lascia il campo: il regime cade',gov:'L’esercito spara: il regime resta'},fs:22,sx:0,
 it:[
 {t:'p',s:'def',at:'clisbona',n:1,x:`Lisbona, 25 aprile 1974: i capitani del Movimento delle forze armate rovesciano in un giorno il regime; i soldati fedeli non sparano, e la gente esce in strada contro il consiglio dell’MFA. Quattro morti, uccisi dalla polizia politica.`},
 {t:'p',s:'def',at:'cbucarest',n:2,x:`Bucarest, 21–22 dicembre 1989: la folla fischia Ceaușescu, la notte le forze di sicurezza sparano, la mattina dopo i soldati rientrano in caserma e il dittatore fugge in elicottero. Più di mille morti in tutta la Romania, i più dopo la sua caduta.`},
 {t:'p',s:'gov',at:'cpechino',n:3,x:`Pechino, aprile–giugno 1989: milioni di persone in piazza. Il regime si assicura un esercito che spari e la notte tra il 3 e il 4 giugno la sgombera: da oltre duecento (la cifra ufficiale) a qualche migliaio di morti.`},
 {t:'p',s:'def',at:'ccairo',n:4,x:`Il Cairo, 25 gennaio – 11 febbraio 2011: la polizia spara, l’esercito dichiara che non userà la forza e Mubarak cade in diciotto giorni. Il potere resta ai militari, che nel 2013 sparano a loro volta.`},
 {t:'p',s:'ins',at:'ckiev',n:5,x:`Kiev, novembre 2013 – febbraio 2014: tre mesi di piazza, poi gli scontri del 18–20 febbraio, in cui la polizia spara (il 20 muoiono 49 persone). Il 22 il quartiere del governo è senza guardie, il presidente è fuggito e il parlamento lo destituisce.`},
 {t:'q',s:'neu',np:[-9.00000,57.50000],n:6,x:`La carta non ha confini politici e la proiezione, centrata a metà strada tra Lisbona e Pechino, deforma molto: serve solo a dire dove. Coste, laghi e grandi fiumi vengono da Natural Earth.`}
 ]},
} satisfies Record<string, MapDef>;
