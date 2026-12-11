import { Battle, type BattleEvent } from "./battle";
import type { Character } from "./characters";
import { MODE, comboMultiplier, type Theme } from "./config";

/**
 * Il duello del bazar (`docs/design/duello-del-bazar.md`): il ladro contro il
 * Visir, trenta secondi, con il motore di Deriv Fighter. Al centro c'è la
 * borsa contesa: ogni termine derivato bene la tira verso il ladro (di più con
 * la combo), il Visir la tira indietro a ritmo costante. Vince il ladro se allo
 * scadere la borsa sta dalla sua parte, o se la porta fino al bordo prima.
 *
 * Come il Battle Engine, non tocca il DOM e non verifica le risposte.
 */

export const DUEL = {
  durationMs: 30_000,
  countdownMs: 3_000,
  /**
   * Tirata di una risposta giusta, moltiplicata per la combo (1 = tutta la metà
   * del ladro). Alzata l'11 dicembre 2026: il duello era troppo punitivo.
   */
  pull: 0.22,
  /**
   * Tirata del Visir al secondo (0,9 in trenta secondi). Bastano quattro
   * risposte giuste di fila (1,21) o cinque sparse (1,10); tre di fila (0,83)
   * o quattro sparse (0,88) non bastano. Errori e termini passati non fanno
   * scivolare la borsa: costano solo tempo.
   */
  vizierPerSecond: 0.03,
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

  constructor(themes: readonly Theme[], seed = Date.now()) {
    // Il mazzo pesca solo dai temi del duello; `dispose` toglie la restrizione.
    MODE.themes = themes;
    this.battle = new Battle([THIEF, VIZIER], seed, {
      attacks: false,
      durationMs: DUEL.durationMs,
      countdownMs: DUEL.countdownMs,
    });
  }

  get outcome(): "vinto" | "perso" {
    return this.bag > 0 ? "vinto" : "perso";
  }

  get thief() {
    return this.battle.players[0];
  }

  /** Fa avanzare il tempo; il Visir tira solo mentre si gioca. */
  advance(ms: number): DuelEvent[] {
    if (this.over) return [];
    const before = this.battle.elapsed;
    const events: DuelEvent[] = this.battle.advance(ms);
    const played = this.battle.elapsed - before;
    this.bag = Math.max(-1, this.bag - (DUEL.vizierPerSecond * played) / 1000);
    if (this.battle.status === "finished") events.push(this.end());
    return events;
  }

  answer(correct: boolean): DuelEvent[] {
    if (this.over) return [];
    const events: DuelEvent[] = this.battle.answer(0, correct);
    if (correct) {
      this.bag = Math.min(1, this.bag + DUEL.pull * comboMultiplier(this.thief.combo));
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
  }

  private end(): DuelEvent {
    this.over = true;
    return { type: "duel-over", outcome: this.outcome };
  }
}
