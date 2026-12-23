/** Cambia pagina: verso un'altra sala o di nuovo all'inizio. */
import type { Destination } from "../campaign/navigation";
import { roomSearch } from "../preview/preview";
import { clearEverything, clearGame } from "../progress/reset";
import { showDemoEnd } from "../story/prologue";

/** Va a un capitolo; in anteprima l'indirizzo conserva `?anteprima`. */
export function goToRoom(slug: string): void {
  window.location.search = roomSearch(slug);
}

export function travelTo(destination: Destination): void {
  if (destination.to === "room") goToRoom(destination.slug);
  else if (destination.to === "demo-end") showDemoEnd(restartGame);
}

/** Senza `?stanza=` si riapre la prima sala da completare. */
function goHome(): void {
  window.location.assign(window.location.pathname);
}

/**
 * Ricomincia la partita dalla prima pagina (ultima tavola del finale): cancella
 * i progressi e torna alla corte, dove il prologo si riapre da solo.
 */
export function restartGame(): void {
  clearGame();
  goHome();
}

/** Reset completo dalla barra: cancella tutta la memoria locale e riparte. */
export function resetEverything(): void {
  clearEverything();
  goHome();
}
