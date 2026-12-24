/** La risposta del gioco a una risposta: messaggio, colore della riga e scossa. */
import { byId, restartAnimation } from "../../shared/dom";
import { t } from "../../shared/i18n";
import type { VerificationResult, VerificationStatus } from "../../shared/verify";
import { gameAudio } from "../audio/engine";

const ICONS: Record<VerificationStatus, string> = {
  correct: "✓",
  incorrect: "↻",
  syntax_error: "!",
  unsupported_expression: "!",
};

const SHAKE_MS = 380;

export function clearFeedback(): void {
  byId("answer-row").classList.remove("is-correct", "is-error", "is-shaking");
  const feedback = byId("verification-feedback");
  feedback.hidden = true;
  feedback.className = "feedback";
  feedback.replaceChildren();
}

export function showFeedback({ status, message }: VerificationResult): void {
  const icon = document.createElement("span");
  icon.className = "feedback-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = ICONS[status];

  const copy = document.createElement("span");
  copy.className = "feedback-copy";
  if (status === "correct") {
    const title = document.createElement("strong");
    title.className = "feedback-title";
    title.textContent = t("puzzle.wellDone");
    const line = document.createElement("span");
    line.textContent = message;
    copy.append(title, line);
  } else {
    copy.textContent = message;
  }

  const feedback = byId("verification-feedback");
  feedback.className = `feedback ${status}${status === "correct" ? " is-celebrating" : ""}`;
  feedback.replaceChildren(icon, copy);
  feedback.hidden = false;
}

export function shakeAnswer(): void {
  gameAudio.play("wrong");
  const row = byId("answer-row");
  row.classList.remove("is-correct");
  row.classList.add("is-error");
  restartAnimation(row, "is-shaking");
  window.setTimeout(() => row.classList.remove("is-shaking"), SHAKE_MS);
}
