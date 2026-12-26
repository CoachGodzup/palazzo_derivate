import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as TickerModule from "../game/scene/ticker";

type Ticker = typeof TickerModule;

/** Frames asked for with `requestAnimationFrame`, run by hand. */
let frames: FrameRequestCallback[] = [];
/** The pause watch registered by `startTicker`. */
let onMutation: ((records: unknown[]) => void) | undefined;
let cover: object | null = null;
const toggle = vi.fn();
/** Stands for a DOM element: every one is a window of the room. */
class FakeElement {
  matches(): boolean {
    return true;
  }
}
/** A mutation record on one of the room's windows. */
const windowChanged = [{ target: new FakeElement() }];

async function load(): Promise<Ticker> {
  vi.resetModules();
  return import("../game/scene/ticker");
}

function runFrame(now: number): void {
  const frame = frames.shift();
  if (!frame) throw new Error("no frame was asked for");
  frame(now);
}

beforeEach(() => {
  vi.useFakeTimers();
  frames = [];
  cover = null;
  onMutation = undefined;
  toggle.mockClear();
  vi.stubGlobal("window", {
    requestAnimationFrame: (callback: FrameRequestCallback) => frames.push(callback),
    setTimeout: (callback: () => void, ms: number) => setTimeout(callback, ms),
    matchMedia: () => ({ matches: false }),
  });
  vi.stubGlobal("document", {
    hidden: false,
    body: {},
    documentElement: { classList: { toggle } },
    querySelector: () => cover,
    addEventListener: () => undefined,
  });
  vi.stubGlobal("Element", FakeElement);
  vi.stubGlobal(
    "MutationObserver",
    class {
      constructor(callback: (records: unknown[]) => void) {
        onMutation = callback;
      }
      observe(): void {
        // The test calls the callback by hand.
      }
    },
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("ticker", () => {
  it("asks for no frame without subscribers", async () => {
    const { wake } = await load();
    wake();
    expect(frames).toHaveLength(0);
  });

  it("sleeps once every subscriber has nothing to do", async () => {
    const { subscribe } = await load();
    const idle = vi.fn(() => false);
    subscribe(idle);
    runFrame(100);
    expect(idle).toHaveBeenCalledTimes(1);
    vi.runAllTimers();
    expect(frames).toHaveLength(0);
  });

  it("steps at most `rate()` times a second while a subscriber is busy", async () => {
    const { subscribe, rate } = await load();
    const busy = vi.fn(() => true);
    subscribe(busy);
    runFrame(0);
    expect(frames).toHaveLength(0);
    // The next frame is asked for just before the step is due, never earlier.
    vi.advanceTimersByTime(1000 / rate() / 2);
    expect(frames).toHaveLength(0);
    vi.advanceTimersByTime(1000 / rate() / 2);
    expect(frames).toHaveLength(1);
    runFrame(1000 / rate());
    expect(busy).toHaveBeenLastCalledWith({ now: 1000 / rate(), dt: 1 / rate() });
  });

  it("starts again from dt 0 when woken after a sleep", async () => {
    const { subscribe, wake } = await load();
    let work = false;
    const subscriber = vi.fn(() => work);
    subscribe(subscriber);
    runFrame(0);
    work = true;
    wake();
    runFrame(5000);
    expect(subscriber).toHaveBeenLastCalledWith({ now: 5000, dt: 0 });
  });

  it("stops calling a subscriber that left", async () => {
    const { subscribe } = await load();
    const busy = vi.fn(() => true);
    const leave = subscribe(busy);
    runFrame(0);
    leave();
    vi.runAllTimers();
    runFrame(40);
    expect(busy).toHaveBeenCalledTimes(1);
    vi.runAllTimers();
    expect(frames).toHaveLength(0);
  });

  it("pauses while a window covers the room, and marks the root for the CSS", async () => {
    const { subscribe, startTicker, isPaused, PAUSED_CLASS } = await load();
    startTicker();
    const busy = vi.fn(() => true);
    subscribe(busy);
    cover = {};
    onMutation?.(windowChanged);
    expect(isPaused()).toBe(true);
    expect(toggle).toHaveBeenLastCalledWith(PAUSED_CLASS, true);
    runFrame(0);
    expect(busy).not.toHaveBeenCalled();
    cover = null;
    onMutation?.(windowChanged);
    expect(isPaused()).toBe(false);
    expect(toggle).toHaveBeenLastCalledWith(PAUSED_CLASS, false);
    runFrame(10);
    expect(busy).toHaveBeenCalledTimes(1);
  });
});
