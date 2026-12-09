import type { Battle, BattleEvent, PlayerIndex } from "./battle";
import type { Difficulty } from "./config";
import type { Random } from "./exercises";

/**
 * CPU Controller: simula tempo di risposta e accuratezza con parametri
 * trasparenti. Usa lo stesso motore, lo stesso generatore e lo stesso
 * punteggio del giocatore: non riceve punti arbitrari e non legge la coda
 * degli attacchi (vede solo il proprio esercizio corrente).
 */

export type CpuLevel = "facile" | "normale" | "difficile";

export interface CpuProfile {
  /** Tempo di risposta medio, in secondi (minimo e massimo). */
  seconds: [number, number];
  accuracy: number;
  /** Probabilità di usare la tecnica speciale su un esercizio dove serve, a barra piena. */
  specialEagerness: number;
}

export const CPU_LEVELS: Record<CpuLevel, CpuProfile> = {
  facile: { seconds: [9, 12], accuracy: 0.7, specialEagerness: 0.35 },
  normale: { seconds: [6, 9], accuracy: 0.8, specialEagerness: 0.6 },
  difficile: { seconds: [4, 6], accuracy: 0.9, specialEagerness: 0.9 },
};

/** Effetto della specializzazione e della difficoltà, uguale per tutti i personaggi. */
export const CPU_MODIFIERS = {
  difficultyTime: { easy: 0.8, medium: 1, hard: 1.3 } as Record<Difficulty, number>,
  difficultyAccuracy: { easy: 0.05, medium: 0, hard: -0.08 } as Record<Difficulty, number>,
  favoredTime: 0.8,
  favoredAccuracy: 0.06,
  revealTime: 0.6,
  revealAccuracy: 0.08,
  /** Dopo un errore ricontrolla più in fretta. */
  retryTime: 0.5,
};

export class CpuController {
  private timer = 0;
  private plannedFor: string | null = null;
  private plannedReveal = false;
  private retrying = false;
  /** Esercizio su cui la CPU ha già deciso se usare la tecnica. */
  private specialDecidedFor: string | null = null;

  constructor(
    private readonly index: PlayerIndex,
    readonly level: CpuLevel,
    private readonly random: Random,
  ) {}

  /** Avanzamento della «riflessione» della CPU, da 0 a 1, per l'interfaccia. */
  progress = 0;
  private total = 1;

  update(battle: Battle, ms: number): BattleEvent[] {
    if (battle.status !== "playing") return [];
    const me = battle.players[this.index];
    const events: BattleEvent[] = [];

    // Come il giocatore, la CPU usa la tecnica solo dove ha un passaggio da risolvere.
    if (battle.canUseSpecial(this.index) && this.specialDecidedFor !== me.exercise.id) {
      this.specialDecidedFor = me.exercise.id;
      if (this.random() < CPU_LEVELS[this.level].specialEagerness) {
        events.push(...battle.activateSpecial(this.index));
      }
    }

    if (this.plannedFor !== me.exercise.id) this.plan(battle);
    else if (me.reveal && !this.plannedReveal) {
      // La tecnica speciale arriva a metà esercizio: accorcia il tempo che manca.
      this.timer *= CPU_MODIFIERS.revealTime;
      this.plannedReveal = true;
    }
    this.timer -= ms;
    this.progress = Math.min(1, 1 - this.timer / this.total);
    if (this.timer > 0) return events;

    const correct = this.random() < this.accuracy(battle);
    events.push(...battle.answer(this.index, correct));
    this.retrying = !correct;
    this.plannedFor = null;
    return events;
  }

  private favored(battle: Battle): boolean {
    const me = battle.players[this.index];
    return me.character.favoredFamilies?.includes(me.exercise.primaryFamily) ?? false;
  }

  private accuracy(battle: Battle): number {
    const me = battle.players[this.index];
    let value = CPU_LEVELS[this.level].accuracy;
    value += CPU_MODIFIERS.difficultyAccuracy[me.exercise.difficulty];
    if (this.favored(battle)) value += CPU_MODIFIERS.favoredAccuracy;
    if (me.reveal) value += CPU_MODIFIERS.revealAccuracy;
    return Math.min(0.98, value);
  }

  private plan(battle: Battle): void {
    const me = battle.players[this.index];
    const [min, max] = CPU_LEVELS[this.level].seconds;
    let seconds = min + (max - min) * this.random();
    seconds *= CPU_MODIFIERS.difficultyTime[me.exercise.difficulty];
    if (this.favored(battle)) seconds *= CPU_MODIFIERS.favoredTime;
    if (me.reveal) seconds *= CPU_MODIFIERS.revealTime;
    if (this.retrying) seconds *= CPU_MODIFIERS.retryTime;
    this.total = this.timer = seconds * 1000;
    this.plannedFor = me.exercise.id;
    this.plannedReveal = me.reveal !== null;
  }
}
