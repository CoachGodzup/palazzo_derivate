import { describe, expect, it } from "vitest";
import { visiblePart } from "../game/scene/effects/surface";

/** A rectangle as `IntersectionObserverEntry` gives it: only the sides matter here. */
const rect = (left: number, top: number, width: number, height: number): DOMRectReadOnly =>
  ({ left, top, right: left + width, bottom: top + height, width, height }) as DOMRectReadOnly;

const canvas = { width: 200, height: 100 };

describe("visiblePart", () => {
  it("draws the whole surface when almost all of it is on screen", () => {
    const box = rect(0, 0, 400, 200);
    expect(visiblePart(canvas, { boundingClientRect: box, intersectionRect: box })).toBeUndefined();
  });

  it("keeps the left part, with the margin, when the right one is off screen", () => {
    const part = visiblePart(canvas, {
      boundingClientRect: rect(0, 0, 400, 200),
      intersectionRect: rect(0, 0, 100, 200),
    });
    // 25% seen + 6% margin of 200 canvas pixels; full height.
    expect(part).toEqual({ x: 0, y: 0, w: 62, h: 100 });
  });

  it("counts y from the top of the canvas, in canvas pixels", () => {
    // The surface hangs from 100 px above the screen: only its lower half is seen.
    const part = visiblePart(canvas, {
      boundingClientRect: rect(0, -100, 400, 200),
      intersectionRect: rect(0, 0, 400, 100),
    });
    // From 50% - 6% of 100 canvas pixels down to the bottom.
    expect(part).toEqual({ x: 0, y: 44, w: 200, h: 56 });
  });

  it("scales from screen pixels to canvas pixels", () => {
    const part = visiblePart(
      { width: 1000, height: 1000 },
      { boundingClientRect: rect(50, 50, 100, 100), intersectionRect: rect(100, 50, 50, 50) },
    );
    expect(part).toEqual({ x: 440, y: 0, w: 560, h: 560 });
  });

  it("draws nothing special for an empty box", () => {
    const empty = rect(0, 0, 0, 0);
    expect(
      visiblePart(canvas, { boundingClientRect: empty, intersectionRect: empty }),
    ).toBeUndefined();
  });
});
