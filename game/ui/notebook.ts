/**
 * Il taccuino e le iscrizioni del Visir (`docs/design/narrative.md`, sezione 4):
 * in ogni sala una formula alterata, con il suo sigillo, da trovare nella scena.
 * A sala completa l'iscrizione si mostra cancellata e corretta; quelle trovate
 * restano copiate nel taccuino, di sala in sala.
 */
import { byId, query } from "../../shared/dom";
import { plural, t } from "../../shared/i18n";
import { gameAudio } from "../audio/engine";
import { chapterNumber } from "../campaign/campaign";
import type { Room } from "../campaign/types";
import { isComplete, type Game } from "../game";
import { foundInscriptions, markInscriptionFound } from "../progress/inscriptions";
import { showPrologue } from "../story/prologue";
import { showTangentLesson } from "../story/tangent";
import type { AnswerVerifier } from "../verification/verifier";

export function mountNotebook(game: Game, verifier: AnswerVerifier): void {
  announceVerifier(verifier);
  const rules = byId<HTMLDialogElement>("rules-dialog");
  const helpButton = byId("help-button");
  byId("page-object").addEventListener("click", () => openInscription(game));
  byId("close-page").addEventListener("click", () => {
    byId<HTMLDialogElement>("page-dialog").close();
  });
  helpButton.addEventListener("click", () => {
    renderCollection(game);
    gameAudio.play("page");
    if (!rules.open) rules.showModal();
    byId("close-rules").focus();
  });
  byId("close-rules").addEventListener("click", () => rules.close());
  byId("replay-tangent").addEventListener("click", () => {
    rules.close();
    showTangentLesson(() => helpButton.focus());
  });
  byId("replay-prologue").addEventListener("click", () => {
    rules.close();
    showPrologue(() => helpButton.focus());
  });
}

/** L'iscrizione nella scena: quando si vede e se è già stata copiata. */
export function renderInscription({ room, progress }: Game): void {
  const button = byId<HTMLButtonElement>("page-object");
  button.hidden = !room.page || (room.pageAt === "complete" && !progress.isComplete);
  button.classList.toggle("is-found", foundInscriptions().has(room.slug));
}

/** La sala è finita: l'iscrizione chiude il riepilogo e finisce nel taccuino. */
export function revealInscription(game: Game): void {
  const { room } = game;
  if (!room.page) return;
  fillInscription(byId("completion-page"), room, true);
  markInscriptionFound(room.slug);
  renderInscription(game);
}

function openInscription(game: Game): void {
  const { room, progress } = game;
  if (!room.page) return;
  fillInscription(byId("page-sheet"), room, progress.isComplete);
  const truth = room.pageFix ? "Fixed" : "True";
  const variant = progress.isComplete ? truth : "";
  byId("page-title").textContent = t(`page.title${variant}`);
  byId("page-note").textContent = t(`page.note${variant}`);
  markInscriptionFound(room.slug);
  renderInscription(game);
  gameAudio.play("page");
  const dialog = byId<HTMLDialogElement>("page-dialog");
  if (!dialog.open) dialog.showModal();
  byId("close-page").focus();
}

/**
 * Scrive un'iscrizione, cancellata e corretta se la sua sala è completa. Senza
 * correzione dice già il vero (revisione del 15 dicembre 2026): resta com'è
 * anche a sala completata.
 */
function fillInscription(sheet: HTMLElement, { page, pageFix }: Room, complete: boolean): void {
  const corrected = complete && Boolean(pageFix);
  sheet.classList.toggle("is-corrected", corrected);
  const formula = document.createElement(corrected ? "s" : "span");
  formula.textContent = `“${page ?? ""}”`;
  query(sheet, ".notebook-wrong").replaceChildren(formula);
  const fixLine = query(sheet, ".notebook-fix");
  fixLine.hidden = !corrected;
  fixLine.textContent = pageFix ?? "";
}

/** Le iscrizioni trovate, capitolo per capitolo. */
function renderCollection(game: Game): void {
  const found = foundInscriptions();
  const withPage = game.campaign.sequence.filter((room) => room.page);
  const collected = withPage.filter((room) => found.has(room.slug));
  byId("collection-list").replaceChildren(
    ...collected.map((room) => collectionItem(room, isComplete(game, room))),
  );
  byId("collection-count").textContent =
    collected.length === 0
      ? t("rules.collectionEmpty")
      : plural("rules.collectionCount", collected.length, { total: withPage.length });
}

function collectionItem(room: Room, complete: boolean): HTMLLIElement {
  const where = document.createElement("small");
  where.textContent = `${chapterNumber(room)} · ${room.name}`;
  const sheet = document.createElement("aside");
  sheet.className = "notebook-page";
  sheet.innerHTML =
    '<p class="notebook-wrong"></p><span class="notebook-sign"></span><p class="notebook-fix" hidden></p>';
  query(sheet, ".notebook-sign").textContent = t("page.seal");
  fillInscription(sheet, room, complete);
  const item = document.createElement("li");
  item.append(where, sheet);
  return item;
}

/** Chi controlla le risposte: SymPy o la verifica di prova. */
function announceVerifier(verifier: AnswerVerifier): void {
  void verifier.symbolic.then((symbolic) => {
    byId("verify-mode").textContent = t(symbolic ? "rules.verifySympy" : "rules.verifyLocal");
    document.documentElement.dataset.verify = symbolic ? "sympy" : "locale";
  });
}
