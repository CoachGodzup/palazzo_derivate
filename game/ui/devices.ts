/** I pulsanti dei meccanismi sotto la scena; se sono molti, su mobile, un carosello. */
import { byId, query } from "../../shared/dom";
import { numberWord, t } from "../../shared/i18n";
import { gameAudio } from "../audio/engine";
import type { Mechanism } from "../campaign/types";
import type { Game } from "../game";

/** Oltre questo numero, su mobile, i pulsanti diventano un carosello. */
const MAX_IN_ROW = 4;

type OpenPuzzle = (mechanism: Mechanism) => void;

export function renderDevices(game: Game, open: OpenPuzzle): void {
  const { mechanisms } = game.progress;
  byId("device-track").replaceChildren(
    ...mechanisms.map((mechanism) => deviceButton(game, mechanism, open)),
  );
  byId("device-row").classList.toggle("is-carousel", mechanisms.length > MAX_IN_ROW);
  updateArrows();
}

/** Riporta il fuoco sul pulsante di un meccanismo, dopo aver chiuso il suo enigma. */
export function focusDevice(mechanism: Mechanism): void {
  document.querySelector<HTMLButtonElement>(`[data-mechanism-id="${mechanism.id}"]`)?.focus();
}

export function mountCarousel({ progress }: Game): void {
  const row = byId("device-row");
  const track = byId("device-track");
  const step = (direction: number): void => {
    gameAudio.play("click");
    track.scrollBy({ left: direction * track.clientWidth, behavior: "smooth" });
  };
  query(row, ".is-prev").addEventListener("click", () => step(-1));
  query(row, ".is-next").addEventListener("click", () => step(1));
  track.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);
  // All'ingresso il carosello mostra il primo meccanismo ancora da riattivare.
  const first = progress.mechanisms.findIndex(
    (mechanism) => !progress.of(mechanism).solved && !progress.isLocked(mechanism),
  );
  const card = track.children[Math.max(0, first)] as HTMLElement | undefined;
  if (card && first > 0) track.scrollLeft = card.offsetLeft - track.offsetLeft;
  updateArrows();
}

/** Frecce del carosello: visibili solo se c'è da scorrere, spente ai due capi. */
function updateArrows(): void {
  const row = byId("device-row");
  const track = byId("device-track");
  const scrollable = track.scrollWidth > track.clientWidth + 1;
  const previous = query<HTMLButtonElement>(row, ".is-prev");
  const next = query<HTMLButtonElement>(row, ".is-next");
  previous.hidden = !scrollable;
  next.hidden = !scrollable;
  previous.disabled = track.scrollLeft <= 1;
  next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
}

/** Stato di un meccanismo in parole: per esteso (etichetta) e in breve (sul pulsante). */
function deviceText({ progress }: Game, mechanism: Mechanism): { label: string; status: string } {
  const { solved, score } = progress.of(mechanism);
  if (solved) {
    return { label: t("device.solvedLabel", { score }), status: t("device.solved", { score }) };
  }
  if (progress.isLocked(mechanism)) {
    const count = numberWord(progress.mechanisms.length - 1);
    return { label: t("device.lockedLabel", { count }), status: t("device.locked", { count }) };
  }
  return { label: t("device.todoLabel"), status: t("device.off", { rule: mechanism.rule }) };
}

function deviceButton(game: Game, mechanism: Mechanism, open: OpenPuzzle): HTMLButtonElement {
  const { solved } = game.progress.of(mechanism);
  const locked = game.progress.isLocked(mechanism);
  const text = deviceText(game, mechanism);
  const button = document.createElement("button");
  button.type = "button";
  button.className = `device${solved ? " is-solved" : ""}${locked ? " is-locked" : ""}`;
  button.disabled = locked;
  button.dataset.kind = mechanism.kind;
  button.dataset.mechanismId = mechanism.id;
  button.setAttribute("aria-label", `${mechanism.name}. ${text.label}.`);
  button.addEventListener("click", () => open(mechanism));

  const icon = document.createElement("span");
  icon.className = "device-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = game.scene.icons[mechanism.kind] ?? "";

  const name = document.createElement("span");
  name.className = "device-name";
  name.textContent = mechanism.name;

  const status = document.createElement("span");
  status.className = "device-status";
  status.textContent = text.status;

  button.append(icon, name, status);
  return button;
}
