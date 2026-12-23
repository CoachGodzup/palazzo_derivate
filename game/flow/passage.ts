/**
 * Dalla sala completata alla successiva: attesa, dialogo, riepilogo, tavola di
 * Sherazade e, dopo la sala del duello, la loggia del Visir.
 */
import { gameAudio } from "../audio/engine";
import { afterLoggia, afterPassage } from "../campaign/navigation";
import { sessionSettings } from "../config/session";
import { openDuel } from "../duel/duel";
import { sealWon } from "../duel/record";
import type { Game } from "../game";
import { markRoundCompleted } from "../progress/rounds";
import { linesFor } from "../story/lines";
import { showPassage, showPassageStory, type PassageRoom } from "../story/prologue";
import { showCompletion } from "../ui/completion";
import { admireAfterFlip } from "../ui/stage";
import { restartGame, travelTo } from "./travel";

/** Il lampo di luce parte alla chiusura del dialogo dell'enigma. */
const LIGHTS_ON_MS = 1500;
/** Il riepilogo compare dopo che la scena ha iniziato ad animarsi. */
const PASSAGE_MS = 3200;

export interface Passage {
  /** La sala si è appena completata: musica, luci e poi il passaggio. */
  start: () => void;
  cancel: () => void;
  /** Il passaggio completo: dialogo della sala, riepilogo e tavola. */
  play: () => void;
  /** Dal pulsante in fondo alla sala: solo la tavola, o tutto il finale nella Camera. */
  replay: () => void;
  enterLoggia: () => void;
  leaveLoggia: () => void;
}

export function createPassage(game: Game): Passage {
  const { campaign, journey, room, scene } = game;
  let timer: number | undefined;

  const leave = (): void => travelTo(afterPassage(campaign, journey, room));
  const leaveLoggia = (): void => travelTo(afterLoggia(campaign, journey));

  const passageRoom = (): PassageRoom => ({
    slug: room.slug,
    number: room.number,
    outro: room.outro,
    dialogue: linesFor(room, "complete"),
  });

  const cancel = (): void => {
    window.clearTimeout(timer);
    timer = undefined;
  };

  const play = (): void => {
    cancel();
    showPassage(
      // L'alba col bottino solo se il ladro ha vinto il sigillo del Visir nel
      // duello; col duello spento dal docente l'alba è a mani vuote.
      { ...passageRoom(), treasure: sealWon(), restart: restartGame },
      leave,
      (showStory) => showCompletion(game, showStory),
    );
  };

  return {
    start() {
      window.setTimeout(() => gameAudio.setAmbient("acceso"), LIGHTS_ON_MS);
      const { finale } = scene;
      if (!finale) {
        timer = window.setTimeout(play, PASSAGE_MS);
        return;
      }
      // Una sala con un finale lungo (la Camera) cambia brano e fa aspettare il
      // passaggio; «Ascolta il finale» compare quando la clessidra si è girata.
      if (finale.music) {
        window.setTimeout(() => gameAudio.changeTrack(finale.music, finale.musicAt), LIGHTS_ON_MS);
      }
      markRoundCompleted();
      admireAfterFlip(game);
      timer = window.setTimeout(play, LIGHTS_ON_MS + finale.passageAt);
    },
    cancel,
    play,
    replay() {
      if (scene.finale) play();
      else showPassageStory(passageRoom(), leave);
    },
    /**
     * Nella loggia il Visir sfida il ladro; finita la chiusa si prosegue. Col
     * duello spento dal docente la loggia si attraversa.
     */
    enterLoggia() {
      if (sessionSettings().duel.enabled) openDuel({ onDone: leaveLoggia });
      else leaveLoggia();
    },
    leaveLoggia,
  };
}
