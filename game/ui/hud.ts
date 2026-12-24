/** La barra in alto: punteggio, stelle, lingua, menu e i due «ricomincia». */
import { byId } from "../../shared/dom";
import { LANGS, lang, setLang, t, type Lang } from "../../shared/i18n";
import { gameAudio } from "../audio/engine";
import type { Game } from "../game";
import { askConfirmation } from "./confirm";

export interface HudActions {
  resetRoom: () => void;
  resetAll: () => void;
}

export function mountHud(game: Game, actions: HudActions): void {
  mountLanguage();
  mountMenu();
  byId("reset-button").addEventListener("click", () => {
    gameAudio.play("click");
    if (game.progress.solvedCount === 0) {
      actions.resetRoom();
      return;
    }
    askConfirmation({
      eyebrow: t("confirm.eyebrow"),
      title: t("confirm.title"),
      text: t("confirm.text"),
      ok: t("confirm.ok"),
      action: actions.resetRoom,
    });
  });
  byId("restart-button").addEventListener("click", () => {
    gameAudio.play("click");
    askConfirmation({
      eyebrow: t("confirm.restartEyebrow"),
      title: t("confirm.restartTitle"),
      text: t("confirm.restartText"),
      ok: t("confirm.restartOk"),
      action: actions.resetAll,
    });
  });
}

export function renderHud({ room, progress }: Game): void {
  const { solvedCount: solved, mechanisms } = progress;
  byId("hud-score").textContent = String(progress.score);
  byId("hud-max").textContent = `/ ${progress.maxScore}`;
  byId("hud-stars").replaceChildren(
    ...mechanisms.map((_, index) => {
      const star = document.createElement("span");
      star.className = index < solved ? "star is-lit" : "star";
      return star;
    }),
  );
  byId("room-title").textContent = room.name;
  byId("scene-state").textContent = progress.isComplete
    ? room.copy.completeState
    : t("hud.progress", { solved, total: mechanisms.length });
}

/**
 * I pulsanti IT / EN, nel benvenuto e nel taccuino: la lingua scelta resta
 * salvata e la pagina si ricarica nella nuova lingua, nello stesso capitolo.
 */
function mountLanguage(): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-lang]")) {
    const choice = button.dataset.lang as Lang;
    if (!LANGS.includes(choice)) continue;
    button.setAttribute("aria-pressed", String(choice === lang()));
    button.addEventListener("click", () => setLang(choice));
  }

  // Il pulsante rotondo della barra in alto: mostra la lingua a cui si passa.
  const toggle = byId("lang-button");
  const next = LANGS[(LANGS.indexOf(lang()) + 1) % LANGS.length] ?? lang();
  toggle.textContent = next.toUpperCase();
  toggle.lang = next;
  toggle.addEventListener("click", () => setLang(next));
}

/**
 * Su schermi stretti i comandi secondari (suoni, lingua, ricomincia) stanno in
 * un menu a hamburger: si chiude con un clic fuori, con Esc o dopo una scelta.
 */
function mountMenu(): void {
  const actions = document.querySelector<HTMLElement>(".hud-actions");
  if (!actions) return;
  const toggle = byId("menu-button");
  const setOpen = (open: boolean): void => {
    actions.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  byId("hud-more").addEventListener("click", () => setOpen(false));
  document.addEventListener("click", (event) => {
    if (!actions.contains(event.target as Node)) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}
