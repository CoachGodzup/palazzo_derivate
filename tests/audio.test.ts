import { existsSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ambientFor, ambientTracks, musicFor } from "../game/audio/tracks";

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

  it("sceglie l'ambiente del capitolo, poi il fondo condiviso, poi il tema, poi quello comune", () => {
    const files = new Map([
      ["torre-acceso", "ingranaggi.mp3"],
      ["chiusa-spento", "vento-oltre-i-muri.mp3"],
      ["notte-acceso", "grilli.mp3"],
      ["acceso", "uccelli.mp3"],
      ["spento", "vento.mp3"],
    ]);
    const torre = { slug: "torre", theme: "officina", ambient: "chiusa" };
    expect(ambientFor(torre, "acceso", files)).toBe("ingranaggi.mp3");
    expect(ambientFor(torre, "spento", files)).toBe("vento-oltre-i-muri.mp3");
    const bazar = { slug: "bazar", theme: "officina", ambient: "chiusa" };
    expect(ambientFor(bazar, "acceso", files)).toBe("vento-oltre-i-muri.mp3");
    expect(ambientFor({ slug: "specchi", theme: "notte" }, "acceso", files)).toBe("grilli.mp3");
    expect(ambientFor({ slug: "corte", theme: "fiaba-solare" }, "acceso", files)).toBe(
      "uccelli.mp3",
    );
    expect(ambientFor({ slug: "corte", theme: "fiaba-solare" }, "spento", files)).toBe("vento.mp3");
  });

  it("aggiunge al fondo lo strato tematico della stanza, se c'è", () => {
    const files = new Map([
      ["chiusa-spento", "fondo.mp3"],
      ["cucina-spento-strato", "pentole.mp3"],
    ]);
    const cucina = { slug: "cucina", theme: "fiaba-solare", ambient: "chiusa" };
    expect(ambientTracks(cucina, "spento", files)).toEqual(["fondo.mp3", "pentole.mp3"]);
    expect(ambientTracks(cucina, "acceso", files)).toEqual(["fondo.mp3"]);
    expect(
      ambientTracks({ slug: "torre", theme: "officina", ambient: "chiusa" }, "spento", files),
    ).toEqual(["fondo.mp3"]);
  });

  it("i fondi condivisi dalla campagna hanno i loro file, citati nei crediti", () => {
    const credits = readFileSync("game/CREDITS.md", "utf8");
    const campaign = JSON.parse(readFileSync("content/campaign.json", "utf8")) as {
      rooms: { ambient?: string }[];
    };
    const bases = new Set(campaign.rooms.flatMap((room) => (room.ambient ? [room.ambient] : [])));
    for (const base of bases) {
      const name = `${base}-spento`;
      expect(existsSync(`game/assets/audio/ambient/${name}.mp3`), name).toBe(true);
      expect(credits, name).toContain(`ambient/${name}.mp3`);
    }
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

describe("prefetch", () => {
  const next = { music: ["duello.mp3", "prologo.mp3"], ambient: ["chiusa.mp3"] };

  async function freshAudio(off: string[] = []) {
    vi.resetModules();
    vi.stubGlobal("localStorage", { getItem: (key: string) => (off.includes(key) ? "off" : null) });
    // Node 20, usato in CI, non ha `navigator`.
    vi.stubGlobal("navigator", {});
    const urls: string[] = [];
    vi.stubGlobal("fetch", (url: string) => {
      urls.push(url);
      return Promise.resolve(new Response(""));
    });
    const { gameAudio } = await import("../game/audio/engine");
    return { gameAudio, urls };
  }

  afterEach(() => vi.unstubAllGlobals());

  it("scarica nell'ordine, una volta sola", async () => {
    const { gameAudio, urls } = await freshAudio();
    await gameAudio.prefetch(next);
    await gameAudio.prefetch(next);
    expect(urls).toEqual(["duello.mp3", "prologo.mp3", "chiusa.mp3"]);
  });

  it("a musica spenta non scarica brani", async () => {
    const { gameAudio, urls } = await freshAudio(["palazzo-derivate:audio:musica"]);
    await gameAudio.prefetch(next);
    expect(urls).toEqual(["chiusa.mp3"]);
  });
});
