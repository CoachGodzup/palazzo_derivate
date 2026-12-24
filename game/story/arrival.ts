/**
 * L'arrivo (documento di progetto, §7): la fuga sui tetti, la porta che si
 * chiude alle spalle del ladro e l'incontro con il Custode nella Corte delle
 * Meridiane. Viene dopo il prologo di Sherazade, a tutto schermo; «Salta» ed
 * Esc lo chiudono sempre. È il copione del documento accorciato: alcune
 * battute sono tolte, quelle rimaste sono alla lettera; le righe di racconto
 * riassumono le didascalie di scena. Le battute stanno nei cataloghi di
 * lingua (`content/locales/*.json`, `story.arrival`).
 */
import { catalogValue, t } from "../../shared/i18n";
import { showDialogue, type DialogueLine } from "./dialogue";

/** Le battute dell'arrivo nella lingua del gioco (`story.arrival.lines`). */
export const arrivalLines = (): DialogueLine[] =>
  catalogValue<DialogueLine[]>("story.arrival.lines");

/** Mostra l'arrivo e chiama `onDone` quando il giocatore lo finisce o lo salta. */
export function showArrival(onDone: () => void): void {
  showDialogue({
    lines: arrivalLines(),
    label: t("story.arrival.label"),
    finalLabel: t("story.arrival.finalLabel"),
    variant: "book",
    onDone,
  });
}
