/* Pannello delle scorciatoie da tastiera: si apre con «?» o con il link del piede, si chiude con Esc.
   Le righe sono HTML: i tasti in <kbd>. */

const ROWS: readonly (readonly [string, readonly (readonly [string, string])[]])[] = [
  [
    'Ovunque',
    [
      ['<kbd>/</kbd>', 'cerca nell’atlante'],
      ['<kbd>?</kbd>', 'questo pannello'],
      ['<kbd>Esc</kbd>', 'chiude ricerca, pannelli, schede e schermo intero'],
    ],
  ],
  [
    'Sulle tavole (dopo un clic o con Tab)',
    [
      ['<kbd>+</kbd> <kbd>−</kbd>', 'ingrandisce e rimpicciolisce'],
      ['<kbd>0</kbd>', 'torna alla vista intera'],
      ['<kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd>', 'sposta la vista, se la tavola è ingrandita'],
      ['<kbd>Ctrl</kbd> o <kbd>⌘</kbd> e rotella', 'ingrandisce dove sta il puntatore'],
      ['doppio clic', 'ingrandisce lì'],
    ],
  ],
  [
    'Nel player delle fasi',
    [
      ['<kbd>spazio</kbd>', 'riproduce o mette in pausa'],
      ['<kbd>←</kbd> <kbd>→</kbd>', 'fase precedente e successiva, sul cursore'],
    ],
  ],
  [
    'Nelle gallerie',
    [
      ['<kbd>←</kbd> <kbd>→</kbd>', 'immagine precedente e successiva'],
      ['<kbd>Esc</kbd>', 'chiude la vista grande'],
    ],
  ],
];

export function initKeys(): void {
  const dlg = document.createElement('dialog');
  dlg.className = 'keys';
  dlg.setAttribute('aria-labelledby', 'keys-h');
  dlg.innerHTML = `<form method="dialog"><h2 id="keys-h">Scorciatoie da tastiera</h2>${ROWS.map(
    ([h, rows]) => `<h3>${h}</h3><dl>${rows.map(([k, d]) => `<dt>${k}</dt><dd>${d}</dd>`).join('')}</dl>`,
  ).join('')}<button type="submit" class="keys-x" aria-label="Chiudi">×</button></form>`;
  document.body.append(dlg);
  const open = () => {
    if (!dlg.open) dlg.showModal();
  };
  for (const a of document.querySelectorAll<HTMLElement>('[data-keys]')) {
    a.hidden = false;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      open();
    });
  }
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  addEventListener('keydown', (e) => {
    const tg = e.target as HTMLElement;
    if (e.key !== '?' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (tg.closest('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    open();
  });
}
