import { afterEach, describe, expect, it } from "vitest";
import { MODE } from "../fighter/config";
import { DEFAULT_DUEL, DUEL, Duel, bestOutcome, type DuelSettings } from "../fighter/duel";
import { DUEL_AFTER, duelThemes, themesSeen } from "../fighter/themes";

const themes = () => duelThemes(themesSeen(DUEL_AFTER), null);

const DURATION = DEFAULT_DUEL.seconds * 1000;

/** Avvia il duello e gioca `correct` risposte giuste, ben distanziate, poi lascia scadere il tempo. */
function play(correct: number, wrongBetween = 0, settings: DuelSettings = DEFAULT_DUEL): Duel {
  const duel = new Duel(themes(), settings, 5);
  duel.advance(DUEL.countdownMs);
  const step = (settings.seconds * 1000) / (correct * (wrongBetween + 1) + 1);
  for (let i = 0; i < correct && !duel.over; i += 1) {
    for (let w = 0; w < wrongBetween; w += 1) {
      duel.advance(step);
      duel.answer(false);
    }
    duel.advance(step);
    duel.answer(true);
  }
  duel.advance(settings.seconds * 1000);
  return duel;
}

describe("Il duello del bazar", () => {
  afterEach(() => {
    MODE.themes = null;
  });

  it("dura quarantacinque secondi dopo il conto alla rovescia", () => {
    const duel = new Duel(themes(), DEFAULT_DUEL, 1);
    duel.advance(DUEL.countdownMs);
    expect(duel.battle.status).toBe("playing");
    duel.advance(DURATION - 1);
    expect(duel.over).toBe(false);
    const events = duel.advance(1);
    expect(duel.over).toBe(true);
    expect(events.at(-1)).toEqual({ type: "duel-over", outcome: "perso" });
  });

  it("quattro risposte giuste di fila vincono, tre no", () => {
    expect(play(4).outcome).toBe("vinto");
    expect(play(3).outcome).toBe("perso");
  });

  it("con un errore prima di ogni risposta ne servono cinque", () => {
    expect(play(4, 1).outcome).toBe("perso");
    expect(play(5, 1).outcome).toBe("vinto");
  });

  it("chi non risponde perde: il Visir tira la borsa fino a −0,9", () => {
    const duel = play(0);
    expect(duel.outcome).toBe("perso");
    expect(duel.bag).toBeCloseTo(-0.9, 5);
  });

  it("portare la borsa al bordo vince prima dello scadere", () => {
    const duel = new Duel(themes(), DEFAULT_DUEL, 2);
    duel.advance(DUEL.countdownMs);
    let answers = 0;
    while (!duel.over) {
      duel.answer(true);
      answers += 1;
    }
    expect(duel.outcome).toBe("vinto");
    expect(duel.bag).toBe(1);
    expect(answers).toBeLessThanOrEqual(4);
    expect(duel.answer(true)).toEqual([]);
  });

  it("dopo gli Specchi escono anche eˣ e ln x semplici, mai composte, poi il mazzo torna libero", () => {
    const duel = new Duel(themes(), DEFAULT_DUEL, 9);
    duel.advance(DUEL.countdownMs);
    const seen = new Set<string>();
    for (let i = 0; i < 60; i += 1) {
      const exercise = duel.thief.exercise;
      expect([
        "monomi",
        "potenze-negative",
        "goniometriche",
        "esponenziali",
        "logaritmi",
      ]).toContain(exercise.theme);
      expect(exercise.primaryFamily).not.toBe("chain");
      // Esponenziali e logaritmi: solo un coefficiente davanti a eˣ o ln x.
      if (exercise.primaryFamily === "logexp") {
        expect(exercise.expression).toMatch(/^-?(\d+\*)?(exp|ln)\(x\)$/);
      }
      expect(exercise.demo || exercise.duel, exercise.id).toBe(true);
      seen.add(exercise.expression);
      duel.skip();
    }
    // Tangente e goniometriche fratte: solo nel duello.
    expect([...seen].some((expression) => /tan|\/(sin|cos)/.test(expression))).toBe(true);
    expect([...seen].some((expression) => expression.includes("exp(x)"))).toBe(true);
    expect([...seen].some((expression) => expression.includes("ln(x)"))).toBe(true);
    duel.dispose();
    expect(MODE.themes).toBeNull();
    expect(MODE.duel).toBe(false);
  });

  it("il docente sceglie il bonus: facile, normale, difficile", () => {
    const facile: DuelSettings = { level: "facile", seconds: 30 };
    const difficile: DuelSettings = { level: "difficile", seconds: 30 };
    expect(play(3, 1, facile).outcome).toBe("vinto");
    expect(play(2, 0, facile).outcome).toBe("perso");
    expect(play(4, 0, difficile).outcome).toBe("perso");
    expect(play(5, 0, difficile).outcome).toBe("vinto");
    expect(play(6, 1, difficile).outcome).toBe("perso");
    expect(play(7, 1, difficile).outcome).toBe("vinto");
  });

  it("il docente sceglie la durata: cambia il tempo, non le risposte che servono", () => {
    for (const seconds of [20, 30, 45]) {
      const settings: DuelSettings = { level: "normale", seconds };
      const duel = new Duel(themes(), settings, 1);
      duel.advance(DUEL.countdownMs);
      expect(duel.battle.remaining).toBe(seconds * 1000);
      expect(play(0, 0, settings).bag).toBeCloseTo(-0.9, 5);
      expect(play(3, 0, settings).outcome).toBe("perso");
      expect(play(4, 0, settings).outcome).toBe("vinto");
    }
  });

  it("conta il risultato migliore; saltare vale meno di perdere", () => {
    expect(bestOutcome(null, "saltato")).toBe("saltato");
    expect(bestOutcome("saltato", "perso")).toBe("perso");
    expect(bestOutcome("vinto", "perso")).toBe("vinto");
    expect(bestOutcome("perso", "vinto")).toBe("vinto");
  });
});
