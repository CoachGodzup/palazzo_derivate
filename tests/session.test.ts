import { describe, expect, it } from "vitest";
import { DEFAULT_SESSION, parseSession } from "../game/session";

describe("Impostazioni della sessione del docente", () => {
  it("senza sessione vale il gioco di oggi: duello acceso, normale, trenta secondi", () => {
    expect(parseSession(null)).toEqual(DEFAULT_SESSION);
    expect(DEFAULT_SESSION.duel).toEqual({ enabled: true, level: "normale", seconds: 30 });
  });

  it("legge il duello scelto dal docente", () => {
    const settings = parseSession({
      duello: { attivo: false, livello: "facile", secondi: 45 },
      temi: ["monomi"],
    });
    expect(settings.duel).toEqual({ enabled: false, level: "facile", seconds: 45 });
    expect(settings.themes).toEqual(["monomi"]);
  });

  it("un valore sconosciuto torna al predefinito", () => {
    const settings = parseSession({ duello: { attivo: "sì", livello: "estremo", secondi: 7 } });
    expect(settings.duel).toEqual(DEFAULT_SESSION.duel);
  });
});
