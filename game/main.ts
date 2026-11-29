import "mathlive";
import type { MathfieldElement } from "mathlive";
import campaign from "../content/campaign.json";
import { keyboardLayouts } from "./keyboard";
import { plainScene } from "./plain";
import { COURT, frameScene, mountScene, type MechanismKind, type SceneDefinition } from "./scene";
import { TOWER } from "./tower";
import { verifyDerivative, type VerificationStatus } from "./verify";
import "./style.css";

interface Mechanism {
  id: string;
  name: string;
  kind: MechanismKind;
  icon: string;
  functionDisplay: string;
  functionSympy: string;
  functionLatex: string;
  derivativeSympy: string;
  prompt: string;
  rule: string;
  difficulty: number;
  targetSeconds: number;
  /** Il meccanismo d'uscita si sblocca dopo tutti gli altri. */
  exit?: boolean;
  /** Meccanismo segreto: nei contenuti, ma il gioco non lo mostra ancora. */
  secret?: boolean;
  hints: string[];
}

interface RoomCopy {
  eyebrow: string;
  welcomeTitle: string;
  welcomeCopy: string;
  enter: string;
  completeState: string;
  completionEyebrow: string;
  completionTitle: string;
  admire: string;
  resetToast: string;
  exitUnlocked: string;
  /** Pulsante verso il capitolo successivo; manca nell'ultimo. */
  next?: string;
}

interface Room {
  id: string;
  number: number;
  /** Valore di `?stanza=` nell'indirizzo. */
  slug: string;
  name: string;
  hour: string;
  theme: string;
  /** `court`, `tower` oppure `plain` per la schermata semplice. */
  scene: string;
  intro: string;
  outro: string;
  copy: RoomCopy;
  mechanisms: Mechanism[];
}

interface Campaign {
  version: string;
  title: string;
  rooms: Room[];
}

interface MechanismProgress {
  solved: boolean;
  attempts: number;
  errors: number;
  hintsUsed: number;
  startedAt: number | null;
  completedAt: number | null;
  score: number;
}

interface DemoState {
  version: string;
  mechanisms: Record<string, MechanismProgress>;
}

const SCENES: Record<string, SceneDefinition> = { court: COURT, tower: TOWER };

const data = campaign as Campaign;

const mainMechanisms = (target: Room): Mechanism[] => target.mechanisms.filter((m) => !m.secret);
const storageKey = (target: Room): string => `palazzo-derivate:gioco:${target.slug}`;

/**
 * Senza `?stanza=` il gioco riprende dal primo capitolo non ancora completato.
 * Con `?stanza=` apre quel capitolo anche se è chiuso: serve a rivedere le
 * stanze una alla volta finché non c'è il pannello insegnante.
 */
function selectRoom(): Room {
  const slug = new URLSearchParams(window.location.search).get("stanza");
  const found =
    data.rooms.find((candidate) => candidate.slug === slug) ??
    data.rooms.find((candidate) => !isStoredRoomComplete(candidate)) ??
    data.rooms[0];
  if (!found) throw new Error("Nessun capitolo configurato.");
  return found;
}

const room = selectRoom();
const roomIndex = data.rooms.indexOf(room);
const nextRoom = data.rooms[roomIndex + 1];
const mechanisms = mainMechanisms(room);
const scene = SCENES[room.scene] ?? plainScene(mechanisms.map((mechanism) => mechanism.icon));
const STORAGE_KEY = storageKey(room);
const ENTERED_KEY = `palazzo-derivate:gioco-entered:${room.slug}`;
const MAX_SCORE = mechanisms.length * 100;

function element<T extends HTMLElement = HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Elemento mancante: ${id}`);
  return found as T;
}

function emptyProgress(): MechanismProgress {
  return {
    solved: false,
    attempts: 0,
    errors: 0,
    hintsUsed: 0,
    startedAt: null,
    completedAt: null,
    score: 0,
  };
}

function freshState(target: Room = room): DemoState {
  return {
    version: data.version,
    mechanisms: Object.fromEntries(mainMechanisms(target).map((m) => [m.id, emptyProgress()])),
  };
}

function loadState(target: Room = room): DemoState {
  try {
    const raw = window.localStorage.getItem(storageKey(target));
    if (!raw) return freshState(target);
    const saved = JSON.parse(raw) as Partial<DemoState>;
    if (saved.version !== data.version || !saved.mechanisms) return freshState(target);
    const state = freshState(target);
    for (const mechanism of mainMechanisms(target)) {
      const candidate = saved.mechanisms[mechanism.id];
      if (!candidate || typeof candidate !== "object") continue;
      state.mechanisms[mechanism.id] = {
        solved: candidate.solved === true,
        attempts: counter(candidate.attempts),
        errors: counter(candidate.errors),
        hintsUsed: Math.min(counter(candidate.hintsUsed), mechanism.hints.length),
        startedAt: timestamp(candidate.startedAt),
        completedAt: timestamp(candidate.completedAt),
        score: Math.min(100, counter(candidate.score)),
      };
    }
    return state;
  } catch {
    return freshState(target);
  }
}

/** Un capitolo è completo quando tutti i suoi meccanismi principali sono risolti. */
function isStoredRoomComplete(target: Room): boolean {
  const saved = loadState(target);
  return mainMechanisms(target).every((m) => saved.mechanisms[m.id]?.solved === true);
}

/** Il primo capitolo è sempre aperto; gli altri dopo il completamento del precedente. */
function isRoomOpen(index: number): boolean {
  const previous = data.rooms[index - 1];
  return !previous || isStoredRoomComplete(previous);
}

function counter(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function timestamp(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
}

const state = loadState();
let activeMechanismId: string | null = null;
let toastTimer = 0;

function save(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // La demo continua anche quando lo storage non è disponibile.
  }
}

function progressOf(id: string): MechanismProgress {
  return state.mechanisms[id] ?? emptyProgress();
}

function solvedCount(): number {
  return mechanisms.filter((m) => progressOf(m.id).solved).length;
}

function totalScore(): number {
  return mechanisms.reduce((sum, m) => sum + progressOf(m.id).score, 0);
}

function totalAttempts(): number {
  return mechanisms.reduce((sum, m) => sum + progressOf(m.id).attempts, 0);
}

function totalHints(): number {
  return mechanisms.reduce((sum, m) => sum + progressOf(m.id).hintsUsed, 0);
}

function totalActiveMs(): number {
  return mechanisms.reduce((sum, m) => {
    const progress = progressOf(m.id);
    if (progress.startedAt === null || progress.completedAt === null) return sum;
    return sum + (progress.completedAt - progress.startedAt);
  }, 0);
}

function formatTime(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.round(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function isRoomComplete(): boolean {
  return solvedCount() === mechanisms.length;
}

function isLocked(mechanism: Mechanism): boolean {
  if (!mechanism.exit || progressOf(mechanism.id).solved) return false;
  return mechanisms.some((other) => !other.exit && !progressOf(other.id).solved);
}

function render(): void {
  renderDeviceRow();
  renderPanel();
}

/**
 * Accende nella scena i meccanismi risolti. È separata da `render` perché la
 * reazione deve partire quando il dialogo dell'enigma si è chiuso e si vede.
 */
function renderScene(): void {
  for (const mechanism of mechanisms) {
    element("scene")
      .querySelector(`.layer[data-kind="${mechanism.kind}"]`)
      ?.classList.toggle("is-on", progressOf(mechanism.id).solved);
  }
  element("room-stage").classList.toggle("is-complete", isRoomComplete());
}

function frame(): void {
  const stage = element("room-stage");
  const hud = element("hud");
  const row = element("device-row");
  frameScene(element("scene"), scene, {
    top: hud.offsetTop + hud.offsetHeight,
    bottom: stage.clientHeight - row.offsetTop,
  });
}

function renderDeviceRow(): void {
  const row = element("device-row");
  row.replaceChildren();
  mechanisms.forEach((mechanism) => {
    row.append(deviceCard(mechanism));
  });
}

function deviceCard(mechanism: Mechanism): HTMLButtonElement {
  const progress = progressOf(mechanism.id);
  const button = document.createElement("button");
  button.type = "button";
  const locked = isLocked(mechanism);
  button.className = `device${progress.solved ? " is-solved" : ""}${locked ? " is-locked" : ""}`;
  button.disabled = locked;
  button.dataset.kind = mechanism.kind;
  button.dataset.mechanismId = mechanism.id;
  button.setAttribute(
    "aria-label",
    `${mechanism.name}. ${
      progress.solved
        ? `Riattivato con ${progress.score} punti`
        : locked
          ? "Bloccato: si sblocca dopo gli altri tre meccanismi"
          : "Da riattivare"
    }.`,
  );
  button.addEventListener("click", () => openPuzzle(mechanism));

  const icon = document.createElement("span");
  icon.className = "device-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = scene.icons[mechanism.kind] ?? "";

  const name = document.createElement("span");
  name.className = "device-name";
  name.textContent = mechanism.name;

  const status = document.createElement("span");
  status.className = "device-status";
  status.textContent = progress.solved
    ? `★ acceso · ${progress.score} punti`
    : locked
      ? "bloccato · prima gli altri tre"
      : `spento · ${mechanism.rule}`;

  button.append(icon, name, status);
  return button;
}

function renderPanel(): void {
  const solved = solvedCount();
  element("hud-score").textContent = String(totalScore());
  element("hud-max").textContent = `/ ${MAX_SCORE}`;
  element("hud-stars").replaceChildren(
    ...mechanisms.map((_, index) => {
      const star = document.createElement("span");
      star.className = index < solved ? "star is-lit" : "star";
      return star;
    }),
  );
  element("room-title").textContent = room.name;
  element("scene-state").textContent = isRoomComplete()
    ? room.copy.completeState
    : `${solved} / ${mechanisms.length} meccanismi riattivati`;
}

function openPuzzle(mechanism: Mechanism): void {
  if (isLocked(mechanism)) return;
  activeMechanismId = mechanism.id;
  const progress = progressOf(mechanism.id);
  if (progress.startedAt === null) {
    progress.startedAt = Date.now();
    save();
  }

  const dialog = element<HTMLDialogElement>("puzzle-dialog");
  element("puzzle-step").textContent = mechanism.name.toUpperCase();
  element("puzzle-difficulty").textContent = `${"◆".repeat(mechanism.difficulty)}${"◇".repeat(
    Math.max(0, 3 - mechanism.difficulty),
  )} COMPLESSITÀ`;
  element("puzzle-title").textContent = mechanism.name;
  element("puzzle-prompt").textContent = mechanism.prompt;
  const functionField = element<MathfieldElement>("function-field");
  functionField.readOnly = true;
  functionField.setValue(mechanism.functionLatex);

  const answer = element<MathfieldElement>("answer-field");
  answer.setValue("");
  answer.disabled = progress.solved;
  const submit = element<HTMLButtonElement>("submit-answer");
  submit.disabled = progress.solved;
  setSubmitLabel(progress.solved ? "Completato" : "Verifica e attiva", progress.solved ? "✓" : "✦");
  resetAnswerState();
  const feedback = element("verification-feedback");
  feedback.hidden = true;
  feedback.replaceChildren();
  feedback.className = "feedback";
  renderHints(mechanism, progress);

  if (!dialog.open) dialog.showModal();
  if (progress.solved) {
    showFeedback({
      status: "correct",
      message: "Questo meccanismo è già attivo. Puoi rivedere gli indizi consultati.",
    });
  } else {
    window.setTimeout(() => answer.focus(), 80);
  }
}

function renderHints(mechanism: Mechanism, progress: MechanismProgress): void {
  const list = element<HTMLOListElement>("hint-list");
  list.replaceChildren();
  mechanism.hints.slice(0, progress.hintsUsed).forEach((hint) => {
    const item = document.createElement("li");
    item.textContent = hint;
    list.append(item);
  });
  element("hint-count").textContent = `${progress.hintsUsed} / ${mechanism.hints.length}`;
  const button = element<HTMLButtonElement>("hint-button");
  button.hidden = progress.solved || progress.hintsUsed >= mechanism.hints.length;
  element("hint-button-label").textContent =
    progress.hintsUsed === 0 ? "Rivela il primo indizio" : "Rivela un altro indizio";
}

function revealHint(): void {
  if (!activeMechanismId) return;
  const mechanism = mechanisms.find((m) => m.id === activeMechanismId);
  if (!mechanism) return;
  const progress = progressOf(mechanism.id);
  if (progress.solved || progress.hintsUsed >= mechanism.hints.length) return;
  progress.hintsUsed += 1;
  save();
  renderHints(mechanism, progress);
}

function setSubmitLabel(label: string, icon: string): void {
  const submit = element<HTMLButtonElement>("submit-answer");
  submit.replaceChildren();
  const text = document.createElement("span");
  text.textContent = label;
  const rune = document.createElement("span");
  rune.setAttribute("aria-hidden", "true");
  rune.textContent = icon;
  submit.append(text, rune);
}

function showFeedback(result: { status: VerificationStatus | "correct"; message: string }): void {
  const feedback = element<HTMLDivElement>("verification-feedback");
  feedback.className = `feedback ${result.status}`;
  feedback.replaceChildren();
  const icon = document.createElement("span");
  icon.className = "feedback-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = result.status === "correct" ? "✓" : result.status === "incorrect" ? "↻" : "!";
  const copy = document.createElement("span");
  copy.className = "feedback-copy";
  if (result.status === "correct") {
    const title = document.createElement("strong");
    title.className = "feedback-title";
    title.textContent = "Ben fatto!";
    const line = document.createElement("span");
    line.textContent = result.message;
    copy.append(title, line);
  } else {
    copy.textContent = result.message;
  }
  feedback.append(icon, copy);
  feedback.hidden = false;
  if (result.status === "correct") {
    feedback.classList.add("is-celebrating");
  }
}

function resetAnswerState(): void {
  const row = element("answer-row");
  row.classList.remove("is-correct", "is-error", "is-shaking");
}

function playError(): void {
  const row = element("answer-row");
  row.classList.remove("is-correct", "is-error", "is-shaking");
  void row.offsetWidth;
  row.classList.add("is-error", "is-shaking");
  window.setTimeout(() => row.classList.remove("is-shaking"), 380);
}

function recordAttempt(mechanism: Mechanism, status: VerificationStatus): number | null {
  const progress = progressOf(mechanism.id);
  if (progress.solved) return progress.score;
  progress.attempts += 1;
  if (status !== "correct") {
    progress.errors += 1;
    save();
    renderPanel();
    return null;
  }
  const elapsedSeconds = progress.startedAt ? (Date.now() - progress.startedAt) / 1000 : 0;
  progress.score =
    (progress.attempts === 1 ? 50 : 0) +
    (progress.hintsUsed === 0 ? 25 : 0) +
    (progress.errors === 0 ? 15 : 0) +
    (elapsedSeconds <= mechanism.targetSeconds ? 10 : 0);
  progress.solved = true;
  progress.completedAt = Date.now();
  save();
  return progress.score;
}

function completeRoomIfDone(): void {
  if (!isRoomComplete()) return;
  renderPanel();
  // Il lampo di luce parte alla chiusura della modale dell'enigma; il
  // riepilogo compare dopo che la scena ha iniziato ad animarsi.
  window.setTimeout(showCompletion, 3200);
}

function showCompletion(): void {
  element("final-score").textContent = String(totalScore());
  element("final-attempts").textContent = String(totalAttempts());
  element("final-hints").textContent = String(totalHints());
  element("final-time").textContent = formatTime(totalActiveMs());
  const dialog = element<HTMLDialogElement>("completion-dialog");
  if (!dialog.open) dialog.showModal();
  element<HTMLButtonElement>(nextRoom ? "next-room" : "close-completion").focus();
}

interface VerificationResult {
  status: VerificationStatus;
  message: string;
}

/**
 * La verifica simbolica vera è il backend SymPy (`/api`), presente in sviluppo
 * con `npm run dev`. Online, su GitHub Pages, il backend non c'è: si usa la
 * verifica di prova locale di `verify.ts`.
 */
const backendAvailable: Promise<boolean> = (async () => {
  try {
    const response = await fetch("/api/health", { signal: AbortSignal.timeout(2500) });
    if (!response.ok) return false;
    const body = (await response.json()) as { status?: string };
    return body.status === "ok";
  } catch {
    return false;
  }
})();

async function verify(mechanism: Mechanism, answer: string): Promise<VerificationResult> {
  if (await backendAvailable) {
    try {
      const response = await fetch(`/api/puzzles/${encodeURIComponent(mechanism.id)}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer }),
        signal: AbortSignal.timeout(10_000),
      });
      if (response.ok) return (await response.json()) as VerificationResult;
    } catch {
      // Se il backend non risponde si ripiega sulla verifica locale.
    }
  }
  return verifyDerivative(answer, mechanism.derivativeSympy);
}

let verifying = false;

async function submitAnswer(): Promise<void> {
  if (!activeMechanismId || verifying) return;
  const mechanism = mechanisms.find((m) => m.id === activeMechanismId);
  if (!mechanism) return;
  const progress = progressOf(mechanism.id);
  if (progress.solved) return;
  const answer = element<MathfieldElement>("answer-field").getValue("ascii-math").trim();
  if (!answer || answer === "?") {
    showFeedback({ status: "syntax_error", message: "Scrivi una derivata prima di verificare." });
    playError();
    return;
  }

  const exit = mechanisms.find((m) => m.exit);
  const exitWasLocked = exit !== undefined && isLocked(exit);
  verifying = true;
  const submit = element<HTMLButtonElement>("submit-answer");
  submit.disabled = true;
  let result: VerificationResult;
  try {
    result = await verify(mechanism, answer);
  } finally {
    verifying = false;
    submit.disabled = false;
  }
  if (activeMechanismId !== mechanism.id) return;
  const score = recordAttempt(mechanism, result.status);
  showFeedback(result);
  if (result.status === "correct") {
    element<MathfieldElement>("answer-field").disabled = true;
    element<HTMLButtonElement>("submit-answer").disabled = true;
    setSubmitLabel("Completato", "✓");
    element("answer-row").classList.add("is-correct");
    const unlocked = exitWasLocked && !isLocked(exit) ? ` ${room.copy.exitUnlocked}` : "";
    showToast(`«${mechanism.name}» si è riattivato. +${score} punti.${unlocked}`, "✓", true);
    render();
    completeRoomIfDone();
    window.setTimeout(() => {
      element<HTMLDialogElement>("puzzle-dialog").close();
      render();
    }, 1500);
  } else {
    playError();
  }
}

function showToast(message: string, icon = "✦", success = false): void {
  window.clearTimeout(toastTimer);
  element("toast-icon").textContent = icon;
  element("toast-message").textContent = message;
  const toast = element("toast");
  toast.className = success ? "toast is-success" : "toast";
  toast.hidden = false;
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 4600);
}

function resetRoom(): void {
  window.clearTimeout(toastTimer);
  state.version = data.version;
  state.mechanisms = Object.fromEntries(mechanisms.map((m) => [m.id, emptyProgress()]));
  save();
  activeMechanismId = null;
  element<HTMLDialogElement>("puzzle-dialog").close();
  element<HTMLDialogElement>("confirm-dialog").close();
  render();
  renderScene();
  showToast(room.copy.resetToast, "↻");
  showWelcome(true);
}

function showWelcome(force = false): void {
  if (!force && sessionStorage.getItem(ENTERED_KEY) === "1") return;
  sessionStorage.removeItem(ENTERED_KEY);
  const dialog = element<HTMLDialogElement>("welcome-dialog");
  if (!dialog.open) dialog.showModal();
  element<HTMLButtonElement>("enter-button").focus();
}

function bind(): void {
  const dialog = element<HTMLDialogElement>("puzzle-dialog");
  const answer = element<MathfieldElement>("answer-field");
  answer.mathVirtualKeyboardPolicy = "auto";
  const keyboard = window.mathVirtualKeyboard;
  keyboard.container = dialog;
  keyboard.layouts = [...keyboardLayouts()];
  const syncKeyboardSpace = (): void => {
    dialog.style.paddingBottom = keyboard.visible ? `${keyboard.boundingRect.height}px` : "";
  };
  keyboard.addEventListener("virtual-keyboard-toggle", syncKeyboardSpace);
  keyboard.addEventListener("geometrychange", syncKeyboardSpace);

  element("enter-button").addEventListener("click", () => {
    sessionStorage.setItem(ENTERED_KEY, "1");
    element<HTMLDialogElement>("welcome-dialog").close();
  });
  element("help-button").addEventListener("click", () => {
    const rules = element<HTMLDialogElement>("rules-dialog");
    if (!rules.open) rules.showModal();
    element<HTMLButtonElement>("close-rules").focus();
  });
  element("close-rules").addEventListener("click", () => {
    element<HTMLDialogElement>("rules-dialog").close();
  });
  element("map-button").addEventListener("click", () => {
    renderMap();
    const map = element<HTMLDialogElement>("map-dialog");
    if (!map.open) map.showModal();
    element<HTMLButtonElement>("close-map").focus();
  });
  element("close-map").addEventListener("click", () => {
    element<HTMLDialogElement>("map-dialog").close();
  });
  element("close-puzzle").addEventListener("click", () => dialog.close());
  element("hint-button").addEventListener("click", revealHint);
  element("keyboard-button").addEventListener("click", () => {
    if (window.mathVirtualKeyboard.visible) window.mathVirtualKeyboard.hide();
    else window.mathVirtualKeyboard.show();
    answer.focus();
  });
  element("answer-form").addEventListener("submit", (event) => {
    event.preventDefault();
    void submitAnswer();
  });
  answer.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      element<HTMLFormElement>("answer-form").requestSubmit();
    }
  });
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !dialog.open) return;
      event.preventDefault();
      dialog.close();
    },
    true,
  );
  dialog.addEventListener("close", () => {
    window.mathVirtualKeyboard.hide();
    renderScene();
    const mechanismId = activeMechanismId;
    activeMechanismId = null;
    if (mechanismId) {
      document.querySelector<HTMLButtonElement>(`[data-mechanism-id="${mechanismId}"]`)?.focus();
    }
  });

  element("reset-button").addEventListener("click", () => {
    if (solvedCount() === 0) {
      resetRoom();
      return;
    }
    const confirm = element<HTMLDialogElement>("confirm-dialog");
    if (!confirm.open) confirm.showModal();
    element<HTMLButtonElement>("cancel-reset").focus();
  });
  element("cancel-reset").addEventListener("click", () => {
    element<HTMLDialogElement>("confirm-dialog").close();
  });
  element("confirm-reset").addEventListener("click", resetRoom);

  element("close-completion").addEventListener("click", () => {
    element<HTMLDialogElement>("completion-dialog").close();
  });
  element("replay-button").addEventListener("click", () => {
    element<HTMLDialogElement>("completion-dialog").close();
    resetRoom();
  });
}

function goToRoom(slug: string): void {
  window.location.search = `?stanza=${encodeURIComponent(slug)}`;
}

/** Mappa del palazzo: gli otto capitoli, con quelli completati, aperti e chiusi. */
function renderMap(): void {
  const list = element<HTMLOListElement>("map-list");
  list.replaceChildren();
  data.rooms.forEach((target, index) => {
    const complete = target === room ? isRoomComplete() : isStoredRoomComplete(target);
    const open = isRoomOpen(index);
    const item = document.createElement("li");
    const current = target === room;
    item.className = `map-item${complete ? " is-complete" : ""}${current ? " is-current" : ""}`;
    const label = `${target.number} · ${target.name}`;
    const hour = document.createElement("small");
    hour.textContent = `${target.hour}${complete ? " · completato" : open ? "" : " · chiuso"}`;
    const mark = document.createElement("span");
    mark.className = "map-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = complete ? "★" : current ? "●" : open ? "›" : "🔒";
    if (open && !current) {
      const link = document.createElement("a");
      link.href = `?stanza=${target.slug}`;
      link.append(mark, document.createTextNode(label), hour);
      item.append(link);
    } else {
      const span = document.createElement("span");
      span.className = "map-static";
      if (current) span.setAttribute("aria-current", "page");
      span.append(mark, document.createTextNode(label), hour);
      item.append(span);
    }
    list.append(item);
  });
}

/** Scrive i testi che cambiano da una stanza all'altra. */
function applyRoomCopy(): void {
  const { copy } = room;
  document.title = `${data.title} · ${room.name}`;
  const texts: Record<string, string> = {
    "welcome-eyebrow": copy.eyebrow,
    "welcome-title": copy.welcomeTitle,
    "welcome-copy": copy.welcomeCopy,
    "enter-label": copy.enter,
    "completion-eyebrow": copy.completionEyebrow,
    "completion-title": copy.completionTitle,
    "room-intro": `«${room.intro}»`,
    "room-outro": `«${room.outro}»`,
    "admire-label": copy.admire,
  };
  for (const [id, text] of Object.entries(texts)) element(id).textContent = text;

  const nextButton = element<HTMLButtonElement>("next-room");
  nextButton.hidden = !nextRoom;
  if (nextRoom) {
    element("next-room-label").textContent = copy.next ?? `Prosegui: ${nextRoom.name}`;
    nextButton.addEventListener("click", () => goToRoom(nextRoom.slug));
    // Con una stanza successiva il passaggio è l'azione principale.
    element("close-completion").className = "text-button";
  }
}

function start(): void {
  document.documentElement.dataset.theme = room.theme;
  applyRoomCopy();
  mountScene(element("scene"), scene);
  bind();
  render();
  renderScene();
  const observer = new ResizeObserver(frame);
  for (const id of ["room-stage", "hud", "device-row"]) observer.observe(element(id));
  frame();
  showWelcome();
  void backendAvailable.then((available) => {
    element("verify-mode").textContent = available
      ? "La verifica usa il motore simbolico SymPy: accetta ogni forma equivalente, anche non semplificata."
      : "Verifica di prova: confronta la tua risposta con la derivata attesa in diversi punti, quindi accetta forme equivalenti, anche non semplificate. La verifica simbolica con SymPy è attiva quando il gioco gira con il suo server.";
    document.documentElement.dataset.verify = available ? "sympy" : "locale";
  });
}

start();
