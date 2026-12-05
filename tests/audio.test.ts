import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ambientFor, musicFor } from "../game/audio";

const sfx = ["click", "open", "close", "page", "hint", "wrong", "solved", "unlock", "complete"];

describe("audio", () => {
  it("sceglie il brano del capitolo, poi del tema, poi quello comune", () => {
    const files = new Map([
      ["corte", "corte.mp3"],
      ["notte", "notte.mp3"],
      ["palazzo", "palazzo.mp3"],
    ]);
    expect(musicFor("corte", "fiaba-solare", files)).toBe("corte.mp3");
    expect(musicFor("specchi", "notte", files)).toBe("notte.mp3");
    expect(musicFor("torre", "officina", files)).toBe("palazzo.mp3");
    expect(musicFor("torre", "officina", new Map())).toBeUndefined();
  });

  it("sceglie l'ambiente del capitolo, poi del tema, poi quello comune", () => {
    const files = new Map([
      ["torre-acceso", "ingranaggi.mp3"],
      ["notte-acceso", "grilli.mp3"],
      ["acceso", "uccelli.mp3"],
      ["spento", "vento.mp3"],
    ]);
    expect(ambientFor("torre", "officina", "acceso", files)).toBe("ingranaggi.mp3");
    expect(ambientFor("specchi", "notte", "acceso", files)).toBe("grilli.mp3");
    expect(ambientFor("corte", "fiaba-solare", "acceso", files)).toBe("uccelli.mp3");
    expect(ambientFor("torre", "officina", "spento", files)).toBe("vento.mp3");
  });

  it("i due loop d'ambiente esistono e sono citati nei crediti", () => {
    const credits = readFileSync("game/CREDITS.md", "utf8");
    for (const name of ["spento", "acceso"]) {
      expect(existsSync(`game/assets/audio/ambient/${name}.mp3`), name).toBe(true);
      expect(credits, name).toContain(`ambient/${name}.mp3`);
    }
  });

  it("ogni effetto ha il suo file ed è citato nei crediti", () => {
    const credits = readFileSync("game/CREDITS.md", "utf8");
    for (const name of sfx) {
      expect(existsSync(`game/assets/audio/sfx/${name}.mp3`), name).toBe(true);
      expect(credits, name).toContain(`${name}.mp3`);
    }
  });
});
