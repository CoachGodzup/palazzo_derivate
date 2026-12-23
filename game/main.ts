// Lo stile va caricato prima di MathLive: dichiara i font matematici
// (`--ML__static-fonts`), che MathLive altrimenti cerca in una cartella che
// Vite non serve.
import "./styles/index.css";
import "mathlive";
import type { MathfieldElement } from "mathlive";
import campaign from "../content/campaign.json";
import { DUEL_AFTER } from "../fighter/themes";
import { byId as element, query } from "../shared/dom";
import {
  LANGS,
  applyStaticTranslations,
  lang,
  localizeCampaign,
  numberWord,
  plural,
  quote,
  setLang,
  t,
  type Lang,
} from "../shared/i18n";
import { mountKeyboard } from "../shared/keyboard";
import { verifyDerivative, type VerificationStatus } from "../shared/verify";
import { gameAudio } from "./audio/engine";
import { ambientTracks, musicFile, musicFor } from "./audio/tracks";
import { DEMO_ENDS_AFTER_DUEL } from "./config/demo";
import { sessionSettings } from "./config/session";
import { duelDue, duelRecord, duelRequested, openDuel, resetDuel, sealWon } from "./duel/duel";
import { duelDebugTool } from "./duel/duel-debug";
import { initPreview, isPreview, roomSearch } from "./preview/preview";
import { BAZAAR } from "./rooms/bazaar";
import { COURT } from "./rooms/court";
import { FOUNTAINS } from "./rooms/fountains";
import { HAMMAM } from "./rooms/hammam";
import { KITCHEN } from "./rooms/kitchen";
import { MADRASA } from "./rooms/madrasa";
import { MIRRORS } from "./rooms/mirrors";
import { OBSERVATORY } from "./rooms/observatory";
import { plainScene } from "./rooms/plain";
import { TIME } from "./rooms/time";
import { TOWER } from "./rooms/tower";
import { TREASURE } from "./rooms/treasure";
import { frameScene, mountScene, type MechanismKind, type SceneDefinition } from "./scene/scene";
import { PORTRAITS, portrait, showDialogue, speakerName, type Speaker } from "./story/dialogue";
import {
  prologueRequested,
  showDemoEnd,
  showPassage,
  showPassageStory,
  showPrologue,
} from "./story/prologue";
import { showTangentLesson, tangentLessonSeen } from "./story/tangent";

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
  /** Lezione che precede il primo tentativo (`tangente`: lo gnomone della corte). */
  lesson?: "tangente";
  hints: string[];
}

interface RoomCopy {
  eyebrow: string;
  welcomeTitle: string;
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

interface RoomLine {
  who: Speaker;
  /**
   * `welcome` (nel benvenuto), `progress:<n>` (dopo n meccanismi riattivati),
   * `solved:<id del meccanismo>` oppure `complete` (prima della chiusa).
   */
  when: string;
  text: string;
  /** Solo per la Voce, dopo la rivelazione del finale (`DialogueLine.revealed`). */
  revealed?: boolean;
  /**
   * Battuta legata all'esito del duello del bazar: `vinto` se il ladro ha il
   * sigillo, `perso` se il Visir tiene la borsa (anche se il duello è stato
   * saltato). Senza duello giocato non parla.
   */
  duel?: "vinto" | "perso";
}

/** I capitoli con i numeri romani del documento di progetto (I–VIII). */
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
const chapterNumber = (target: Room): string => ROMAN[target.number] ?? String(target.number);

interface Room {
  id: string;
  number: number;
  /** Valore di `?stanza=` nell'indirizzo. */
  slug: string;
  name: string;
  hour: string;
  theme: string;
  /** Chiave di `SCENES` (`court`, `tower`, …) oppure `plain` per la schermata semplice. */
  scene: string;
  /** Fondo d'ambiente condiviso (`chiusa` per le sale al chiuso), vedi `ambientFor`. */
  ambient?: string;
  /** Stanza segreta: fuori dalla sequenza dei capitoli e dalla mappa. */
  secret?: boolean;
  intro: string;
  outro: string;
  /** Iscrizione falsa del Visir (`docs/design/narrative.md`, sezione 4). */
  page?: string;
  /** La correzione, che compare quando la sala è completa. */
  pageFix?: string;
  /** Quando la pagina compare nella scena: da subito (predefinito) o a sala completata. */
  pageAt?: "welcome" | "complete";
  /** Battute dei personaggi: nel benvenuto, a un meccanismo risolto o al completamento. */
  lines?: RoomLine[];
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

/** Lo stato come arriva da `localStorage`: può essere vecchio o manomesso, si controlla campo per campo. */
interface StoredState {
  version?: unknown;
  mechanisms?: Record<string, Partial<Record<keyof MechanismProgress, unknown>> | null>;
}

const SCENES: Record<string, SceneDefinition> = {
  court: COURT,
  kitchen: KITCHEN,
  fountains: FOUNTAINS,
  tower: TOWER,
  treasure: TREASURE,
  madrasa: MADRASA,
  bazaar: BAZAAR,
  hammam: HAMMAM,
  observatory: OBSERVATORY,
  mirrors: MIRRORS,
  time: TIME,
};

/** I contenuti nella lingua del gioco (`i18n.ts`): l'italiano resta di riserva. */
const data = localizeCampaign(campaign as Campaign);
/** Tutti i capitoli in ordine di gioco; le stanze segrete ne restano fuori. */
const chapters = data.rooms.filter((candidate) => !candidate.secret);
const duelIndex = chapters.findIndex((candidate) => candidate.id === DUEL_AFTER);
/** I capitoli giocabili: nella demo finiscono con la sala del duello (`demo.ts`). */
const sequence = DEMO_ENDS_AFTER_DUEL ? chapters.slice(0, duelIndex + 1) : chapters;
/** Il capitolo dopo il duello (e dopo il tesoro); nella demo non c'è. */
const afterDuelRoom = DEMO_ENDS_AFTER_DUEL ? undefined : chapters[duelIndex + 1];
/** La sala del tesoro: si apre subito dopo la loggia se il ladro ha vinto il sigillo. */
const treasureRoom = data.rooms.find((candidate) => candidate.scene === "treasure");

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
    data.rooms.find((candidate) => candidate.slug === (slug === LOGGIA ? duelRoom?.slug : slug)) ??
    resumeRoom() ??
    sequence[0];
  if (!found) throw new Error("Nessun capitolo configurato.");
  return found;
}

/**
 * Dove si riprende senza `?stanza=`: il primo capitolo da completare. Se è
 * quello dopo il duello e il ladro ha il sigillo ma non ha ancora aperto il
 * tesoro, si riprende dal tesoro; nella demo finita
 * si torna alla sala del duello.
 */
function resumeRoom(): Room | undefined {
  const pending = sequence.find((candidate) => !isStoredRoomComplete(candidate));
  const pastDuel = pending === undefined || pending === chapters[duelIndex + 1];
  if (pastDuel && treasureDue()) return treasureRoom;
  return pending ?? (DEMO_ENDS_AFTER_DUEL ? sequence.at(-1) : undefined);
}

/**
 * Vero se il ladro ha vinto il sigillo e la sala del tesoro è ancora chiusa.
 * Mai nella demo, che finisce col duello anche per chi vince.
 */
function treasureDue(): boolean {
  return (
    !DEMO_ENDS_AFTER_DUEL &&
    treasureRoom !== undefined &&
    sealWon() &&
    !isStoredRoomComplete(treasureRoom)
  );
}

/**
 * La loggia del Visir (`?stanza=loggia`): la stanza del duello, fra la Galleria
 * degli Specchi (`DUEL_AFTER`) e il capitolo successivo. La sala si chiude
 * col suo passaggio come le altre e porta qui; la loggia apre il duello e,
 * finito, prosegue. Usa la scena della sala (già accesa) dietro l'arena.
 */
const LOGGIA = "loggia";
const duelRoom = data.rooms.find((candidate) => candidate.id === DUEL_AFTER);
const inLoggia = new URLSearchParams(window.location.search).get("stanza") === LOGGIA;

const room = selectRoom();
const roomIndex = sequence.indexOf(room);
/**
 * Il capitolo successivo. Il tesoro porta al capitolo dopo il duello; le altre
 * stanze segrete, e nella demo la sala del duello, non ne hanno.
 */
const roomAfterSecret = room === treasureRoom ? afterDuelRoom : undefined;
const nextRoom = roomIndex >= 0 ? sequence[roomIndex + 1] : roomAfterSecret;
const mechanisms = mainMechanisms(room);
const scene = SCENES[room.scene] ?? plainScene(mechanisms.map((mechanism) => mechanism.icon));
const STORAGE_KEY = storageKey(room);
const ENTERED_KEY = `palazzo-derivate:gioco-entered:${room.slug}`;
const MAX_SCORE = mechanisms.length * 100;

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
    const saved = JSON.parse(raw) as StoredState;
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
  const previous = sequence[index - 1];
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
  const stage = element("room-stage");
  // Le fasi di una sala che cambia per gradi (la Camera): prove risolte prima dell'uscita.
  const phase = mechanisms.filter((m) => !m.exit && progressOf(m.id).solved).length;
  stage.dataset.phase = String(phase);
  // Le fasi raggiunte, per i selettori «dalla fase N in poi» di `time.css`.
  stage.dataset.phases = Array.from({ length: phase }, (_, i) => i + 1).join(" ");
  stage.classList.toggle("is-complete", isRoomComplete());
  renderPageObject();
}

/*
 * Le iscrizioni del Visir (`docs/design/narrative.md`, sezione 4): in ogni sala
 * una formula alterata, con il suo sigillo, da trovare nella scena. Quando la
 * sala è completa l'iscrizione si mostra cancellata e corretta; quelle trovate
 * restano copiate nel taccuino, di sala in sala.
 */
const PAGES_KEY = "palazzo-derivate:quaderno";

function foundPages(): Set<string> {
  try {
    const raw = JSON.parse(window.localStorage.getItem(PAGES_KEY) ?? "[]") as unknown;
    return new Set(Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : []);
  } catch {
    return new Set();
  }
}

function markPageFound(): void {
  const pages = foundPages();
  if (pages.has(room.slug)) return;
  pages.add(room.slug);
  try {
    window.localStorage.setItem(PAGES_KEY, JSON.stringify([...pages]));
  } catch {
    // Senza localStorage il taccuino ricorda la pagina solo in questa visita.
  }
}

function renderPageObject(): void {
  const button = element<HTMLButtonElement>("page-object");
  const visible = Boolean(room.page) && (room.pageAt !== "complete" || isRoomComplete());
  button.hidden = !visible;
  button.classList.toggle("is-found", foundPages().has(room.slug));
}

/**
 * Scrive una pagina, cancellata e corretta se la sua sala è completa. Una
 * pagina senza correzione dice già il vero (revisione del 15 dicembre 2026):
 * resta com'è anche a sala completata.
 */
function fillPage(
  sheet: HTMLElement,
  text: string,
  fix: string | undefined,
  complete: boolean,
): void {
  const corrected = complete && Boolean(fix);
  sheet.classList.toggle("is-corrected", corrected);
  const formula = document.createElement(corrected ? "s" : "span");
  formula.textContent = `“${text}”`;
  query(sheet, ".notebook-wrong").replaceChildren(formula);
  const fixLine = query(sheet, ".notebook-fix");
  fixLine.hidden = !corrected || !fix;
  fixLine.textContent = fix ?? "";
}

function showPage(): void {
  if (!room.page) return;
  const complete = isRoomComplete();
  fillPage(element("page-sheet"), room.page, room.pageFix, complete);
  const truth = room.pageFix ? "Fixed" : "True";
  const variant = complete ? truth : "";
  element("page-title").textContent = t(`page.title${variant}`);
  element("page-note").textContent = t(`page.note${variant}`);
  markPageFound();
  renderPageObject();
  gameAudio.play("page");
  const dialog = element<HTMLDialogElement>("page-dialog");
  if (!dialog.open) dialog.showModal();
  element<HTMLButtonElement>("close-page").focus();
}

/** Le iscrizioni trovate, capitolo per capitolo, nel taccuino. */
function renderCollection(): void {
  const found = foundPages();
  const withPage = sequence.filter((target) => target.page);
  const collected = withPage.filter((target) => found.has(target.slug));
  const list = element<HTMLOListElement>("collection-list");
  list.replaceChildren();
  for (const target of collected) {
    const complete = target === room ? isRoomComplete() : isStoredRoomComplete(target);
    const item = document.createElement("li");
    const where = document.createElement("small");
    where.textContent = `${chapterNumber(target)} · ${target.name}`;
    const sheet = document.createElement("aside");
    sheet.className = "notebook-page";
    sheet.innerHTML =
      '<p class="notebook-wrong"></p><span class="notebook-sign"></span><p class="notebook-fix" hidden></p>';
    query(sheet, ".notebook-sign").textContent = t("page.seal");
    fillPage(sheet, target.page ?? "", target.pageFix, complete);
    item.append(where, sheet);
    list.append(item);
  }
  const count = collected.length;
  element("collection-count").textContent =
    count === 0
      ? t("rules.collectionEmpty")
      : plural("rules.collectionCount", count, { total: withPage.length });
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
  const track = element("device-track");
  track.replaceChildren();
  mechanisms.forEach((mechanism) => {
    track.append(deviceCard(mechanism));
  });
  // Con più di quattro meccanismi, su mobile i pulsanti diventano un carosello.
  element("device-row").classList.toggle("is-carousel", mechanisms.length > 4);
  updateCarousel();
}

/** Frecce del carosello: visibili solo se c'è da scorrere, spente ai due capi. */
function updateCarousel(): void {
  const row = element("device-row");
  const track = element("device-track");
  const scrollable = track.scrollWidth > track.clientWidth + 1;
  const prev = query<HTMLButtonElement>(row, ".is-prev");
  const next = query<HTMLButtonElement>(row, ".is-next");
  prev.hidden = !scrollable;
  next.hidden = !scrollable;
  prev.disabled = track.scrollLeft <= 1;
  next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
}

function bindCarousel(): void {
  const row = element("device-row");
  const track = element("device-track");
  const step = (direction: number): void => {
    gameAudio.play("click");
    track.scrollBy({ left: direction * track.clientWidth, behavior: "smooth" });
  };
  row.querySelector(".is-prev")?.addEventListener("click", () => step(-1));
  row.querySelector(".is-next")?.addEventListener("click", () => step(1));
  track.addEventListener("scroll", updateCarousel, { passive: true });
  window.addEventListener("resize", updateCarousel);
  // All'ingresso il carosello mostra il primo meccanismo ancora da riattivare.
  const first = mechanisms.findIndex((m) => !progressOf(m.id).solved && !isLocked(m));
  const card = track.children[Math.max(0, first)] as HTMLElement | undefined;
  if (card && first > 0) track.scrollLeft = card.offsetLeft - track.offsetLeft;
  updateCarousel();
}

/** Stato di un meccanismo in parole: per esteso (etichetta) e in breve (sul pulsante). */
function deviceText(mechanism: Mechanism): { label: string; status: string } {
  const { solved, score } = progressOf(mechanism.id);
  if (solved)
    return { label: t("device.solvedLabel", { score }), status: t("device.solved", { score }) };
  if (isLocked(mechanism)) {
    const count = numberWord(mechanisms.length - 1);
    return { label: t("device.lockedLabel", { count }), status: t("device.locked", { count }) };
  }
  return { label: t("device.todoLabel"), status: t("device.off", { rule: mechanism.rule }) };
}

function deviceCard(mechanism: Mechanism): HTMLButtonElement {
  const progress = progressOf(mechanism.id);
  const button = document.createElement("button");
  button.type = "button";
  const locked = isLocked(mechanism);
  const text = deviceText(mechanism);
  button.className = `device${progress.solved ? " is-solved" : ""}${locked ? " is-locked" : ""}`;
  button.disabled = locked;
  button.dataset.kind = mechanism.kind;
  button.dataset.mechanismId = mechanism.id;
  button.setAttribute("aria-label", `${mechanism.name}. ${text.label}.`);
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
  status.textContent = text.status;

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
    : t("hud.progress", { solved, total: mechanisms.length });
}

function openPuzzle(mechanism: Mechanism): void {
  if (isLocked(mechanism)) return;
  // La prima volta il Custode mostra la tangente, poi si apre l'enigma.
  if (mechanism.lesson === "tangente" && !tangentLessonSeen() && !progressOf(mechanism.id).solved) {
    showTangentLesson(() => openPuzzle(mechanism));
    return;
  }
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
  )} ${t("puzzle.complexity")}`;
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
  setSubmitLabel(
    t(progress.solved ? "puzzle.completed" : "puzzle.submit"),
    progress.solved ? "✓" : "✦",
  );
  resetAnswerState();
  const feedback = element("verification-feedback");
  feedback.hidden = true;
  feedback.replaceChildren();
  feedback.className = "feedback";
  renderHints(mechanism, progress);

  if (!dialog.open) {
    gameAudio.play("open");
    dialog.showModal();
  }
  if (progress.solved) {
    showFeedback({
      status: "correct",
      message: t("puzzle.alreadySolved"),
    });
  } else {
    window.setTimeout(() => {
      answer.focus();
      // Su uno schermo basso, risposta, tastierino e verifica restano a portata.
      submit.scrollIntoView({ block: "nearest" });
    }, 80);
  }
}

/** Sotto questa scala la funzione non si leggerebbe più: meglio lo scorrimento. */
const MIN_FORMULA_SCALE = 0.65;

/** Rimpicciolisce la funzione quel tanto che basta a farla stare nella riga. */
function fitFormula(): void {
  const row = document.querySelector<HTMLElement>(".formula-row");
  if (!row || row.clientWidth === 0) return;
  let scale = 1;
  row.style.setProperty("--formula-scale", "1");
  while (row.scrollWidth > row.clientWidth && scale > MIN_FORMULA_SCALE) {
    scale = Math.max(MIN_FORMULA_SCALE, scale - 0.02);
    row.style.setProperty("--formula-scale", scale.toFixed(2));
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
  element("hint-button-label").textContent = t(
    progress.hintsUsed === 0 ? "puzzle.hintFirst" : "puzzle.hintNext",
  );
}

function revealHint(): void {
  if (!activeMechanismId) return;
  const mechanism = mechanisms.find((m) => m.id === activeMechanismId);
  if (!mechanism) return;
  const progress = progressOf(mechanism.id);
  if (progress.solved || progress.hintsUsed >= mechanism.hints.length) return;
  progress.hintsUsed += 1;
  save();
  gameAudio.play("hint");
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

const FEEDBACK_ICONS: Record<VerificationStatus, string> = {
  correct: "✓",
  incorrect: "↻",
  syntax_error: "!",
  unsupported_expression: "!",
};

function showFeedback(result: { status: VerificationStatus | "correct"; message: string }): void {
  const feedback = element<HTMLDivElement>("verification-feedback");
  feedback.className = `feedback ${result.status}`;
  feedback.replaceChildren();
  const icon = document.createElement("span");
  icon.className = "feedback-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = FEEDBACK_ICONS[result.status];
  const copy = document.createElement("span");
  copy.className = "feedback-copy";
  if (result.status === "correct") {
    const title = document.createElement("strong");
    title.className = "feedback-title";
    title.textContent = t("puzzle.wellDone");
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
  gameAudio.play("wrong");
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
  window.setTimeout(() => gameAudio.setAmbient("acceso"), 1500);
  // Una sala con un finale lungo (la Camera) cambia brano e fa aspettare il passaggio.
  const finale = scene.finale;
  if (finale?.music) {
    window.setTimeout(() => gameAudio.changeTrack(finale.music, finale.musicAt), 1500);
  }
  // Poi il dialogo della sala completata, il riepilogo e infine la tavola di
  // Sherazade, prima di passare al capitolo successivo. Nella Camera il
  // pulsante «Ascolta il finale» compare poco dopo che la clessidra si è girata.
  if (finale) {
    markRoundCompleted();
    showFinaleButtonAfterFlip();
  }
  finaleTimer = window.setTimeout(playPassage, finale ? 1500 + finale.passageAt : 3200);
}

/**
 * Mostra «Ascolta il finale» 0,6 s dopo la fine della rotazione della clessidra
 * (`tm-flip` in `rooms/time.css`). Senza animazione (movimento ridotto) l'evento
 * non arriva: il pulsante compare comunque dopo 4 s.
 */
function showFinaleButtonAfterFlip(): void {
  const stage = element("room-stage");
  let shown = false;
  const show = (): void => {
    if (shown) return;
    shown = true;
    stage.removeEventListener("animationend", onEnd);
    window.setTimeout(() => {
      if (isRoomComplete()) stage.classList.add("is-admiring");
    }, 600);
  };
  const onEnd = (event: AnimationEvent): void => {
    if (event.animationName === "tm-flip") show();
  };
  stage.addEventListener("animationend", onEnd);
  window.setTimeout(show, 4000);
}

/** L'attesa prima del passaggio (o del finale) dopo l'ultima soluzione. */
let finaleTimer: number | undefined;

/** Il passaggio completo: dialogo della sala, riepilogo e tavole di Sherazade. */
function playPassage(): void {
  window.clearTimeout(finaleTimer);
  finaleTimer = undefined;
  showPassage(
    {
      slug: room.slug,
      number: room.number,
      outro: room.outro,
      dialogue: linesFor("complete"),
      // L'alba col bottino solo se il ladro ha vinto il sigillo del Visir nel
      // duello del bazar; col duello spento dal docente l'alba è a mani vuote.
      treasure: sealWon(),
      restart: restartGame,
    },
    leavePassage,
    showCompletion,
  );
}

/**
 * I giri terminati: quante volte la Camera del Tempo è stata completata, e
 * quando l'ultima. Sta in una chiave sua, che «Ricomincia dalla prima pagina»
 * non cancella. Si conta una volta per giro (riascoltare il finale non conta).
 */
const ROUNDS_KEY = "palazzo-derivate:giri";

function markRoundCompleted(): void {
  try {
    const saved = JSON.parse(localStorage.getItem(ROUNDS_KEY) ?? "{}") as { completati?: unknown };
    const done = typeof saved.completati === "number" ? saved.completati : 0;
    localStorage.setItem(
      ROUNDS_KEY,
      JSON.stringify({ completati: done + 1, ultimo: new Date().toISOString() }),
    );
  } catch {
    // Senza localStorage il giro non resta segnato.
  }
}

/**
 * Ricomincia la partita dalla prima pagina (ultima tavola del finale): cancella
 * i progressi (stanze, iscrizioni del taccuino, prologo e tangente già visti) e
 * torna alla corte, dove il prologo si riapre da solo. Restano lingua, audio,
 * anteprima e i giri terminati.
 */
const GAME_KEYS = [
  "palazzo-derivate:gioco",
  PAGES_KEY,
  "palazzo-derivate:prologo-visto",
  "palazzo-derivate:tangente-vista",
];

function restartGame(): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (GAME_KEYS.some((prefix) => key.startsWith(prefix))) localStorage.removeItem(key);
    }
  } catch {
    // Senza localStorage non c'è niente da cancellare.
  }
  window.location.assign(window.location.pathname);
}

/**
 * Solo per l'anteprima (da togliere nella versione finale): risolve tutti i
 * meccanismi come al primo tentativo e fa partire il finale della stanza. Nel
 * capitolo del duello azzera anche l'esito del duello, così il passaggio porta alla loggia.
 */
function completeRoomForPreview(): void {
  if (inLoggia) {
    leaveLoggia();
    return;
  }
  if (room.id === DUEL_AFTER) resetDuel();
  // Già completa (anche da una partita precedente): si rivede il passaggio,
  // con riepilogo e tavola, fino al capitolo successivo.
  if (isRoomComplete()) {
    playPassage();
    return;
  }
  for (const mechanism of mechanisms) {
    const progress = progressOf(mechanism.id);
    progress.startedAt ??= Date.now();
    recordAttempt(mechanism, "correct");
  }
  gameAudio.play("solved");
  render();
  renderScene();
  completeRoomIfDone();
}

/**
 * Cosa esegue la CTA del riepilogo: aprire la tavola del passaggio (`showStory`)
 * oppure, quando il riepilogo si riapre dalla stanza, navigare al capitolo.
 */
let completionContinue: (() => void) | null = null;

/**
 * Prepara i pulsanti del riepilogo. Con `showStory` la CTA è «Prosegui» e porta
 * alla tavola di Sherazade; senza, torna al comportamento normale (capitolo
 * successivo oppure ammirare la stanza).
 */
function configureCompletion(showStory?: () => void): void {
  completionContinue = showStory ?? null;
  const nextButton = element<HTMLButtonElement>("next-room");
  const closeButton = element<HTMLButtonElement>("close-completion");
  if (showStory) {
    nextButton.hidden = false;
    element("next-room-label").textContent = t("completion.continue");
    // «Ammira la stanza» resta disponibile: chiude il riepilogo e mostra il
    // passaggio in fondo alla stanza, senza aprire la tavola.
    closeButton.hidden = false;
    closeButton.className = "text-button";
    return;
  }
  nextButton.hidden = !nextRoom;
  element("next-room-label").textContent = nextRoom
    ? (room.copy.next ?? t("completion.next", { name: nextRoom.name }))
    : "";
  closeButton.hidden = false;
  closeButton.className = nextRoom ? "text-button" : "primary-button";
}

/** La CTA del riepilogo: prima la tavola del passaggio, poi il capitolo successivo. */
function leaveCompletion(): void {
  element<HTMLDialogElement>("completion-dialog").close();
  const action = completionContinue;
  completionContinue = null;
  if (action) action();
  else if (nextRoom) goToRoom(nextRoom.slug);
}

/**
 * Finita la tavola che chiude il capitolo, si passa al successivo. Dopo il
 * capitolo del duello (`DUEL_AFTER`), la prima volta, si passa dalla loggia del Visir, la stanza del duello.
 */
function leavePassage(): void {
  if (duelDue(room.id)) goToRoom(LOGGIA);
  else if (room.id === DUEL_AFTER) leaveLoggia();
  else if (room === treasureRoom) afterDuel();
  else if (nextRoom) goToRoom(nextRoom.slug);
}

/**
 * Nella loggia il Visir sfida il ladro (`duel.ts`); finita la chiusa si va al
 * capitolo successivo. Col duello spento dal docente la loggia si attraversa.
 */
function enterLoggia(): void {
  if (!sessionSettings().duel.enabled) {
    leaveLoggia();
    return;
  }
  openDuel({ onDone: leaveLoggia });
}

/**
 * Esce dalla loggia: nella campagna completa il sigillo vinto apre subito la
 * sala del tesoro, altrimenti si prosegue; la demo finisce qui.
 */
function leaveLoggia(): void {
  if (treasureDue() && treasureRoom) goToRoom(treasureRoom.slug);
  else afterDuel();
}

/** Dopo duello e tesoro: il capitolo successivo o, nella demo, l'ultima tavola. */
function afterDuel(): void {
  if (afterDuelRoom) goToRoom(afterDuelRoom.slug);
  else if (DEMO_ENDS_AFTER_DUEL) showDemoEnd(restartGame);
}

function showCompletion(showStory?: () => void): void {
  if (room.page) {
    fillPage(element("completion-page"), room.page, room.pageFix, true);
    markPageFound();
    renderPageObject();
  }
  element("final-score").textContent = String(totalScore());
  element("final-max").textContent = t("completion.points", { max: MAX_SCORE });
  element("final-attempts").textContent = String(totalAttempts());
  element("final-hints").textContent = String(totalHints());
  element("final-time").textContent = formatTime(totalActiveMs());
  configureCompletion(showStory);
  const dialog = element<HTMLDialogElement>("completion-dialog");
  if (!dialog.open) {
    gameAudio.play("complete");
    dialog.showModal();
  }
  element<HTMLButtonElement>(showStory || nextRoom ? "next-room" : "close-completion").focus();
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
        body: JSON.stringify({ answer, lang: lang() }),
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
    showFeedback({ status: "syntax_error", message: t("localVerify.empty") });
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
    celebrateSolve(mechanism, score, exitWasLocked);
  } else {
    playError();
  }
}

/** Ciò che segue una risposta giusta: punti, voci, scena, eventuale finale. */
function celebrateSolve(mechanism: Mechanism, score: number | null, exitWasLocked: boolean): void {
  const exit = mechanisms.find((m) => m.exit);
  element<MathfieldElement>("answer-field").disabled = true;
  element<HTMLButtonElement>("submit-answer").disabled = true;
  setSubmitLabel(t("puzzle.completed"), "✓");
  element("answer-row").classList.add("is-correct");
  const exitUnlocked = exitWasLocked && exit !== undefined && !isLocked(exit);
  const unlocked = exitUnlocked ? ` ${room.copy.exitUnlocked}` : "";
  gameAudio.play("solved");
  if (exitUnlocked) window.setTimeout(() => gameAudio.play("unlock"), 1200);
  showToast(
    `${t("puzzle.solvedToast", { name: quote(mechanism.name), score: score ?? 0 })}${unlocked}`,
    "✓",
    true,
  );
  speakAfterSolve(mechanism);
  render();
  completeRoomIfDone();
  window.setTimeout(() => {
    element<HTMLDialogElement>("puzzle-dialog").close();
    render();
  }, 1500);
}

/**
 * Solo in anteprima: risolve la prova aperta come al primo tentativo, per
 * vedere la storia e la scena andare avanti senza scrivere la derivata.
 */
function skipForPreview(): void {
  const mechanism = mechanisms.find((m) => m.id === activeMechanismId);
  if (!mechanism || progressOf(mechanism.id).solved) return;
  const exit = mechanisms.find((m) => m.exit);
  const exitWasLocked = exit !== undefined && isLocked(exit);
  progressOf(mechanism.id).startedAt ??= Date.now();
  const score = recordAttempt(mechanism, "correct");
  showFeedback({ status: "correct", message: t("puzzle.skipped") });
  celebrateSolve(mechanism, score, exitWasLocked);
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
  window.clearTimeout(finaleTimer);
  element<HTMLDialogElement>("puzzle-dialog").close();
  element<HTMLDialogElement>("confirm-dialog").close();
  render();
  renderScene();
  element("room-stage").classList.remove("is-admiring");
  gameAudio.setAmbient("spento");
  gameAudio.changeTrack(musicFor(room.slug, room.theme));
  showToast(room.copy.resetToast, "↻");
  showWelcome(true);
}

/** Reset completo: cancella tutta la memoria locale del gioco e riparte dall'inizio. */
function resetAll(): void {
  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch {
    // Senza storage non c'è niente da cancellare.
  }
  window.location.assign(window.location.pathname);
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
  if (isPreview) {
    // Anteprima: «Salta» accanto a «Verifica», per far avanzare storia e scena.
    const skip = document.createElement("button");
    skip.type = "button";
    skip.className = "text-button preview-skip";
    skip.textContent = t("puzzle.skip");
    skip.addEventListener("click", skipForPreview);
    element("submit-answer").after(skip);
  }
  const answer = element<MathfieldElement>("answer-field");
  mountKeyboard({
    field: answer,
    pad: element("math-pad"),
    accelerators: element("accelerators"),
    switches: [...document.querySelectorAll<HTMLButtonElement>(".keyboard-switch button")],
  });

  element("enter-button").addEventListener("click", () => {
    sessionStorage.setItem(ENTERED_KEY, "1");
    element<HTMLDialogElement>("welcome-dialog").close();
    gameAudio.play("page");
  });
  element("page-object").addEventListener("click", showPage);
  element("close-page").addEventListener("click", () => {
    element<HTMLDialogElement>("page-dialog").close();
  });
  element("help-button").addEventListener("click", () => {
    renderCollection();
    const rules = element<HTMLDialogElement>("rules-dialog");
    gameAudio.play("page");
    if (!rules.open) rules.showModal();
    element<HTMLButtonElement>("close-rules").focus();
  });
  element("close-rules").addEventListener("click", () => {
    element<HTMLDialogElement>("rules-dialog").close();
  });
  element("replay-tangent").addEventListener("click", () => {
    element<HTMLDialogElement>("rules-dialog").close();
    showTangentLesson(() => element<HTMLButtonElement>("help-button").focus());
  });
  element("replay-prologue").addEventListener("click", () => {
    element<HTMLDialogElement>("rules-dialog").close();
    showPrologue(() => element<HTMLButtonElement>("help-button").focus());
  });
  element("map-button").addEventListener("click", () => {
    renderMap();
    const map = element<HTMLDialogElement>("map-dialog");
    gameAudio.play("page");
    if (!map.open) map.showModal();
    element<HTMLButtonElement>("close-map").focus();
  });
  element("close-map").addEventListener("click", () => {
    element<HTMLDialogElement>("map-dialog").close();
  });
  element("close-puzzle").addEventListener("click", () => {
    gameAudio.play("close");
    dialog.close();
  });
  element("hint-button").addEventListener("click", revealHint);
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
      gameAudio.play("close");
      dialog.close();
    },
    true,
  );
  dialog.addEventListener("close", () => {
    renderScene();
    const mechanismId = activeMechanismId;
    activeMechanismId = null;
    if (mechanismId) {
      document.querySelector<HTMLButtonElement>(`[data-mechanism-id="${mechanismId}"]`)?.focus();
    }
  });

  const confirmDialog = element<HTMLDialogElement>("confirm-dialog");
  const confirmEyebrow = element("confirm-eyebrow");
  const confirmTitle = element("confirm-title");
  const confirmText = element("confirm-text");
  const confirmOk = element<HTMLButtonElement>("confirm-reset");
  const confirmCancel = element<HTMLButtonElement>("cancel-reset");
  let confirmAction: () => void = resetRoom;

  const openConfirm = (opts: {
    eyebrow: string;
    title: string;
    text: string;
    ok: string;
    action: () => void;
  }): void => {
    confirmEyebrow.textContent = opts.eyebrow;
    confirmTitle.textContent = opts.title;
    confirmText.textContent = opts.text;
    confirmOk.textContent = opts.ok;
    confirmAction = opts.action;
    if (!confirmDialog.open) confirmDialog.showModal();
    confirmCancel.focus();
  };

  element("reset-button").addEventListener("click", () => {
    gameAudio.play("click");
    if (solvedCount() === 0) {
      resetRoom();
      return;
    }
    openConfirm({
      eyebrow: t("confirm.eyebrow"),
      title: t("confirm.title"),
      text: t("confirm.text"),
      ok: t("confirm.ok"),
      action: resetRoom,
    });
  });
  element("restart-button").addEventListener("click", () => {
    gameAudio.play("click");
    openConfirm({
      eyebrow: t("confirm.restartEyebrow"),
      title: t("confirm.restartTitle"),
      text: t("confirm.restartText"),
      ok: t("confirm.restartOk"),
      action: resetAll,
    });
  });
  confirmCancel.addEventListener("click", () => {
    confirmDialog.close();
  });
  confirmOk.addEventListener("click", () => {
    confirmAction();
  });

  element("next-room").addEventListener("click", leaveCompletion);
  element("close-completion").addEventListener("click", () => {
    element<HTMLDialogElement>("completion-dialog").close();
    // Il passaggio in fondo alla stanza compare solo quando la si ammira.
    element("room-stage").classList.add("is-admiring");
  });
  element("replay-button").addEventListener("click", () => {
    element<HTMLDialogElement>("completion-dialog").close();
    resetRoom();
  });
}

/**
 * I file audio che serviranno dopo questa sala, nell'ordine in cui arrivano: il
 * racconto del passaggio, il duello o il finale, poi la sala successiva.
 */
function upcomingAudio(): { music: string[]; ambient: string[] } {
  const duelNext = room === duelRoom && sessionSettings().duel.enabled;
  const music = [
    musicFile("prologo"),
    duelNext ? musicFile("duello") : undefined,
    scene.finale?.music,
    nextRoom && musicFor(nextRoom.slug, nextRoom.theme),
  ];
  return {
    music: music.filter((url): url is string => !!url),
    ambient: nextRoom
      ? [...ambientTracks(nextRoom, "spento"), ...ambientTracks(nextRoom, "acceso")]
      : [],
  };
}

/**
 * Suoni: il pulsante ♪ dell'HUD spegne e riaccende tutto; nel taccuino musica,
 * ambiente ed effetti si scelgono separatamente. L'audio si sblocca al primo
 * gesto. L'ambiente segue la stanza: un fondo (più l'eventuale strato tematico)
 * finché è spenta, un altro quando è riaccesa.
 */
function bindAudio(): void {
  const victory = isRoomComplete() ? scene.finale?.music : undefined;
  gameAudio.setTrack(victory ?? musicFor(room.slug, room.theme));
  gameAudio.setAmbientTracks({
    spento: ambientTracks(room, "spento"),
    acceso: ambientTracks(room, "acceso"),
  });
  gameAudio.setAmbient(isRoomComplete() ? "acceso" : "spento");
  const unlock = (): void => {
    void gameAudio
      .unlock()
      .then(() => gameAudio.preload())
      .then(() => gameAudio.prefetch(upcomingAudio()));
  };
  document.addEventListener("pointerdown", unlock, { capture: true, passive: true });
  document.addEventListener("keydown", unlock, { capture: true });
  // Clic sui pulsanti grandi (entra, verifica, prosegui, conferme) e sulla scelta della tastiera.
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const cta = target?.closest<HTMLButtonElement>(
      ".primary-button, .secondary-button, .danger-button, .keyboard-switch button",
    );
    if (cta && !cta.disabled) gameAudio.play("click");
  });
  document.addEventListener("visibilitychange", () => {
    gameAudio.setHidden(document.visibilityState === "hidden");
  });

  const button = element<HTMLButtonElement>("audio-button");
  const boxes = {
    music: element<HTMLInputElement>("audio-music"),
    ambient: element<HTMLInputElement>("audio-ambient"),
    sfx: element<HTMLInputElement>("audio-sfx"),
  };
  const channels = Object.keys(boxes) as (keyof typeof boxes)[];
  const sync = (): void => {
    const on = gameAudio.isOn("master") && channels.some((channel) => gameAudio.isOn(channel));
    const label = t(on ? "hud.audioOn" : "hud.audioOff");
    button.setAttribute("aria-pressed", String(on));
    button.setAttribute("aria-label", label);
    button.title = label;
    for (const channel of channels) {
      boxes[channel].checked = gameAudio.isOn("master") && gameAudio.isOn(channel);
    }
  };
  gameAudio.onChange(sync);
  sync();
  button.addEventListener("click", () => {
    const on = button.getAttribute("aria-pressed") === "true";
    gameAudio.set("master", !on);
    if (!on) gameAudio.play("click");
  });
  for (const channel of channels) {
    boxes[channel].addEventListener("change", () => {
      const checked = boxes[channel].checked;
      // Dal taccuino si può riaccendere un canale anche con l'audio generale spento.
      if (checked && !gameAudio.isOn("master")) {
        for (const other of channels) gameAudio.set(other, other === channel);
        gameAudio.set("master", true);
      } else {
        gameAudio.set(channel, checked);
      }
    });
  }
}

/**
 * I pulsanti IT / EN, nel benvenuto e nel taccuino: la lingua scelta resta
 * salvata e la pagina si ricarica nella nuova lingua, nello stesso capitolo.
 */
function bindLanguage(): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-lang]")) {
    const choice = button.dataset.lang as Lang;
    if (!LANGS.includes(choice)) continue;
    button.setAttribute("aria-pressed", String(choice === lang()));
    button.addEventListener("click", () => setLang(choice));
  }

  // Il pulsante rotondo della barra in alto: mostra la lingua a cui si passa.
  const toggle = element<HTMLButtonElement>("lang-button");
  const next = LANGS[(LANGS.indexOf(lang()) + 1) % LANGS.length] ?? lang();
  toggle.textContent = next.toUpperCase();
  toggle.lang = next;
  toggle.addEventListener("click", () => setLang(next));
}

/**
 * Su schermi stretti i comandi secondari (suoni, lingua, ricomincia) stanno in
 * un menu a hamburger: si chiude con un clic fuori, con Esc o dopo una scelta.
 */
function bindHudMenu(): void {
  const actions = document.querySelector<HTMLElement>(".hud-actions");
  const toggle = element<HTMLButtonElement>("menu-button");
  const more = element("hud-more");
  if (!actions) return;
  const setOpen = (open: boolean): void => {
    actions.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  more.addEventListener("click", () => setOpen(false));
  document.addEventListener("click", (event) => {
    if (!actions.contains(event.target as Node)) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}

function linesFor(when: string): RoomLine[] {
  // Col duello spento dal docente l'eco non parla, anche se c'è un esito vecchio.
  const duel = sessionSettings().duel.enabled ? duelRecord()?.migliore : undefined;
  const lost = duel ? "perso" : undefined;
  const outcome = duel === "vinto" ? "vinto" : lost;
  return (room.lines ?? []).filter(
    (line) => line.when === when && (!line.duel || line.duel === outcome),
  );
}

/**
 * Dopo un meccanismo riattivato i personaggi possono parlare: le battute legate
 * a quel meccanismo (`solved:<id>`) e quelle legate a quanti meccanismi sono
 * accesi (`progress:<n>`), in un dialogo sopra la scena. Quando la sala è
 * completa parla invece il dialogo di `complete`, nel passaggio.
 */
function speakAfterSolve(mechanism: Mechanism): void {
  if (isRoomComplete()) return;
  const lines = [...linesFor(`progress:${solvedCount()}`), ...linesFor(`solved:${mechanism.id}`)];
  if (lines.length === 0) return;
  // Il dialogo parte quando la finestra dell'enigma si è chiusa e la scena si
  // muove; se nel frattempo il giocatore ha aperto un'altra finestra, aspetta.
  const speak = (): void => {
    // A sala completa parla il dialogo del passaggio, non questo.
    if (isRoomComplete()) return;
    if (document.querySelector("dialog[open]")) window.setTimeout(speak, 500);
    else showDialogue({ lines, label: t("dialogue.room") });
  };
  window.setTimeout(speak, 2000);
}

/** Va a un capitolo; in anteprima l'indirizzo conserva `?anteprima`. */
function goToRoom(slug: string): void {
  window.location.search = roomSearch(slug);
}

/** Simbolo e nota di un capitolo sulla mappa. */
function mapStatus(chapter: { complete: boolean; current: boolean; open: boolean }): {
  mark: string;
  note: string;
} {
  if (chapter.complete) return { mark: "★", note: t("map.completed") };
  const note = chapter.open ? "" : t("map.closed");
  if (chapter.current) return { mark: "●", note };
  return { mark: chapter.open ? "›" : "🔒", note };
}

/** Mappa del palazzo: i nove capitoli, con quelli completati, aperti e chiusi. */
function renderMap(): void {
  const list = element<HTMLOListElement>("map-list");
  list.replaceChildren();
  sequence.forEach((target, index) => {
    const complete = target === room ? isRoomComplete() : isStoredRoomComplete(target);
    const open = isRoomOpen(index);
    const item = document.createElement("li");
    const current = target === room;
    item.className = `map-item${complete ? " is-complete" : ""}${current ? " is-current" : ""}`;
    const label = `${chapterNumber(target)} · ${target.name}`;
    const hour = document.createElement("small");
    const { mark: symbol, note } = mapStatus({ complete, current, open });
    hour.textContent = note ? `${target.hour} · ${note}` : target.hour;
    const mark = document.createElement("span");
    mark.className = "map-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = symbol;
    // In anteprima ogni capitolo si può aprire dalla mappa.
    if ((open || isPreview) && !current) {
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
    "enter-label": copy.enter,
    "completion-eyebrow": copy.completionEyebrow,
    "completion-title": copy.completionTitle,
    "room-intro": quote(room.intro),
    "admire-label": copy.admire,
  };
  for (const [id, text] of Object.entries(texts)) element(id).textContent = text;

  // I tre passi e la nota «nessun game over» servono solo alla prima sala.
  element("tutorial-steps").hidden = roomIndex > 0;
  element("welcome-footnote").hidden = roomIndex > 0;

  element<HTMLImageElement>("tale-portrait").src = PORTRAITS.racconto ?? "";
  // Le battute del benvenuto, un fumetto per battuta. La chiusa sta nel
  // passaggio (`prologue.ts`).
  const welcomeLines = element("welcome-lines");
  welcomeLines.replaceChildren();
  for (const line of linesFor("welcome")) {
    const figure = document.createElement("figure");
    figure.className = "speech";
    figure.dataset.who = line.who;
    const said = document.createElement("blockquote");
    said.textContent = line.who === "racconto" ? line.text : quote(line.text);
    const who = document.createElement("figcaption");
    who.textContent = speakerName(line.who);
    figure.append(portrait(line.who), said, who);
    welcomeLines.append(figure);
  }
  welcomeLines.hidden = welcomeLines.childElementCount === 0;
  // L'iscrizione del Visir (cancellata e corretta, se era falsa) chiude il riepilogo.
  element("completion-page").hidden = !room.page;

  const nextButton = element<HTMLButtonElement>("next-room");
  nextButton.hidden = !nextRoom;
  const nextLabel = nextRoom && (copy.next ?? t("completion.next", { name: nextRoom.name }));
  element("next-room-label").textContent = nextLabel ?? "";
  // Con una stanza successiva il passaggio è l'azione principale.
  if (nextRoom) element("close-completion").className = "text-button";

  // Mentre si ammira la stanza completata, in basso resta il passaggio: apre la
  // tavola del racconto e poi porta al capitolo successivo.
  // Nella Camera del Tempo il pulsante riapre tutto il finale: c'è sempre, a
  // sala completata, anche dopo aver ricaricato la pagina.
  const finaleRoom = Boolean(scene.finale);
  element("room-next-label").textContent = finaleRoom
    ? t("completion.finale")
    : (nextLabel ?? t("completion.review"));
  if (finaleRoom && isRoomComplete()) element("room-stage").classList.add("is-admiring");
  element("room-next-button").addEventListener("click", () => {
    gameAudio.play("click");
    if (finaleRoom) {
      playPassage();
      return;
    }
    showPassageStory(
      {
        slug: room.slug,
        number: room.number,
        outro: room.outro,
        dialogue: linesFor("complete"),
      },
      leavePassage,
    );
  });
}

/**
 * Senza `?stanza=` il gioco riprende dal primo capitolo da completare: se è
 * quello dopo la sala del duello e il duello non è ancora stato giocato, si riprende
 * dalla loggia.
 */
function resumeInLoggia(): boolean {
  const chosen = new URLSearchParams(window.location.search).has("stanza");
  const previous = sequence[roomIndex - 1];
  if (chosen) return false;
  // Nella demo finita si riprende dalla sala del duello: se il duello manca, si va alla loggia.
  if (DEMO_ENDS_AFTER_DUEL && room.id === DUEL_AFTER && isStoredRoomComplete(room)) {
    return duelDue(room.id);
  }
  return previous !== undefined && duelDue(previous.id);
}

/** I capitoli della barra di anteprima, con la loggia dopo la sala del duello. */
function previewRooms(): { slug: string; number: number; name: string }[] {
  return data.rooms.flatMap((candidate) =>
    candidate.id === DUEL_AFTER
      ? [
          candidate,
          { slug: LOGGIA, number: candidate.number, name: "La loggia del Visir (duello)" },
        ]
      : [candidate],
  );
}

function start(): void {
  applyStaticTranslations();
  bindLanguage();
  bindHudMenu();
  document.documentElement.dataset.theme = room.theme;
  element("room-stage").dataset.scene = room.scene;
  applyRoomCopy();
  mountScene(element("scene"), scene);
  bind();
  bindAudio();
  render();
  renderScene();
  bindCarousel();
  const observer = new ResizeObserver(frame);
  for (const id of ["room-stage", "hud", "device-row"]) observer.observe(element(id));
  frame();
  // MathLive disegna la funzione dopo `setValue`: si misura quando il campo cambia.
  const formulaObserver = new ResizeObserver(fitFormula);
  formulaObserver.observe(query(document, ".formula-row"));
  formulaObserver.observe(element("function-field"));
  // Il prologo di Sherazade e l'arrivo precedono il benvenuto alla prima entrata nella corte
  // (o con `?prologo`).
  if (inLoggia) enterLoggia();
  else if (resumeInLoggia()) goToRoom(LOGGIA);
  else if (prologueRequested(roomIndex === 0)) showPrologue(() => showWelcome(true));
  else if (duelRequested()) openDuel({ onDone: () => showWelcome() });
  else showWelcome();
  initPreview(
    previewRooms(),
    inLoggia ? LOGGIA : room.slug,
    completeRoomForPreview,
    isPreview ? [duelDebugTool()] : [],
  );
  void backendAvailable.then((available) => {
    element("verify-mode").textContent = t(available ? "rules.verifySympy" : "rules.verifyLocal");
    document.documentElement.dataset.verify = available ? "sympy" : "locale";
  });
}

start();
