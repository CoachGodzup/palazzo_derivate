import { INSCRIPTIONS_KEY } from "./inscriptions";

/** Sale, iscrizioni del taccuino, prologo e lezione sulla tangente già visti. */
const GAME_KEYS = [
  "palazzo-derivate:gioco",
  INSCRIPTIONS_KEY,
  "palazzo-derivate:prologo-visto",
  "palazzo-derivate:tangente-vista",
];

/** Cancella la partita. Restano lingua, audio, anteprima e i giri terminati. */
export function clearGame(): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (GAME_KEYS.some((prefix) => key.startsWith(prefix))) localStorage.removeItem(key);
    }
  } catch {
    // Senza localStorage non c'è niente da cancellare.
  }
}

/** Cancella tutta la memoria locale del gioco, preferenze comprese. */
export function clearEverything(): void {
  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch {
    // Senza storage non c'è niente da cancellare.
  }
}
