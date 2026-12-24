import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Battle, type BattleEvent, type BattleOptions, type PlayerIndex } from "../fighter/battle";
import {
  ABILITIES,
  CHARACTERS,
  characterById,
  type AbilityId,
  type Character,
} from "../fighter/characters";
import { checkDerivativeAnswer } from "../fighter/check";
import { BALANCE, MODE, chainEscalation, comboMultiplier } from "../fighter/config";
import { CpuController } from "../fighter/cpu";
import {
  BOSS_FAMILY,
  Deck,
  FAMILIES,
  POOL,
  seededRandom,
  type Exercise,
} from "../fighter/exercises";
import { DUEL_AFTER, duelThemes, themesSeen } from "../fighter/themes";

// I test del gioco completo girano con la demo «solo monomi» spenta; il blocco
// in fondo la riaccende.
MODE.demoOnly = false;

/**
 * Il roster non ha poteri (decisione del 9 dicembre 2026), ma il motore li
 * supporta ancora: i test li assegnano a personaggi di prova.
 */
function withPower(
  id: string,
  ability: AbilityId,
  favored: Character["favoredFamilies"],
): Character {
  return { ...characterById(id), ability, favoredFamilies: favored, passiveBonus: 0.15 };
}

const leibniz = withPower("leibniz", "product_decomposition", ["product"]);
const quotient = withPower("newton", "quotient_numerator", ["quotient"]);
const logaritmica = withPower("euler", "logexp_transform", ["logexp"]);
const catena = withPower("noether", "inner_derivative", ["trig", "chain"]);
const POWERED = [leibniz, quotient, logaritmica, catena];

function playing(seed = 1, options: BattleOptions = {}): Battle {
  const battle = new Battle([leibniz, quotient], seed, options);
  battle.advance(BALANCE.countdownMs);
  expect(battle.status).toBe("playing");
  return battle;
}

/** Mette all'avversario un esercizio fuori dalla sua famiglia, per isolare il bonus. */
function setExercise(battle: Battle, side: PlayerIndex, exercise: Exercise): void {
  battle.players[side].exercise = exercise;
}

const find = (predicate: (exercise: Exercise) => boolean): Exercise => {
  const exercise = POOL.find(predicate);
  if (!exercise) throw new Error("esercizio non trovato");
  return exercise;
};

const easyPoly = find((e) => e.primaryFamily === "power" && e.difficulty === "easy");
const easyProduct = find((e) => e.primaryFamily === "product" && e.difficulty === "easy");

describe("Derivator: contenuti e verifica", () => {
  it("la verifica del Palazzo accetta ogni derivata attesa e rifiuta i passaggi parziali", () => {
    for (const exercise of POOL) {
      expect(checkDerivativeAnswer(exercise.derivative, exercise), exercise.id).toBe("correct");
      for (const step of Object.values(exercise.steps)) {
        expect(checkDerivativeAnswer(step.ascii, exercise), exercise.id).toBe("incorrect");
      }
    }
  });

  it("accetta forme equivalenti e distingue la sintassi incompleta", () => {
    const exercise = find((e) => e.id === "product_m1");
    expect(checkDerivativeAnswer("x(2sin(x)+x cos(x))", exercise)).toBe("correct");
    expect(checkDerivativeAnswer("2x sin(x)", exercise)).toBe("incorrect");
    expect(checkDerivativeAnswer("2x sin(", exercise)).toBe("syntax_error");
  });

  it("il mazzo alterna le famiglie in modo equilibrato, uguale per i due giocatori", () => {
    const deck = new Deck(seededRandom(42));
    const first = Array.from({ length: 10 }, (_, index) => deck.slot(index).family);
    for (const family of FAMILIES) {
      expect(first.slice(0, 5)).toContain(family);
      expect(first.slice(5, 10)).toContain(family);
    }
  });

  it("ogni tecnica speciale ha un passaggio diverso", () => {
    const steps = new Set(Object.values(ABILITIES).map((ability) => ability.steps[0]));
    expect(steps.size).toBe(POWERED.length);
  });

  it("le funzioni composte restano fuori dal gioco normale: solo boss", () => {
    expect(FAMILIES).not.toContain(BOSS_FAMILY);
    const deck = new Deck(seededRandom(8));
    for (let index = 0; index < 200; index += 1) {
      expect(deck.slot(index).family).not.toBe(BOSS_FAMILY);
    }
    for (const exercise of POOL.filter((e) => e.primaryFamily === BOSS_FAMILY)) {
      expect(exercise.difficulty).toBe("hard");
      expect(exercise.steps.inner).toBeDefined();
    }
  });
});

describe("Derivator: motore di battaglia", () => {
  it("dura esattamente 60 secondi dopo il conto alla rovescia", () => {
    const battle = playing();
    battle.advance(59_999);
    expect(battle.status).toBe("playing");
    const events = battle.advance(1);
    expect(battle.status).toBe("finished");
    expect(battle.elapsed).toBe(60_000);
    expect(events.some((event) => event.type === "finished")).toBe(true);
  });

  it("dopo la fine non accetta risposte", () => {
    const battle = playing();
    battle.advance(60_000);
    expect(battle.answer(0, true)).toEqual([]);
    expect(battle.players[0].score).toBe(0);
  });

  it("non accetta risposte durante il conto alla rovescia", () => {
    const battle = new Battle([leibniz, quotient], 3);
    expect(battle.answer(0, true)).toEqual([]);
  });

  it("risposta corretta: punti, combo e moltiplicatori previsti", () => {
    const battle = playing();
    const expected = [1, 1.25, 1.5, 1.75, 2, 2];
    for (const multiplier of expected) {
      setExercise(battle, 0, easyPoly);
      const before = battle.players[0].score;
      battle.answer(0, true);
      expect(battle.players[0].score - before).toBe(Math.round(100 * multiplier));
    }
    expect(battle.players[0].combo).toBe(6);
    expect(comboMultiplier(9)).toBe(2);
  });

  it("risposta errata: nessuna sottrazione, combo azzerata, un altro esercizio", () => {
    const battle = playing();
    setExercise(battle, 0, easyPoly);
    battle.answer(0, true);
    const { score } = battle.players[0];
    const wrongOne = battle.players[0].exercise;
    const events = battle.answer(0, false);
    expect(events.map((event) => event.type)).toEqual(["wrong", "exercise"]);
    expect(battle.players[0].score).toBe(score);
    expect(battle.players[0].combo).toBe(0);
    expect(battle.players[0].exercise).not.toBe(wrongOne);
    expect(battle.players[0].stats.wrong).toBe(1);
  });

  it("bonus passivo +15% sulla famiglia favorita", () => {
    const battle = playing();
    setExercise(battle, 0, easyProduct);
    battle.answer(0, true);
    expect(battle.players[0].score).toBe(115);
  });

  it("la barra si carica secondo i parametri e si ferma a 100", () => {
    const battle = playing();
    const gains: number[] = [];
    for (let index = 0; index < 6; index += 1) {
      setExercise(battle, 0, easyPoly);
      const before = battle.players[0].meter;
      battle.answer(0, true);
      gains.push(battle.players[0].meter - before);
    }
    expect(gains).toEqual([15, 15, 20, 20, 20, 10]);
    expect(battle.players[0].meter).toBe(100);
  });

  it("le combo 3, 4 e 5 inviano attacchi; la coda si ferma a due", () => {
    const battle = playing(1, { attacks: true });
    const attacks: BattleEvent[] = [];
    for (let index = 0; index < 5; index += 1) {
      setExercise(battle, 0, easyPoly);
      attacks.push(...battle.answer(0, true).filter((event) => event.type === "attack"));
    }
    expect(attacks.map((event) => event.type === "attack" && event.level)).toEqual([
      "medium",
      "hard",
      "boss",
    ]);
    expect(attacks.map((event) => event.type === "attack" && event.blocked)).toEqual([
      false,
      false,
      true,
    ]);
    expect(battle.players[1].incoming).toEqual(["medium", "hard"]);
  });

  it("l'attacco non cambia l'esercizio in corso: alza il successivo", () => {
    const battle = playing(1, { attacks: true });
    const current = battle.players[1].exercise;
    for (let index = 0; index < 4; index += 1) {
      setExercise(battle, 0, easyPoly);
      battle.answer(0, true);
    }
    expect(battle.players[1].exercise).toBe(current);
    battle.skip(1);
    expect(battle.players[1].exerciseAttack).toBe("medium");
    expect(["medium", "hard"]).toContain(battle.players[1].exercise.difficulty);
    battle.skip(1);
    expect(battle.players[1].exercise.difficulty).toBe("hard");
    expect(battle.players[1].incoming).toEqual([]);
  });

  it("le quattro tecniche risolvono un passaggio e azzerano la barra", () => {
    for (const character of POWERED) {
      const battle = new Battle([character, quotient], 9);
      battle.advance(BALANCE.countdownMs);
      const player = battle.players[0];
      const keys = ABILITIES[character.ability!].steps;
      const target = find((e) => e.primaryFamily !== BOSS_FAMILY && keys.some((k) => e.steps[k]));
      player.exercise = target;
      expect(battle.activateSpecial(0)).toEqual([]);
      player.meter = 100;
      const events = battle.activateSpecial(0);
      expect(
        events.find((event) => event.type === "special"),
        character.id,
      ).toBeDefined();
      expect(player.meter).toBe(0);
      expect(player.exercise).toBe(target);
      expect(keys.map((key) => target.steps[key])).toContain(player.reveal?.step);
      // Il passaggio non è la soluzione: la risposta resta al giocatore.
      expect(checkDerivativeAnswer(player.reveal!.step.ascii, target)).toBe("incorrect");
    }
  });

  it("su un esercizio a regola secca la tecnica aspetta: la barra resta piena", () => {
    const battle = playing();
    battle.players[0].exercise = easyPoly;
    battle.players[0].meter = 100;
    expect(battle.canUseSpecial(0)).toBe(false);
    expect(battle.activateSpecial(0)).toEqual([]);
    expect(battle.players[0].meter).toBe(100);
    battle.players[0].exercise = easyProduct;
    expect(battle.canUseSpecial(0)).toBe(true);
  });

  it("vince chi ha più punti; a parità è pareggio", () => {
    const battle = playing();
    expect(battle.winner()).toBeNull();
    setExercise(battle, 1, easyPoly);
    battle.answer(1, true);
    expect(battle.winner()).toBe(1);
  });
});

describe("Derivator: catena", () => {
  it("ogni termine risolto allunga la derivata accumulata", () => {
    const battle = playing();
    setExercise(battle, 0, easyPoly);
    battle.answer(0, true);
    setExercise(battle, 0, easyProduct);
    battle.answer(0, true);
    expect(battle.players[0].chain.map((term) => term.latex)).toEqual([
      easyPoly.derivativeLatex,
      easyProduct.derivativeLatex,
    ]);
    expect(battle.players[0].chain.every((term) => !term.skipped)).toBe(true);
  });

  it("un errore aggiunge la soluzione alla catena, marcata come sbagliata, e cambia termine", () => {
    const battle = playing();
    setExercise(battle, 0, easyPoly);
    battle.answer(0, false);
    expect(battle.players[0].chain).toEqual([
      { latex: easyPoly.derivativeLatex, skipped: true, missed: true },
    ]);
    expect(battle.players[0].exercise).not.toBe(easyPoly);
    expect(battle.players[0].combo).toBe(0);
  });

  it("«Passa» aggiunge la soluzione, marcata come passata", () => {
    const battle = playing();
    setExercise(battle, 0, easyPoly);
    const events = battle.skip(0);
    expect(events.some((event) => event.type === "skip")).toBe(true);
    expect(battle.players[0].chain).toEqual([{ latex: easyPoly.derivativeLatex, skipped: true }]);
    expect(battle.players[0].combo).toBe(0);
  });

  it("senza attacchi nessun attacco parte e la coda resta vuota", () => {
    const battle = playing();
    const events: BattleEvent[] = [];
    for (let index = 0; index < 6; index += 1) {
      setExercise(battle, 0, easyPoly);
      events.push(...battle.answer(0, true));
    }
    expect(events.some((event) => event.type === "attack")).toBe(false);
    expect(battle.players[1].incoming).toEqual([]);
    expect(battle.players[0].chain).toHaveLength(6);
  });

  it("la difficoltà sale con la combo: media a 3, difficile a 4, composta ogni 5", () => {
    expect(chainEscalation(2)).toBeUndefined();
    expect(chainEscalation(3)).toBe("medium");
    expect(chainEscalation(4)).toBe("hard");
    expect(chainEscalation(5)).toBe("boss");
    expect(chainEscalation(10)).toBe("boss");

    const battle = playing();
    for (let index = 0; index < 3; index += 1) {
      setExercise(battle, 0, easyPoly);
      battle.answer(0, true);
    }
    expect(battle.players[0].combo).toBe(3);
    expect(["medium", "hard"]).toContain(battle.players[0].exercise.difficulty);

    setExercise(battle, 0, easyPoly);
    battle.answer(0, true);
    expect(battle.players[0].combo).toBe(4);
    expect(battle.players[0].exercise.difficulty).toBe("hard");

    setExercise(battle, 0, easyPoly);
    battle.answer(0, true);
    expect(battle.players[0].combo).toBe(5);
    expect(battle.players[0].exercise.primaryFamily).toBe(BOSS_FAMILY);
    expect(battle.players[0].exerciseAttack).toBe("boss");
  });
});

describe("Derivator: boss", () => {
  it("una combo 5 manda un boss: il prossimo esercizio è una funzione composta", () => {
    const battle = playing(12, { attacks: true });
    battle.players[1].incoming.push("boss");
    battle.skip(1);
    expect(battle.players[1].exercise.primaryFamily).toBe(BOSS_FAMILY);
    expect(battle.players[1].exerciseAttack).toBe("boss");
  });

  it("sul boss Catena rivela la derivata interna, Logaritmica la derivata esterna", () => {
    const boss = find((e) => e.id === "chain_b5");
    for (const [id, key] of [
      [catena, "inner"],
      [logaritmica, "logexp"],
    ] as const) {
      const battle = new Battle([id, quotient], 2);
      battle.advance(BALANCE.countdownMs);
      battle.players[0].exercise = boss;
      battle.players[0].meter = 100;
      const events = battle.activateSpecial(0);
      expect(events.some((event) => event.type === "special")).toBe(true);
      expect(battle.players[0].reveal?.step).toBe(boss.steps[key]);
    }
  });
});

describe("Derivator: CPU", () => {
  it("gioca con lo stesso motore, risponde nei tempi del livello e non bara", () => {
    const battle = new Battle([leibniz, quotient], 5);
    const cpu = new CpuController(1, "difficile", seededRandom(11));
    battle.advance(BALANCE.countdownMs);
    let firstAnswer = -1;
    for (let ms = 0; ms < BALANCE.durationMs; ms += 100) {
      battle.advance(100);
      const events = cpu.update(battle, 100);
      if (firstAnswer < 0 && events.some((e) => e.type === "correct" || e.type === "wrong")) {
        firstAnswer = ms;
      }
    }
    const stats = battle.players[1].stats;
    expect(battle.status).toBe("finished");
    expect(firstAnswer).toBeGreaterThan(4_000 * 0.8 * 0.8 - 200);
    expect(stats.correct + stats.wrong).toBeGreaterThan(5);
    expect(battle.players[1].score).toBeGreaterThan(0);
    expect(battle.players[0].score).toBe(0);
  });
});

describe("Derivator: roster della demo", () => {
  beforeAll(() => {
    MODE.demoOnly = true;
  });
  afterAll(() => {
    MODE.demoOnly = false;
  });

  const roster = (): Exercise[] => POOL.filter((e) => e.demo);
  const ROSTER = /^(-?(\d+\*)?x(\^\d+)?|-?\d+\/x|-?(\d+\*)?(sin\(x\)|cos\(x\)|exp\(x\)|ln\(x\)))$/;

  it("il roster è fatto di monomi, 1/x, sin x, cos x, eˣ e ln x con un coefficiente", () => {
    for (const exercise of roster()) {
      expect(exercise.expression, exercise.id).toMatch(ROSTER);
    }
    const families = new Set(roster().map((e) => e.primaryFamily));
    expect([...families].sort()).toEqual(["logexp", "power", "trig"]);
    for (const difficulty of ["easy", "medium", "hard"]) {
      expect(roster().filter((e) => e.difficulty === difficulty).length).toBeGreaterThanOrEqual(7);
    }
    for (const difficulty of ["easy", "medium", "hard"]) {
      const of = (pattern: RegExp) =>
        roster().filter((e) => e.difficulty === difficulty && pattern.test(e.expression));
      expect(of(/\/x$/).length, `1/x ${difficulty}`).toBeGreaterThanOrEqual(2);
      expect(of(/ln\(x\)$/).length, `ln x ${difficulty}`).toBeGreaterThanOrEqual(2);
    }
    // Niente altre potenze negative o frazionarie, niente composte.
    expect(roster().some((e) => /sqrt|x\^\(|\/x\^|ln\([^x]/.test(e.expression))).toBe(false);
  });

  it("per tutta la partita escono solo esercizi del roster, anche con combo alta, senza boss", () => {
    const battle = playing(7);
    const seen = new Set<string>();
    for (let turn = 0; turn < 60; turn += 1) {
      for (const side of [0, 1] as const) {
        const exercise = battle.players[side].exercise;
        expect(exercise.demo, exercise.id).toBe(true);
        seen.add(exercise.primaryFamily);
      }
      battle.answer(0, true);
    }
    expect(seen).toEqual(new Set(["power", "trig", "logexp"]));
    expect(battle.players[0].combo).toBe(60);
    expect(chainEscalation(5)).toBe("hard");
    expect(chainEscalation(10)).toBe("hard");
  });
});

describe("Derivator: roster di matematici", () => {
  it("ha ventiquattro personaggi con ritratto e descrizione, senza poteri", () => {
    expect(CHARACTERS).toHaveLength(24);
    expect(new Set(CHARACTERS.map((c) => c.id)).size).toBe(24);
    for (const c of CHARACTERS) {
      expect(c.portrait, c.id).toBeTruthy();
      expect(c.bio.length, c.id).toBeGreaterThan(30);
      expect(c.ability, c.id).toBeUndefined();
    }
  });

  it("copre tutte le aree richieste, con almeno cinque europei", () => {
    const count = (region: string) => CHARACTERS.filter((c) => c.region === region).length;
    expect(count("Europa")).toBeGreaterThanOrEqual(5);
    for (const region of ["Mondo islamico", "Americhe", "Asia", "Africa"]) {
      expect(count(region), region).toBeGreaterThanOrEqual(2);
    }
  });

  it("senza poteri la barra speciale non si carica e non c'è bonus", () => {
    const battle = new Battle([characterById("euler"), characterById("noether")], 4);
    battle.advance(BALANCE.countdownMs);
    const exercise = battle.players[0].exercise;
    battle.answer(0, true);
    expect(battle.players[0].meter).toBe(0);
    expect(battle.players[0].score).toBe(exercise.basePoints);
  });
});

describe("Derivator: temi del duello del bazar", () => {
  beforeAll(() => {
    MODE.demoOnly = true;
  });
  afterAll(() => {
    MODE.demoOnly = false;
    MODE.themes = null;
  });

  it("ogni esercizio ha un tema", () => {
    for (const exercise of POOL) expect(exercise.theme, exercise.id).toBeTruthy();
    expect(POOL.find((e) => e.expression === "8/x")?.theme).toBe("potenze-negative");
    expect(POOL.find((e) => e.expression === "-7*ln(x)")?.theme).toBe("logaritmi");
  });

  it("dopo gli Specchi escono monomi, c/x, goniometriche, eˣ e ln x", () => {
    const seen = themesSeen(DUEL_AFTER);
    expect(seen).toEqual(
      expect.arrayContaining([
        "monomi",
        "radicali",
        "potenze-negative",
        "prodotto",
        "goniometriche",
      ]),
    );
    const expected = ["esponenziali", "goniometriche", "logaritmi", "monomi", "potenze-negative"];
    expect(duelThemes(seen, null).sort()).toEqual(expected);
    MODE.themes = duelThemes(seen, null);
    const battle = playing(11);
    const themes = new Set<string>();
    for (let turn = 0; turn < 40; turn += 1) {
      const exercise = battle.players[0].exercise;
      expect(exercise.demo, exercise.id).toBe(true);
      themes.add(exercise.theme);
      battle.answer(0, true);
    }
    expect(themes).toEqual(new Set(expected));
    MODE.themes = null;
  });

  it("rispetta i temi del docente e ripiega sui monomi", () => {
    const seen = themesSeen(DUEL_AFTER);
    expect(duelThemes(seen, ["potenze-negative", "catena"])).toEqual(["potenze-negative"]);
    expect(duelThemes(seen, ["prodotto"])).toEqual(["monomi"]);
    expect(duelThemes(seen, [])).toEqual(["monomi"]);
    MODE.themes = ["potenze-negative"];
    const battle = playing(3);
    for (let turn = 0; turn < 20; turn += 1) {
      expect(battle.players[0].exercise.expression).toMatch(/^-?\d+\/x$/);
      battle.answer(0, true);
    }
    MODE.themes = null;
  });
});
