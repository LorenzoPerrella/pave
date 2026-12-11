/* Radice del sito rispetto alla pagina corrente (data-root su <html>: "./" in home, "../" negli episodi).
   Tutti i percorsi sono relativi, così il sito si apre anche con doppio clic (file://). */
export function root(): string {
  return document.documentElement.dataset.root ?? './';
}
