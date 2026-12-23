import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { useLang } from "../shared/i18n";
import { ACCELERATORS, PAD_ROWS, readAnswer } from "../shared/keyboard";

describe("tastiera del gioco", () => {
  it("dispone il tastierino in righe da sette tasti", () => {
    expect(PAD_ROWS).toHaveLength(4);
    for (const row of PAD_ROWS) expect(row).toHaveLength(7);
  });

  it("include le funzioni e le strutture usate dalla campagna", () => {
    const inserts = PAD_ROWS.flat().map((key) => key.insert ?? key.command);
    expect(inserts).toEqual(
      expect.arrayContaining([
        "\\operatorname{sen}(#?)",
        "\\cos(#?)",
        "\\tan(#?)",
        "\\ln(#?)",
        "e^{x}",
        "\\sqrt[#?]{#0}",
        "x^2",
        "\\frac{#@}{#?}",
        "moveToSuperscript",
        "deleteBackward",
        "moveToPreviousChar",
        "moveToNextChar",
      ]),
    );
    for (const digit of "0123456789") expect(inserts).toContain(digit);
  });

  it("offre pochi acceleratori per la tastiera del dispositivo", () => {
    expect(ACCELERATORS.map((key) => key.insert ?? key.command)).toEqual([
      "moveToSuperscript",
      "\\sqrt[#?]{#0}",
      "\\frac{#@}{#?}",
      "moveToNextChar",
    ]);
  });

  it("ogni tasto ha un nome leggibile", () => {
    for (const key of [...PAD_ROWS.flat(), ...ACCELERATORS]) expect(key.name).not.toBe("");
  });

  it("mostra la funzione con un math-field in sola lettura", () => {
    const html = readFileSync("game/index.html", "utf8");
    expect(html).toContain('id="function-field"');
    expect(html).toContain("read-only");
  });
});

describe("la risposta mandata alla verifica", () => {
  afterEach(() => {
    useLang("it");
  });

  const read = (text: string): string => readAnswer({ getValue: () => text });

  it.each([
    ["2,5x", "2.5x"],
    [" 0,5x^2+1,25 ", "0.5x^2+1.25"],
    ["2.5x", "2.5x"],
    // Più virgole non sono un numero: la verifica le respinge.
    ["1,2,3", "1.2.3"],
    // Non fra due cifre: non è una virgola decimale.
    ["x,2", "x,2"],
    ["2,x", "2,x"],
    [",5", ",5"],
  ])("in italiano «%s» diventa «%s»", (typed, sent) => {
    expect(read(typed)).toBe(sent);
  });

  it("in inglese la virgola resta com'è: separa le migliaia", () => {
    useLang("en");
    expect(read("2,500x")).toBe("2,500x");
    expect(read("2.5x")).toBe("2.5x");
  });
});
