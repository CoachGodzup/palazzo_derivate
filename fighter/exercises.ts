import content from "../content/fighter.json";
import {
  BALANCE,
  DIFFICULTY_RANK,
  MODE,
  type AttackLevel,
  type Difficulty,
  type Theme,
} from "./config";

export type Family = "power" | "product" | "quotient" | "trig" | "logexp" | "chain";
export type StepKey = "product" | "quotient" | "trig" | "logexp" | "inner";

/**
 * Famiglie del gioco normale, tutte a regole «secche». Le funzioni composte
 * (`chain`) restano fuori dal mazzo: arrivano solo come boss.
 */
export const FAMILIES: readonly Family[] = ["power", "product", "quotient", "trig", "logexp"];
export const BOSS_FAMILY: Family = "chain";

/** L'esercizio è ammesso dall'interruttore della demo e dai temi scelti. */
export const allowed = (exercise: Exercise): boolean =>
  (!MODE.demoOnly || exercise.demo === true || (MODE.duel && exercise.duel === true)) &&
  (!MODE.themes || MODE.themes.includes(exercise.theme));

/**
 * Famiglie in gioco: con la demo potenze, goniometriche e log/esp; con i temi
 * ristretti solo quelle che hanno ancora esercizi ammessi.
 */
export const activeFamilies = (): readonly Family[] => {
  const base: readonly Family[] = MODE.demoOnly ? ["power", "trig", "logexp"] : FAMILIES;
  if (!MODE.themes) return base;
  return base.filter((family) => POOL.some((e) => e.primaryFamily === family && allowed(e)));
};

export const FAMILY_NAMES: Record<Family, string> = {
  power: "Potenza",
  product: "Prodotto",
  quotient: "Quoziente",
  trig: "Goniometrica",
  logexp: "Log / esp",
  chain: "Boss · composta",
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
  difficulty: Difficulty;
  basePoints: number;
  /** `c·xⁿ` con n intero positivo: gli esercizi della demo «solo monomi». */
  monomial?: boolean;
  /** Nel roster della demo: monomi, 1/x, sin x, cos x, eˣ e ln x con un coefficiente. */
  demo?: boolean;
  /** Solo nel duello col Visir: tangente e goniometriche fratte, fuori da Derivator. */
  duel?: boolean;
  theme: Theme;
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
    const item = copy[index] as T;
    copy[index] = copy[other] as T;
    copy[other] = item;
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
    while (true) {
      const slot = this.slots[index];
      if (slot) return slot;
      this.slots.push(this.draw());
    }
  }

  private draw(): Slot {
    if (!this.families.length) this.families = shuffled(activeFamilies(), this.random);
    if (!this.difficulties.length) {
      this.difficulties = shuffled(BALANCE.difficultyBag, this.random);
    }
    const family = this.families.pop();
    const difficulty = this.difficulties.pop();
    if (!family || !difficulty) throw new Error("Il mazzo non ha famiglie da cui pescare.");
    return { family, difficulty };
  }
}

const ATTACK_DIFFICULTY: Record<AttackLevel, Difficulty> = {
  medium: "medium",
  hard: "hard",
  boss: "hard",
};

/**
 * Un attacco alza la difficoltà della casella, non la abbassa mai; il boss
 * la sostituisce con una funzione composta.
 */
export function raiseSlot(slot: Slot, attack: AttackLevel | undefined): Slot {
  if (!attack) return slot;
  if (attack === "boss" && MODE.demoOnly) return { ...slot, difficulty: "hard" };
  if (attack === "boss") return { family: BOSS_FAMILY, difficulty: "hard" };
  const target = ATTACK_DIFFICULTY[attack];
  return DIFFICULTY_RANK[target] > DIFFICULTY_RANK[slot.difficulty]
    ? { ...slot, difficulty: target }
    : slot;
}

/**
 * Sceglie un esercizio per la casella fra quelli che il giocatore non ha
 * ancora visto. `needs` chiede un esercizio che offra almeno uno dei passaggi
 * indicati (per le tecniche speciali). I boss escono solo se richiesti.
 */
export function pickExercise(options: {
  slot: Slot;
  seen: ReadonlySet<string>;
  random: Random;
  families?: readonly Family[];
  needs?: readonly StepKey[];
  exclude?: string;
}): Exercise {
  const { slot, seen, random, needs, exclude } = options;
  const families = options.families ?? [slot.family];
  const boss = families.includes(BOSS_FAMILY) && !MODE.demoOnly;
  const tiers: ((exercise: Exercise) => boolean)[] = [
    (e) => families.includes(e.primaryFamily),
    (e) => (e.primaryFamily === BOSS_FAMILY) === boss,
  ];
  const usable = (exercise: Exercise): boolean =>
    exercise.id !== exclude &&
    allowed(exercise) &&
    exercise.difficulty === slot.difficulty &&
    (!needs || needs.some((key) => exercise.steps[key] !== undefined));
  for (const fresh of [true, false]) {
    for (const tier of tiers) {
      const candidates = POOL.filter(
        (exercise) => usable(exercise) && tier(exercise) && (!fresh || !seen.has(exercise.id)),
      );
      const picked = candidates.length > 0 && candidates[Math.floor(random() * candidates.length)];
      if (picked) return picked;
    }
  }
  const fallback =
    POOL.find(allowed) ?? POOL.find((exercise) => !MODE.demoOnly || exercise.demo) ?? POOL[0];
  if (!fallback) throw new Error("Nessun esercizio in content/fighter.json.");
  return fallback;
}
