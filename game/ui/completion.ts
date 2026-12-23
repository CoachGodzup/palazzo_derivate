/** Il riepilogo della sala completata: punti, tentativi, indizi, tempo e uscita. */
import { byId } from "../../shared/dom";
import { t } from "../../shared/i18n";
import { gameAudio } from "../audio/engine";
import type { Game } from "../game";
import { formatTime } from "../progress/progress";
import { revealInscription } from "./notebook";

/** Il testo del pulsante verso il capitolo successivo, se c'è. */
export const nextRoomLabel = ({ room, nextRoom }: Game): string | undefined =>
  nextRoom && (room.copy.next ?? t("completion.next", { name: nextRoom.name }));

export interface CompletionActions {
  /** Si passa al capitolo successivo senza rivedere la tavola. */
  onNextRoom: () => void;
  /** Il riepilogo si è chiuso, con un pulsante o con Esc. */
  onClosed: () => void;
  onReplay: () => void;
}

/** Cosa apre la CTA quando il riepilogo precede la tavola di Sherazade. */
let openStory: (() => void) | undefined;

export function mountCompletion(game: Game, actions: CompletionActions): void {
  const { copy } = game.room;
  const dialog = byId<HTMLDialogElement>("completion-dialog");
  byId("completion-eyebrow").textContent = copy.completionEyebrow;
  byId("completion-title").textContent = copy.completionTitle;
  byId("admire-label").textContent = copy.admire;
  byId("completion-page").hidden = !game.room.page;

  byId("next-room").addEventListener("click", () => {
    dialog.close();
    const story = openStory;
    openStory = undefined;
    (story ?? actions.onNextRoom)();
  });
  byId("close-completion").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", actions.onClosed);
  byId("replay-button").addEventListener("click", () => {
    dialog.close();
    actions.onReplay();
  });
}

/**
 * Con `showStory` la CTA è «Prosegui» e porta alla tavola di Sherazade; senza,
 * porta al capitolo successivo. «Ammira la stanza» chiude il riepilogo e mostra
 * il passaggio in fondo alla stanza, senza aprire la tavola.
 */
export function showCompletion(game: Game, showStory?: () => void): void {
  const { progress } = game;
  revealInscription(game);
  byId("final-score").textContent = String(progress.score);
  byId("final-max").textContent = t("completion.points", { max: progress.maxScore });
  byId("final-attempts").textContent = String(progress.attempts);
  byId("final-hints").textContent = String(progress.hintsUsed);
  byId("final-time").textContent = formatTime(progress.activeMs);

  openStory = showStory;
  const label = showStory ? t("completion.continue") : nextRoomLabel(game);
  const next = byId<HTMLButtonElement>("next-room");
  const close = byId<HTMLButtonElement>("close-completion");
  next.hidden = !label;
  byId("next-room-label").textContent = label ?? "";
  close.className = label ? "text-button" : "primary-button";

  const dialog = byId<HTMLDialogElement>("completion-dialog");
  if (!dialog.open) {
    gameAudio.play("complete");
    dialog.showModal();
  }
  (label ? next : close).focus();
}
