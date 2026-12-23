/**
 * I dialoghi del gioco (`docs/design/narrative.md`, sezione 9): scambi veloci
 * fra il ladro, il Custode, il Visir e la Voce del Palazzo, con qualche riga di
 * racconto di Sherazade. Una battuta alla volta, avanti e indietro; «Salta» ed Esc
 * chiudono sempre (documento di progetto, §8 e §14).
 *
 * Due varianti:
 * - `book`: a tutto schermo, nel registro del libro di Sherazade (l'arrivo);
 * - `scene`: un fumetto in basso, sopra la sala, che lascia vedere la scena
 *   (le battute dentro i capitoli).
 */
import { query } from "../../shared/dom";
import { t } from "../../shared/i18n";
import custodeFigure from "../assets/personaggi/custode.webp";
import ladroFigure from "../assets/personaggi/ladro.webp";
import custodePortrait from "../assets/personaggi/ritratto-custode.webp";
import ladroPortrait from "../assets/personaggi/ritratto-ladro.webp";
import sherazadePortrait from "../assets/personaggi/ritratto-sherazade.webp";
import visirPortrait from "../assets/personaggi/ritratto-visir.webp";
import sherazadeFigure from "../assets/personaggi/sherazade.webp";
import visirFigure from "../assets/personaggi/visir.webp";
import { gameAudio } from "../audio/engine";
import type { Speaker } from "../campaign/types";
import { backButton, turnWithKeys } from "./turning";

export interface DialogueLine {
  who: Speaker;
  text: string;
  /**
   * Solo per la Voce: vero dopo la rivelazione del finale (è un alter ego del
   * Visir). Nel dialogo a tutto schermo ha allora un volto, il riflesso del Visir.
   */
  revealed?: boolean;
}

/** Il nome di chi parla, nella lingua del gioco (`speakers.*` nel catalogo). */
export const speakerName = (who: Speaker): string => t(`speakers.${who}`);

/**
 * Le figure dei personaggi, ritagliate dalle tavole di Dulac (`CREDITS.md`,
 * Personaggi): intere nell'arrivo, come in una visual novel; in un quadretto
 * nei dialoghi dentro le sale e nel benvenuto. La Voce non ha volto.
 */
const FIGURES: Partial<Record<Speaker, string>> = {
  racconto: sherazadeFigure,
  ladro: ladroFigure,
  custode: custodeFigure,
  visir: visirFigure,
};

export const PORTRAITS: Partial<Record<Speaker, string>> = {
  racconto: sherazadePortrait,
  ladro: ladroPortrait,
  custode: custodePortrait,
  visir: visirPortrait,
};

/** Il ladro sta a destra, gli altri a sinistra: si guardano. */
const SIDE: Record<Speaker, "left" | "right" | "center"> = {
  racconto: "left",
  ladro: "right",
  custode: "left",
  visir: "left",
  voce: "center",
};

/** Un quadretto con il ritratto, vuoto per la Voce. */
export function portrait(who: Speaker): HTMLElement {
  const frame = document.createElement("span");
  frame.className = "portrait";
  frame.dataset.who = who;
  frame.setAttribute("aria-hidden", "true");
  const src = PORTRAITS[who];
  if (src) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    frame.append(img);
  } else {
    frame.textContent = "✦";
  }
  return frame;
}

export interface DialogueOptions {
  lines: DialogueLine[];
  /** Nome del dialogo per i lettori di schermo. */
  label: string;
  /** Testo del pulsante sull'ultima battuta. */
  finalLabel?: string;
  variant?: "book" | "scene";
  /** Chiamata alla fine, sia letta sia saltata. */
  onDone?: () => void;
}

/** Mostra un dialogo; senza battute chiama subito `onDone`. */
export function showDialogue({
  lines,
  label,
  finalLabel = t("dialogue.next"),
  variant = "scene",
  onDone,
}: DialogueOptions): void {
  if (lines.length === 0) {
    onDone?.();
    return;
  }
  const dialog = document.createElement("dialog");
  dialog.className = variant === "book" ? "book dialogue arrival" : "dialogue dialogue-scene";
  dialog.setAttribute("aria-label", label);
  dialog.innerHTML = `
    <div class="dialogue-stage">
      <img class="dialogue-figure" alt="" aria-hidden="true" hidden />
      <figure class="dialogue-line" aria-live="polite">
        <span class="dialogue-portrait"></span>
        <figcaption class="dialogue-who"></figcaption>
        <blockquote class="dialogue-text"></blockquote>
      </figure>
    </div>
    <nav class="book-controls dialogue-controls">
      <ol class="book-dots" aria-hidden="true">${lines.map(() => "<li></li>").join("")}</ol>
      <div class="book-turn">
        ${backButton()}
        <button class="book-next" type="button"></button>
      </div>
      <button class="book-skip" type="button">${t("dialogue.skip")}</button>
    </nav>`;
  document.body.append(dialog);
  if (variant === "book") gameAudio.hold(true);

  const q = <T extends Element>(selector: string): T => query<T>(dialog, selector);
  const line = q<HTMLElement>(".dialogue-line");
  const who = q<HTMLElement>(".dialogue-who");
  const text = q<HTMLElement>(".dialogue-text");
  const next = q<HTMLButtonElement>(".book-next");
  const back = q<HTMLButtonElement>(".book-back");
  const figure = q<HTMLImageElement>(".dialogue-figure");
  const frame = q<HTMLElement>(".dialogue-portrait");
  const dots = [...dialog.querySelectorAll<HTMLLIElement>(".book-dots li")];
  let index = -1;
  let finished = false;

  const show = (i: number): void => {
    const current = lines[i];
    if (!current) return;
    index = i;
    line.dataset.who = current.who;
    line.classList.remove("is-shown");
    void line.offsetWidth;
    who.textContent = speakerName(current.who);
    text.textContent = current.text;
    // Nell'arrivo la figura intera di chi parla; nelle sale il suo ritratto.
    // La Voce rivelata è il riflesso del Visir: la sua figura specchiata e dorata.
    const alter = current.who === "voce" && Boolean(current.revealed);
    const src = alter ? visirFigure : FIGURES[current.who];
    figure.hidden = variant !== "book" || !src;
    figure.dataset.side = alter ? "right" : SIDE[current.who];
    if (
      src &&
      (figure.getAttribute("src") !== src || figure.classList.contains("is-alter") !== alter)
    ) {
      figure.src = src;
      figure.classList.toggle("is-alter", alter);
      figure.classList.remove("is-shown");
      void figure.offsetWidth;
    }
    figure.classList.add("is-shown");
    frame.replaceChildren(portrait(current.who));
    line.classList.add("is-shown");
    dots.forEach((dot, n) => dot.classList.toggle("is-current", n === i));
    next.innerHTML =
      i === lines.length - 1
        ? `${finalLabel} <span aria-hidden="true">→</span>`
        : `${t("dialogue.next")} <span aria-hidden="true">›</span>`;
    back.classList.toggle("is-first", i === 0);
    next.focus();
  };

  const finish = (): void => {
    if (finished) return;
    finished = true;
    dialog.close();
    dialog.remove();
    if (variant === "book") gameAudio.hold(false);
    onDone?.();
  };

  next.addEventListener("click", () => {
    gameAudio.play("page");
    if (index < lines.length - 1) show(index + 1);
    else finish();
  });
  back.addEventListener("click", () => {
    if (index <= 0) return;
    gameAudio.play("page");
    show(index - 1);
    // Il fuoco resta qui finché si può tornare indietro ancora.
    if (index > 0) back.focus();
  });
  q<HTMLButtonElement>(".book-skip").addEventListener("click", finish);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    finish();
  });
  turnWithKeys(dialog, next, back);

  dialog.showModal();
  show(0);
}
