/** Il benvenuto all'ingresso di una sala: chi parla, cosa succede, come si gioca. */
import { byId } from "../../shared/dom";
import { quote } from "../../shared/i18n";
import { gameAudio } from "../audio/engine";
import type { RoomLine } from "../campaign/types";
import type { Game } from "../game";
import { PORTRAITS, portrait, speakerName } from "../story/dialogue";
import { linesFor } from "../story/lines";

const enteredKey = ({ room }: Game): string => `palazzo-derivate:gioco-entered:${room.slug}`;

export function mountWelcome(game: Game): void {
  const { copy } = game.room;
  byId("welcome-eyebrow").textContent = copy.eyebrow;
  byId("welcome-title").textContent = copy.welcomeTitle;
  byId("enter-label").textContent = copy.enter;
  byId<HTMLImageElement>("tale-portrait").src = PORTRAITS.racconto ?? "";

  // I tre passi e la nota «nessun game over» servono solo alla prima sala.
  const pastFirst = game.campaign.sequence.indexOf(game.room) > 0;
  byId("tutorial-steps").hidden = pastFirst;
  byId("welcome-footnote").hidden = pastFirst;

  const lines = linesFor(game.room, "welcome").map(speechBubble);
  byId("welcome-lines").replaceChildren(...lines);
  byId("welcome-lines").hidden = lines.length === 0;

  byId("enter-button").addEventListener("click", () => {
    sessionStorage.setItem(enteredKey(game), "1");
    byId<HTMLDialogElement>("welcome-dialog").close();
    gameAudio.play("page");
  });
}

/** Il benvenuto si vede una volta per visita, a meno di `force`. */
export function showWelcome(game: Game, force = false): void {
  if (!force && sessionStorage.getItem(enteredKey(game)) === "1") return;
  sessionStorage.removeItem(enteredKey(game));
  const dialog = byId<HTMLDialogElement>("welcome-dialog");
  if (!dialog.open) dialog.showModal();
  byId("enter-button").focus();
}

function speechBubble(line: RoomLine): HTMLElement {
  const said = document.createElement("blockquote");
  said.textContent = line.who === "racconto" ? line.text : quote(line.text);
  const who = document.createElement("figcaption");
  who.textContent = speakerName(line.who);
  const figure = document.createElement("figure");
  figure.className = "speech";
  figure.dataset.who = line.who;
  figure.append(portrait(line.who), said, who);
  return figure;
}
