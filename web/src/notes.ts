/* Note con le fonti. Una nota è una riga dei registri di verifica (docs/verifica/e*.md: affermazione, dove,
   fonti, esito), mostrata accanto all'affermazione:

   - nel testo degli episodi, a mano: <sup class="sn" data-v="Inizio dell'affermazione"></sup> (più righe con
     «|»); fill() la numera, la collega all'elenco delle note (segnaposto <!--pave:note-->) e alla riga del
     registro in verifica.html;
   - nella chiave delle tavole, da sola: la colonna «Dove» del registro («m1830 n. 8», «m1848g n. 8, d1848 n. 3, 4»)
     dice a quali voci appartiene la riga; vite.config.ts passa le note al bundle (virtual:pave-notes).

   I nomi della colonna «Fonti» diventano link alla bibliografia (data/sources.ts, campo k). */
import { BY_NAME } from './data/sources';
import { inline } from './md';

export interface Row {
  /** episodio (nome del file del registro) */
  ep: string;
  /** posizione tra le righe di affermazioni del registro, da 1: ancora v-<ep>-<i> in verifica.html */
  i: number;
  claim: string;
  where: string;
  src: string;
  out: string;
}

const cells = (l: string) =>
  l
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim());

/** Le righe di affermazioni di un registro: le tabelle con la colonna «Affermazione» in testa. */
export function parseRegister(ep: string, text: string): Row[] {
  const out: Row[] = [];
  let on = false;
  for (const l of text.split('\n')) {
    if (!l.startsWith('|')) {
      on = false;
      continue;
    }
    const c = cells(l);
    if (/^:?-{3,}/.test(c[0] ?? '')) continue;
    if (c[0] === 'Affermazione') {
      on = true;
      continue;
    }
    if (on) out.push({ ep, i: out.length + 1, claim: c[0] ?? '', where: c[1] ?? '', src: c[2] ?? '', out: c[3] ?? '' });
  }
  return out;
}

/** Le voci della chiave a cui si riferisce una riga: «m1848g n. 8, d1848 n. 3, 4» → m1848g:8, d1848:3, d1848:4. */
export function keyRefs(where: string): string[] {
  const out: string[] = [];
  let map = '';
  for (const part of where.split(/[;,]/).map((s) => s.trim())) {
    const m = /^([a-z][a-z0-9]*) n\. (.+)$/.exec(part);
    let nums: string;
    if (m) {
      map = m[1] as string;
      nums = m[2] as string;
    } else if (map && /^\d+(?:–\d+)?$/.test(part)) nums = part;
    else {
      map = '';
      continue;
    }
    const r = /^(\d+)(?:–(\d+))?$/.exec(nums.trim());
    if (!r) continue;
    for (let n = Number(r[1]); n <= Number(r[2] ?? r[1]); n++) out.push(`${map}:${n}`);
  }
  return out;
}

/** La colonna «Fonti» in HTML: i nomi noti diventano link alla bibliografia (root: radice del sito). */
export function sourcesHTML(src: string, root: string): string {
  const linked = src
    .split(/;\s*/)
    .map((seg) => {
      if (seg.startsWith('[')) return seg;
      const hit = BY_NAME.find(([k]) => seg.startsWith(k) && !/[\p{L}]/u.test(seg.charAt(k.length)));
      return hit ? `[${hit[0]}](${root}fonti.html#f-${hit[1]})${seg.slice(hit[0].length)}` : seg;
    })
    .join('; ');
  return inline(linked);
}

/** Il contenuto di una nota: affermazione, fonti, esito, link alla riga del registro. */
export function noteHTML(rows: readonly Row[], root: string): string {
  return rows
    .map(
      (r) =>
        `<span class="snc">${inline(r.claim)}</span> <b>Fonti</b> ${sourcesHTML(r.src, root)}. <b>Verifica</b> ${inline(r.out).replace(/\.$/, '')}. <a class="snr" href="${root}verifica.html#v-${r.ep}-${r.i}">Registro</a>`,
    )
    .join('<br>');
}

/** Note della chiave: «tavola:numero» → HTML; la radice resta @ROOT@ e la mette il browser. */
export function keyNotes(registers: Readonly<Record<string, string>>): Record<string, string> {
  const by: Record<string, Row[]> = {};
  for (const [ep, text] of Object.entries(registers)) {
    if (!/^e\d/.test(ep)) continue;
    for (const r of parseRegister(ep, text))
      for (const k of keyRefs(r.where)) {
        by[k] = [...(by[k] ?? []), r];
      }
  }
  return Object.fromEntries(Object.entries(by).map(([k, rows]) => [k, noteHTML(rows, '@ROOT@')]));
}

const SN = /<sup class="sn" data-v="([^"]+)"><\/sup>/g;

/** Note nel testo di una pagina d'episodio: numeri, elenco in fondo, rimandi al registro. Errore se un rimando
    non trova la sua riga, o ne trova più di una, o se manca il segnaposto dell'elenco. */
export function textNotes(html: string, registers: Readonly<Record<string, string>>): string {
  if (!html.includes('<sup class="sn"')) return html.replace('<!--pave:note-->', '');
  const ep = /<body[^>]*data-page="([^"]+)"/.exec(html)?.[1] ?? '';
  const root = /<html[^>]*data-root="([^"]*)"/.exec(html)?.[1] ?? './';
  const reg = registers[ep];
  if (reg == null) throw new Error(`${ep}: note nel testo ma nessun registro docs/verifica/${ep}.md`);
  if (!html.includes('<!--pave:note-->')) throw new Error(`${ep}: note nel testo ma manca <!--pave:note-->`);
  const rows = parseRegister(ep, reg);
  const notes: string[] = [];
  const out = html.replace(SN, (_, v: string) => {
    const picked = v.split('|').map((pre) => {
      const hit = rows.filter((r) => r.claim.startsWith(pre));
      if (hit.length !== 1) throw new Error(`${ep}: «${pre}» trova ${hit.length} righe nel registro`);
      return hit[0] as Row;
    });
    notes.push(noteHTML(picked, root));
    const n = notes.length;
    return `<sup class="sn"><a href="#nota-${n}" id="rif-${n}" data-note="${n}" aria-label="Nota ${n}">${n}</a></sup>`;
  });
  const list = notes.map(
    (h, j) => `<li id="nota-${j + 1}">${h} <a class="snb" href="#rif-${j + 1}" aria-label="Torna al testo">↩</a></li>`,
  );
  return out.replace(
    '<!--pave:note-->',
    `<aside class="notes" aria-label="Note"><h3>Note: fonti e verifica</h3><ol>${list.join('')}</ol></aside>`,
  );
}
