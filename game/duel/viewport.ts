/** Sotto questa quota dell'altezza della finestra, la tastiera di sistema è aperta. */
const KEYBOARD_OPEN_RATIO = 0.75;

/**
 * Sui telefoni la tastiera di sistema accorcia la parte visibile: la carta
 * resta sopra grazie a `--vvh` e `is-keyboard-open`. Restituisce chi smette.
 */
export function followVisibleHeight(dialog: HTMLElement): () => void {
  const viewport = window.visualViewport;
  if (!viewport) return () => undefined;
  const sync = (): void => {
    dialog.style.setProperty("--vvh", `${viewport.height}px`);
    dialog.classList.toggle(
      "is-keyboard-open",
      viewport.height < window.innerHeight * KEYBOARD_OPEN_RATIO,
    );
  };
  viewport.addEventListener("resize", sync);
  sync();
  return () => viewport.removeEventListener("resize", sync);
}
