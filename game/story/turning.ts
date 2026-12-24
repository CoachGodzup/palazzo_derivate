/** Sfogliare un racconto, avanti e indietro: vale per il libro e per i dialoghi. */
import { t } from "../../shared/i18n";

/** Il pulsante che torna alla tavola o alla battuta precedente. */
export const backButton = (): string =>
  `<button class="book-back" type="button" aria-label="${t("dialogue.back")}" title="${t("dialogue.back")}"><span aria-hidden="true">‹</span></button>`;

/** Le frecce sfogliano sempre; la barra spaziatrice, sopra un pulsante, resta sua. */
export function turnWithKeys(
  dialog: HTMLDialogElement,
  next: HTMLButtonElement,
  back: HTMLButtonElement | null,
): void {
  dialog.addEventListener("keydown", (event) => {
    // Sulla copertina si parte solo dal suo pulsante.
    if (dialog.classList.contains("is-cover")) return;
    const onButton = event.target instanceof HTMLButtonElement;
    if (event.key === "ArrowRight" || (event.key === " " && !onButton)) {
      event.preventDefault();
      next.click();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      back?.click();
    }
  });
}
