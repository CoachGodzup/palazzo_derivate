import { describe, expect, it } from "vitest";
import campaign from "../demo-2/campaign.json";
import { equivalentExpressions, verifyDerivative } from "../demo-2/verify";

const rooms = campaign.chapters.flatMap((chapter) => chapter.rooms);

describe("demo 2 · contenuti", () => {
  it("contiene otto capitoli con quattro meccanismi principali e uno segreto", () => {
    expect(campaign.chapters).toHaveLength(8);
    for (const chapter of campaign.chapters) {
      expect(
        chapter.rooms.map((room) => room.secret),
        chapter.name,
      ).toEqual([false, false, false, false, true]);
    }
  });

  it("ha come uscita soltanto il quarto meccanismo di ogni capitolo", () => {
    for (const chapter of campaign.chapters) {
      expect(
        chapter.rooms.map((room) => "exit" in room && room.exit),
        chapter.name,
      ).toEqual([false, false, false, true, false]);
    }
  });

  it("introduce le funzioni nuove prima della regola della catena", () => {
    const functions = (index: number): string =>
      campaign.chapters[index].rooms.map((room) => room.functionSympy).join(" ");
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

  it("tiene i meccanismi segreti nei contenuti ma disattivati dal docente", () => {
    expect(campaign.teacher.secretRooms).toBe(false);
    expect(new Set(rooms.map((room) => room.id)).size).toBe(rooms.length);
  });

  it("accetta la derivata attesa di ogni meccanismo", () => {
    for (const room of rooms) {
      const result = verifyDerivative(room.derivativeSympy, room.derivativeSympy);
      expect(result.status, room.id).toBe("correct");
    }
  });

  it("non accetta la funzione di partenza come sua derivata", () => {
    for (const room of rooms) {
      const result = verifyDerivative(room.functionSympy, room.derivativeSympy);
      expect(result.status, room.id).toBe("incorrect");
    }
  });
});

describe("demo 2 · verifica locale", () => {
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
