import { Battle, type BattleEvent, type PlayerState } from "./battle";
import type { Character } from "./characters";
import { MODE, comboMultiplier, type Theme } from "./config";

/**
 * Il duello del bazar (`docs/design/duello-del-bazar.md`): il ladro contro il
 * Visir, quarantacinque secondi, con il motore di Derivator. Al centro c'è la
 * borsa contesa: ogni termine derivato bene la tira verso il ladro (di più con
 * la combo), il Visir la tira indietro a ritmo costante. Vince il ladro se allo
 * scadere la borsa sta dalla sua parte, o se la porta fino al bordo prima.
 *
 * Come il Battle Engine, non tocca il DOM e non verifica le risposte.
 */

/** Il bonus della risposta giusta, scelto dal docente per sessione. */
export type DuelLevel = "facile" | "normale" | "difficile";

export interface DuelTuning {
  /**
   * Tirata di una risposta giusta, moltiplicata per la combo (1 = tutta la metà
   * del ladro): è il bonus della risposta giusta.
   */
  pull: number;
  /**
   * Tirata del Visir in tutto il duello, spalmata sulla durata: più secondi
   * danno più tempo per pensare, non più risposte da dare. Errori e termini
   * passati non fanno scivolare la borsa.
   */
  vizierTotal: number;
}

/**
 * Le tre tarature del duello, qualunque sia la durata:
 * - facile: bastano tre risposte giuste, anche sparse (0,90 contro 0,75);
 * - normale: quattro di fila (1,21) o cinque sparse (1,10) contro 0,90;
 * - difficile: cinque di fila (1,20) o sette sparse (1,12) contro 1,05.
 */
export const DUEL_LEVELS: Record<DuelLevel, DuelTuning> = {
  facile: { pull: 0.3, vizierTotal: 0.75 },
  normale: { pull: 0.22, vizierTotal: 0.9 },
  difficile: { pull: 0.16, vizierTotal: 1.05 },
};

/** Durate che il docente può scegliere, in secondi. */
export const DUEL_SECONDS = [20, 30, 45] as const;

export interface DuelSettings {
  level: DuelLevel;
  seconds: number;
}

export const DEFAULT_DUEL: DuelSettings = { level: "normale", seconds: 45 };

export const DUEL = {
  countdownMs: 3_000,
} as const;

/** Esito salvato: saltare vale come sconfitta, ma si distingue nei risultati. */
export type DuelOutcome = "vinto" | "perso" | "saltato";

/** Dal peggiore al migliore: conta il risultato migliore fra i tentativi. */
export const OUTCOME_RANK: Record<DuelOutcome, number> = { saltato: 0, perso: 1, vinto: 2 };

export const bestOutcome = (a: DuelOutcome | null, b: DuelOutcome): DuelOutcome =>
  a && OUTCOME_RANK[a] >= OUTCOME_RANK[b] ? a : b;

/** I due contendenti, senza poteri: il motore vuole due personaggi. */
const contender = (id: string, name: string, hue: number): Character => ({
  id,
  name,
  years: "",
  place: "",
  region: "",
  hue,
  portrait: "",
  bio: "",
});

export const THIEF = contender("ladro", "Il ladro", 32);
export const VIZIER = contender("visir", "Il Visir", 350);

export type DuelEvent = BattleEvent | { type: "duel-over"; outcome: "vinto" | "perso" };

export class Duel {
  readonly battle: Battle;
  /** Posizione della borsa: −1 in mano al Visir, +1 in mano al ladro. */
  bag = 0;
  over = false;

  readonly tuning: DuelTuning;
  /** Tirata del Visir al secondo, secondo la durata scelta. */
  readonly vizierPerSecond: number;

  constructor(themes: readonly Theme[], settings: DuelSettings = DEFAULT_DUEL, seed = Date.now()) {
    // Il mazzo pesca solo dai temi del duello; `dispose` toglie la restrizione.
    MODE.themes = themes;
    MODE.duel = true;
    this.tuning = DUEL_LEVELS[settings.level];
    this.vizierPerSecond = this.tuning.vizierTotal / settings.seconds;
    this.battle = new Battle([THIEF, VIZIER], seed, {
      attacks: false,
      durationMs: settings.seconds * 1000,
      countdownMs: DUEL.countdownMs,
    });
  }

  get outcome(): "vinto" | "perso" {
    return this.bag > 0 ? "vinto" : "perso";
  }

  get thief(): PlayerState {
    return this.battle.players[0];
  }

  /** Fa avanzare il tempo; il Visir tira solo mentre si gioca. */
  advance(ms: number): DuelEvent[] {
    if (this.over) return [];
    const before = this.battle.elapsed;
    const events: DuelEvent[] = this.battle.advance(ms);
    const played = this.battle.elapsed - before;
    this.bag = Math.max(-1, this.bag - (this.vizierPerSecond * played) / 1000);
    if (this.battle.status === "finished") events.push(this.end());
    return events;
  }

  answer(correct: boolean): DuelEvent[] {
    if (this.over) return [];
    const events: DuelEvent[] = this.battle.answer(0, correct);
    if (correct) {
      this.bag = Math.min(1, this.bag + this.tuning.pull * comboMultiplier(this.thief.combo));
      if (this.bag >= 1) events.push(this.end());
    }
    return events;
  }

  skip(): DuelEvent[] {
    if (this.over) return [];
    return this.battle.skip(0);
  }

  /** Toglie la restrizione dei temi: il mazzo del Fighter torna com'era. */
  dispose(): void {
    MODE.themes = null;
    MODE.duel = false;
  }

  private end(): DuelEvent {
    this.over = true;
    return { type: "duel-over", outcome: this.outcome };
  }
}
