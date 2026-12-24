/** La partita aperta in questa pagina: ogni sala è una pagina, scelta con `?stanza=`. */
import campaignData from "../content/campaign.json";
import { DUEL_AFTER } from "../fighter/themes";
import { localizeCampaign } from "../shared/i18n";
import { createCampaign, type Campaign } from "./campaign/campaign";
import { LOGGIA, roomAfter, selectRoom, type Journey } from "./campaign/navigation";
import type { CampaignData, Room } from "./campaign/types";
import { DEMO_ENDS_AFTER_DUEL } from "./config/demo";
import { duelDue, sealWon } from "./duel/record";
import { RoomProgress } from "./progress/room-progress";
import { createLocalStore } from "./progress/store";
import { sceneFor } from "./rooms";
import type { SceneDefinition } from "./scene/scene";

export interface Game {
  campaign: Campaign;
  journey: Journey;
  room: Room;
  scene: SceneDefinition;
  progress: RoomProgress;
  nextRoom: Room | undefined;
  /** Vero nella loggia del Visir, che usa la sala del duello come sfondo. */
  inLoggia: boolean;
}

export function createGame(): Game {
  const slug = new URLSearchParams(window.location.search).get("stanza");
  const campaign = createCampaign(localizeCampaign(campaignData as CampaignData), {
    duelAfter: DUEL_AFTER,
    endsAfterDuel: DEMO_ENDS_AFTER_DUEL,
  });
  const store = createLocalStore(campaign.version);
  const journey: Journey = {
    isComplete: (target) => new RoomProgress(target, store).isComplete,
    sealWon,
    duelDue,
  };
  const room = selectRoom(campaign, journey, slug);
  return {
    campaign,
    journey,
    room,
    scene: sceneFor(room),
    progress: new RoomProgress(room, store),
    nextRoom: roomAfter(campaign, room),
    inLoggia: slug === LOGGIA,
  };
}

/** Per la sala aperta vale la partita in corso, anche se `localStorage` non c'è. */
export const isComplete = (game: Game, room: Room): boolean =>
  room === game.room ? game.progress.isComplete : game.journey.isComplete(room);
