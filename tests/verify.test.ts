import { describe, expect, it } from "vitest";
import { verifyDerivative, type VerificationStatus } from "../shared/verify";

/** Generatore con seme (mulberry32): testo casuale, ma uguale a ogni esecuzione. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

function randomTexts(seed: number, count: number, pieces: readonly string[]): string[] {
  const random = seeded(seed);
  return Array.from({ length: count }, () =>
    Array.from(
      { length: 1 + Math.floor(random() * 30) },
      () => pieces[Math.floor(random() * pieces.length)],
    ).join(""),
  );
}

const STATUSES: VerificationStatus[] = [
  "correct",
  "incorrect",
  "syntax_error",
  "unsupported_expression",
];

/** Una derivata che nessun testo casuale può indovinare. */
const EXPECTED = "20*x^3-6*x+7";

describe("la verifica di prova con testo qualsiasi", () => {
  it("caratteri a caso: risponde sempre, senza eccezioni e senza accettarli", () => {
    const characters = [..."abcxyz0123456789+-*/^().,;:!?@#%&=<>[]{}|\\\"'~ \n\tàèé√π²³🙂"];
    for (const text of randomTexts(1, 2000, characters)) {
      const { status, message } = verifyDerivative(text, EXPECTED);
      expect(STATUSES, text).toContain(status);
      expect(status, text).not.toBe("correct");
      expect(message, text).not.toBe("");
    }
  });

  it("pezzi di formule a caso: risponde sempre, senza eccezioni e senza accettarli", () => {
    const pieces = ["x", "2", "+", "-", "*", "/", "^", "(", ")", "()", "sin", "s e n", "cos^2"];
    pieces.push("tan (", "ln(", "root(3)", "root(", "sqrt(", "(1)/(x)", "e^x", " * ", ".");
    for (const text of randomTexts(2, 2000, pieces)) {
      const { status } = verifyDerivative(text, EXPECTED);
      expect(STATUSES, text).toContain(status);
      expect(status, text).not.toBe("correct");
    }
  });

  it.each(["asdf", "ciao mondo", "g(x)", "SELECT 1", "<b>x</b>", "🙂", "2x=3", "1,5x"])(
    "«%s» non è un'espressione supportata",
    (text) => {
      expect(verifyDerivative(text, EXPECTED).status).toBe("unsupported_expression");
    },
  );

  it.each(["", "   ", "2x+", "(x", "x)", "()", "*x", "1.2.3"])(
    "«%s» è un errore di sintassi",
    (text) => {
      expect(verifyDerivative(text, EXPECTED).status).toBe("syntax_error");
    },
  );
});

describe("la verifica di prova è veloce", () => {
  /** Il campo resta fluido se la verifica sta ben dentro un decimo di secondo. */
  const BUDGET_MS = 100;

  // Le forme che costano di più: annidamenti e riscritture ripetute.
  it.each([
    ["una somma di 300 termini", Array.from({ length: 300 }, (_, i) => `${i}x^2`).join("+")],
    ["300 parentesi annidate", `${"(".repeat(300)}x${")".repeat(300)}`],
    ["300 parentesi mai chiuse", "(".repeat(300)],
    ["60 radici annidate", `${"root(3)(".repeat(60)}x${")".repeat(60)}`],
    ["200 radici mai chiuse", "root(".repeat(200)],
    ["200 potenze di funzioni", "cos^2(x)".repeat(200)],
    ["60 potenze di funzioni annidate", `${"sin^2(".repeat(60)}x${")".repeat(60)}`],
    ["2000 lettere a caso", "xqsn".repeat(500)],
  ])("%s", (_, text) => {
    // La migliore di tre: una pausa della macchina non deve far fallire il test.
    const times = [1, 2, 3].map(() => {
      const start = performance.now();
      verifyDerivative(text, EXPECTED);
      return performance.now() - start;
    });
    expect(Math.min(...times)).toBeLessThan(BUDGET_MS);
  });
});
