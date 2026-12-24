/**
 * L'arena del duello: fa scorrere il tempo, passa le risposte al motore
 * (`fighter/duel.ts`) e decide che cosa si vede. Disegnano `board.ts` (il campo
 * di gioco) e `verdict.ts` (l'esito).
 */
import type { Theme } from "../../fighter/config";
import { Duel, type DuelEvent, type DuelOutcome, type DuelSettings } from "../../fighter/duel";
import { query } from "../../shared/dom";
import { verifyDerivative } from "../../shared/verify";
import { gameAudio } from "../audio/engine";
import { musicFile } from "../audio/tracks";
import { isPreview } from "../preview/preview";
import { mountArenaDebug } from "./arena-debug";
import { createArenaDialog } from "./arena-markup";
import { Board } from "./board";
import { saveOutcome } from "./record";
import { mountVerdict, type VerdictPanel } from "./verdict";
import { followVisibleHeight } from "./viewport";

export interface ArenaOptions {
  themes: readonly Theme[];
  settings: DuelSettings;
  /** L'arena si è chiusa, con l'esito dell'ultimo tentativo. */
  onClosed: (outcome: DuelOutcome) => void;
}

export function openArena(options: ArenaOptions): void {
  new Arena(options).open();
}

class Arena {
  private readonly roomTrack = gameAudio.currentTrack();
  private readonly dialog: HTMLDialogElement;
  private readonly board: Board;
  private readonly verdict: VerdictPanel;
  private readonly renderDebug: ((duel: Duel) => void) | undefined;
  private readonly unfollowHeight: () => void;
  private duel: Duel;
  /** L'esito mostrato; `null` finché si gioca. */
  private outcome: "vinto" | "perso" | null = null;
  private frame = 0;
  private lastTick = 0;
  private closed = false;

  constructor(private readonly options: ArenaOptions) {
    const { themes, settings } = options;
    this.dialog = createArenaDialog(settings.seconds);
    this.duel = new Duel(themes, settings);
    this.board = new Board(this.dialog, settings.seconds, {
      onAnswer: (text) => this.submit(text),
      onPass: () => this.pass(),
    });
    this.verdict = mountVerdict(this.dialog, {
      onLeave: () => this.close(this.outcome ?? "perso"),
      onReplay: () => this.start(),
    });
    if (isPreview) {
      this.renderDebug = mountArenaDebug(this.dialog, settings, {
        onAnswer: (correct) => this.answer(correct),
        onTimeUp: () => this.runOutOfTime(),
      });
    }
    this.mountSkip();
    this.unfollowHeight = followVisibleHeight(this.dialog);
  }

  open(): void {
    const track = musicFile("duello");
    if (track) gameAudio.changeTrack(track);
    this.dialog.showModal();
    this.start();
  }

  /** Comincia un tentativo, il primo o uno nuovo. */
  private start(): void {
    this.duel.dispose();
    this.duel = new Duel(this.options.themes, this.options.settings);
    this.outcome = null;
    this.lastTick = 0;
    delete this.card.dataset.state;
    this.verdict.hide();
    this.confirm.hidden = true;
    this.board.reset();
    this.render();
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    if (this.closed || this.isOver()) return;
    const elapsed = this.lastTick ? now - this.lastTick : 0;
    this.lastTick = now;
    this.handle(this.duel.advance(elapsed));
    this.render();
    if (!this.isOver()) this.frame = requestAnimationFrame(this.tick);
  };

  /** Metodi, non valori: ogni risposta può chiudere il duello. */
  private isOver(): boolean {
    return this.duel.over;
  }

  private isPlaying(): boolean {
    return this.duel.battle.status === "playing" && !this.duel.over;
  }

  private submit(text: string): void {
    if (!this.isPlaying()) return;
    const { derivative, derivativeLatex } = this.duel.thief.exercise;
    const { status } = verifyDerivative(text, derivative);
    if (status === "syntax_error" || status === "unsupported_expression") {
      this.board.showSyntaxHint();
      return;
    }
    const correct = status === "correct";
    gameAudio.play(correct ? "solved" : "wrong");
    if (!correct) this.board.showMissed(derivativeLatex, "✗");
    this.answer(correct);
  }

  private answer(correct: boolean): void {
    if (!this.isPlaying()) return;
    if (correct) this.board.tug();
    this.advanceExercise(this.duel.answer(correct));
  }

  private pass(): void {
    if (!this.isPlaying()) return;
    this.board.showMissed(this.duel.thief.exercise.derivativeLatex);
    this.advanceExercise(this.duel.skip());
  }

  private runOutOfTime(): void {
    if (!this.isPlaying()) return;
    this.advanceExercise(this.duel.advance(this.duel.battle.remaining));
  }

  private advanceExercise(events: DuelEvent[]): void {
    this.handle(events);
    if (!this.isOver()) this.board.showExercise(this.duel.thief);
    this.render();
  }

  private handle(events: DuelEvent[]): void {
    for (const event of events) {
      if (event.type === "playing") {
        this.board.goLive();
        this.board.showExercise(this.duel.thief);
      } else if (event.type === "duel-over") {
        this.finish(event.outcome);
      }
    }
  }

  private render(): void {
    this.board.render(this.duel);
    this.renderDebug?.(this.duel);
  }

  /** Salva il tentativo e ne mostra l'esito. */
  private finish(outcome: "vinto" | "perso"): void {
    cancelAnimationFrame(this.frame);
    this.render();
    this.outcome = outcome;
    const { battle, bag, thief, tuning } = this.duel;
    const { correct, maxCombo } = thief.stats;
    const won = outcome === "vinto";
    const { record, improved } = saveOutcome(outcome, {
      correct,
      maxCombo,
      ...(won ? { winMs: battle.elapsed } : {}),
    });
    gameAudio.play(won ? "unlock" : "wrong");
    this.card.dataset.state = "result";
    this.board.hide();
    this.verdict.show({
      won,
      sealKept: !won && record.migliore === "vinto",
      correct,
      maxCombo,
      seconds: won ? Math.max(1, Math.round(battle.elapsed / 1000)) : this.options.settings.seconds,
      missing: Math.floor(-bag / tuning.pull) + 1,
      attempts: record.tentativi,
      improved,
    });
  }

  private close(outcome: DuelOutcome): void {
    if (this.closed) return;
    this.closed = true;
    this.unfollowHeight();
    cancelAnimationFrame(this.frame);
    this.board.dispose();
    this.duel.dispose();
    this.dialog.close();
    this.dialog.remove();
    // Dopo la chiusa del racconto, la stanza ritrova il suo brano.
    gameAudio.changeTrack(this.roomTrack);
    this.options.onClosed(outcome);
  }

  /** «Salta il duello», con conferma; anche con Esc. */
  private mountSkip(): void {
    const ask = (): void => {
      if (this.outcome) {
        this.close(this.outcome);
        return;
      }
      this.confirm.hidden = false;
      query(this.dialog, ".duel-confirm-no").focus();
    };
    query(this.dialog, ".duel-skip").addEventListener("click", ask);
    this.dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      ask();
    });
    query(this.dialog, ".duel-confirm-no").addEventListener("click", () => {
      this.confirm.hidden = true;
      this.board.focus();
    });
    query(this.dialog, ".duel-confirm-yes").addEventListener("click", () => {
      saveOutcome("saltato");
      this.close("saltato");
    });
  }

  private get card(): HTMLElement {
    return query(this.dialog, ".duel-card");
  }

  private get confirm(): HTMLElement {
    return query(this.dialog, ".duel-confirm");
  }
}
