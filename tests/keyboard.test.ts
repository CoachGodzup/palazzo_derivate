import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ACCELERATORS, PAD_ROWS } from "../shared/keyboard";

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
