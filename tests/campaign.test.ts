import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import campaign from "../content/campaign.json";
import { PLAIN_KINDS } from "../game/plain";
import { equivalentExpressions, verifyDerivative } from "../game/verify";

interface Mechanism {
  id: string;
  kind: string;
  functionSympy: string;
  derivativeSympy: string;
  exit?: boolean;
  secret?: boolean;
}

const chapters = campaign.rooms;
const mechanismsOf = (index: number): Mechanism[] => chapters[index].mechanisms;
const all = chapters.flatMap((_, index) => mechanismsOf(index));

describe("contenuti della campagna", () => {
  it("contiene otto capitoli con quattro meccanismi principali e uno segreto", () => {
    expect(chapters).toHaveLength(8);
    chapters.forEach((chapter, index) => {
      expect(
        mechanismsOf(index).map((m) => m.secret === true),
        chapter.name,
      ).toEqual([false, false, false, false, true]);
    });
  });

  it("ha come uscita soltanto il quarto meccanismo di ogni capitolo", () => {
    chapters.forEach((chapter, index) => {
      expect(
        mechanismsOf(index).map((m) => m.exit === true),
        chapter.name,
      ).toEqual([false, false, false, true, false]);
    });
  });

  it("numera i capitoli in ordine, con indirizzi e testi propri", () => {
    expect(chapters.map((chapter) => chapter.number)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(new Set(chapters.map((chapter) => chapter.slug)).size).toBe(8);
    for (const chapter of chapters) {
      expect(chapter.intro, chapter.name).not.toMatch(/^Racconta|«/);
      expect(chapter.outro, chapter.name).not.toMatch(/^Racconta|«/);
    }
    // Solo l'ultimo capitolo non ha un pulsante verso il successivo.
    expect(chapters.map((chapter) => "next" in chapter.copy)).toEqual([
      ...Array<boolean>(7).fill(true),
      false,
    ]);
  });

  it("dà a ogni scena i tipi di meccanismo che sa disegnare", () => {
    const kinds: Record<string, string[]> = {
      court: ["gnomon", "step", "sigil", "gate"],
      fountains: ["dry", "channels", "well", "grand"],
      tower: ["pair", "eccentric", "root", "great"],
      treasure: ["chest", "scale", "casket", "sesame"],
      bazaar: ["flask", "still", "essence", "compound"],
      observatory: ["vault", "orrery", "orbits", "telescope"],
      mirrors: ["facets", "shattered", "sounds", "echoes"],
      time: ["firstgear", "hourglass", "orbit", "final"],
      plain: PLAIN_KINDS,
    };
    chapters.forEach((chapter, index) => {
      const main = mechanismsOf(index).filter((m) => !m.secret);
      expect(
        main.map((m) => m.kind),
        chapter.name,
      ).toEqual(kinds[chapter.scene]);
    });
  });

  it("introduce le funzioni nuove prima della regola della catena", () => {
    const functions = (index: number): string =>
      mechanismsOf(index)
        .map((m) => m.functionSympy)
        .join(" ");
    for (const index of [0, 1, 2, 3]) {
      expect(functions(index)).not.toMatch(/exp|ln|sin|cos/);
    }
    expect(functions(4)).toMatch(/exp/);
    expect(functions(4)).not.toMatch(/sin|cos/);
    expect(functions(5)).toMatch(/sin/);
    // Prima degli specchi le funzioni elementari hanno solo `x` come argomento.
    for (const index of [4, 5]) {
      expect(functions(index)).not.toMatch(/(exp|ln|sin|cos)\((?!x\))/);
    }
  });

  it("ha identificativi unici", () => {
    expect(new Set(all.map((m) => m.id)).size).toBe(all.length);
  });

  it("accetta la derivata attesa di ogni meccanismo", () => {
    for (const mechanism of all) {
      const result = verifyDerivative(mechanism.derivativeSympy, mechanism.derivativeSympy);
      expect(result.status, mechanism.id).toBe("correct");
    }
  });

  it("non accetta la funzione di partenza come sua derivata", () => {
    for (const mechanism of all) {
      const result = verifyDerivative(mechanism.functionSympy, mechanism.derivativeSympy);
      expect(result.status, mechanism.id).toBe("incorrect");
    }
  });

  it("reindirizza al gioco gli indirizzi delle vecchie demo", () => {
    for (const demo of ["demo-2", "demo-3", "demo-4"]) {
      const html = readFileSync(`game/public/${demo}/index.html`, "utf8");
      expect(html).toContain('http-equiv="refresh" content="0; url=../"');
    }
  });
});

describe("verifica di prova", () => {
  it("accetta forme equivalenti non semplificate", () => {
    expect(equivalentExpressions("6*x-5", "3*2*x-5")).toBe(true);
    expect(equivalentExpressions("9*x^2+6*x-2", "6*x*(x+1)+3*x^2-2")).toBe(true);
    expect(equivalentExpressions("30*x*(3*x^2+1)^4", "5*(3*x^2+1)^4*6*x")).toBe(true);
    expect(equivalentExpressions("(x^2+2*x-3)/(x+1)^2", "(2*x*(x+1)-(x^2+3))/(x+1)^2")).toBe(true);
  });

  it("rifiuta una risposta errata", () => {
    expect(verifyDerivative("6*x", "6*x-5").status).toBe("incorrect");
    expect(verifyDerivative("9*x^2+6*x", "9*x^2+6*x-2").status).toBe("incorrect");
  });

  it("divide i prodotti impliciti scritti da MathLive senza spazi", () => {
    expect(equivalentExpressions("2*x*sqrt(x)", "2xsqrt(x)")).toBe(true);
    expect(equivalentExpressions("x*cos(x)", "xcos(x)")).toBe(true);
    expect(equivalentExpressions("exp(1)*x", "ex")).toBe(true);
    expect(verifyDerivative("2xy", "2*x").status).toBe("unsupported_expression");
  });

  it("legge la potenza scritta sul nome della funzione, come cos^2(x)", () => {
    expect(equivalentExpressions("1/cos(x)^2", "(1)/(cos ^2(x))")).toBe(true);
    expect(equivalentExpressions("1/cos(x)^2", "1+tan^2(x)")).toBe(true);
    expect(equivalentExpressions("cos(x)^2-sin(x)^2", "cos^2x-sin^(2)(x)")).toBe(true);
    expect(verifyDerivative("sin^2(x)", "cos(x)^2").status).toBe("incorrect");
    expect(verifyDerivative("sin^-1(x)", "cos(x)").status).toBe("unsupported_expression");
  });

  it("distingue sintassi incompleta e funzione non supportata", () => {
    expect(verifyDerivative("6*x-", "6*x-5").status).toBe("syntax_error");
    expect(verifyDerivative("gamma(x)", "6*x-5").status).toBe("unsupported_expression");
  });
});
