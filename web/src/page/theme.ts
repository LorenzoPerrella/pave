/* Tema: automatico (prefers-color-scheme), chiaro o scuro. La scelta resta in localStorage;
   uno script in <head> la applica prima del disegno, per evitare il lampo del tema sbagliato. */
export const THEME_KEY = 'pave-theme';
type Theme = 'auto' | 'light' | 'dark';
const NEXT: Record<Theme, Theme> = { auto: 'light', light: 'dark', dark: 'auto' };
const LABEL: Record<Theme, string> = { auto: 'Tema: automatico', light: 'Tema: chiaro', dark: 'Tema: scuro' };

function current(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === 'light' || t === 'dark' ? t : 'auto';
}

function set(t: Theme): void {
  if (t === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
  try {
    if (t === 'auto') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, t);
  } catch {
    // localStorage può mancare (file:// in alcuni browser, navigazione privata)
  }
}

export function initTheme(): void {
  const b = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  if (!b) return;
  const show = () => {
    const t = current();
    b.dataset.state = t;
    b.title = `${LABEL[t]} (clic per cambiare)`;
    b.setAttribute('aria-label', LABEL[t]);
  };
  b.addEventListener('click', () => {
    set(NEXT[current()]);
    show();
  });
  show();
}
