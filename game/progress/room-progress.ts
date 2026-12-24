import type { VerificationStatus } from "../../shared/verify";
import { mainMechanisms } from "../campaign/campaign";
import type { Mechanism, Room } from "../campaign/types";
import {
  MECHANISM_MAX_SCORE,
  emptyProgress,
  emptyRecord,
  scoreFor,
  type MechanismProgress,
  type RoomRecord,
} from "./progress";
import type { ProgressStore } from "./store";

/** La partita in una sala: ogni cambiamento passa di qui e viene salvato subito. */
export class RoomProgress {
  readonly mechanisms: readonly Mechanism[];
  private readonly room: Room;
  private readonly store: ProgressStore;
  private readonly now: () => number;
  private record: RoomRecord;

  constructor(room: Room, store: ProgressStore, now: () => number = Date.now) {
    this.room = room;
    this.store = store;
    this.now = now;
    this.mechanisms = mainMechanisms(room);
    this.record = store.load(room);
  }

  of(mechanism: Mechanism): Readonly<MechanismProgress> {
    return this.entry(mechanism);
  }

  get solvedCount(): number {
    return this.mechanisms.filter((mechanism) => this.of(mechanism).solved).length;
  }

  /** Le prove risolte prima dell'uscita: le fasi di una sala che cambia per gradi. */
  get phase(): number {
    return this.mechanisms.filter((mechanism) => !mechanism.exit && this.of(mechanism).solved)
      .length;
  }

  get isComplete(): boolean {
    return this.solvedCount === this.mechanisms.length;
  }

  get maxScore(): number {
    return this.mechanisms.length * MECHANISM_MAX_SCORE;
  }

  get score(): number {
    return this.sum((progress) => progress.score);
  }

  get attempts(): number {
    return this.sum((progress) => progress.attempts);
  }

  get hintsUsed(): number {
    return this.sum((progress) => progress.hintsUsed);
  }

  /** Il tempo speso sui meccanismi risolti, dalla prima apertura alla soluzione. */
  get activeMs(): number {
    return this.sum(({ startedAt, completedAt }) =>
      startedAt === null || completedAt === null ? 0 : completedAt - startedAt,
    );
  }

  /** L'uscita resta chiusa finché manca uno degli altri meccanismi. */
  isLocked(mechanism: Mechanism): boolean {
    if (!mechanism.exit || this.of(mechanism).solved) return false;
    return this.mechanisms.some((other) => !other.exit && !this.of(other).solved);
  }

  /** Il tempo parte alla prima apertura dell'enigma. */
  start(mechanism: Mechanism): void {
    const progress = this.entry(mechanism);
    if (progress.startedAt !== null) return;
    progress.startedAt = this.now();
    this.save();
  }

  /** Scopre l'indizio successivo; falso se non ce ne sono più o la prova è risolta. */
  revealHint(mechanism: Mechanism): boolean {
    const progress = this.entry(mechanism);
    if (progress.solved || progress.hintsUsed >= mechanism.hints.length) return false;
    progress.hintsUsed += 1;
    this.save();
    return true;
  }

  /** Registra una risposta. Restituisce i punti se è giusta, altrimenti `null`. */
  recordAttempt(mechanism: Mechanism, status: VerificationStatus): number | null {
    const progress = this.entry(mechanism);
    if (progress.solved) return progress.score;
    progress.attempts += 1;
    if (status !== "correct") {
      progress.errors += 1;
      this.save();
      return null;
    }
    const completedAt = this.now();
    const elapsedSeconds = progress.startedAt ? (completedAt - progress.startedAt) / 1000 : 0;
    progress.score = scoreFor(progress, elapsedSeconds, mechanism.targetSeconds);
    progress.solved = true;
    progress.completedAt = completedAt;
    this.save();
    return progress.score;
  }

  reset(): void {
    this.record = emptyRecord(this.room);
    this.save();
  }

  private entry(mechanism: Mechanism): MechanismProgress {
    return (this.record[mechanism.id] ??= emptyProgress());
  }

  private sum(value: (progress: MechanismProgress) => number): number {
    return this.mechanisms.reduce((total, mechanism) => total + value(this.entry(mechanism)), 0);
  }

  private save(): void {
    this.store.save(this.room, this.record);
  }
}
