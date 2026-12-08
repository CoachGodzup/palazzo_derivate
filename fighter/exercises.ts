import content from "../content/fighter.json";
import { BALANCE, DIFFICULTY_RANK, type AttackLevel, type Difficulty } from "./config";

export type Family = "product" | "quotient" | "logarithm" | "exponential" | "chain";
export type StepKey = "product" | "quotient" | "inner" | "logexp";

export const FAMILIES: readonly Family[] = [
  "product",
  "quotient",
  "logarithm",
  "exponential",
  "chain",
];

export const FAMILY_NAMES: Record<Family, string> = {
  product: "Prodotto",
  quotient: "Quoziente",
  logarithm: "Logaritmo",
  exponential: "Esponenziale",
  chain: "Composta",
};

export interface Step {
  /** LaTeX della regola o del passaggio rivelato. */
  label: string;
  /** Valore del passaggio, in AsciiMath. */
  ascii: string;
  latex: string;
  /** Risposta già avviata, con un segnaposto MathLive; null se non c'è uno schema unico. */
  prefill: string | null;
}

export interface Exercise {
  id: string;
  expression: string;
  latex: string;
  derivative: string;
  derivativeLatex: string;
  primaryFamily: Family;
  secondaryFamilies: Family[];
  difficulty: Difficulty;
  basePoints: number;
  composite: boolean;
  steps: Partial<Record<StepKey, Step>>;
}

/** Gli esercizi sono generati e verificati con SymPy (`scripts/fighter_content.py`). */
export const POOL: readonly Exercise[] = content.exercises as Exercise[];

export type Random = () => number;

/** Generatore pseudocasuale con seme (mulberry32): partite e test riproducibili. */
export function seededRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], random: Random): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

export interface Slot {
  family: Family;
  difficulty: Difficulty;
}

/**
 * Sequenza di caselle (famiglia, difficoltà) uguale per i due giocatori, come
 * i pezzi di un puzzle-battler. Le famiglie escono a gruppi di cinque, una per
 * tipo: la distribuzione resta equilibrata qualunque personaggio si scelga.
 */
export class Deck {
  private readonly slots: Slot[] = [];
  private families: Family[] = [];
  private difficulties: Difficulty[] = [];

  constructor(private readonly random: Random) {}

  slot(index: number): Slot {
    while (this.slots.length <= index) {
      if (!this.families.length) this.families = shuffled(FAMILIES, this.random);
      if (!this.difficulties.length) {
        this.difficulties = shuffled(BALANCE.difficultyBag, this.random);
      }
      this.slots.push({ family: this.families.pop()!, difficulty: this.difficulties.pop()! });
    }
    return this.slots[index];
  }
}

const ATTACK_DIFFICULTY: Record<AttackLevel, Difficulty> = {
  medium: "medium",
  hard: "hard",
  composite: "hard",
};

/** Un attacco alza la difficoltà della casella, non la abbassa mai. */
export function raiseSlot(slot: Slot, attack: AttackLevel | undefined): Slot {
  if (!attack) return slot;
  const target = ATTACK_DIFFICULTY[attack];
  return DIFFICULTY_RANK[target] > DIFFICULTY_RANK[slot.difficulty]
    ? { ...slot, difficulty: target }
    : slot;
}

/**
 * Sceglie un esercizio per la casella fra quelli che il giocatore non ha
 * ancora visto. `composite` chiede un esercizio con più strutture; `needs`
 * un esercizio che offra un certo passaggio (per le tecniche speciali).
 */
export function pickExercise(options: {
  slot: Slot;
  seen: ReadonlySet<string>;
  random: Random;
  composite?: boolean;
  families?: readonly Family[];
  needs?: StepKey;
  exclude?: string;
}): Exercise {
  const { slot, seen, random, composite, needs, exclude } = options;
  const families = options.families ?? [slot.family];
  const tiers: ((exercise: Exercise) => boolean)[] = [
    (e) => families.includes(e.primaryFamily) && (!composite || e.composite),
    (e) => families.includes(e.primaryFamily),
    (e) => !composite || e.composite,
    () => true,
  ];
  const usable = (exercise: Exercise): boolean =>
    exercise.id !== exclude &&
    exercise.difficulty === slot.difficulty &&
    (!needs || exercise.steps[needs] !== undefined);
  for (const fresh of [true, false]) {
    for (const tier of tiers) {
      const candidates = POOL.filter(
        (exercise) => usable(exercise) && tier(exercise) && (!fresh || !seen.has(exercise.id)),
      );
      if (candidates.length) return candidates[Math.floor(random() * candidates.length)];
    }
  }
  return POOL[0];
}
