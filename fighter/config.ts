/**
 * Parametri di bilanciamento di Derivator. Sono valori di prova, non
 * vincoli: la specifica (`docs/design/deriv-fighter.md`) li lascia aperti.
 */

export type Difficulty = "easy" | "medium" | "hard";

/** Livello dell'attacco ricevuto: decide la difficoltà del prossimo esercizio. */
export type AttackLevel = "medium" | "hard" | "boss";

/**
 * Roster della demo (10 dicembre 2026, con `1/x` e `ln x` dall'11): finché è
 * accesa il mazzo contiene solo monomi (`c·xⁿ`) e le funzioni `1/x`, `sin x`,
 * `cos x`, `eˣ`, `ln x` con un coefficiente;
 * non escono boss né funzioni composte. Gli altri esercizi restano in `content/fighter.json`: per
 * riaccenderli basta mettere `demoOnly` a `false`.
 */
export const MODE: { demoOnly: boolean; duel: boolean; themes: readonly Theme[] | null } = {
  demoOnly: true,
  /**
   * Duello col Visir in corso: oltre al roster della demo ammette gli esercizi
   * marcati `duel` (tangente e goniometriche fratte, 15 dicembre 2026).
   */
  duel: false,
  /**
   * Temi ammessi; null = tutti. Il duello del bazar li restringe a quelli già
   * visti nella campagna e sbloccati dal docente (`fighter/themes.ts`).
   */
  themes: null,
};

/** Temi delle derivate, con i nomi del pannello docente e della campagna. */
export type Theme =
  | "monomi"
  | "polinomi"
  | "radicali"
  | "potenze-negative"
  | "prodotto"
  | "quoziente"
  | "goniometriche"
  | "goniometriche-avanzate"
  | "esponenziali"
  | "logaritmi"
  | "catena";

export const BALANCE = {
  durationMs: 60_000,
  countdownMs: 3_000,
  /**
   * Attacchi all'avversario in pausa (decisione del 9 dicembre 2026): la
   * partita è una catena di derivate e la combo resta sul giocatore. Il codice
   * degli attacchi è intatto: riattivarli è un interruttore, non una riscrittura.
   */
  attacksEnabled: false,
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
  attacks: { 3: "medium", 4: "hard", 5: "boss" } as Record<number, AttackLevel>,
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

/**
 * Senza attacchi la catena si alza da sola: a combo 3 il termine successivo è
 * medio, a 4 difficile, e ogni 5 risposte consecutive arriva una funzione
 * composta (lo «spike»). Il termine in corso non cambia mai.
 */
export function chainEscalation(combo: number): AttackLevel | undefined {
  // Roster della demo: niente boss, oltre combo 4 il termine resta difficile.
  if (MODE.demoOnly && combo >= 5) return "hard";
  if (combo > 0 && combo % 5 === 0) return "boss";
  if (combo === 4) return "hard";
  if (combo === 3) return "medium";
  return undefined;
}
