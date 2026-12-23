/** La scena della sala: cosa è acceso, come sta nello spazio fra barra e pulsanti. */
import { byId } from "../../shared/dom";
import { quote, t } from "../../shared/i18n";
import { gameAudio } from "../audio/engine";
import type { Game } from "../game";
import { frameScene, mountScene } from "../scene/scene";
import { nextRoomLabel } from "./completion";
import { renderInscription } from "./notebook";

export function mountStage(game: Game, onPassage: () => void): void {
  const { room, scene } = game;
  document.documentElement.dataset.theme = room.theme;
  byId("room-stage").dataset.scene = room.scene;
  byId("room-intro").textContent = quote(room.intro);
  mountScene(byId("scene"), scene);
  const frame = (): void => {
    const row = byId("device-row");
    const hud = byId("hud");
    frameScene(byId("scene"), scene, {
      top: hud.offsetTop + hud.offsetHeight,
      bottom: byId("room-stage").clientHeight - row.offsetTop,
    });
  };
  const observer = new ResizeObserver(frame);
  for (const id of ["room-stage", "hud", "device-row"]) observer.observe(byId(id));
  mountPassageButton(game, onPassage);
}

/**
 * Mentre si ammira la sala completata, in basso resta il passaggio: riapre il
 * racconto e poi porta al capitolo successivo. Nella Camera del Tempo riapre
 * tutto il finale e c'è sempre, anche dopo aver ricaricato la pagina.
 */
function mountPassageButton(game: Game, onPassage: () => void): void {
  const isFinale = Boolean(game.scene.finale);
  byId("room-next-label").textContent = isFinale
    ? t("completion.finale")
    : (nextRoomLabel(game) ?? t("completion.review"));
  if (isFinale && game.progress.isComplete) admireRoom(true);
  byId("room-next-button").addEventListener("click", () => {
    gameAudio.play("click");
    onPassage();
  });
}

/** Con la sala da ammirare compare il pulsante del passaggio. */
export function admireRoom(on: boolean): void {
  byId("room-stage").classList.toggle("is-admiring", on);
}

/**
 * Accende nella scena i meccanismi risolti. È separata dai pulsanti perché la
 * reazione deve partire quando il dialogo dell'enigma si è chiuso e si vede.
 */
export function renderStage(game: Game): void {
  const { progress } = game;
  for (const mechanism of progress.mechanisms) {
    byId("scene")
      .querySelector(`.layer[data-kind="${mechanism.kind}"]`)
      ?.classList.toggle("is-on", progress.of(mechanism).solved);
  }
  const stage = byId("room-stage");
  stage.dataset.phase = String(progress.phase);
  // Le fasi raggiunte, per i selettori «dalla fase N in poi» di `time.css`.
  stage.dataset.phases = Array.from({ length: progress.phase }, (_, i) => i + 1).join(" ");
  stage.classList.toggle("is-complete", progress.isComplete);
  renderInscription(game);
}

/**
 * Mostra «Ascolta il finale» 0,6 s dopo la fine della rotazione della clessidra
 * (`tm-flip` in `rooms/time.css`). Senza animazione (movimento ridotto) l'evento
 * non arriva: il pulsante compare comunque dopo 4 s.
 */
export function admireAfterFlip({ progress }: Game): void {
  const stage = byId("room-stage");
  let shown = false;
  const show = (): void => {
    if (shown) return;
    shown = true;
    stage.removeEventListener("animationend", onEnd);
    window.setTimeout(() => {
      if (progress.isComplete) admireRoom(true);
    }, 600);
  };
  const onEnd = (event: AnimationEvent): void => {
    if (event.animationName === "tm-flip") show();
  };
  stage.addEventListener("animationend", onEnd);
  window.setTimeout(show, 4000);
}
