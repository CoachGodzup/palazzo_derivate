/** La mappa del palazzo: i capitoli completati, aperti e chiusi. */
import { byId } from "../../shared/dom";
import { t } from "../../shared/i18n";
import { gameAudio } from "../audio/engine";
import { chapterNumber } from "../campaign/campaign";
import { isRoomOpen } from "../campaign/navigation";
import type { Room } from "../campaign/types";
import { isComplete, type Game } from "../game";
import { isPreview } from "../preview/preview";

export function mountMap(game: Game): void {
  const dialog = byId<HTMLDialogElement>("map-dialog");
  byId("map-button").addEventListener("click", () => {
    byId("map-list").replaceChildren(...game.campaign.sequence.map((room) => mapItem(game, room)));
    gameAudio.play("page");
    if (!dialog.open) dialog.showModal();
    byId("close-map").focus();
  });
  byId("close-map").addEventListener("click", () => dialog.close());
}

/** Simbolo e nota di un capitolo sulla mappa. */
function mapStatus(chapter: { complete: boolean; current: boolean; open: boolean }): {
  symbol: string;
  note: string;
} {
  if (chapter.complete) return { symbol: "★", note: t("map.completed") };
  const note = chapter.open ? "" : t("map.closed");
  if (chapter.current) return { symbol: "●", note };
  return { symbol: chapter.open ? "›" : "🔒", note };
}

function mapItem(game: Game, room: Room): HTMLLIElement {
  const complete = isComplete(game, room);
  const current = room === game.room;
  const open = isRoomOpen(game.campaign, game.journey, room);
  const { symbol, note } = mapStatus({ complete, current, open });

  const mark = document.createElement("span");
  mark.className = "map-mark";
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = symbol;
  const hour = document.createElement("small");
  hour.textContent = note ? `${room.hour} · ${note}` : room.hour;

  const item = document.createElement("li");
  item.className = `map-item${complete ? " is-complete" : ""}${current ? " is-current" : ""}`;
  // In anteprima ogni capitolo si può aprire dalla mappa.
  const entry = (open || isPreview) && !current ? mapLink(room) : mapLabel(current);
  entry.append(mark, `${chapterNumber(room)} · ${room.name}`, hour);
  item.append(entry);
  return item;
}

function mapLink(room: Room): HTMLElement {
  const link = document.createElement("a");
  link.href = `?stanza=${room.slug}`;
  return link;
}

function mapLabel(current: boolean): HTMLElement {
  const label = document.createElement("span");
  label.className = "map-static";
  if (current) label.setAttribute("aria-current", "page");
  return label;
}
