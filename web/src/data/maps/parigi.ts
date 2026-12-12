/* Pianta d'insieme (pagina del volume Parigi). */
import type { MapDef } from '../../atlas/types';

export const maps = {
m0:{lm:['tuil','hdv','bastille','fsa','concorde','invalides','cdm','montmartre','belleville','pantheon','fsm','etoile','pere'],
 anc:{concorde:'n',invalides:'s',hdv:'n'},names:{gov:'Quartieri del potere',ins:'Sobborghi popolari'},
 it:[
 {t:'z',s:'gov',e:[2.3190,48.8625,1650,900,0],n:1,x:`Ovest: Tuileries, ministeri, Camera, quartieri ricchi. Qui sta il potere, e da qui arrivano le truppe (Champ de Mars, Saint-Cloud, Versailles).`},
 {t:'z',s:'ins',e:[2.3850,48.8610,1450,1350,0],n:2,x:`Est: i sobborghi artigiani e operai, il Faubourg Saint-Antoine, il Temple, Belleville. Sono il serbatoio di quasi ogni insurrezione.`},
 {t:'z',s:'ins',e:[2.3505,48.8405,1150,800,0],n:3,x:`Rive gauche sud-orientale: il Faubourg Saint-Marcel, poverissimo, e il Quartiere Latino degli studenti.`},
 {t:'l',s:'neu',pg:[[2.35200,48.85650],[2.34500,48.85820],[2.33760,48.86060],[2.33222,48.86180]],n:4,x:`L'asse decisivo, circa un chilometro e mezzo: dall'Hôtel de Ville, sede del potere municipale e delle Comuni insurrezionali, alle Tuileries, sede del sovrano. Quasi ogni «giornata» si gioca qui.`},
 {t:'q',s:'neu',np:[2.3450,48.8855],n:5,x:`Linea continua: il muro dei Fermiers généraux (1785–1860), una barriera daziaria, non militare.`},
 {t:'q',s:'neu',np:[2.3600,48.9015],n:6,x:`Tratteggio: la cinta di Thiers (1841–44), una vera fortificazione con 94 bastioni. Nel 1871 la difende la Comune.`}
 ]},
} satisfies Record<string, MapDef>;
