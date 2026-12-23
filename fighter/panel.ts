import { convertLatexToMarkup, type MathfieldElement } from "mathlive";
import { restartAnimation } from "../shared/dom";
import { PAD_ROWS, enableItalianSine, type PadKey } from "../shared/keyboard";
import type { PlayerState, Reveal } from "./battle";
import { ABILITIES, type Ability, type Character } from "./characters";
import { BALANCE, comboMultiplier, type AttackLevel } from "./config";
import { FAMILY_NAMES, type Exercise } from "./exercises";
import { play } from "./sound";

/**
 * Pannello di un combattente: esercizio, risposta, combo, barra speciale,
 * attacchi in arrivo. Mostra lo stato del motore; le azioni del giocatore
 * escono come callback.
 */

export interface PanelActions {
  submit(answer: string): void;
  skip(): void;
  special(): void;
}

const DIFFICULTY_NAMES = { easy: "Facile", medium: "Media", hard: "Difficile" } as const;
const ATTACK_MARKS: Record<AttackLevel, string> = { medium: "!", hard: "!!", boss: "BOSS" };
const ATTACK_NAMES: Record<AttackLevel, string> = {
  medium: "media",
  hard: "difficile",
  boss: "boss: una funzione composta",
};

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = "",
  text = "",
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function mathField(readOnly: boolean, label: string): MathfieldElement {
  const field = document.createElement("math-field") as MathfieldElement;
  if (readOnly) field.setAttribute("read-only", "");
  field.setAttribute("aria-label", label);
  field.mathVirtualKeyboardPolicy = "manual";
  enableItalianSine(field);
  return field;
}

/** La scritta sotto la barra della tecnica speciale. */
function meterText(ability: Ability, ready: boolean, usable: boolean): string {
  if (!ready) return ability.name;
  return usable ? `SPECIAL READY · ${ability.name}` : `Carica · aspetta ${ability.target}`;
}

/** Un termine con segno meno va fra parentesi per restare leggibile dopo un «+». */
function chainTermLatex(latex: string): string {
  return /^\s*[-−]/.test(latex) ? `\\left(${latex}\\right)` : latex;
}

export function portrait(character: Character, side: 0 | 1): HTMLElement {
  const box = el("div", `portrait side-${side}`);
  box.style.setProperty("--hue", String(character.hue));
  box.setAttribute("aria-hidden", "true");
  const image = document.createElement("img");
  image.src = character.portrait;
  image.alt = "";
  image.loading = "lazy";
  box.append(image);
  return box;
}

export class Panel {
  readonly root: HTMLElement;
  private readonly formula: MathfieldElement;
  private readonly answer: MathfieldElement;
  private readonly tags: HTMLElement;
  private readonly comboValue: HTMLElement;
  private readonly comboMult: HTMLElement;
  private readonly meterFill: HTMLElement;
  private readonly meterLabel: HTMLElement;
  private readonly chainStrip: HTMLElement;
  private readonly chainCount: HTMLElement;
  private chainRendered = -1;
  private readonly incoming: HTMLElement;
  private readonly revealBox: HTMLElement;
  private readonly revealTitle: HTMLElement;
  private readonly revealFormula: MathfieldElement;
  private readonly feedback: HTMLElement;
  private readonly solution: MathfieldElement;
  private readonly specialButton: HTMLButtonElement;
  private readonly buttons: HTMLButtonElement[] = [];
  private readonly thinking: HTMLElement;
  private readonly thinkingFill: HTMLElement;
  private feedbackTimer = 0;
  private enabled = false;

  constructor(
    private readonly state: PlayerState,
    readonly isCpu: boolean,
    label: string,
    private readonly actions: PanelActions,
  ) {
    const { character, index } = state;
    const ability = character.ability ? ABILITIES[character.ability] : null;
    const root = el("section", `panel side-${index}${isCpu ? " is-cpu" : ""}`);
    root.style.setProperty("--hue", String(character.hue));
    root.setAttribute("aria-label", `${label}: ${character.name}`);
    this.root = root;

    // Testata: ritratto, nome, specializzazione, attacchi in arrivo.
    const head = el("header", "panel-head");
    const who = el("div", "who");
    who.append(
      el("p", "player-tag", label),
      el("h2", "fighter-name", character.name),
      el("p", "fighter-spec", `${character.years} · ${character.place}`),
    );
    this.incoming = el("div", "incoming");
    this.incoming.setAttribute("aria-live", "polite");
    head.append(portrait(character, index), who, this.incoming);

    // Combo e barra speciale.
    const gauges = el("div", "gauges");
    const combo = el("div", "combo");
    this.comboValue = el("strong", "combo-value", "0");
    this.comboMult = el("span", "combo-mult", "");
    combo.append(el("span", "combo-label", "Combo"), this.comboValue, this.comboMult);
    const meter = el("div", "meter");
    meter.setAttribute("role", "meter");
    meter.hidden = !ability;
    meter.setAttribute("aria-label", `Barra speciale: ${ability?.name ?? "nessuna"}`);
    meter.setAttribute("aria-valuemin", "0");
    meter.setAttribute("aria-valuemax", String(BALANCE.meter.max));
    this.meterFill = el("span", "meter-fill");
    this.meterLabel = el("span", "meter-label", ability?.name ?? "");
    meter.append(this.meterFill, this.meterLabel);
    gauges.append(combo, meter);

    // Catena: la derivata accumulata, addendo per addendo.
    const chain = el("div", "chain");
    this.chainCount = el("span", "chain-count", "Catena · 0");
    this.chainCount.setAttribute("aria-live", "polite");
    this.chainStrip = el("div", "chain-strip");
    this.chainStrip.setAttribute("aria-label", "Catena delle derivate risolte");
    this.chainStrip.addEventListener("scroll", () => this.syncChainFade());
    const chainLabel = el("span", "chain-label", "f′(x) =");
    chain.append(chainLabel, this.chainStrip, this.chainCount);

    // Esercizio.
    const exercise = el("div", "exercise");
    this.tags = el("p", "tags");
    const formulaRow = el("div", "formula-row");
    this.formula = mathField(true, "Funzione da derivare");
    this.formula.className = "formula";
    formulaRow.append(el("span", "ddx", "d/dx"), this.formula);
    exercise.append(this.tags, formulaRow);
    if (!isCpu) {
      this.chainCount.classList.add("is-inline");
      exercise.append(this.chainCount);
    }

    // Passaggio risolto dalla tecnica speciale.
    this.revealBox = el("div", "reveal");
    this.revealBox.hidden = true;
    this.revealTitle = el("p", "reveal-title");
    this.revealFormula = mathField(true, "Passaggio risolto");
    this.revealFormula.className = "reveal-formula";
    this.revealBox.append(this.revealTitle, this.revealFormula);

    // Risposta.
    const answerRow = el("div", "answer-row");
    this.answer = mathField(isCpu, isCpu ? "Risposta della CPU" : `Derivata, ${label}`);
    this.answer.className = "answer";
    this.answer.placeholder = "?";
    this.answer.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        this.trySubmit();
      }
    });
    if (isCpu) {
      answerRow.append(el("span", "eq", "="), this.answer);
    } else {
      // La somma arriva dentro il campo: i termini già risolti sono il
      // prefisso di ciò che si scrive, e il nuovo termine si aggiunge con «+».
      answerRow.classList.add("has-chain");
      answerRow.append(chainLabel, this.chainStrip, this.answer);
    }
    answerRow.hidden = isCpu;

    this.thinking = el("div", "thinking");
    this.thinkingFill = el("span", "thinking-fill");
    this.thinking.append(el("span", "thinking-label", "La CPU deriva…"), this.thinkingFill);
    this.thinking.hidden = !isCpu;

    const feedbackRow = el("div", "feedback-row");
    this.feedback = el("p", "feedback");
    this.feedback.setAttribute("aria-live", "polite");
    this.solution = mathField(true, "Soluzione dell'esercizio passato");
    this.solution.className = "solution";
    this.solution.hidden = true;
    feedbackRow.append(this.feedback, this.solution);

    // Tastierino e azioni.
    const pad = el("div", "pad");
    pad.hidden = isCpu;
    pad.append(...PAD_ROWS.flat().map((key) => this.padButton(key)));

    const actionsRow = el("div", "actions");
    this.specialButton = this.actionButton("special", "Speciale", () => this.actions.special());
    const skip = this.actionButton("skip", "Passa", () => this.actions.skip());
    const send = this.actionButton("send", "Invia ⏎", () => this.trySubmit());
    this.specialButton.hidden = !ability;
    actionsRow.append(this.specialButton, skip, send);
    actionsRow.hidden = isCpu;

    root.append(
      head,
      gauges,
      ...(isCpu ? [chain] : []),
      exercise,
      this.revealBox,
      answerRow,
      this.thinking,
      feedbackRow,
      pad,
      actionsRow,
    );
  }

  focus(): void {
    if (!this.isCpu) this.answer.focus();
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.answer.disabled = !enabled && !this.isCpu;
    for (const button of this.buttons) button.disabled = !enabled;
    this.specialButton.disabled = true;
  }

  showExercise(exercise: Exercise, attack: AttackLevel | null, attacksEnabled = true): void {
    this.formula.setValue(exercise.latex);
    this.answer.setValue("");
    this.revealBox.hidden = true;
    this.tags.replaceChildren(
      el("span", "tag family", FAMILY_NAMES[exercise.primaryFamily]),
      el("span", `tag diff-${exercise.difficulty}`, DIFFICULTY_NAMES[exercise.difficulty]),
    );
    if (this.state.character.favoredFamilies?.includes(exercise.primaryFamily)) {
      this.tags.append(el("span", "tag favored", "Bonus +15%"));
    }
    if (attack) {
      this.tags.append(
        el(
          "span",
          `tag ${attacksEnabled ? "attacked" : "advanced"}`,
          attacksEnabled ? "Attacco ricevuto" : "Catena in salita",
        ),
      );
    }
    this.root.classList.toggle("is-attacked", attack !== null && attacksEnabled);
    this.root.classList.toggle("is-spike", attack !== null && !attacksEnabled);
    const boss = exercise.primaryFamily === "chain";
    this.root.classList.toggle("is-boss", boss);
    if (boss) {
      this.banner(
        attacksEnabled ? "BOSS! Funzione composta" : "SPIKE! Funzione composta",
        "attack",
      );
    }
    this.pulse(this.formula.parentElement ?? this.formula, "pop");
  }

  showReveal(reveal: Reveal): void {
    this.revealTitle.textContent = reveal.ability.name;
    this.revealFormula.setValue(`${reveal.step.label}\\;\\Rightarrow\\;${reveal.step.latex}`);
    this.revealBox.hidden = false;
    if (reveal.step.prefill && !this.isCpu) this.answer.setValue(reveal.step.prefill);
    this.banner(reveal.ability.name.toUpperCase(), "special");
    this.pulse(this.revealBox, "flash");
  }

  showPoints(points: number, multiplier: number, bonus: boolean): void {
    const pop = el("span", "points-pop", `+${points}`);
    if (multiplier > 1) pop.append(el("small", "", ` ×${multiplier.toLocaleString("it-IT")}`));
    if (bonus) pop.append(el("small", "bonus", " bonus"));
    this.root.append(pop);
    window.setTimeout(() => pop.remove(), 1100);
    this.pulse(this.comboValue.parentElement ?? this.comboValue, "pop");
    if (!this.isCpu) this.message("Esatto!", "good");
  }

  /** Errore: mostra la soluzione in rosso, che sfuma; l'esercizio cambia. */
  showWrong(lostCombo: number, previous: Exercise): void {
    this.message(
      lostCombo > 1 ? `Non ancora — combo ×${lostCombo} persa. Era:` : "Non ancora. Era:",
      "bad",
      previous.derivativeLatex,
    );
    this.pulse(this.isCpu ? this.thinking : this.answer, "shake");
  }

  showSkip(previous: Exercise): void {
    this.message("Passato. Era:", "neutral", previous.derivativeLatex);
  }

  /** La CPU non scrive: mostra la derivata dell'esercizio che ha appena risolto. */
  showCpuAnswer(exercise: Exercise): void {
    this.message("Risolto:", "good", exercise.derivativeLatex);
  }

  showSyntax(): void {
    this.message("Formula incompleta: controlla parentesi e operatori", "neutral");
  }

  incomingAttack(level: AttackLevel): void {
    this.banner(
      level === "boss"
        ? "ATTACCO! Arriva un boss"
        : `ATTACCO! Prossimo esercizio ${ATTACK_NAMES[level]}`,
      "attack",
    );
    this.pulse(this.root, "hit");
  }

  blockedAttack(): void {
    this.message("Coda piena: l'avversario ha già due attacchi in arrivo", "neutral");
  }

  specialReady(usable: boolean): void {
    this.banner(usable ? "SPECIAL READY" : "BARRA PIENA", "ready");
  }

  /** Aggiorna i valori che cambiano a ogni fotogramma. */
  /** `usable`: la tecnica ha un passaggio da risolvere nell'esercizio corrente. */
  render(cpuProgress: number, usable: boolean): void {
    this.renderChain();
    const { combo, meter, incoming } = this.state;
    this.comboValue.textContent = String(combo);
    this.comboMult.textContent =
      combo > 0 ? `×${comboMultiplier(combo).toLocaleString("it-IT")}` : "";
    this.root.dataset.combo = String(Math.min(combo, 5));
    this.meterFill.style.width = `${meter}%`;
    const ready = meter >= BALANCE.meter.max;
    this.meterFill.parentElement?.setAttribute("aria-valuenow", String(meter));
    const ability = this.state.character.ability && ABILITIES[this.state.character.ability];
    this.meterLabel.textContent = ability ? meterText(ability, ready, usable) : "";
    this.root.classList.toggle("is-ready", ready && usable);
    this.root.classList.toggle("is-charged", ready && !usable && !this.state.reveal);
    if (!this.isCpu) this.specialButton.disabled = !usable || !this.enabled;
    const pips = incoming.map(
      (level) =>
        `<span class="pip pip-${level}" title="Attacco ${ATTACK_NAMES[level]}">${ATTACK_MARKS[level]}</span>`,
    );
    const html = pips.length ? `<span class="incoming-label">In arrivo</span>${pips.join("")}` : "";
    if (this.incoming.innerHTML !== html) this.incoming.innerHTML = html;
    if (this.isCpu) this.thinkingFill.style.width = `${Math.round(cpuProgress * 100)}%`;
  }

  /** Ridisegna la catena solo quando cresce: un addendo per termine risolto. */
  private renderChain(): void {
    const { chain } = this.state;
    if (chain.length === this.chainRendered) return;
    this.chainRendered = chain.length;
    this.chainCount.textContent = `Catena · ${chain.length}`;
    this.chainCount.setAttribute("aria-label", `${chain.length} termini nella catena`);
    if (!chain.length) {
      this.chainStrip.replaceChildren(
        ...(this.isCpu ? [el("span", "chain-empty", "Il primo termine costruisce la catena")] : []),
      );
      return;
    }
    const children: HTMLElement[] = [];
    chain.forEach((term, index) => {
      if (index > 0) children.push(el("span", "chain-plus", "+"));
      const chip = el(
        "span",
        `chain-term${term.skipped ? " is-skipped" : ""}${term.missed ? " is-missed" : ""}`,
      );
      chip.innerHTML = convertLatexToMarkup(chainTermLatex(term.latex));
      if (term.skipped && index === chain.length - 1) chip.classList.add("is-new");
      if (term.skipped) chip.title = term.missed ? "Sbagliato" : "Passato";
      children.push(chip);
    });
    // Nel campo di risposta la catena finisce con il «+» che introduce il nuovo termine.
    if (!this.isCpu) children.push(el("span", "chain-plus", "+"));
    this.chainStrip.replaceChildren(...children);
    // Il markup statico viene misurato dopo il layout: ancora la vista all'ultimo addendo.
    const toEnd = (): void => {
      this.chainStrip.scrollLeft = this.chainStrip.scrollWidth;
      this.syncChainFade();
    };
    toEnd();
    requestAnimationFrame(toEnd);
    const last = children.at(this.isCpu ? -1 : -2);
    if (last) this.pulse(last, "pop");
  }

  /** Sfuma il bordo sinistro e segna i termini fuori vista quando la catena scorre. */
  private syncChainFade(): void {
    const scrolled = this.chainStrip.scrollLeft > 2;
    this.chainStrip.classList.toggle("is-scrolled", scrolled);
    this.chainStrip.parentElement?.classList.toggle("is-scrolled", scrolled);
  }

  private trySubmit(): void {
    if (this.answer.disabled || this.isCpu) return;
    const value = this.answer.getValue("ascii-math").trim();
    this.actions.submit(value);
  }

  private message(text: string, tone: "good" | "bad" | "neutral", latex?: string): void {
    this.feedback.textContent = text;
    this.feedback.dataset.tone = tone;
    if (latex) this.solution.setValue(latex);
    this.solution.hidden = !latex;
    // La soluzione di un errore compare in rosso e sfuma; il reflow riavvia l'animazione.
    this.solution.classList.remove("is-fading");
    void this.solution.offsetWidth;
    if (latex && tone !== "good") this.solution.classList.add("is-fading");
    window.clearTimeout(this.feedbackTimer);
    this.feedbackTimer = window.setTimeout(() => {
      this.feedback.textContent = "";
      this.solution.hidden = true;
    }, 3500);
  }

  private banner(text: string, kind: "special" | "attack" | "ready"): void {
    const banner = el("div", `banner banner-${kind}`, text);
    this.root.append(banner);
    window.setTimeout(() => banner.remove(), 1400);
  }

  private pulse(node: HTMLElement, name: string): void {
    restartAnimation(node, `fx-${name}`);
  }

  private actionButton(kind: string, text: string, run: () => void): HTMLButtonElement {
    const button = el("button", `action action-${kind}`, text);
    button.type = "button";
    this.bindPress(button, run);
    this.buttons.push(button);
    return button;
  }

  /**
   * I tasti reagiscono al `pointerdown` e non prendono il focus: su uno
   * schermo multitouch (LIM, tablet) i due giocatori premono insieme, e la
   * tastiera fisica resta al campo che la sta usando.
   */
  private bindPress(button: HTMLButtonElement, run: () => void): void {
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      if (!button.disabled) run();
    });
    button.addEventListener("click", (event) => {
      // Attivazione da tastiera (Invio o spazio sul pulsante).
      if (event.detail === 0 && !button.disabled) run();
    });
  }

  private padButton(key: PadKey): HTMLButtonElement {
    const button = el("button", `pad-key is-${key.kind}`, key.label);
    button.type = "button";
    button.title = key.name;
    button.tabIndex = -1;
    if (key.label !== key.name) button.setAttribute("aria-label", key.name);
    this.bindPress(button, () => {
      if (this.answer.disabled) return;
      if (key.command) this.answer.executeCommand(key.command);
      else if (key.insert) this.answer.insert(key.insert, { selectionMode: "placeholder" });
      play("click", 1, 0.25);
    });
    this.buttons.push(button);
    return button;
  }
}
