import { afterEach, describe, expect, it, vi } from "vitest";
import { canvasSize, startSurfaces, type SurfaceEffect } from "../game/scene/effects/surface";

const effect: SurfaceEffect = {
  className: "prova",
  fragment: "",
  key: () => "",
  uniforms: () => ({}),
};

afterEach(() => vi.unstubAllGlobals());

describe("startSurfaces", () => {
  it("senza finestra non fa nulla", () => {
    expect(() => startSurfaces(effect)).not.toThrow();
  });

  it("accende ogni effetto una volta sola", () => {
    const setTimeout = vi.fn();
    vi.stubGlobal("window", { setTimeout, matchMedia: () => ({ matches: false }) });
    startSurfaces(effect);
    startSurfaces(effect);
    startSurfaces({ ...effect, className: "altra" });
    expect(setTimeout).toHaveBeenCalledTimes(2);
  });
});

describe("canvasSize", () => {
  const pixels = (tag: string): number =>
    [...tag.matchAll(/\d+/g)].reduce((area, [side]) => area * Number(side), 1);

  it("segue la risoluzione quando il canvas è grande", () => {
    expect(canvasSize(400, 200, 1.5)).toBe('width="600" height="300"');
  });

  it("tiene i canvas piccoli sopra la soglia dell'accelerazione", () => {
    expect(pixels(canvasSize(64, 50, 0.7))).toBeGreaterThan(128 * 129);
    expect(pixels(canvasSize(6, 42, 1.5))).toBeGreaterThan(128 * 129);
  });
});
