/* Caricamento dei fondi. In sviluppo: fetch del JSON. Nella build: data/base/<id>.js inserito come
   <script>, che registra il fondo in self.PAVE_BASE; così funziona anche da file://, dove fetch è bloccato. */
import { root } from '../page/root';
import type { BaseData } from './types';

declare global {
  interface Window {
    PAVE_BASE?: Record<string, BaseData>;
  }
}

const cache = new Map<string, Promise<BaseData>>();

async function viaFetch(id: string): Promise<BaseData> {
  const r = await fetch(`${root()}data/base/${id}.json`);
  if (!r.ok) throw new Error(`fondo ${id}: HTTP ${r.status}`);
  return (await r.json()) as BaseData;
}

function viaScript(id: string): Promise<BaseData> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = `${root()}data/base/${id}.js`;
    s.onload = () => {
      const b = window.PAVE_BASE?.[id];
      if (b) resolve(b);
      else reject(new Error(`fondo ${id}: script senza dati`));
    };
    s.onerror = () => reject(new Error(`fondo ${id}: script non trovato`));
    document.head.append(s);
  });
}

export function loadBase(id: string): Promise<BaseData> {
  let p = cache.get(id);
  if (!p) {
    p = import.meta.env.DEV ? viaFetch(id) : viaScript(id);
    cache.set(id, p);
  }
  return p;
}
