import { afterEach, describe, expect, it } from "vitest";
import { MODE } from "../fighter/config";
import { DUEL, Duel, bestOutcome } from "../fighter/duel";
import { DUEL_AFTER, duelThemes, themesSeen } from "../fighter/themes";

const themes = () => duelThemes(themesSeen(DUEL_AFTER), null);

/** Avvia il duello e gioca `correct` risposte giuste, ben distanziate, poi lascia scadere il tempo. */
function play(correct: number, wrongBetween = 0): Duel {
  const duel = new Duel(themes(), 5);
  duel.advance(DUEL.countdownMs);
  const step = DUEL.durationMs / (correct * (wrongBetween + 1) + 1);
  for (let i = 0; i < correct && !duel.over; i += 1) {
    for (let w = 0; w < wrongBetween; w += 1) {
      duel.advance(step);
      duel.answer(false);
    }
    duel.advance(step);
    duel.answer(true);
  }
  duel.advance(DUEL.durationMs);
  return duel;
}

describe("Il duello del bazar", () => {
  afterEach(() => {
    MODE.themes = null;
  });

  it("dura trenta secondi dopo il conto alla rovescia", () => {
    const duel = new Duel(themes(), 1);
    duel.advance(DUEL.countdownMs);
    expect(duel.battle.status).toBe("playing");
    duel.advance(DUEL.durationMs - 1);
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
    const duel = new Duel(themes(), 2);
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

  it("escono solo monomi e c/x, e alla fine il mazzo torna libero", () => {
    const duel = new Duel(themes(), 9);
    duel.advance(DUEL.countdownMs);
    for (let i = 0; i < 20; i += 1) {
      expect(["monomi", "potenze-negative"]).toContain(duel.thief.exercise.theme);
      duel.skip();
    }
    duel.dispose();
    expect(MODE.themes).toBeNull();
  });

  it("conta il risultato migliore; saltare vale meno di perdere", () => {
    expect(bestOutcome(null, "saltato")).toBe("saltato");
    expect(bestOutcome("saltato", "perso")).toBe("perso");
    expect(bestOutcome("vinto", "perso")).toBe("vinto");
    expect(bestOutcome("perso", "vinto")).toBe("vinto");
  });
});
