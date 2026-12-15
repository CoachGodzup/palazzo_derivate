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

interface Chapter {
  name: string;
  slug: string;
  scene: string;
  secret?: boolean;
  page?: string;
  pageFix?: string;
  mechanisms: Mechanism[];
}

const rooms: Chapter[] = campaign.rooms;
/** I capitoli in sequenza; le stanze segrete stanno a parte. */
const chapters = rooms.filter((room) => !room.secret);
const secretRooms = rooms.filter((room) => room.secret);
const mechanismsOf = (index: number): Mechanism[] => chapters[index].mechanisms;
const all = rooms.flatMap((room) => room.mechanisms);

describe("contenuti della campagna", () => {
  /** Prove principali per sala: quattro, sette nella Camera (sei sigilli e la clessidra). */
  const mainCount = (room: Chapter): number => (room.slug === "camera" ? 7 : 4);

  it("contiene nove capitoli con le loro prove principali e una segreta", () => {
    expect(chapters).toHaveLength(9);
    for (const room of rooms) {
      expect(
        room.mechanisms.map((m) => m.secret === true),
        room.name,
      ).toEqual([...Array<boolean>(mainCount(room)).fill(false), true]);
    }
  });

  it("ha come uscita soltanto l'ultima prova principale di ogni capitolo", () => {
    for (const room of rooms) {
      const exits = Array<boolean>(mainCount(room) + 1).fill(false);
      exits[mainCount(room) - 1] = true;
      expect(
        room.mechanisms.map((m) => m.exit === true),
        room.name,
      ).toEqual(exits);
    }
  });

  it("numera i capitoli in ordine, con indirizzi e testi propri", () => {
    expect(campaign.rooms.filter((room) => !("secret" in room)).map((room) => room.number)).toEqual(
      [0, 1, 2, 3, 4, 5, 6, 7, 8],
    );
    expect(chapters.map((chapter) => chapter.slug)).toEqual([
      "corte",
      "fontane",
      "cucina",
      "bazar",
      "torre",
      "specchi",
      "hammam",
      "osservatorio",
      "camera",
    ]);
    expect(new Set(rooms.map((room) => room.slug)).size).toBe(rooms.length);
    for (const chapter of campaign.rooms) {
      expect(chapter.intro, chapter.name).not.toMatch(/^Racconta|«/);
      expect(chapter.outro, chapter.name).not.toMatch(/^Racconta|«/);
    }
    // Solo l'ultimo capitolo e le stanze segrete non hanno un pulsante verso il successivo.
    expect(campaign.rooms.map((room) => "next" in room.copy)).toEqual([
      ...Array<boolean>(8).fill(true),
      false,
      ...Array<boolean>(secretRooms.length).fill(false),
    ]);
  });

  it("dà a ogni scena i tipi di meccanismo che sa disegnare", () => {
    const kinds: Record<string, string[]> = {
      court: ["gnomon", "step", "sigil", "gate"],
      kitchen: ["pot", "balance", "mortar", "oven"],
      fountains: ["dry", "channels", "well", "grand"],
      tower: ["pair", "eccentric", "root", "great"],
      treasure: ["chest", "scale", "casket", "sesame"],
      madrasa: ["mosaic", "starwheel", "portals", "harmonic"],
      bazaar: ["flask", "still", "essence", "compound"],
      observatory: ["astrolabe", "armillary", "globe", "quadrant"],
      mirrors: ["facets", "shattered", "twin", "echoes"],
      hammam: ["dome", "pipes", "inscription", "hotdoor"],
      time: [
        "seal-gear",
        "seal-sand",
        "seal-orbit",
        "seal-flame",
        "seal-mirror",
        "seal-water",
        "hourglass",
      ],
      plain: PLAIN_KINDS,
    };
    for (const room of rooms) {
      const main = room.mechanisms.filter((m) => !m.secret);
      expect(
        main.map((m) => m.kind),
        room.name,
      ).toEqual(kinds[room.scene]);
    }
  });

  it("segue la progressione di docs/design/campaign.md", () => {
    const functions = (index: number): string =>
      mechanismsOf(index)
        .map((m) => m.functionSympy)
        .join(" ");
    // Sezione 0: una regola nuova per sala, la catena per ultima.
    // Fino al bazar solo funzioni algebriche, e il bazar porta prodotto e quoziente.
    for (const index of [0, 1, 2, 3]) {
      expect(functions(index)).not.toMatch(/exp|ln|sin|cos/);
    }
    // Le fontane portano radicali e potenze frazionarie, senza potenze negative;
    // la cucina, subito dopo, frazioni e potenze negative.
    expect(functions(1)).toMatch(/sqrt/);
    expect(functions(1)).toMatch(/\^\(\d+\/\d+\)/);
    expect(functions(1)).not.toMatch(/\/x|\^\(-/);
    expect(functions(2)).toMatch(/\/x/);
    expect(functions(2)).not.toMatch(/sqrt|\^\(/);
    expect(functions(3)).toMatch(/\)\*\(|\)\//);
    // Torre: seno e coseno; specchi: esponenziali e logaritmi.
    expect(functions(4)).toMatch(/sin/);
    expect(functions(4)).toMatch(/cos/);
    expect(functions(4)).not.toMatch(/exp|ln/);
    expect(functions(5)).toMatch(/exp/);
    expect(functions(5)).toMatch(/ln/);
    expect(functions(5)).not.toMatch(/sin|cos/);
    // Prima dell'Hammam niente catena: nessun argomento diverso da x nelle
    // funzioni elementari e nessuna potenza di una parentesi.
    for (const index of [0, 1, 2, 3, 4, 5]) {
      for (const mechanism of mechanismsOf(index)) {
        const f = mechanism.functionSympy;
        expect(f, mechanism.id).not.toMatch(/(exp|sin|cos)\((?!x\))/);
        expect(f, mechanism.id).not.toMatch(/\)\^/);
      }
    }
    // Hammam e osservatorio portano la catena.
    expect(functions(6)).toMatch(/\)\^|(exp|sin|cos|sqrt)\((?!x\))/);
    expect(functions(7)).toMatch(/\)\^/);
  });

  it("tiene il tesoro e la Madrasa come stanze segrete", () => {
    expect(secretRooms.map((room) => room.slug)).toEqual(["tesoro", "madrasa"]);
  });

  it("dà un'iscrizione del Visir a ogni capitolo tranne la Camera: vera fino agli specchi, poi falsa e corretta", () => {
    // Revisione dei dialoghi del 15 dicembre 2026: nei capitoli 0–5 il Visir
    // scrive la regola giusta; dall'Hammam in poi l'iscrizione inganna.
    const truthful = new Set(["corte", "fontane", "cucina", "bazar", "torre", "specchi"]);
    for (const chapter of chapters) {
      if (chapter.slug === "camera") {
        // La pagina della Camera è bianca: la scrive chi gioca.
        expect(chapter.page).toBeUndefined();
        continue;
      }
      expect(chapter.page, chapter.slug).toBeTruthy();
      if (truthful.has(chapter.slug)) {
        expect(chapter.pageFix, chapter.slug).toBeUndefined();
        continue;
      }
      expect(chapter.pageFix, chapter.slug).toBeTruthy();
      expect(chapter.pageFix).not.toBe(chapter.page);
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

  it("accetta la radice con indice come la scrive MathLive", () => {
    const expected = "1/x+5/4*x^(1/4)";
    expect(verifyDerivative("(5)/(4)root(4)(x)+1/x", expected).status).toBe("correct");
    expect(verifyDerivative("root(3)(x^2+1)", "(x^2+1)^(1/3)").status).toBe("correct");
    // Indice lasciato vuoto: radice quadrata.
    expect(verifyDerivative("(1)/(2root(())(x))", "1/(2*sqrt(x))").status).toBe("correct");
    expect(verifyDerivative("(5)/(4)root(3)(x)+1/x", expected).status).toBe("incorrect");
  });

  it("accetta le potenze di funzioni come cos²x scritte da MathLive", () => {
    expect(verifyDerivative("3x^2-(4)/(cos ^2(x))", "3*x^2-4/cos(x)^2").status).toBe("correct");
    expect(verifyDerivative("s e n ^2(x)+cos ^2x", "1").status).toBe("correct");
    expect(verifyDerivative("(1)/(cos ^2(x))", "1+tan(x)^2").status).toBe("correct");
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

  it("in italiano il seno è «sen»: stessa funzione di «sin»", () => {
    expect(verifyDerivative("sen(x)", "sin(x)").status).toBe("correct");
    expect(verifyDerivative("3sen(x)", "3*sin(x)").status).toBe("correct");
    // MathLive separa le lettere: «s e n(x)».
    expect(verifyDerivative("3s e n(x)", "3*sin(x)").status).toBe("correct");
    expect(verifyDerivative("-2 sen x", "-2*sin(x)").status).toBe("correct");
    expect(verifyDerivative("sen(x)", "cos(x)").status).toBe("incorrect");
    expect(equivalentExpressions("cos(x)^2-sin(x)^2", "cos^2x-sen^(2)(x)")).toBe(true);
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
