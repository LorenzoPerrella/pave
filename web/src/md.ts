/* Markdown minimo per i registri di verifica (docs/verifica/*.md) nella pagina verifica.html: titoli, paragrafi,
   elenchi puntati e numerati, tabelle con allineamento, grassetto, corsivo, codice e link. Nient'altro: i registri
   non usano altro, e un test lo controlla. Le intestazioni scendono di un livello (# diventa h2). */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Link: i file .md del registro diventano ancore della pagina, le pagine del sito restano relative. */
export function linkTarget(u: string): string {
  const md = /^([\w-]+)\.md$/.exec(u);
  if (md) return `#v-${md[1]}`;
  const web = /^(?:\.\.\/)+web\/(.+)$/.exec(u);
  if (web) return web[1] as string;
  return u;
}

export function inline(s: string): string {
  const codes: string[] = [];
  let t = s.replace(/`([^`]+)`/g, (_, c: string) => {
    codes.push(`<code>${esc(c)}</code>`);
    return `\uE000${codes.length - 1}\uE000`;
  });
  t = esc(t);
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, txt: string, u: string) => {
    const href = linkTarget(u.replace(/&amp;/g, '&'));
    const ext = /^https?:/.test(href) ? ' rel="noopener"' : '';
    return `<a href="${href.replace(/"/g, '%22')}"${ext}>${txt}</a>`;
  });
  t = t.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  t = t.replace(/(^|[\s(«>])_([^_]+)_(?=[\s).,;:»<]|$)/g, '$1<i>$2</i>');
  t = t.replace(/(^|[\s(«>])\*([^*\s][^*]*)\*(?=[\s).,;:»<]|$)/g, '$1<i>$2</i>');
  return t.replace(/\uE000(\d+)\uE000/g, (_, i: string) => codes[Number(i)] as string);
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim());

export interface MdOptions {
  /** id di una riga di tabella, dall'intestazione: per le ancore delle righe dei registri */
  rowId?: (head: readonly string[]) => string | undefined;
}

export function md(src: string, opt: MdOptions = {}): string {
  const lines = src.replace(/\r/g, '').split('\n');
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i] as string;
    if (!l.trim()) {
      i++;
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(l);
    if (h) {
      const n = Math.min(6, (h[1] as string).length + 1);
      out.push(`<h${n}>${inline(h[2] as string)}</h${n}>`);
      i++;
      continue;
    }
    if (l.startsWith('|') && /^\|?\s*:?-{3,}/.test(lines[i + 1] ?? '')) {
      const head = cells(l);
      const align = cells(lines[i + 1] as string).map((c) =>
        c.endsWith(':') ? (c.startsWith(':') ? 'center' : 'right') : '',
      );
      i += 2;
      const body: string[][] = [];
      while (i < lines.length && (lines[i] as string).startsWith('|')) body.push(cells(lines[i++] as string));
      // su telefono le righe si impilano (.stack): ogni cella porta il nome della sua colonna
      const label = head.map((c) =>
        inline(c)
          .replace(/<[^>]+>/g, '')
          .replace(/"/g, '&quot;'),
      );
      const st = (j: number) => (align[j] ? ` style="text-align:${align[j]}"` : '');
      const th = head.map((c, j) => `<th${st(j)}>${inline(c)}</th>`).join('');
      const rows = body.map((r) => {
        const id = opt.rowId?.(head);
        return `<tr${id ? ` id="${id}"` : ''}>${r.map((c, j) => `<td data-l="${label[j] ?? ''}"${st(j)}>${inline(c)}</td>`).join('')}</tr>`;
      });
      out.push(
        `<div class="tw"><table class="stack"><thead><tr>${th}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`,
      );
      continue;
    }
    const li = /^(\s*)(-|\*|\d+\.)\s+(.*)$/.exec(l);
    if (li) {
      const ordered = /\d/.test(li[2] as string);
      const items: string[] = [];
      while (i < lines.length) {
        const m = /^(\s*)(-|\*|\d+\.)\s+(.*)$/.exec(lines[i] as string);
        if (m) {
          items.push(m[3] as string);
          i++;
        } else if (/^\s{2,}\S/.test(lines[i] as string) && items.length) {
          items[items.length - 1] += ` ${(lines[i] as string).trim()}`;
          i++;
        } else break;
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</${tag}>`);
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      (lines[i] as string).trim() &&
      !/^(#{1,4}\s|\||\s*(-|\*|\d+\.)\s)/.test(lines[i] as string)
    )
      para.push((lines[i++] as string).trim());
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}
