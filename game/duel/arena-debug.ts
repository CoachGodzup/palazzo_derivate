/**
 * La striscia «Debug» dell'arena, solo in anteprima: mostra la taratura in uso e
 * simula risposte e fine del tempo. Testi solo in italiano, come `duel-debug.ts`.
 */
import type { Duel, DuelSettings } from "../../fighter/duel";
import { query } from "../../shared/dom";
import { t } from "../../shared/i18n";

export interface DebugEvents {
  onAnswer: (correct: boolean) => void;
  onTimeUp: () => void;
}

/** Restituisce la funzione che aggiorna i numeri. */
export function mountArenaDebug(
  dialog: HTMLDialogElement,
  { level, seconds }: DuelSettings,
  events: DebugEvents,
): (duel: Duel) => void {
  const strip = document.createElement("details");
  strip.className = "duel-debug-strip";
  strip.innerHTML = `
    <summary>${t("duel.debug")}</summary>
    <code class="duel-debug-live"></code>
    <button type="button" class="preview-button" data-debug="giusta">✓ Giusta</button>
    <button type="button" class="preview-button" data-debug="sbagliata">✗ Sbagliata</button>
    <button type="button" class="preview-button" data-debug="tempo">⏱ Fine tempo</button>`;
  dialog.append(strip);

  strip.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>("[data-debug]");
    if (!button) return;
    if (button.dataset.debug === "tempo") events.onTimeUp();
    else events.onAnswer(button.dataset.debug === "giusta");
  });

  const live = query(strip, ".duel-debug-live");
  return ({ bag, thief, tuning, vizierPerSecond }) => {
    live.textContent =
      `borsa ${bag.toFixed(2)} · combo ${thief.combo} · ` +
      `tirata ${tuning.pull} · Visir ${vizierPerSecond.toFixed(3)}/s · ` +
      `${level}, ${seconds} s · ${thief.exercise.expression} → ${thief.exercise.derivative}`;
  };
}
