/** L'HTML dell'arena, un pezzo per funzione. Chi lo anima sta in `board.ts` e `verdict.ts`. */
import { t } from "../../shared/i18n";
import ladroFigure from "../assets/personaggi/ladro.webp";
import visirFigure from "../assets/personaggi/visir.webp";
import loggiaPlate from "../assets/tavole/torre.jpg";
import { PORTRAITS, speakerName } from "../story/dialogue";
import { BAG_SVG, CORNERS, THIEF_AVATAR, banner } from "./ornaments";

/** Il dialogo dell'arena, già nella pagina ma ancora chiuso. */
export function createArenaDialog(seconds: number): HTMLDialogElement {
  const dialog = document.createElement("dialog");
  dialog.className = "duel";
  // La loggia del Visir: la tavola degli Ingranaggi, velata, dietro i due contendenti.
  dialog.style.setProperty("--duel-plate", `url("${loggiaPlate}")`);
  dialog.setAttribute("aria-label", t("duel.title"));
  dialog.innerHTML = `
    <img class="duel-figure is-vizier" alt="" aria-hidden="true" src="${visirFigure}" />
    <img class="duel-figure is-thief" alt="" aria-hidden="true" src="${ladroFigure}" />
    <div class="duel-card">
      ${head(seconds)}
      ${rope()}
      <section class="duel-play">
        ${tablet()}
        ${answerForm()}
      </section>
      ${verdict()}
      ${skipConfirm()}
    </div>`;
  document.body.append(dialog);
  return dialog;
}

const head = (seconds: number): string => `
  <p class="duel-eyebrow">${t("duel.eyebrow")}</p>
  <header class="duel-head">
    <h2 class="duel-title">${t("duel.title")}</h2>
    <p class="duel-timer" aria-live="off"><span class="duel-sr">${t("duel.time")}</span><b>${seconds}</b></p>
    <button class="text-button duel-skip" type="button">${t("duel.skip")}</button>
  </header>`;

/** La fune con la borsa contesa, fra i ritratti del Visir e del ladro. */
const rope = (): string => `
  <div class="duel-rope" role="meter" aria-label="${t("duel.bag")}" aria-valuemin="-1" aria-valuemax="1">
    <figure class="duel-side is-vizier"><img alt="" src="${PORTRAITS.visir ?? ""}" /><figcaption>${speakerName("visir")}</figcaption></figure>
    <div class="duel-track" aria-hidden="true">
      <span class="duel-cord"></span>
      <span class="duel-ticks"></span>
      <span class="duel-peg is-top"></span><span class="duel-peg is-bottom"></span>
      <span class="duel-knot"></span>
      <span class="duel-bag">${BAG_SVG}</span>
    </div>
    <figure class="duel-side is-thief"><img alt="" src="${THIEF_AVATAR}" /><figcaption>${speakerName("ladro")}</figcaption></figure>
  </div>
  <p class="duel-pulls" aria-hidden="true"><span>${t("duel.pullVizier")}</span><span>${t("duel.pullThief")}</span></p>`;

/** La tavoletta col termine da derivare. */
const tablet = (): string => `
  <div class="duel-tablet">
    ${CORNERS}
    ${banner(t("duel.derive"))}
    <p class="duel-combo" aria-live="polite"></p>
    <p class="duel-countdown" aria-live="assertive"></p>
    <p class="duel-term"><span class="duel-sr">${t("duel.derive")}</span><span class="duel-term-math"></span></p>
    <p class="duel-chain" aria-hidden="true"></p>
    <p class="duel-feedback" aria-live="polite"></p>
  </div>`;

/** Il campo MathLive lo aggiunge `board.ts`, dentro `.duel-answer`. */
const answerForm = (): string => `
  <form class="duel-form">
    <div class="duel-answer-row">
      <label class="duel-answer"><span class="duel-answer-pre">f′(x) =</span></label>
      <button class="primary-button duel-check" type="submit">${t("duel.check")}</button>
    </div>
    <div class="duel-controls">
      <div class="accelerators duel-accelerators" role="group" aria-label="${t("puzzle.shortcuts")}" hidden>
      </div>
      <div class="keyboard-switch duel-switch" role="group" aria-label="${t("puzzle.keyboard")}">
        ${keyboardButton("matematica")}${keyboardButton("dispositivo")}
      </div>
      <button class="text-button duel-pass" type="button">${t("duel.pass")}</button>
    </div>
    <div class="math-pad duel-pad" role="group" aria-label="${t("puzzle.keyboard")}"></div>
  </form>`;

function keyboardButton(mode: "matematica" | "dispositivo"): string {
  const math = mode === "matematica";
  const label = t(math ? "puzzle.keyboardMath" : "puzzle.keyboardSystem");
  const title = t(math ? "puzzle.keyboardMathTitle" : "puzzle.keyboardSystemTitle");
  return `<button type="button" data-mode="${mode}" aria-pressed="${math}" aria-label="${label}" title="${title}"><span class="duel-switch-icon" aria-hidden="true">${math ? "∑" : "Aa"}</span><span class="duel-switch-label" aria-hidden="true">${label}</span></button>`;
}

const stat = (name: string): string =>
  `<p class="duel-stat" data-stat="${name}"><b></b><small></small></p>`;

const verdict = (): string => `
  <section class="duel-result" hidden>
    ${banner("", "duel-result-banner")}
    <div class="duel-verdict" aria-hidden="true">
      <img class="duel-face" alt="" src="" />
      <span class="duel-verdict-bag">${BAG_SVG}</span>
      <span class="duel-seal"></span>
    </div>
    <h3 class="duel-result-title" aria-live="polite"></h3>
    <p class="duel-result-line"></p>
    <div class="duel-stats">
      ${stat("correct")}
      ${stat("streak")}
      ${stat("time")}
    </div>
    <p class="duel-record"></p>
    <div class="duel-buttons duel-result-buttons">
      <button class="text-button duel-secondary" type="button"></button>
      <button class="primary-button duel-primary" type="button"></button>
    </div>
  </section>`;

const skipConfirm = (): string => `
  <section class="duel-confirm" hidden>
    <p>${t("duel.skipConfirm")}</p>
    <div class="duel-buttons">
      <button class="text-button duel-confirm-no" type="button">${t("duel.skipNo")}</button>
      <button class="primary-button duel-confirm-yes" type="button">${t("duel.skipYes")}</button>
    </div>
  </section>`;
