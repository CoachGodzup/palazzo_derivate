/** Il campo di gioco: borsa contesa, tempo, termine da derivare e risposta. */
import { convertLatexToMarkup, type MathfieldElement } from "mathlive";
import type { PlayerState } from "../../fighter/battle";
import type { Duel } from "../../fighter/duel";
import { query, restartAnimation } from "../../shared/dom";
import { t } from "../../shared/i18n";
import { mountKeyboard } from "../../shared/keyboard";

const FEEDBACK_MS = 1800;
/** Quanti termini già giocati restano scritti sotto quello nuovo. */
const CHAIN_LENGTH = 4;

export interface BoardEvents {
  /** Una risposta non vuota, in ASCII math. */
  onAnswer: (text: string) => void;
  onPass: () => void;
}

export class Board {
  private readonly field: MathfieldElement;
  private readonly play: HTMLElement;
  private readonly feedback: HTMLElement;
  private feedbackTimer: number | undefined;

  constructor(
    private readonly dialog: HTMLDialogElement,
    /** La durata del duello, mostrata durante il conto alla rovescia. */
    private readonly seconds: number,
    events: BoardEvents,
  ) {
    this.play = query(dialog, ".duel-play");
    this.feedback = query(dialog, ".duel-feedback");
    this.field = this.mountAnswer(events);
    query(dialog, ".duel-pass").addEventListener("click", events.onPass);
  }

  /** Toglie quello che resta del tentativo precedente. */
  reset(): void {
    this.play.hidden = false;
    this.play.classList.remove("is-live");
    for (const part of [".duel-feedback", ".duel-chain", ".duel-term-math"]) {
      query(this.dialog, part).textContent = "";
    }
  }

  /** Finito il conto alla rovescia, si può rispondere. */
  goLive(): void {
    this.play.classList.add("is-live");
  }

  hide(): void {
    this.play.hidden = true;
  }

  dispose(): void {
    window.clearTimeout(this.feedbackTimer);
  }

  focus(): void {
    this.field.focus();
  }

  /** Borsa, tempo e combo: si ridisegnano a ogni fotogramma. */
  render(duel: Duel): void {
    const rope = query(this.dialog, ".duel-rope");
    const lead = leadOf(duel.bag);
    // 0 = la borsa in mano al Visir, 1 = in mano al ladro: muove borsa e fascia del vantaggio.
    rope.style.setProperty("--pos", String((duel.bag + 1) / 2));
    rope.setAttribute("aria-valuenow", duel.bag.toFixed(2));
    rope.dataset.lead = lead;
    this.dialog.dataset.lead = lead;

    const { status, countdown, remaining } = duel.battle;
    const waiting = status === "countdown";
    query(this.dialog, ".duel-countdown").textContent = waiting ? toSeconds(countdown) : "";
    query(this.dialog, ".duel-timer b").textContent = waiting
      ? String(this.seconds)
      : toSeconds(remaining);

    const { combo } = duel.thief;
    query(this.dialog, ".duel-combo").textContent = combo > 1 ? t("duel.combo", { n: combo }) : "";
  }

  /** Il termine nuovo, la catena di quelli già giocati e il campo vuoto. */
  showExercise({ exercise, chain }: PlayerState): void {
    query(this.dialog, ".duel-term-math").innerHTML = convertLatexToMarkup(exercise.latex);
    query(this.dialog, ".duel-chain").innerHTML = chain
      .slice(-CHAIN_LENGTH)
      .map(
        ({ latex, skipped }) =>
          `<span class="${skipped ? "is-missed" : ""}">${convertLatexToMarkup(inSum(latex))}</span>`,
      )
      .join(" + ");
    this.field.value = "";
    this.field.focus();
  }

  /** Lo strattone della borsa a ogni risposta giusta. */
  tug(): void {
    restartAnimation(query(this.dialog, ".duel-bag"), "is-tugged");
  }

  /** La derivata che andava scritta, dopo un errore (`✗`) o un termine passato. */
  showMissed(derivativeLatex: string, mark = ""): void {
    this.flash("wrong", `${mark} ${convertLatexToMarkup(derivativeLatex)}`);
  }

  showSyntaxHint(): void {
    this.flash("info", t("duel.syntax"));
  }

  private flash(kind: "wrong" | "info", html: string): void {
    window.clearTimeout(this.feedbackTimer);
    this.feedback.className = `duel-feedback is-${kind}`;
    this.feedback.innerHTML = html;
    this.feedbackTimer = window.setTimeout(() => {
      this.feedback.textContent = "";
      this.feedback.className = "duel-feedback";
    }, FEEDBACK_MS);
  }

  /** Il campo con lo stesso tastierino delle sale, e la stessa scelta con la tastiera di sistema. */
  private mountAnswer(events: BoardEvents): MathfieldElement {
    const { dialog } = this;
    const form = query<HTMLFormElement>(dialog, ".duel-form");
    const field = document.createElement("math-field") as MathfieldElement;
    field.setAttribute("aria-label", t("duel.answer"));
    query(dialog, ".duel-answer").append(field);
    mountKeyboard({
      field,
      pad: query(dialog, ".duel-pad"),
      accelerators: query(dialog, ".duel-accelerators"),
      switches: [...dialog.querySelectorAll<HTMLButtonElement>(".keyboard-switch button")],
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = field.getValue("ascii-math").trim();
      if (text) events.onAnswer(text);
    });
    field.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      form.requestSubmit();
    });
    return field;
  }
}

const toSeconds = (ms: number): string => String(Math.ceil(ms / 1000));

/** Chi è in vantaggio, dalla posizione della borsa. */
function leadOf(position: number): "thief" | "vizier" | "even" {
  if (position > 0) return "thief";
  return position < 0 ? "vizier" : "even";
}

/** Un termine con segno meno va fra parentesi dopo un «+». */
const inSum = (latex: string): string =>
  latex.trim().startsWith("-") ? `\\left(${latex}\\right)` : latex;
