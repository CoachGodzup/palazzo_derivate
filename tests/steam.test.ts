import { describe, expect, it } from "vitest";
import { rgb, steamSurface } from "../game/scene/effects/steam";

describe("steamSurface", () => {
  it("scrive i parametri nei data-* e la forma richiesta", () => {
    const html = steamSurface(100, 50, { shape: "haze", seed: 2, density: 0.5 });
    expect(html).toContain('data-shape="haze"');
    expect(html).toContain('data-density="0.5"');
    expect(html).toContain('class="fo-steam"');
  });
  it("usa i valori predefiniti", () => {
    const html = steamSurface(100, 50);
    expect(html).toContain('data-shape="plume"');
    expect(html).toContain('data-fps="15"');
  });
  it("può restare fermo", () => {
    expect(steamSurface(100, 50)).not.toContain("data-frozen");
    expect(steamSurface(100, 50, { frozen: true })).toContain('data-frozen="1"');
  });
  it("legge i colori, bianco se non validi", () => {
    expect(rgb("#ff0000")).toEqual([1, 0, 0]);
    expect(rgb("rosso")).toEqual([1, 1, 1]);
  });
});
