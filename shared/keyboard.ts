import type { MathfieldElement } from "mathlive";
import { lang, t } from "./i18n";

/**
 * Tastiera delle derivate: un tastierino HTML dentro il dialogo dell'enigma,
 * disegnato come il resto del gioco, al posto della tastiera virtuale MathLive.
 *
 * Due modalità, scelte dal giocatore e ricordate in `localStorage`:
 * - "matematica": tastierino completo sotto la risposta; sui dispositivi touch
 *   la tastiera di sistema non si apre;
 * - "dispositivo": la tastiera di sistema (o quella fisica) più pochi tasti
 *   acceleratori per ciò che è scomodo da digitare (potenze, radici, frazioni,
 *   uscita da esponenti e denominatori).
 * Decisioni in `docs/design/frontend.md`, sezione «Tastiera matematica».
 */

type KeyboardMode = "matematica" | "dispositivo";

export interface PadKey {
  /** Testo del tasto. */
  label: string;
  /** Nome letto dagli screen reader e mostrato come suggerimento. */
  name: string;
  /** LaTeX da inserire; `#?` è il segnaposto selezionato, `#@` la selezione. */
  insert?: string;
  /** Comando MathLive da eseguire al posto dell'inserimento. */
  command?: "deleteBackward" | "moveToPreviousChar" | "moveToNextChar" | "moveToSuperscript";
  /** Gruppo visivo: cifre, funzioni, operatori, azioni. */
  kind: "digit" | "function" | "operator" | "action";
}

const key = (label: string, name: string, kind: PadKey["kind"], insert: string): PadKey => ({
  label,
  name,
  kind,
  insert,
});

const action = (label: string, name: string, command: PadKey["command"]): PadKey => ({
  label,
  name,
  kind: "action",
  command,
});

const digit = (value: string): PadKey => key(value, value, "digit", value);

const POWER = action("□ⁿ", t("keyboard.power"), "moveToSuperscript");
/**
 * Una sola radice, con indice: il cursore parte dall'indice (lo specchio
 * infranto ha ⁴√x); lasciato vuoto, è la radice quadrata.
 */
const ROOT = key("ⁿ√", t("keyboard.root"), "operator", "\\sqrt[#?]{#0}");
const FRACTION = key("a/b", t("keyboard.fraction"), "operator", "\\frac{#@}{#?}");
const RIGHT = action("→", t("keyboard.right"), "moveToNextChar");

/**
 * Quattro righe da sette colonne: entra in 326 px (dialogo su uno schermo da
 * 390 px) con tasti da almeno 44 px. Le cifre stanno a destra come in un
 * tastierino numerico; le funzioni sono solo quelle che la campagna usa.
 */
export const PAD_ROWS: readonly (readonly PadKey[])[] = [
  [
    // In italiano il seno si scrive «sen»; il motore accetta entrambi i nomi.
    key(
      lang() === "it" ? "sen" : "sin",
      t("keyboard.sin"),
      "function",
      lang() === "it" ? "\\operatorname{sen}(#?)" : "\\sin(#?)",
    ),
    key("cos", t("keyboard.cos"), "function", "\\cos(#?)"),
    key("tan", t("keyboard.tan"), "function", "\\tan(#?)"),
    key("ln", t("keyboard.ln"), "function", "\\ln(#?)"),
    digit("7"),
    digit("8"),
    digit("9"),
  ],
  [
    key("eˣ", t("keyboard.exp"), "function", "e^{x}"),
    ROOT,
    FRACTION,
    POWER,
    digit("4"),
    digit("5"),
    digit("6"),
  ],
  [
    key("x", "x", "operator", "x"),
    key("x²", t("keyboard.square"), "operator", "x^2"),
    key("(", t("keyboard.open"), "operator", "("),
    key(")", t("keyboard.close"), "operator", ")"),
    digit("1"),
    digit("2"),
    digit("3"),
  ],
  [
    key("+", t("keyboard.plus"), "operator", "+"),
    key("−", t("keyboard.minus"), "operator", "-"),
    key("·", t("keyboard.times"), "operator", "\\cdot"),
    action("←", t("keyboard.left"), "moveToPreviousChar"),
    RIGHT,
    digit("0"),
    action("⌫", t("keyboard.delete"), "deleteBackward"),
  ],
];

/** Tasti sotto la risposta quando si usa la tastiera del dispositivo. */
export const ACCELERATORS: readonly PadKey[] = [POWER, ROOT, FRACTION, RIGHT];

const STORAGE_KEY = "palazzo-tastiera";

function initialMode(): KeyboardMode {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "matematica" || saved === "dispositivo") return saved;
  // Al primo avvio: tastierino sui touch, tastiera fisica col mouse.
  return window.matchMedia("(pointer: coarse)").matches ? "matematica" : "dispositivo";
}

function keyButton(padKey: PadKey, field: MathfieldElement): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `pad-key is-${padKey.kind}`;
  button.textContent = padKey.label;
  button.title = padKey.name;
  if (padKey.label !== padKey.name) button.setAttribute("aria-label", padKey.name);
  // Il focus resta nel campo: niente tastiera di sistema che si apre e si chiude.
  button.addEventListener("pointerdown", (event) => event.preventDefault());
  button.addEventListener("click", () => {
    if (field.disabled) return;
    if (padKey.command) field.executeCommand(padKey.command);
    else if (padKey.insert) field.insert(padKey.insert, { selectionMode: "placeholder" });
    field.focus();
  });
  return button;
}

/**
 * I nomi che si usano a scuola in Italia: digitandoli il campo li trasforma in
 * un operatore, come MathLive fa già con «sin». «sen» resta scritto così, e il
 * motore lo accetta; «tg» e «arctg» diventano «tan» e «arctan».
 */
const ITALIAN_NAMES = {
  sen: "\\operatorname{sen}",
  tg: "\\tan",
  arctg: "\\arctan",
};

function enableItalianNames(field: MathfieldElement): void {
  const apply = (): void => {
    field.inlineShortcuts = { ...field.inlineShortcuts, ...ITALIAN_NAMES };
  };
  // Prima del montaggio nel DOM MathLive non permette di leggere le scorciatoie.
  try {
    apply();
  } catch {
    field.addEventListener("mount", apply, { once: true });
  }
}

/**
 * «\» aprirebbe la modalità LaTeX di MathLive: ciò che si scrive dopo non è più
 * una formula e resta nel campo anche riaprendo l'enigma. Qui il tasto non fa nulla.
 */
function blockLatexMode(field: MathfieldElement): void {
  field.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "\\") event.preventDefault();
    },
    { capture: true },
  );
}

/** Ciò che serve a ogni campo in cui si scrive una derivata, con o senza tastierino. */
export function prepareMathField(field: MathfieldElement): void {
  enableItalianNames(field);
  blockLatexMode(field);
  // Senza, MathLive disegna «2,5» come un elenco: «2, 5».
  if (lang() === "it") (field.constructor as typeof MathfieldElement).decimalSeparator = ",";
}

/**
 * La risposta da mandare alla verifica. In italiano la virgola fra due cifre è
 * quella decimale e diventa un punto; in inglese separa le migliaia, e resta.
 */
export function readAnswer(field: Pick<MathfieldElement, "getValue">): string {
  const text = field.getValue("ascii-math").trim();
  return lang() === "it" ? text.replace(/(?<=\d),(?=\d)/g, ".") : text;
}

/** Collega tastierino, acceleratori e selettore di modalità al campo risposta. */
export function mountKeyboard(options: {
  field: MathfieldElement;
  pad: HTMLElement;
  accelerators: HTMLElement;
  switches: readonly HTMLButtonElement[];
}): void {
  const { field, pad, accelerators, switches } = options;
  // La tastiera virtuale di MathLive non si apre mai: la sostituisce il tastierino.
  field.mathVirtualKeyboardPolicy = "manual";
  prepareMathField(field);

  pad.replaceChildren(...PAD_ROWS.flat().map((padKey) => keyButton(padKey, field)));
  accelerators.prepend(...ACCELERATORS.map((padKey) => keyButton(padKey, field)));

  let current = initialMode();
  // Il campo di MathLive riceve i tasti da un elemento interno con
  // `inputmode="none"`: con la tastiera del dispositivo serve "text".
  const syncInputMode = (): void => {
    const sink = field.shadowRoot?.querySelector<HTMLElement>('[part="keyboard-sink"]');
    sink?.setAttribute("inputmode", current === "dispositivo" ? "text" : "none");
  };
  field.addEventListener("focusin", syncInputMode);

  const apply = (mode: KeyboardMode, refocus: boolean): void => {
    current = mode;
    syncInputMode();
    pad.hidden = mode !== "matematica";
    accelerators.hidden = mode !== "dispositivo";
    for (const button of switches) {
      button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    }
    if (refocus) {
      // Riprendere il focus fa comparire (o sparire) la tastiera di sistema.
      field.blur();
      field.focus();
    }
  };

  for (const button of switches) {
    button.addEventListener("click", () => {
      const mode = button.dataset.mode === "dispositivo" ? "dispositivo" : "matematica";
      localStorage.setItem(STORAGE_KEY, mode);
      apply(mode, !field.disabled);
    });
  }
  apply(current, false);
}
