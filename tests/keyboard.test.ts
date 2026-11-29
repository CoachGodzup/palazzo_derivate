import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createKeyboardLayout, keyboardLayouts } from "../game/keyboard";

type Rows = ReturnType<typeof createKeyboardLayout>["rows"];

function keycapValue(keycap: Rows[number][number]): string {
  if (typeof keycap === "string") return keycap;
  const values = keycap as { insert?: string; latex?: string; label?: string };
  return values.insert ?? values.latex ?? values.label ?? "";
}

describe("tastiera del gioco", () => {
  it("affianca la tastiera delle derivate a quella predefinita di MathLive", () => {
    const layouts = keyboardLayouts();
    expect(layouts).toHaveLength(2);
    expect(layouts[1]).toBe("default");
  });

  it("include le funzioni e le costanti ammesse dalla verifica", () => {
    const values = createKeyboardLayout().rows.flat().map(keycapValue);
    expect(values).toEqual(
      expect.arrayContaining([
        "\\sin(#?)",
        "\\cos(#?)",
        "\\tan(#?)",
        "\\ln(#?)",
        "\\log(#?)",
        "\\exp(#?)",
        "e",
        "\\pi",
      ]),
    );
  });

  it("mostra la funzione con un math-field in sola lettura", () => {
    const html = readFileSync("game/index.html", "utf8");
    expect(html).toContain('id="function-field"');
    expect(html).toContain("read-only");
  });
});
