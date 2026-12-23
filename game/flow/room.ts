/** Il gioco dentro una sala: un meccanismo risolto dopo l'altro, fino al passaggio. */
import { quote, t } from "../../shared/i18n";
import { gameAudio } from "../audio/engine";
import { restartRoomAudio } from "../audio/room-audio";
import type { Mechanism } from "../campaign/types";
import { resetDuel } from "../duel/record";
import type { Game } from "../game";
import { showDialogue } from "../story/dialogue";
import { linesFor } from "../story/lines";
import { focusDevice, renderDevices } from "../ui/devices";
import { renderHud } from "../ui/hud";
import { mountPuzzle, type Solved } from "../ui/puzzle";
import { admireRoom, renderStage } from "../ui/stage";
import { showToast } from "../ui/toast";
import { showWelcome } from "../ui/welcome";
import type { AnswerVerifier } from "../verification/verifier";
import type { Passage } from "./passage";

/** I personaggi parlano quando il dialogo dell'enigma si è chiuso e la scena si muove. */
const SPEAK_AFTER_MS = 2000;
const UNLOCK_SOUND_MS = 1200;

export interface RoomFlow {
  reset: () => void;
  /** Solo per l'anteprima: risolve tutto e fa partire il passaggio. */
  completeForPreview: () => void;
}

export function startRoom(game: Game, verifier: AnswerVerifier, passage: Passage): RoomFlow {
  const { campaign, room, progress } = game;
  const puzzle = mountPuzzle(game, verifier, {
    onSolved,
    onClosed(mechanism) {
      renderStage(game);
      if (mechanism) focusDevice(mechanism);
    },
  });

  function render(): void {
    renderDevices(game, puzzle.open);
    renderHud(game);
  }

  function onSolved({ mechanism, score, exitUnlocked }: Solved): void {
    gameAudio.play("solved");
    if (exitUnlocked) window.setTimeout(() => gameAudio.play("unlock"), UNLOCK_SOUND_MS);
    const solved = t("puzzle.solvedToast", { name: quote(mechanism.name), score });
    showToast(exitUnlocked ? `${solved} ${room.copy.exitUnlocked}` : solved, "✓", true);
    render();
    if (progress.isComplete) passage.start();
    else speakAfterSolve(game, mechanism);
  }

  render();
  renderStage(game);

  return {
    reset() {
      progress.reset();
      passage.cancel();
      puzzle.dismiss();
      render();
      renderStage(game);
      admireRoom(false);
      restartRoomAudio(game);
      showToast(room.copy.resetToast, "↻");
      showWelcome(game, true);
    },

    completeForPreview() {
      if (game.inLoggia) {
        passage.leaveLoggia();
        return;
      }
      // Azzerato il duello, il passaggio porta di nuovo alla loggia.
      if (room === campaign.duelRoom) resetDuel();
      // Già completa (anche da una partita precedente): si rivede il passaggio.
      if (progress.isComplete) {
        passage.play();
        return;
      }
      for (const mechanism of progress.mechanisms) {
        progress.start(mechanism);
        progress.recordAttempt(mechanism, "correct");
      }
      gameAudio.play("solved");
      render();
      renderStage(game);
      passage.start();
    },
  };
}

/**
 * Dopo un meccanismo riattivato i personaggi possono parlare: le battute legate
 * a quel meccanismo (`solved:<id>`) e quelle legate a quanti sono accesi
 * (`progress:<n>`). A sala completa parla invece il dialogo del passaggio.
 */
function speakAfterSolve({ room, progress }: Game, mechanism: Mechanism): void {
  const lines = [
    ...linesFor(room, `progress:${progress.solvedCount}`),
    ...linesFor(room, `solved:${mechanism.id}`),
  ];
  if (lines.length === 0) return;
  const speak = (): void => {
    if (progress.isComplete) return;
    // Se nel frattempo si è aperta un'altra finestra, si aspetta che si chiuda.
    if (document.querySelector("dialog[open]")) window.setTimeout(speak, 500);
    else showDialogue({ lines, label: t("dialogue.room") });
  };
  window.setTimeout(speak, SPEAK_AFTER_MS);
}
