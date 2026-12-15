/* La figura di Pavé: l'immagine della pietra col berretto (mascotte/testa.webp, o mano.webp col berretto in
   mano) e sopra i tratti a fumetto della posa, in SVG. Immagini e tratti li scrive `pave mascotte`; i tratti
   stanno in mascotte/pose.js, caricato a richiesta con uno <script> (niente fetch: funziona anche da file://),
   così il bundle non cresce per chi non vede la guida. */
import { root } from './root';

export type Pose = 'saluta' | 'indica' | 'ferma' | 'pensa' | 'legge' | 'raccolto';
export const POSES: readonly Pose[] = ['saluta', 'indica', 'ferma', 'pensa', 'legge', 'raccolto'];

type Box = readonly [number, number, number, number];
interface PoseData {
  /** immagine di base: berretto in testa o in mano */
  b: 'testa' | 'mano';
  /** inquadratura, nei pixel dell'immagine di base */
  vb: Box;
  /** tratti in SVG; PVID è il segnaposto degli id */
  s: string;
}
export interface PaveData {
  img: Record<'testa' | 'mano', Box>;
  pose: Record<Pose, PoseData>;
}

declare global {
  interface Window {
    PAVE_MASCOTTE?: PaveData;
  }
}

let loading: Promise<PaveData> | null = null;

/** I dati delle pose (mascotte/pose.js), caricati una volta sola. */
export function loadPave(): Promise<PaveData> {
  if (window.PAVE_MASCOTTE) return Promise.resolve(window.PAVE_MASCOTTE);
  loading ??= new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = `${root()}mascotte/pose.js`;
    s.onload = () => (window.PAVE_MASCOTTE ? ok(window.PAVE_MASCOTTE) : ko(new Error('mascotte/pose.js vuoto')));
    s.onerror = () => {
      loading = null;
      ko(new Error('mascotte/pose.js non trovato'));
    };
    document.head.append(s);
  });
  return loading;
}

let uid = 0;

/** SVG di una posa; senza etichetta è decorativo (aria-hidden). */
export function glyph(d: PaveData, pose: Pose, label = ''): string {
  const p = d.pose[pose];
  const [x, y, w, h] = d.img[p.b];
  uid += 1;
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"';
  // --pv-w: larghezza nei pixel dell'immagine; il CSS la moltiplica per --pv, così tutte le pose hanno la stessa scala
  return `<svg class="pv pv-${pose}" viewBox="${p.vb.join(' ')}" style="--pv-w:${p.vb[2]}" ${a11y}><image href="${root()}mascotte/${p.b}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>${p.s.replaceAll('PVID', `pv${uid}`)}</svg>`;
}
