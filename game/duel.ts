/**
 * Il duello del bazar (`docs/design/duello-del-bazar.md`): dopo la Sala degli
 * Ingranaggi il Visir sfida il ladro a trenta secondi di derivate, col motore
 * di Derivator. In palio la borsa del ladro e il sigillo del Visir; l'esito migliore
 * decide il finale (col bottino o a mani vuote).
 *
 * Intro e chiusa sono dialoghi a tutto schermo (`showDialogue`); in mezzo
 * l'arena, con la borsa contesa, il termine da derivare e la risposta. Il
 * duello non blocca mai: si può saltare (vale come sconfitta) e riprovare.
 */
import "./duel.css";
import { convertLatexToMarkup, type MathfieldElement } from "mathlive";
import {
  Duel,
  bestOutcome,
  type DuelEvent,
  type DuelOutcome,
  type DuelSettings,
} from "../fighter/duel";
import { DUEL_AFTER, duelThemes, themesSeen } from "../fighter/themes";
import type { Theme } from "../fighter/config";
import { gameAudio, musicFile } from "./audio";
import { storyTheme } from "./book";
import { isPreview } from "./preview";
import { sessionSettings } from "./session";
import { PORTRAITS, showDialogue, speakerName, type DialogueLine } from "./dialogue";
import { catalogValue, t } from "./i18n";
import { mountKeyboard } from "./keyboard";
import { verifyDerivative } from "./verify";
import loggiaPlate from "./assets/tavole/torre.jpg";
import ladroFigure from "./assets/personaggi/ladro.webp";
import visirFigure from "./assets/personaggi/visir.webp";

/** Sta sotto il prefisso `palazzo-derivate:gioco`: «Ricomincia» lo cancella. */
export const DUEL_KEY = "palazzo-derivate:gioco-duello";

export interface DuelRecord {
  /** Il risultato migliore fra i tentativi. */
  migliore: DuelOutcome;
  tentativi: number;
  ultimo: string;
}

export function duelRecord(): DuelRecord | null {
  try {
    const saved = JSON.parse(localStorage.getItem(DUEL_KEY) ?? "null") as DuelRecord | null;
    return saved && typeof saved.migliore === "string" ? saved : null;
  } catch {
    return null;
  }
}

/** Azzera l'esito del duello: dopo la Sala degli Ingranaggi il Visir sfiderà di nuovo il ladro. */
export function resetDuel(): void {
  try {
    localStorage.removeItem(DUEL_KEY);
  } catch {
    // Niente da cancellare.
  }
}

/** Scrive un esito senza giocare: serve all'anteprima per provare il finale. */
export function forceDuelOutcome(outcome: DuelOutcome): void {
  resetDuel();
  saveOutcome(outcome);
}

/** Vero se il ladro ha il sigillo del Visir: decide il bottino nel finale. */
export const sealWon = (): boolean =>
  sessionSettings().duel.enabled && duelRecord()?.migliore === "vinto";

function saveOutcome(outcome: DuelOutcome): DuelOutcome {
  const previous = duelRecord();
  const record: DuelRecord = {
    migliore: bestOutcome(previous?.migliore ?? null, outcome),
    tentativi: (previous?.tentativi ?? 0) + (outcome === "saltato" ? 0 : 1),
    ultimo: new Date().toISOString(),
  };
  try {
    localStorage.setItem(DUEL_KEY, JSON.stringify(record));
  } catch {
    // Senza localStorage l'esito vale solo per questa partita.
  }
  return record.migliore;
}

/** Il duello parte dopo questo capitolo, se non è già stato giocato. */
export const duelDue = (chapterId: string): boolean =>
  sessionSettings().duel.enabled && chapterId === DUEL_AFTER && duelRecord() === null;

/** `?duello` apre il duello subito, per provarlo. */
export const duelRequested = (): boolean =>
  new URLSearchParams(window.location.search).has("duello");

/** Le battute, con la durata scelta dal docente scritta in lettere. */
function lines(key: "intro" | "won" | "lost" | "skipped", seconds: number): DialogueLine[] {
  const word =
    catalogValue<Record<string, string>>("duel.secondsWords")[seconds] ?? String(seconds);
  const capital = word.charAt(0).toUpperCase() + word.slice(1);
  return catalogValue<DialogueLine[]>(`duel.lines.${key}`).map((line) => ({
    ...line,
    text: line.text.replaceAll("{Secondi}", capital).replaceAll("{secondi}", word),
  }));
}

const LINES_FOR: Record<DuelOutcome, "won" | "lost" | "skipped"> = {
  vinto: "won",
  perso: "lost",
  saltato: "skipped",
};

/** Da dove parte il tema del racconto nel duello (i passaggi partono da punti diversi). */
const STORY_FROM = 95;

export interface DuelOptions {
  /** Chiamata alla fine della chiusa, qualunque sia l'esito. */
  onDone: () => void;
}

/** Apre il duello con le impostazioni della sessione (bonus, durata, temi). */
export function openDuel({ onDone }: DuelOptions): void {
  const session = sessionSettings();
  const themes = duelThemes(themesSeen(DUEL_AFTER), session.themes);
  // Nel racconto suona il tema dei passaggi; nell'arena il brano del duello.
  const story = storyTheme(STORY_FROM);
  story.start();
  showDialogue({
    lines: lines("intro", session.duel.seconds),
    label: t("duel.title"),
    finalLabel: t("duel.accept"),
    variant: "book",
    onDone: () => {
      void story.stop();
      openArena(themes, session.duel, onDone);
    },
  });
}

/** La borsa contesa: un sacchetto di cuoio chiuso da un cordino, visto di fronte. */
const BAG_SVG = `<svg viewBox="0 0 64 64" width="56" height="56">
  <path d="M22 18 Q32 24 42 18 L40 26 Q56 34 54 50 Q52 60 32 60 Q12 60 10 50 Q8 34 24 26 Z"
    fill="#b0703a" stroke="#4a2a14" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M24 26 Q32 30 40 26" fill="none" stroke="#e8b84a" stroke-width="3" stroke-linecap="round"/>
  <path d="M22 18 Q26 10 32 14 Q38 10 42 18" fill="#c98547" stroke="#4a2a14" stroke-width="2.5"/>
  <circle cx="32" cy="44" r="5" fill="#e8b84a" stroke="#4a2a14" stroke-width="2"/>
</svg>`;

/** Un termine con segno meno va fra parentesi dopo un «+». */
const chainLatex = (latex: string): string =>
  latex.trim().startsWith("-") ? `\\left(${latex}\\right)` : latex;

function openArena(themes: readonly Theme[], settings: DuelSettings, onDone: () => void): void {
  const roomTrack = gameAudio.currentTrack();
  const dialog = document.createElement("dialog");
  dialog.className = "duel";
  // La loggia del Visir: la tavola degli Ingranaggi, velata, dietro i due contendenti.
  dialog.style.setProperty("--duel-plate", `url("${loggiaPlate}")`);
  dialog.setAttribute("aria-label", t("duel.title"));
  dialog.innerHTML = `
    <img class="duel-figure is-vizier" alt="" aria-hidden="true" src="${visirFigure}" />
    <img class="duel-figure is-thief" alt="" aria-hidden="true" src="${ladroFigure}" />
    <div class="duel-card">
      <p class="duel-eyebrow">${t("duel.eyebrow")}</p>
    <header class="duel-head">
      <h2 class="duel-title">${t("duel.title")}</h2>
      <p class="duel-timer" aria-live="off"><span class="duel-sr">${t("duel.time")}</span><b>${settings.seconds}</b></p>
      <button class="text-button duel-skip" type="button">${t("duel.skip")}</button>
    </header>
    <div class="duel-rope" role="meter" aria-label="${t("duel.bag")}" aria-valuemin="-1" aria-valuemax="1">
      <figure class="duel-side is-vizier"><img alt="" src="${PORTRAITS.visir ?? ""}" /><figcaption>${speakerName("visir")}</figcaption></figure>
      <div class="duel-track"><span class="duel-mid" aria-hidden="true"></span><span class="duel-bag" aria-hidden="true">${BAG_SVG}</span></div>
      <figure class="duel-side is-thief"><img alt="" src="${PORTRAITS.ladro ?? ""}" /><figcaption>${speakerName("ladro")}</figcaption></figure>
    </div>
    <section class="duel-play">
      <p class="duel-combo" aria-live="polite"></p>
      <p class="duel-term"><span class="duel-term-label">${t("duel.derive")}</span> <span class="duel-term-math"></span></p>
      <p class="duel-chain" aria-hidden="true"></p>
      <form class="duel-form">
        <div class="duel-form-head">
          <div class="keyboard-switch" role="group" aria-label="${t("puzzle.keyboard")}">
            <button type="button" data-mode="matematica" aria-pressed="true" title="${t("puzzle.keyboardMathTitle")}">${t("puzzle.keyboardMath")}</button>
            <button type="button" data-mode="dispositivo" aria-pressed="false" title="${t("puzzle.keyboardSystemTitle")}">${t("puzzle.keyboardSystem")}</button>
          </div>
        </div>
        <label class="duel-answer"><span>f′(x) =</span></label>
        <div class="duel-buttons">
          <button class="primary-button" type="submit">${t("duel.check")}</button>
          <button class="text-button duel-pass" type="button">${t("duel.pass")}</button>
        </div>
        <div class="accelerators duel-accelerators" role="group" aria-label="${t("puzzle.shortcuts")}" hidden></div>
        <div class="math-pad duel-pad" role="group" aria-label="${t("puzzle.keyboard")}"></div>
      </form>
      <p class="duel-feedback" aria-live="polite"></p>
    </section>
    <p class="duel-countdown" aria-live="assertive"></p>
    ${
      isPreview
        ? `<div class="duel-debug-strip">
      <code class="duel-debug-live"></code>
      <button type="button" class="preview-button" data-debug="giusta">✓ Giusta</button>
      <button type="button" class="preview-button" data-debug="sbagliata">✗ Sbagliata</button>
      <button type="button" class="preview-button" data-debug="tempo">⏱ Fine tempo</button>
    </div>`
        : ""
    }
    <section class="duel-result" hidden>
      <h3 class="duel-result-title"></h3>
      <p class="duel-result-score"></p>
      <div class="duel-buttons">
        <button class="text-button duel-retry" type="button">${t("duel.retry")}</button>
        <button class="primary-button duel-continue" type="button">${t("duel.continue")}</button>
      </div>
    </section>
    <section class="duel-confirm" hidden>
      <p>${t("duel.skipConfirm")}</p>
      <div class="duel-buttons">
        <button class="text-button duel-confirm-no" type="button">${t("duel.skipNo")}</button>
        <button class="primary-button duel-confirm-yes" type="button">${t("duel.skipYes")}</button>
      </div>
    </section>
    </div>`;
  document.body.append(dialog);

  const q = <T extends Element = HTMLElement>(selector: string): T =>
    dialog.querySelector<T>(selector)!;
  const field = document.createElement("math-field") as MathfieldElement;
  field.setAttribute("aria-label", t("duel.answer"));
  q(".duel-answer").append(field);
  // Lo stesso tastierino delle sale, con la stessa scelta fra tastierino e tastiera di sistema.
  mountKeyboard({
    field,
    pad: q(".duel-pad"),
    accelerators: q(".duel-accelerators"),
    switches: [...dialog.querySelectorAll<HTMLButtonElement>(".keyboard-switch button")],
  });

  const timer = q(".duel-timer b");
  const rope = q(".duel-rope");
  const bag = q(".duel-bag");
  const play = q(".duel-play");
  const term = q(".duel-term-math");
  const chain = q(".duel-chain");
  const combo = q(".duel-combo");
  const feedback = q(".duel-feedback");
  const countdown = q(".duel-countdown");
  const result = q(".duel-result");
  const confirm = q(".duel-confirm");

  let duel: Duel;
  let frame = 0;
  let last = 0;
  let closed = false;
  let feedbackTimer: number | undefined;

  const render = (): void => {
    const position = (duel.bag + 1) / 2;
    bag.style.left = `${position * 100}%`;
    rope.setAttribute("aria-valuenow", duel.bag.toFixed(2));
    rope.dataset.lead = duel.bag > 0 ? "thief" : "vizier";
    dialog.dataset.lead = rope.dataset.lead;
    const battle = duel.battle;
    if (battle.status === "countdown") {
      countdown.textContent = String(Math.ceil(battle.countdown / 1000));
      timer.textContent = String(settings.seconds);
    } else {
      countdown.textContent = "";
      timer.textContent = String(Math.ceil(battle.remaining / 1000));
    }
    const live = dialog.querySelector(".duel-debug-live");
    if (live) {
      live.textContent =
        `borsa ${duel.bag.toFixed(2)} · combo ${duel.thief.combo} · ` +
        `tirata ${duel.tuning.pull} · Visir ${duel.tuning.vizierPerSecond}/s · ` +
        `${settings.level}, ${settings.seconds} s · ${duel.thief.exercise.expression} → ${duel.thief.exercise.derivative}`;
    }
    const thief = duel.thief;
    combo.textContent = thief.combo > 1 ? t("duel.combo", { n: thief.combo }) : "";
  };

  const showExercise = (): void => {
    term.innerHTML = convertLatexToMarkup(duel.thief.exercise.latex);
    const terms = duel.thief.chain.slice(-4);
    chain.innerHTML = terms
      .map(
        (item) =>
          `<span class="${item.skipped ? "is-missed" : ""}">${convertLatexToMarkup(chainLatex(item.latex))}</span>`,
      )
      .join(" + ");
    field.value = "";
    field.focus();
  };

  const flash = (text: string, kind: "wrong" | "info", latex?: string): void => {
    window.clearTimeout(feedbackTimer);
    feedback.className = `duel-feedback is-${kind}`;
    feedback.innerHTML = latex ? `${text} ${convertLatexToMarkup(latex)}` : text;
    feedbackTimer = window.setTimeout(() => {
      feedback.textContent = "";
      feedback.className = "duel-feedback";
    }, 1800);
  };

  const handle = (events: DuelEvent[]): void => {
    for (const event of events) {
      if (event.type === "playing") {
        play.classList.add("is-live");
        showExercise();
      } else if (event.type === "duel-over") {
        finish(event.outcome);
      }
    }
  };

  const tick = (now: number): void => {
    if (closed || duel.over) return;
    const dt = last ? now - last : 0;
    last = now;
    handle(duel.advance(dt));
    render();
    if (!duel.over) frame = requestAnimationFrame(tick);
  };

  const start = (): void => {
    duel?.dispose();
    duel = new Duel(themes, settings);
    last = 0;
    result.hidden = true;
    confirm.hidden = true;
    play.hidden = false;
    play.classList.remove("is-live");
    feedback.textContent = "";
    chain.textContent = "";
    term.textContent = "";
    countdown.textContent = t("duel.ready");
    render();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  };

  const finish = (outcome: "vinto" | "perso"): void => {
    cancelAnimationFrame(frame);
    render();
    saveOutcome(outcome);
    gameAudio.play(outcome === "vinto" ? "unlock" : "wrong");
    play.hidden = true;
    result.hidden = false;
    result.dataset.outcome = outcome;
    q(".duel-result-title").textContent = t(outcome === "vinto" ? "duel.won" : "duel.lost");
    q(".duel-result-score").textContent = t("duel.correct", { n: duel.thief.stats.correct });
    q<HTMLButtonElement>(outcome === "vinto" ? ".duel-continue" : ".duel-retry").focus();
  };

  /**
   * Chiude l'arena e racconta l'esito di questo tentativo, poi prosegue. Il
   * risultato migliore resta salvato a parte e decide il finale.
   */
  const close = (outcome: DuelOutcome): void => {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(frame);
    window.clearTimeout(feedbackTimer);
    duel.dispose();
    dialog.close();
    dialog.remove();
    // La chiusa torna al racconto; dopo, la stanza ritrova il suo brano.
    gameAudio.changeTrack(roomTrack);
    const story = storyTheme(STORY_FROM);
    story.start();
    showDialogue({
      lines: lines(LINES_FOR[outcome], settings.seconds),
      label: t("duel.title"),
      variant: "book",
      onDone: () => {
        void story.stop();
        onDone();
      },
    });
  };

  q<HTMLFormElement>(".duel-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (duel.battle.status !== "playing" || duel.over) return;
    const value = field.getValue("ascii-math").trim();
    if (!value) return;
    const exercise = duel.thief.exercise;
    const status = verifyDerivative(value, exercise.derivative).status;
    if (status === "syntax_error" || status === "unsupported_expression") {
      flash(t("duel.syntax"), "info");
      return;
    }
    const correct = status === "correct";
    gameAudio.play(correct ? "solved" : "wrong");
    if (!correct) flash("✗", "wrong", exercise.derivativeLatex);
    handle(duel.answer(correct));
    if (!duel.over) showExercise();
    render();
  });
  field.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      q<HTMLFormElement>(".duel-form").requestSubmit();
    }
  });
  q(".duel-pass").addEventListener("click", () => {
    if (duel.battle.status !== "playing" || duel.over) return;
    flash("", "wrong", duel.thief.exercise.derivativeLatex);
    handle(duel.skip());
    showExercise();
    render();
  });

  const askSkip = (): void => {
    if (!result.hidden) {
      close((result.dataset.outcome as DuelOutcome | undefined) ?? "perso");
      return;
    }
    confirm.hidden = false;
    q<HTMLButtonElement>(".duel-confirm-no").focus();
  };
  q(".duel-skip").addEventListener("click", askSkip);
  q(".duel-confirm-no").addEventListener("click", () => {
    confirm.hidden = true;
    field.focus();
  });
  q(".duel-confirm-yes").addEventListener("click", () => {
    saveOutcome("saltato");
    close("saltato");
  });
  q(".duel-retry").addEventListener("click", start);
  q(".duel-continue").addEventListener("click", () =>
    close((result.dataset.outcome as DuelOutcome | undefined) ?? "perso"),
  );
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    askSkip();
  });

  // Anteprima: risposte e fine del tempo simulate, per provare esiti e tarature.
  dialog.querySelector(".duel-debug-strip")?.addEventListener("click", (event) => {
    const action = (event.target as HTMLElement).closest<HTMLElement>("[data-debug]")?.dataset
      .debug;
    if (!action || duel.battle.status !== "playing" || duel.over) return;
    if (action === "tempo") handle(duel.advance(duel.battle.remaining));
    else {
      handle(duel.answer(action === "giusta"));
      if (!duel.over) showExercise();
    }
    render();
  });

  const duelTrack = musicFile("duello");
  if (duelTrack) gameAudio.changeTrack(duelTrack);
  dialog.showModal();
  start();
}
