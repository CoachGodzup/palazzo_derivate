import { afterEach, describe, expect, it, vi } from "vitest";
import { startSurfaces, type SurfaceEffect } from "../game/surface";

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
    vi.stubGlobal("window", { setTimeout });
    startSurfaces(effect);
    startSurfaces(effect);
    startSurfaces({ ...effect, className: "altra" });
    expect(setTimeout).toHaveBeenCalledTimes(2);
  });
});
