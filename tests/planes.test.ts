import { describe, expect, it } from "vitest";
import { subjectsOf } from "../game/scene/planes";

describe("subjectsOf", () => {
  it("tiene le classi dell'elemento colpito, non quelle degli antenati", () => {
    expect(subjectsOf(".layer.is-on .fo-glint")).toEqual([".fo-glint"]);
    expect(subjectsOf(".room-stage.is-complete .tw-far.tw-far-cw")).toEqual([".tw-far.tw-far-cw"]);
  });

  it("divide gli elenchi, ma non dentro le parentesi", () => {
    expect(subjectsOf(".a .b, :is(.c, .d) > .e:not(.f, .g)")).toEqual([".b", ".e"]);
  });

  it("ignora pseudo-classi, pseudo-elementi e attributi", () => {
    expect(subjectsOf('.room-stage[data-phases~="4"] .tm-flicker:hover::before')).toEqual([
      ".tm-flicker",
    ]);
  });

  it("senza classi nell'ultimo pezzo prende il gruppo più vicino", () => {
    expect(subjectsOf(".layer.is-on .hm-glyphs path:nth-child(2n)")).toEqual([".hm-glyphs"]);
    expect(subjectsOf(".x > g > path")).toEqual([".x"]);
  });

  it("non risale attraverso un fratello", () => {
    expect(subjectsOf(".a + path")).toEqual([]);
    expect(subjectsOf(".a ~ path")).toEqual([]);
  });
});
