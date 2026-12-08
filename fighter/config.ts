/**
 * Parametri di bilanciamento di Deriv Fighter. Sono valori di prova, non
 * vincoli: la specifica (`docs/design/deriv-fighter.md`) li lascia aperti.
 */

export type Difficulty = "easy" | "medium" | "hard";

/** Livello dell'attacco ricevuto: decide la difficoltà del prossimo esercizio. */
export type AttackLevel = "medium" | "hard" | "composite";

export const BALANCE = {
  durationMs: 60_000,
  countdownMs: 3_000,
  /** Moltiplicatore per combo 1, 2, 3, 4, 5+. */
  comboMultipliers: [1, 1.25, 1.5, 1.75, 2],
  /** Bonus passivo sulla famiglia favorita del personaggio. */
  passiveBonus: 0.15,
  /** Bonus velocità disattivato nella demo: la rapidità è già premiata dal tempo. */
  speedBonus: 1,
  meter: {
    perCorrect: 15,
    /** Aggiunta per ogni risposta corretta consecutiva oltre la seconda. */
    perStreak: 5,
    perHard: 5,
    max: 100,
  },
  /** Attacco inviato quando la combo raggiunge questo valore (5 vale per 5 e oltre). */
  attacks: { 3: "medium", 4: "hard", 5: "composite" } as Record<number, AttackLevel>,
  maxQueuedAttacks: 2,
  /** Sequenza di difficoltà mescolata a gruppi: metà facili, un terzo medie, un difficile. */
  difficultyBag: ["easy", "easy", "easy", "medium", "medium", "hard"] as Difficulty[],
} as const;

export const DIFFICULTY_RANK: Record<Difficulty, number> = { easy: 0, medium: 1, hard: 2 };

export function comboMultiplier(combo: number): number {
  const table = BALANCE.comboMultipliers;
  return table[Math.min(Math.max(combo, 1), table.length) - 1];
}

export function attackForCombo(combo: number): AttackLevel | null {
  if (combo >= 5) return BALANCE.attacks[5];
  return BALANCE.attacks[combo] ?? null;
}
