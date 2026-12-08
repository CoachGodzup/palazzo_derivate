import { ABILITIES, type Ability, type Character } from "./characters";
import { BALANCE, attackForCombo, comboMultiplier, type AttackLevel } from "./config";
import {
  BOSS_FAMILY,
  Deck,
  pickExercise,
  raiseSlot,
  seededRandom,
  type Exercise,
  type Random,
  type Step,
} from "./exercises";

/**
 * Battle Engine: stato della partita, timer, punteggi, combo, barra speciale,
 * attacchi. Non tocca il DOM e non verifica le risposte: riceve l'esito già
 * deciso (dal verificatore del Palazzo per un umano, dal controller per la CPU).
 * Il tempo avanza solo con `advance`: niente pause per errori, abilità o attacchi.
 */

export type PlayerIndex = 0 | 1;
export type Status = "countdown" | "playing" | "finished";

export interface PlayerStats {
  correct: number;
  wrong: number;
  skipped: number;
  maxCombo: number;
  attacksSent: number;
  attacksReceived: number;
  attacksBlocked: number;
  specials: number;
}

export interface Reveal {
  ability: Ability;
  step: Step;
}

export interface PlayerState {
  index: PlayerIndex;
  character: Character;
  score: number;
  combo: number;
  meter: number;
  exercise: Exercise;
  /** Attacco che ha reso più difficile l'esercizio corrente, se c'è. */
  exerciseAttack: AttackLevel | null;
  /** Coda limitata degli attacchi ricevuti, applicati ai prossimi esercizi. */
  incoming: AttackLevel[];
  reveal: Reveal | null;
  stats: PlayerStats;
}

export type BattleEvent =
  | { type: "playing" }
  | { type: "exercise"; player: PlayerIndex; exercise: Exercise; attack: AttackLevel | null }
  | {
      type: "correct";
      player: PlayerIndex;
      points: number;
      combo: number;
      multiplier: number;
      bonus: boolean;
    }
  | { type: "wrong"; player: PlayerIndex; lostCombo: number }
  | { type: "skip"; player: PlayerIndex; lostCombo: number }
  | { type: "attack"; from: PlayerIndex; level: AttackLevel; blocked: boolean }
  | { type: "special-ready"; player: PlayerIndex }
  | { type: "special"; player: PlayerIndex; reveal: Reveal; swapped: boolean }
  | { type: "finished"; winner: PlayerIndex | null };

const emptyStats = (): PlayerStats => ({
  correct: 0,
  wrong: 0,
  skipped: 0,
  maxCombo: 0,
  attacksSent: 0,
  attacksReceived: 0,
  attacksBlocked: 0,
  specials: 0,
});

export class Battle {
  status: Status = "countdown";
  /** Millisecondi di partita giocati (il conto alla rovescia escluso). */
  elapsed = 0;
  countdown: number = BALANCE.countdownMs;
  readonly players: [PlayerState, PlayerState];

  private readonly random: Random;
  private readonly deck: Deck;
  private readonly draws: [number, number] = [0, 0];
  private readonly seen: [Set<string>, Set<string>] = [new Set(), new Set()];

  constructor(characters: readonly [Character, Character], seed = Date.now()) {
    this.random = seededRandom(seed);
    this.deck = new Deck(seededRandom(seed ^ 0x9e3779b9));
    this.players = [this.newPlayer(0, characters[0]), this.newPlayer(1, characters[1])];
  }

  get remaining(): number {
    return Math.max(0, BALANCE.durationMs - this.elapsed);
  }

  winner(): PlayerIndex | null {
    const [a, b] = this.players;
    if (a.score === b.score) return null;
    return a.score > b.score ? 0 : 1;
  }

  /** Fa avanzare il tempo. La partita finisce esattamente a 60 secondi. */
  advance(ms: number): BattleEvent[] {
    const events: BattleEvent[] = [];
    let rest = Math.max(0, ms);
    if (this.status === "countdown") {
      const used = Math.min(rest, this.countdown);
      this.countdown -= used;
      rest -= used;
      if (this.countdown > 0) return events;
      this.status = "playing";
      events.push({ type: "playing" });
      for (const player of this.players) {
        events.push({
          type: "exercise",
          player: player.index,
          exercise: player.exercise,
          attack: null,
        });
      }
    }
    if (this.status === "playing") {
      this.elapsed = Math.min(BALANCE.durationMs, this.elapsed + rest);
      if (this.elapsed >= BALANCE.durationMs) {
        this.status = "finished";
        events.push({ type: "finished", winner: this.winner() });
      }
    }
    return events;
  }

  /** Registra l'esito di una risposta. Fuori partita non ha effetto. */
  answer(index: PlayerIndex, correct: boolean): BattleEvent[] {
    if (this.status !== "playing") return [];
    const player = this.players[index];
    if (!correct) {
      const lostCombo = player.combo;
      player.combo = 0;
      player.stats.wrong += 1;
      return [{ type: "wrong", player: index, lostCombo }];
    }

    const events: BattleEvent[] = [];
    const exercise = player.exercise;
    player.combo += 1;
    player.stats.correct += 1;
    player.stats.maxCombo = Math.max(player.stats.maxCombo, player.combo);

    const multiplier = comboMultiplier(player.combo);
    const bonus = player.character.favoredFamilies.includes(exercise.primaryFamily);
    const points = Math.round(
      exercise.basePoints *
        multiplier *
        (bonus ? 1 + player.character.passiveBonus : 1) *
        BALANCE.speedBonus,
    );
    player.score += points;
    events.push({ type: "correct", player: index, points, combo: player.combo, multiplier, bonus });

    const wasReady = player.meter >= BALANCE.meter.max;
    let gain = BALANCE.meter.perCorrect;
    if (player.combo > 2) gain += BALANCE.meter.perStreak;
    if (exercise.difficulty === "hard") gain += BALANCE.meter.perHard;
    player.meter = Math.min(BALANCE.meter.max, player.meter + gain);
    if (!wasReady && player.meter >= BALANCE.meter.max) {
      events.push({ type: "special-ready", player: index });
    }

    const level = attackForCombo(player.combo);
    if (level) events.push(this.sendAttack(index, level));

    events.push(this.nextExercise(index));
    return events;
  }

  /** Passa all'esercizio successivo: la combo si azzera, i punti restano. */
  skip(index: PlayerIndex): BattleEvent[] {
    if (this.status !== "playing") return [];
    const player = this.players[index];
    const lostCombo = player.combo;
    player.combo = 0;
    player.stats.skipped += 1;
    return [{ type: "skip", player: index, lostCombo }, this.nextExercise(index)];
  }

  /**
   * Tecnica speciale: risolve un passaggio dell'esercizio corrente. Se
   * l'esercizio non ha quel passaggio, il personaggio porta lo scontro sul suo
   * terreno: lo sostituisce con uno della sua famiglia, di pari difficoltà.
   */
  activateSpecial(index: PlayerIndex): BattleEvent[] {
    const player = this.players[index];
    if (this.status !== "playing" || player.meter < BALANCE.meter.max || player.reveal) return [];
    const ability = ABILITIES[player.character.ability];
    const events: BattleEvent[] = [];
    const available = (): Step | undefined =>
      ability.steps.map((key) => player.exercise.steps[key]).find((step) => step !== undefined);
    let swapped = false;
    if (!available()) {
      swapped = true;
      // Mai un boss come rimpiazzo: si cambia terreno, non si alza la posta.
      const families = player.character.favoredFamilies.filter((f) => f !== BOSS_FAMILY);
      player.exercise = pickExercise({
        slot: { family: families[0], difficulty: player.exercise.difficulty },
        families,
        seen: this.seen[index],
        random: this.random,
        needs: ability.steps,
        exclude: player.exercise.id,
      });
      this.seen[index].add(player.exercise.id);
      events.push({
        type: "exercise",
        player: index,
        exercise: player.exercise,
        attack: player.exerciseAttack,
      });
    }
    const step = available();
    if (!step) return events;
    player.meter = 0;
    player.reveal = { ability, step };
    player.stats.specials += 1;
    events.push({ type: "special", player: index, reveal: player.reveal, swapped });
    return events;
  }

  private sendAttack(from: PlayerIndex, level: AttackLevel): BattleEvent {
    const sender = this.players[from];
    const target = this.players[from === 0 ? 1 : 0];
    const blocked = target.incoming.length >= BALANCE.maxQueuedAttacks;
    if (blocked) {
      target.stats.attacksBlocked += 1;
    } else {
      target.incoming.push(level);
      sender.stats.attacksSent += 1;
      target.stats.attacksReceived += 1;
    }
    return { type: "attack", from, level, blocked };
  }

  private draw(index: PlayerIndex, attack: AttackLevel | undefined): Exercise {
    const slot = raiseSlot(this.deck.slot(this.draws[index]), attack);
    this.draws[index] += 1;
    const exercise = pickExercise({ slot, seen: this.seen[index], random: this.random });
    this.seen[index].add(exercise.id);
    return exercise;
  }

  private nextExercise(index: PlayerIndex): BattleEvent {
    const player = this.players[index];
    const attack = player.incoming.shift();
    player.exercise = this.draw(index, attack);
    player.exerciseAttack = attack ?? null;
    player.reveal = null;
    return { type: "exercise", player: index, exercise: player.exercise, attack: attack ?? null };
  }

  private newPlayer(index: PlayerIndex, character: Character): PlayerState {
    return {
      index,
      character,
      score: 0,
      combo: 0,
      meter: 0,
      exercise: this.draw(index, undefined),
      exerciseAttack: null,
      incoming: [],
      reveal: null,
      stats: emptyStats(),
    };
  }
}
