// Lo stile va caricato prima di MathLive: dichiara i font matematici
// (`--ML__static-fonts`), che MathLive altrimenti cerca in una cartella che
// Vite non serve.
import "./styles/index.css";
import "mathlive";
import { applyStaticTranslations } from "../shared/i18n";
import { startRoomAudio } from "./audio/room-audio";
import { LOGGIA, resumesInLoggia } from "./campaign/navigation";
import { duelRequested, openDuel } from "./duel/duel";
import { duelDebugTool } from "./duel/duel-debug";
import { createPassage, type Passage } from "./flow/passage";
import { startRoom } from "./flow/room";
import { goToRoom, resetEverything } from "./flow/travel";
import { createGame, type Game } from "./game";
import { palaceApi } from "./network/client";
import { initPreview, isPreview } from "./preview/preview";
import { prologueRequested, showPrologue } from "./story/prologue";
import { mountAudioControls } from "./ui/audio-controls";
import { mountCompletion } from "./ui/completion";
import { mountConfirmation } from "./ui/confirm";
import { mountCarousel } from "./ui/devices";
import { mountHud } from "./ui/hud";
import { mountMap } from "./ui/map";
import { mountNotebook } from "./ui/notebook";
import { admireRoom, mountStage } from "./ui/stage";
import { mountWelcome, showWelcome } from "./ui/welcome";
import { createVerifier } from "./verification/verifier";

function start(): void {
  applyStaticTranslations();
  const game = createGame();
  const verifier = createVerifier(palaceApi);
  const passage = createPassage(game);
  document.title = `${game.campaign.title} · ${game.room.name}`;

  mountStage(game, passage.replay);
  const room = startRoom(game, verifier, passage);
  mountCarousel(game);
  mountHud(game, { resetRoom: room.reset, resetAll: resetEverything });
  mountConfirmation();
  mountWelcome(game);
  mountNotebook(game, verifier);
  mountMap(game);
  mountCompletion(game, {
    onNextRoom: () => {
      if (game.nextRoom) goToRoom(game.nextRoom.slug);
    },
    onClosed: () => admireRoom(game.progress.isComplete),
    onReplay: room.reset,
  });
  startRoomAudio(game);
  mountAudioControls();

  openFirstPage(game, passage);
  initPreview(
    previewRooms(game),
    game.inLoggia ? LOGGIA : game.room.slug,
    room.completeForPreview,
    isPreview ? [duelDebugTool()] : [],
  );
}

/** Il prologo e l'arrivo precedono il benvenuto alla prima entrata nella corte. */
function openFirstPage(game: Game, passage: Passage): void {
  const { campaign, journey, room } = game;
  const chosen = new URLSearchParams(window.location.search).has("stanza");
  if (game.inLoggia) passage.enterLoggia();
  else if (!chosen && resumesInLoggia(campaign, journey, room)) goToRoom(LOGGIA);
  else if (prologueRequested(room === campaign.sequence[0])) {
    showPrologue(() => showWelcome(game, true));
  } else if (duelRequested()) openDuel({ onDone: () => showWelcome(game) });
  else showWelcome(game);
}

/** I capitoli della barra di anteprima, con la loggia dopo la sala del duello. */
function previewRooms({ campaign }: Game): { slug: string; number: number; name: string }[] {
  return campaign.rooms.flatMap((room) =>
    room === campaign.duelRoom
      ? [room, { slug: LOGGIA, number: room.number, name: "La loggia del Visir (duello)" }]
      : [room],
  );
}

start();
