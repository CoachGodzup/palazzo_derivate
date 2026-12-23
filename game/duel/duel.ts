/**
 * Il duello del bazar (`docs/design/duello-del-bazar.md`): dopo la Galleria
 * degli Specchi il Visir sfida il ladro a una gara di derivate a tempo, col motore
 * di Derivator. In palio la borsa del ladro e il sigillo del Visir; l'esito migliore
 * decide il finale (col bottino o a mani vuote).
 *
 * Intro e chiusa sono dialoghi a tutto schermo (`showDialogue`); in mezzo
 * l'arena, con la borsa contesa, il termine da derivare e la risposta. Il
 * duello non blocca mai: si può saltare (vale come sconfitta) e riprovare.
 */
import { convertLatexToMarkup, type MathfieldElement } from "mathlive";
import type { Theme } from "../../fighter/config";
import {
  Duel,
  bestOutcome,
  type DuelEvent,
  type DuelOutcome,
  type DuelSettings,
} from "../../fighter/duel";
import { DUEL_AFTER, duelThemes, themesSeen } from "../../fighter/themes";
import { query, restartAnimation } from "../../shared/dom";
import { catalogValue, t } from "../../shared/i18n";
import { mountKeyboard } from "../../shared/keyboard";
import { verifyDerivative } from "../../shared/verify";
import ladroFigure from "../assets/personaggi/ladro.webp";
/** Il volto del ladro al centro: il ritratto dei dialoghi lo tiene di lato. */
import ladroAvatar from "../assets/personaggi/ritratto-ladro-duello.webp";
import visirFigure from "../assets/personaggi/visir.webp";
import loggiaPlate from "../assets/tavole/torre.jpg";
import waxSeal from "../assets/ui/wax_seal.webp";
import { gameAudio } from "../audio/engine";
import { musicFile } from "../audio/tracks";
import { sessionSettings } from "../config/session";
import { isPreview } from "../preview/preview";
import { storyTheme } from "../story/book";
import { PORTRAITS, showDialogue, speakerName, type DialogueLine } from "../story/dialogue";

/**
 * Sta sotto il prefisso `palazzo-derivate:gioco`: «Ricomincia» lo cancella. Porta
 * la sala del duello: se il duello si sposta, un esito vecchio non lo fa saltare.
 */
export const DUEL_KEY = `palazzo-derivate:gioco-duello:${DUEL_AFTER}`;

/** I record personali fra i tentativi giocati: non decidono il finale. */
export interface DuelBest {
  giuste: number;
  serie: number;
  /** Il tempo della vittoria più rapida, se c'è stata. */
  vintoInMs?: number;
}

export interface DuelRecord {
  /** Il risultato migliore fra i tentativi. */
  migliore: DuelOutcome;
  tentativi: number;
  ultimo: string;
  meglio?: DuelBest;
}

/** Com'è andato un tentativo giocato fino in fondo. */
interface AttemptStats {
  correct: number;
  maxCombo: number;
  winMs?: number;
}

/** Quali record personali ha battuto il tentativo (mai al primo). */
interface Improved {
  correct: boolean;
  streak: boolean;
  time: boolean;
}

export function duelRecord(): DuelRecord | null {
  try {
    const saved = JSON.parse(localStorage.getItem(DUEL_KEY) ?? "null") as DuelRecord | null;
    return saved && typeof saved.migliore === "string" ? saved : null;
  } catch {
    return null;
  }
}

/** Azzera l'esito del duello: dopo la Galleria degli Specchi il Visir sfiderà di nuovo il ladro. */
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

function mergeBest(previous: DuelBest | undefined, stats: AttemptStats): DuelBest {
  const times = [previous?.vintoInMs, stats.winMs].filter((ms) => ms !== undefined);
  return {
    giuste: Math.max(previous?.giuste ?? 0, stats.correct),
    serie: Math.max(previous?.serie ?? 0, stats.maxCombo),
    ...(times.length ? { vintoInMs: Math.min(...times) } : {}),
  };
}

function improvedOver(previous: DuelBest | undefined, stats: AttemptStats): Improved {
  if (!previous) return { correct: false, streak: false, time: false };
  return {
    correct: stats.correct > previous.giuste,
    streak: stats.maxCombo > previous.serie,
    time:
      stats.winMs !== undefined &&
      (previous.vintoInMs === undefined || stats.winMs < previous.vintoInMs),
  };
}

function saveOutcome(
  outcome: DuelOutcome,
  stats?: AttemptStats,
): { record: DuelRecord; improved: Improved } {
  const previous = duelRecord();
  const best = stats ? mergeBest(previous?.meglio, stats) : previous?.meglio;
  const record: DuelRecord = {
    migliore: bestOutcome(previous?.migliore ?? null, outcome),
    tentativi: (previous?.tentativi ?? 0) + (outcome === "saltato" ? 0 : 1),
    ultimo: new Date().toISOString(),
    ...(best ? { meglio: best } : {}),
  };
  try {
    localStorage.setItem(DUEL_KEY, JSON.stringify(record));
  } catch {
    // Senza localStorage l'esito vale solo per questa partita.
  }
  const improved = stats
    ? improvedOver(previous?.meglio, stats)
    : { correct: false, streak: false, time: false };
  return { record, improved };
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
const BAG_SVG = `<svg viewBox="0 0 64 64">
  <path d="M22 18 Q32 24 42 18 L40 26 Q56 34 54 50 Q52 60 32 60 Q12 60 10 50 Q8 34 24 26 Z"
    fill="#b0703a" stroke="#3a2418" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M18 44 Q24 52 30 54" fill="none" stroke="#8a5428" stroke-width="2" stroke-linecap="round"/>
  <path d="M24 26 Q32 30 40 26" fill="none" stroke="#e8b84a" stroke-width="3" stroke-linecap="round"/>
  <path d="M22 18 Q26 10 32 14 Q38 10 42 18" fill="#c98547" stroke="#3a2418" stroke-width="2.5"/>
  <circle cx="32" cy="44" r="5" fill="#e8b84a" stroke="#3a2418" stroke-width="2"/>
</svg>`;

/**
 * Il cartiglio polilobato (toranj) che porta il titolo delle tavolette, come
 * nelle testate miniate persiane: il colore viene da `currentColor`.
 */
const TORANJ_SVG = `<svg class="duel-toranj" viewBox="0 0 220 52" preserveAspectRatio="none" aria-hidden="true">
  <path d="M8 26 Q20 6 40 12 Q52 2 70 8 Q90 0 110 6 Q130 0 150 8 Q168 2 180 12 Q200 6 212 26 Q200 46 180 40 Q168 50 150 44 Q130 52 110 46 Q90 52 70 44 Q52 50 40 40 Q20 46 8 26 Z"
    fill="currentColor" stroke="#3a2418" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M22 26 Q32 14 46 18 Q58 10 74 15 Q92 9 110 13 Q128 9 146 15 Q162 10 174 18 Q188 14 198 26 Q188 38 174 34 Q162 42 146 37 Q128 43 110 39 Q92 43 74 37 Q58 42 46 34 Q32 38 22 26 Z"
    fill="none" stroke="#e8b84a" stroke-width="1.5"/>
</svg>`;

/** La stella a otto punte (khatam) del sigillo del Visir. */
const STAR_8 = (radius: number): string => {
  const inner = (radius * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
  const points = Array.from({ length: 16 }, (_, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI) / 8;
    const r = index % 2 === 0 ? radius : inner;
    return `${(40 + r * Math.cos(angle)).toFixed(1)} ${(40 + r * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join(" L")} Z`;
};

/**
 * Il sigillo del Visir: la ceralacca dipinta (`assets/ui/wax_seal.webp`) con
 * la stella d'oro a otto punte impressa sopra.
 */
const SEAL_HTML = `<span class="duel-wax" aria-hidden="true"><img alt="" src="${waxSeal}" />
  <svg viewBox="0 0 80 80"><path d="${STAR_8(30)}" fill="#e8b84a" stroke="#5a1a10" stroke-width="1.6" stroke-linejoin="round"/>
  <circle cx="40" cy="40" r="6" fill="#a8372a" stroke="#5a1a10" stroke-width="1.4"/></svg></span>`;

/** Il posto vuoto del sigillo, quando il Visir lo tiene. */
const SEAL_EMPTY_HTML = `<svg viewBox="0 0 80 80" aria-hidden="true">
  <circle cx="40" cy="40" r="32" fill="none" stroke="#6b4a33" stroke-width="2.5" stroke-dasharray="6 5"/>
  <path d="${STAR_8(18)}" fill="none" stroke="#6b4a33" stroke-width="1.5" stroke-linejoin="round" opacity=".55"/>
</svg>`;

/** I quattro angoli girih della tavoletta (`assets/ui/corner_girih.svg`). */
const CORNERS = ["tl", "tr", "bl", "br"]
  .map((corner) => `<span class="duel-corner is-${corner}" aria-hidden="true"></span>`)
  .join("");

/** La cornice della tavoletta: cartiglio con il titolo, poi il contenuto. */
const banner = (text: string, extra = ""): string =>
  `<p class="duel-banner ${extra}">${TORANJ_SVG}<span>${text}</span></p>`;

/** Un termine con segno meno va fra parentesi dopo un «+». */
const chainLatex = (latex: string): string =>
  latex.trim().startsWith("-") ? `\\left(${latex}\\right)` : latex;

/** Chi è in vantaggio, dalla posizione della borsa. */
function leadOf(position: number): "thief" | "vizier" | "even" {
  if (position > 0) return "thief";
  return position < 0 ? "vizier" : "even";
}

/** La riga sotto il verdetto: in quanto tempo si è vinto, o quanto mancava. */
function verdictLine(won: boolean, seconds: number, missing: number): string {
  if (won) return t("duel.wonLine", { n: seconds });
  return missing === 1 ? t("duel.lostLineOne") : t("duel.lostLineMany", { n: missing });
}

/** La riga dei tentativi, con l'eventuale record o il sigillo già vinto. */
function recordLine(result: {
  won: boolean;
  sealKept: boolean;
  attempts: number;
  improved: Improved;
}): string {
  if (result.sealKept) return t("duel.sealKept");
  const attempt = t("duel.attempt", { n: result.attempts });
  if (!result.won) return `${attempt} · ${t("duel.emptyHanded")}`;
  const { correct, streak, time } = result.improved;
  return correct || streak || time
    ? `${attempt} · <strong>${t("duel.personalBest")}</strong>`
    : attempt;
}

function openArena(themes: readonly Theme[], settings: DuelSettings, onDone: () => void): void {
  const roomTrack = gameAudio.currentTrack();
  const dialog = document.createElement("dialog");
  dialog.className = "duel";
  // La loggia del Visir: la tavola degli Ingranaggi, velata, dietro i due contendenti.
  dialog.style.setProperty("--duel-plate", `url("${loggiaPlate}")`);
  dialog.setAttribute("aria-label", t("duel.title"));
  const switchButton = (mode: "matematica" | "dispositivo"): string => {
    const math = mode === "matematica";
    const label = t(math ? "puzzle.keyboardMath" : "puzzle.keyboardSystem");
    const title = t(math ? "puzzle.keyboardMathTitle" : "puzzle.keyboardSystemTitle");
    return `<button type="button" data-mode="${mode}" aria-pressed="${math}" aria-label="${label}" title="${title}"><span class="duel-switch-icon" aria-hidden="true">${math ? "∑" : "Aa"}</span><span class="duel-switch-label" aria-hidden="true">${label}</span></button>`;
  };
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
        <div class="duel-track" aria-hidden="true">
          <span class="duel-cord"></span>
          <span class="duel-ticks"></span>
          <span class="duel-peg is-top"></span><span class="duel-peg is-bottom"></span>
          <span class="duel-knot"></span>
          <span class="duel-bag">${BAG_SVG}</span>
        </div>
        <figure class="duel-side is-thief"><img alt="" src="${ladroAvatar}" /><figcaption>${speakerName("ladro")}</figcaption></figure>
      </div>
      <p class="duel-pulls" aria-hidden="true"><span>${t("duel.pullVizier")}</span><span>${t("duel.pullThief")}</span></p>
      <section class="duel-play">
        <div class="duel-tablet">
          ${CORNERS}
          ${banner(t("duel.derive"))}
          <p class="duel-combo" aria-live="polite"></p>
          <p class="duel-countdown" aria-live="assertive"></p>
          <p class="duel-term"><span class="duel-sr">${t("duel.derive")}</span><span class="duel-term-math"></span></p>
          <p class="duel-chain" aria-hidden="true"></p>
          <p class="duel-feedback" aria-live="polite"></p>
        </div>
        <form class="duel-form">
          <div class="duel-answer-row">
            <label class="duel-answer"><span class="duel-answer-pre">f′(x) =</span></label>
            <button class="primary-button duel-check" type="submit">${t("duel.check")}</button>
          </div>
          <div class="duel-controls">
            <div class="accelerators duel-accelerators" role="group" aria-label="${t("puzzle.shortcuts")}" hidden>
            </div>
            <div class="keyboard-switch duel-switch" role="group" aria-label="${t("puzzle.keyboard")}">
              ${switchButton("matematica")}${switchButton("dispositivo")}
            </div>
            <button class="text-button duel-pass" type="button">${t("duel.pass")}</button>
          </div>
          <div class="math-pad duel-pad" role="group" aria-label="${t("puzzle.keyboard")}"></div>
        </form>
      </section>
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
          <p class="duel-stat" data-stat="correct"><b></b><small></small></p>
          <p class="duel-stat" data-stat="streak"><b></b><small></small></p>
          <p class="duel-stat" data-stat="time"><b></b><small></small></p>
        </div>
        <p class="duel-record"></p>
        <div class="duel-buttons duel-result-buttons">
          <button class="text-button duel-secondary" type="button"></button>
          <button class="primary-button duel-primary" type="button"></button>
        </div>
      </section>
      <section class="duel-confirm" hidden>
        <p>${t("duel.skipConfirm")}</p>
        <div class="duel-buttons">
          <button class="text-button duel-confirm-no" type="button">${t("duel.skipNo")}</button>
          <button class="primary-button duel-confirm-yes" type="button">${t("duel.skipYes")}</button>
        </div>
      </section>
    </div>
    ${
      isPreview
        ? `<details class="duel-debug-strip">
      <summary>${t("duel.debug")}</summary>
      <code class="duel-debug-live"></code>
      <button type="button" class="preview-button" data-debug="giusta">✓ Giusta</button>
      <button type="button" class="preview-button" data-debug="sbagliata">✗ Sbagliata</button>
      <button type="button" class="preview-button" data-debug="tempo">⏱ Fine tempo</button>
    </details>`
        : ""
    }`;
  document.body.append(dialog);

  const q = <T extends Element = HTMLElement>(selector: string): T => query<T>(dialog, selector);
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

  const card = q(".duel-card");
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

  /** L'altezza visibile e la tastiera di sistema aperta (`visualViewport`). */
  function syncViewport(): void {
    const viewport = window.visualViewport;
    if (!viewport) return;
    dialog.style.setProperty("--vvh", `${viewport.height}px`);
    dialog.classList.toggle("is-keyboard-open", viewport.height < window.innerHeight * 0.75);
  }

  let duel = new Duel(themes, settings);
  let frame = 0;
  let last = 0;
  let closed = false;
  let feedbackTimer: number | undefined;

  /** Riletto ogni volta: una risposta può chiudere il duello. */
  const isOver = (): boolean => duel.over;

  const render = (): void => {
    // 0 = la borsa in mano al Visir, 1 = in mano al ladro: muove borsa e fascia del vantaggio.
    rope.style.setProperty("--pos", String((duel.bag + 1) / 2));
    rope.setAttribute("aria-valuenow", duel.bag.toFixed(2));
    rope.dataset.lead = leadOf(duel.bag);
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
        `tirata ${duel.tuning.pull} · Visir ${duel.vizierPerSecond.toFixed(3)}/s · ` +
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

  const flash = (text: string, kind: "right" | "wrong" | "info", latex?: string): void => {
    window.clearTimeout(feedbackTimer);
    feedback.className = `duel-feedback is-${kind}`;
    feedback.innerHTML = latex ? `${text} ${convertLatexToMarkup(latex)}` : text;
    feedbackTimer = window.setTimeout(() => {
      feedback.textContent = "";
      feedback.className = "duel-feedback";
    }, 1800);
  };

  /** Lo strattone della borsa a ogni risposta giusta. */
  const tug = (): void => {
    restartAnimation(bag, "is-tugged");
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
    if (!isOver()) frame = requestAnimationFrame(tick);
  };

  const start = (): void => {
    duel.dispose();
    duel = new Duel(themes, settings);
    last = 0;
    delete card.dataset.state;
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

  /** Le azioni dei due pulsanti dell'esito: cambiano con l'esito e col migliore salvato. */
  let primaryAction = (): void => undefined;
  let secondaryAction = (): void => undefined;

  const setButtons = (primary: [string, () => void], secondary: [string, () => void]): void => {
    q(".duel-primary").textContent = primary[0];
    q(".duel-secondary").textContent = secondary[0];
    primaryAction = primary[1];
    secondaryAction = secondary[1];
  };

  const setStat = (name: string, value: string, label: string, isNew: boolean): void => {
    const stat = q(`.duel-stat[data-stat="${name}"]`);
    stat.classList.toggle("is-new", isNew);
    query(stat, "b").textContent = value;
    query(stat, "small").innerHTML = isNew
      ? `${label} <span class="duel-new">${t("duel.new")}</span>`
      : label;
  };

  const finish = (outcome: "vinto" | "perso"): void => {
    cancelAnimationFrame(frame);
    render();
    const previous = duelRecord();
    const stats = duel.thief.stats;
    const won = outcome === "vinto";
    const winMs = won ? duel.battle.elapsed : undefined;
    const { record, improved } = saveOutcome(outcome, {
      correct: stats.correct,
      maxCombo: stats.maxCombo,
      ...(winMs === undefined ? {} : { winMs }),
    });
    // Il finale guarda il tentativo migliore: una vittoria già salvata resta.
    const sealKept = !won && previous?.migliore === "vinto";
    gameAudio.play(won ? "unlock" : "wrong");
    card.dataset.state = "result";
    play.hidden = true;
    result.hidden = false;
    result.dataset.outcome = outcome;

    q(".duel-result-banner span").textContent = t(won ? "duel.wonBanner" : "duel.lostBanner");
    q<HTMLImageElement>(".duel-face").src = won ? ladroAvatar : (PORTRAITS.visir ?? "");
    q(".duel-seal").innerHTML = won || sealKept ? SEAL_HTML : SEAL_EMPTY_HTML;
    q(".duel-result-title").textContent = t(won ? "duel.won" : "duel.lost");
    const seconds = Math.max(1, Math.round((winMs ?? 0) / 1000));
    // Le risposte giuste che mancavano per portare la borsa oltre la metà.
    const missing = Math.floor(-duel.bag / duel.tuning.pull) + 1;
    q(".duel-result-line").textContent = verdictLine(won, seconds, missing);

    setStat("correct", String(stats.correct), t("duel.statCorrect"), improved.correct);
    setStat("streak", `×${stats.maxCombo}`, t("duel.statStreak"), improved.streak);
    setStat(
      "time",
      t("duel.seconds", { n: won ? seconds : settings.seconds }),
      t(won ? "duel.statWin" : "duel.statTimeUp"),
      improved.time,
    );

    q(".duel-record").innerHTML = recordLine({
      won,
      sealKept,
      attempts: record.tentativi,
      improved,
    });

    const leave = (): void => close(outcome);
    if (won) setButtons([t("duel.continue"), leave], [t("duel.playAgain"), start]);
    else if (sealKept) setButtons([t("duel.continue"), leave], [t("duel.retry"), start]);
    else setButtons([t("duel.retry"), start], [t("duel.leaveEmpty"), leave]);
    q<HTMLButtonElement>(".duel-primary").focus();
  };

  /**
   * Chiude l'arena e racconta l'esito di questo tentativo, poi prosegue. Il
   * risultato migliore resta salvato a parte e decide il finale.
   */
  const close = (outcome: DuelOutcome): void => {
    if (closed) return;
    closed = true;
    window.visualViewport?.removeEventListener("resize", syncViewport);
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
    if (correct) tug();
    else flash("✗", "wrong", exercise.derivativeLatex);
    handle(duel.answer(correct));
    if (!isOver()) showExercise();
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
  q(".duel-primary").addEventListener("click", () => primaryAction());
  q(".duel-secondary").addEventListener("click", () => secondaryAction());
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
      if (action === "giusta") tug();
      handle(duel.answer(action === "giusta"));
      if (!isOver()) showExercise();
    }
    render();
  });

  // Sui telefoni la tastiera di sistema accorcia la parte visibile: la carta resta sopra.
  window.visualViewport?.addEventListener("resize", syncViewport);
  syncViewport();

  const duelTrack = musicFile("duello");
  if (duelTrack) gameAudio.changeTrack(duelTrack);
  dialog.showModal();
  start();
}
