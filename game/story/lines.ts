import type { Room, RoomLine } from "../campaign/types";
import { sessionSettings } from "../config/session";
import { duelRecord } from "../duel/record";

/** L'esito del duello per chi racconta: saltarlo vale come perderlo. */
function duelOutcome(): RoomLine["duel"] {
  // Col duello spento dal docente l'eco non parla, anche se c'è un esito vecchio.
  const best = sessionSettings().duel.enabled ? duelRecord()?.migliore : undefined;
  if (!best) return undefined;
  return best === "vinto" ? "vinto" : "perso";
}

/** Le battute di una sala per un momento (`RoomLine.when`), secondo l'esito del duello. */
export function linesFor(room: Room, when: string, outcome = duelOutcome()): RoomLine[] {
  return (room.lines ?? []).filter(
    (line) => line.when === when && (!line.duel || line.duel === outcome),
  );
}
