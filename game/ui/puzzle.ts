/** Il dialogo dell'enigma: funzione, risposta, indizi e verifica. */
import type { MathfieldElement } from "mathlive";
import { byId } from "../../shared/dom";
import { t } from "../../shared/i18n";
import { mountKeyboard } from "../../shared/keyboard";
import { gameAudio } from "../audio/engine";
import type { Mechanism } from "../campaign/types";
import type { Game } from "../game";
import { isPreview } from "../preview/preview";
import { showTangentLesson, tangentLessonSeen } from "../story/tangent";
import type { AnswerVerifier } from "../verification/verifier";
import { clearFeedback, shakeAnswer, showFeedback } from "./feedback";
import { keepFormulaFitted } from "./formula";

const MAX_DIFFICULTY = 3;
/** Quanto resta aperto il dialogo dopo una risposta giusta. */
const CLOSE_AFTER_SOLVE_MS = 1500;

export interface Solved {
  mechanism: Mechanism;
  score: number;
  /** Vero se questa soluzione ha aperto il meccanismo d'uscita. */
  exitUnlocked: boolean;
}

export interface PuzzleEvents {
  onSolved: (solved: Solved) => void;
  /** Il dialogo si è chiuso: la scena torna in vista. */
  onClosed: (mechanism: Mechanism | null) => void;
}

export interface PuzzleDialog {
  open: (mechanism: Mechanism) => void;
  /** Chiude senza riportare il fuoco sul meccanismo. */
  dismiss: () => void;
}

export function mountPuzzle(
  { progress }: Game,
  verifier: AnswerVerifier,
  events: PuzzleEvents,
): PuzzleDialog {
  const dialog = byId<HTMLDialogElement>("puzzle-dialog");
  const answer = byId<MathfieldElement>("answer-field");
  const submit = byId<HTMLButtonElement>("submit-answer");
  let active: Mechanism | null = null;
  let verifying = false;

  function open(mechanism: Mechanism): void {
    if (progress.isLocked(mechanism)) return;
    const { solved } = progress.of(mechanism);
    // La prima volta il Custode mostra la tangente, poi si apre l'enigma.
    if (mechanism.lesson === "tangente" && !tangentLessonSeen() && !solved) {
      showTangentLesson(() => open(mechanism));
      return;
    }
    active = mechanism;
    progress.start(mechanism);
    describe(mechanism);
    renderHints(mechanism);
    clearFeedback();
    answer.setValue("");
    setSolved(solved);
    if (!dialog.open) {
      gameAudio.play("open");
      dialog.showModal();
    }
    if (solved) {
      showFeedback({ status: "correct", message: t("puzzle.alreadySolved") });
      return;
    }
    window.setTimeout(() => {
      answer.focus();
      // Su uno schermo basso, risposta, tastierino e verifica restano a portata.
      submit.scrollIntoView({ block: "nearest" });
    }, 80);
  }

  function setSolved(solved: boolean): void {
    answer.disabled = solved;
    submit.disabled = solved;
    const text = document.createElement("span");
    text.textContent = t(solved ? "puzzle.completed" : "puzzle.submit");
    const rune = document.createElement("span");
    rune.setAttribute("aria-hidden", "true");
    rune.textContent = solved ? "✓" : "✦";
    submit.replaceChildren(text, rune);
  }

  function renderHints(mechanism: Mechanism): void {
    const { hintsUsed, solved } = progress.of(mechanism);
    byId("hint-list").replaceChildren(
      ...mechanism.hints.slice(0, hintsUsed).map((hint) => {
        const item = document.createElement("li");
        item.textContent = hint;
        return item;
      }),
    );
    byId("hint-count").textContent = `${hintsUsed} / ${mechanism.hints.length}`;
    byId("hint-button").hidden = solved || hintsUsed >= mechanism.hints.length;
    byId("hint-button-label").textContent = t(
      hintsUsed === 0 ? "puzzle.hintFirst" : "puzzle.hintNext",
    );
  }

  function revealHint(): void {
    if (!active || !progress.revealHint(active)) return;
    gameAudio.play("hint");
    renderHints(active);
  }

  async function submitAnswer(): Promise<void> {
    if (!active || verifying || progress.of(active).solved) return;
    const mechanism = active;
    const text = answer.getValue("ascii-math").trim();
    if (!text || text === "?") {
      showFeedback({ status: "syntax_error", message: t("localVerify.empty") });
      shakeAnswer();
      return;
    }
    verifying = true;
    submit.disabled = true;
    const result = await verifier.verify(mechanism, text).finally(() => {
      verifying = false;
      submit.disabled = false;
    });
    // Nel frattempo il dialogo può essere stato chiuso, o aperto su un'altra prova.
    if (active !== mechanism) return;
    if (result.status === "correct") {
      solve(mechanism, result.message);
      return;
    }
    progress.recordAttempt(mechanism, result.status);
    showFeedback(result);
    shakeAnswer();
  }

  function solve(mechanism: Mechanism, message: string): void {
    const exit = progress.mechanisms.find((candidate) => candidate.exit);
    const exitWasLocked = exit !== undefined && progress.isLocked(exit);
    const score = progress.recordAttempt(mechanism, "correct") ?? 0;
    showFeedback({ status: "correct", message });
    setSolved(true);
    byId("answer-row").classList.add("is-correct");
    events.onSolved({
      mechanism,
      score,
      exitUnlocked: exitWasLocked && !progress.isLocked(exit),
    });
    window.setTimeout(() => dialog.close(), CLOSE_AFTER_SOLVE_MS);
  }

  /**
   * Anteprima: «Salta» accanto a «Verifica» risolve la prova come al primo
   * tentativo, per far avanzare storia e scena senza scrivere la derivata.
   */
  function mountSkipButton(): void {
    const skip = document.createElement("button");
    skip.type = "button";
    skip.className = "text-button preview-skip";
    skip.textContent = t("puzzle.skip");
    skip.addEventListener("click", () => {
      if (!active || progress.of(active).solved) return;
      progress.start(active);
      solve(active, t("puzzle.skipped"));
    });
    submit.after(skip);
  }

  function closeByUser(): void {
    gameAudio.play("close");
    dialog.close();
  }

  mountKeyboard({
    field: answer,
    pad: byId("math-pad"),
    accelerators: byId("accelerators"),
    switches: [...document.querySelectorAll<HTMLButtonElement>(".keyboard-switch button")],
  });
  keepFormulaFitted();
  if (isPreview) mountSkipButton();

  byId("close-puzzle").addEventListener("click", closeByUser);
  byId("hint-button").addEventListener("click", revealHint);
  byId("answer-form").addEventListener("submit", (event) => {
    event.preventDefault();
    void submitAnswer();
  });
  answer.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    byId<HTMLFormElement>("answer-form").requestSubmit();
  });
  // In cattura: MathLive userebbe Esc per sé e il dialogo resterebbe aperto.
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !dialog.open) return;
      event.preventDefault();
      closeByUser();
    },
    true,
  );
  dialog.addEventListener("close", () => {
    const closed = active;
    active = null;
    events.onClosed(closed);
  });

  return {
    open,
    dismiss() {
      active = null;
      dialog.close();
    },
  };
}

/** Scrive nel dialogo nome, difficoltà, consegna e funzione da derivare. */
function describe(mechanism: Mechanism): void {
  const empty = Math.max(0, MAX_DIFFICULTY - mechanism.difficulty);
  const diamonds = "◆".repeat(mechanism.difficulty) + "◇".repeat(empty);
  byId("puzzle-step").textContent = mechanism.name.toUpperCase();
  byId("puzzle-difficulty").textContent = `${diamonds} ${t("puzzle.complexity")}`;
  byId("puzzle-title").textContent = mechanism.name;
  byId("puzzle-prompt").textContent = mechanism.prompt;
  const field = byId<MathfieldElement>("function-field");
  field.readOnly = true;
  field.setValue(mechanism.functionLatex);
}
