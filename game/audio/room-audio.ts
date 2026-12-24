/** Cosa suona in una sala: brano, fondo d'ambiente e clic dei pulsanti. */
import { sessionSettings } from "../config/session";
import type { Game } from "../game";
import { gameAudio } from "./engine";
import { ambientTracks, musicFile, musicFor } from "./tracks";

/** I pulsanti grandi (entra, verifica, prosegui, conferme) e la scelta della tastiera. */
const CLICKING_BUTTONS =
  ".primary-button, .secondary-button, .danger-button, .keyboard-switch button";

/**
 * L'ambiente segue la stanza: un fondo (più l'eventuale strato tematico) finché
 * è spenta, un altro quando è riaccesa. L'audio si sblocca al primo gesto.
 */
export function startRoomAudio(game: Game): void {
  const { room, scene, progress } = game;
  const victory = progress.isComplete ? scene.finale?.music : undefined;
  gameAudio.setTrack(victory ?? musicFor(room.slug, room.theme));
  gameAudio.setAmbientTracks({
    spento: ambientTracks(room, "spento"),
    acceso: ambientTracks(room, "acceso"),
  });
  gameAudio.setAmbient(progress.isComplete ? "acceso" : "spento");
  const unlock = (): void => {
    void gameAudio
      .unlock()
      .then(() => gameAudio.preload())
      .then(() => gameAudio.prefetch(upcomingAudio(game)));
  };
  document.addEventListener("pointerdown", unlock, { capture: true, passive: true });
  document.addEventListener("keydown", unlock, { capture: true });
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const button = target?.closest<HTMLButtonElement>(CLICKING_BUTTONS);
    if (button && !button.disabled) gameAudio.play("click");
  });
  document.addEventListener("visibilitychange", () => {
    gameAudio.setHidden(document.visibilityState === "hidden");
  });
}

/** La sala ricomincia: tornano il brano e il fondo della sala spenta. */
export function restartRoomAudio({ room }: Game): void {
  gameAudio.setAmbient("spento");
  gameAudio.changeTrack(musicFor(room.slug, room.theme));
}

/**
 * I file audio che serviranno dopo questa sala, nell'ordine in cui arrivano: il
 * racconto del passaggio, il duello o il finale, poi la sala successiva.
 */
function upcomingAudio({ campaign, room, scene, nextRoom }: Game): {
  music: string[];
  ambient: string[];
} {
  const duelNext = room === campaign.duelRoom && sessionSettings().duel.enabled;
  const music = [
    musicFile("prologo"),
    duelNext ? musicFile("duello") : undefined,
    scene.finale?.music,
    nextRoom && musicFor(nextRoom.slug, nextRoom.theme),
  ];
  return {
    music: music.filter((url): url is string => !!url),
    ambient: nextRoom
      ? [...ambientTracks(nextRoom, "spento"), ...ambientTracks(nextRoom, "acceso")]
      : [],
  };
}
