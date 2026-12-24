/**
 * Pannello di debug del duello del bazar, solo in anteprima (`?anteprima`):
 * mostra l'esito salvato e le impostazioni di sessione, le cambia come farà il
 * pannello docente, azzera l'esito, ne forza uno (per provare il finale) e
 * apre il duello. Strumento di revisione: testi solo in italiano, come la
 * barra dell'anteprima.
 */
import { DUEL_LEVELS, DUEL_SECONDS, type DuelLevel } from "../../fighter/duel";
import { query } from "../../shared/dom";
import { clearSession, saveSession, sessionSettings } from "../config/session";
import { openDuel } from "./duel";
import { duelRecord, forceDuelOutcome, resetDuel, sealWon } from "./record";

const LEVEL_HINT: Record<DuelLevel, string> = {
  facile: "3 giuste, anche sparse",
  normale: "4 di fila o 5 sparse",
  difficile: "5 di fila o 7 sparse",
};

function render(panel: HTMLElement): void {
  const record = duelRecord();
  const session = sessionSettings();
  const tuning = DUEL_LEVELS[session.duel.level];
  panel.innerHTML = `
    <header class="duel-debug-head">
      <strong>Debug del duello</strong>
      <button type="button" class="preview-button" data-action="close" aria-label="Chiudi il pannello">✕</button>
    </header>
    <dl class="duel-debug-state">
      <dt>Esito salvato</dt>
      <dd>${record ? `${record.migliore} · ${record.tentativi} tentativi` : "nessuno (il duello partirà dopo la Galleria degli Specchi)"}</dd>
      <dt>Sigillo nel finale</dt>
      <dd>${sealWon() ? "sì, col bottino" : "no, a mani vuote"}</dd>
      <dt>Taratura</dt>
      <dd>tirata ${tuning.pull} × combo · Visir ${tuning.vizierTotal} in tutto (${LEVEL_HINT[session.duel.level]})</dd>
    </dl>
    <fieldset class="duel-debug-session">
      <legend>Sessione (come dal pannello docente)</legend>
      <label><input type="checkbox" name="enabled" ${session.duel.enabled ? "checked" : ""} /> Duello acceso</label>
      <label>Bonus
        <select name="level">${Object.keys(DUEL_LEVELS)
          .map(
            (level) =>
              `<option ${level === session.duel.level ? "selected" : ""}>${level}</option>`,
          )
          .join("")}</select>
      </label>
      <label>Durata
        <select name="seconds">${DUEL_SECONDS.map(
          (s) =>
            `<option value="${s}" ${s === session.duel.seconds ? "selected" : ""}>${s} s</option>`,
        ).join("")}</select>
      </label>
      <button type="button" class="preview-button" data-action="default-session">Sessione predefinita</button>
    </fieldset>
    <div class="duel-debug-actions">
      <button type="button" class="preview-button" data-action="reset">↺ Azzera esito</button>
      <button type="button" class="preview-button" data-action="vinto">Forza vittoria</button>
      <button type="button" class="preview-button" data-action="perso">Forza sconfitta</button>
      <button type="button" class="preview-button" data-action="saltato">Forza salto</button>
      <button type="button" class="preview-button" data-action="open">Apri il duello</button>
    </div>`;
}

/** Il pulsante «Duello» della barra di anteprima, con il suo pannello. */
export function duelDebugTool(): HTMLButtonElement {
  const panel = document.createElement("section");
  panel.className = "duel-debug";
  panel.setAttribute("aria-label", "Debug del duello");
  panel.hidden = true;
  document.body.append(panel);

  const save = (): void => {
    const form = (name: string) =>
      query<HTMLInputElement & HTMLSelectElement>(panel, `[name="${name}"]`);
    const settings = sessionSettings();
    settings.duel.enabled = form("enabled").checked;
    settings.duel.level = form("level").value as DuelLevel;
    settings.duel.seconds = Number(form("seconds").value);
    saveSession(settings);
    render(panel);
  };

  panel.addEventListener("change", save);
  panel.addEventListener("click", (event) => {
    const action = (event.target as HTMLElement).closest<HTMLElement>("[data-action]")?.dataset
      .action;
    if (!action) return;
    if (action === "close") panel.hidden = true;
    else if (action === "default-session") clearSession();
    else if (action === "reset") resetDuel();
    else if (action === "vinto" || action === "perso" || action === "saltato") {
      forceDuelOutcome(action);
    } else if (action === "open") {
      panel.hidden = true;
      openDuel({ onDone: () => undefined });
      return;
    }
    if (action !== "close") render(panel);
  });

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "preview-button";
  toggle.textContent = "Duello";
  toggle.title = "Debug del duello del bazar";
  toggle.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    if (!panel.hidden) render(panel);
  });
  return toggle;
}
