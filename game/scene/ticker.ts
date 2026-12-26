/**
 * The one clock of the scene. Everything in the room that redraws by script
 * (today the WebGL surfaces in `effects/`) subscribes here instead of running
 * its own `requestAnimationFrame` loop. Design notes in `docs/design/rendering.md`.
 *
 * The ticker:
 *
 * - runs only while it has subscribers, and sleeps while every subscriber
 *   reports it has nothing to do (`Subscriber` returns `false`): a still room
 *   asks the browser for no frames at all. `wake()` restarts it;
 * - pauses while a window covers the room (puzzle, map, book, duel) or the tab
 *   is hidden. The same pause stops the CSS animations of the room, through the
 *   `PAUSED_CLASS` on the root element (`scene.css`);
 * - steps at most `rate()` times a second, and between two steps asks for no
 *   frame: each one makes the browser redo style, paint and layers for every
 *   CSS animation of the room, which otherwise run alone on the compositor.
 */

/** Windows above the room: the book and the duel hide it, the others darken it. */
const COVERS = ".book[open]:not(.is-leaving), .duel[open], .modal[open]";

/** The windows in `COVERS`, open or not: only their changes can move the pause. */
const WINDOWS = ".book, .duel, .modal";

/** Class on the root element while the room is paused. */
export const PAUSED_CLASS = "scene-paused";

/**
 * Lead on the wait between two steps, in ms: the frame asked for lands on the
 * next refresh, and without a margin the loop would sometimes skip one at 60 Hz.
 */
const SLACK = 4;

/** Longest step, in seconds: after a pause the world moves on, it does not jump. */
const MAX_DT = 0.25;

export interface Frame {
  /** `requestAnimationFrame` time, in ms. */
  now: number;
  /** Seconds since the previous step, at most `MAX_DT`. */
  dt: number;
}

/**
 * One step of work. Returns `true` while there is more to do (something moved or
 * is still moving), `false` when the result would not change: once every
 * subscriber says so, the ticker sleeps until `wake()`.
 */
export type Subscriber = (frame: Frame) => boolean;

const subscribers = new Set<Subscriber>();
const fps = 30;
let paused = false;
/** A step is scheduled (timer or frame). */
let scheduled = false;
/** Time of the last step; unset after a pause or a sleep (the next `dt` is 0). */
let last: number | undefined;
let started = false;

/** Steps per second at most: 30 on every screen, phones included (decided 26 December 2026). */
export const rate = (): number => fps;

export const isPaused = (): boolean => paused;

function step(now: number): void {
  scheduled = false;
  if (paused || subscribers.size === 0) {
    last = undefined;
    return;
  }
  const dt = last === undefined ? 0 : Math.min(MAX_DT, (now - last) / 1000);
  last = now;
  let busy = false;
  for (const subscriber of Array.from(subscribers)) {
    if (subscriber({ now, dt })) busy = true;
  }
  if (!busy) {
    last = undefined;
    return;
  }
  const wait = 1000 / fps - SLACK - (performance.now() - now);
  scheduled = true;
  window.setTimeout(() => window.requestAnimationFrame(step), Math.max(0, wait));
}

/** Asks for a step soon, unless one is already on its way or the room is paused. */
export function wake(): void {
  if (scheduled || paused || subscribers.size === 0 || typeof window === "undefined") return;
  scheduled = true;
  window.requestAnimationFrame(step);
}

/** Adds a subscriber and wakes the ticker. Returns the function that removes it. */
export function subscribe(subscriber: Subscriber): () => void {
  subscribers.add(subscriber);
  wake();
  return () => {
    subscribers.delete(subscriber);
  };
}

function updatePause(): void {
  const covered = document.querySelector(COVERS) !== null;
  const next = covered || document.hidden;
  document.documentElement.classList.toggle(PAUSED_CLASS, covered);
  if (next === paused) return;
  paused = next;
  if (!paused) wake();
}

/**
 * Starts watching what pauses the room. Called once when the scene is mounted
 * (`mountScene`), before any subscriber: CSS animations pause even in rooms with
 * no WebGL surface. Later calls do nothing.
 */
export function startTicker(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  // Windows open and close by `open`, watched on the whole page: it changes only
  // when a dialog opens or closes. The book also leaves by its `is-leaving`
  // class, so class changes are watched on each book only, from its first
  // opening: toasts, feedback and HUD classes never reach the callback.
  const books = new WeakSet<Element>();
  const watcher = new MutationObserver((records) => {
    let windows = false;
    for (const { target } of records) {
      if (!(target instanceof Element) || !target.matches(WINDOWS)) continue;
      windows = true;
      if (target.matches(".book") && !books.has(target)) {
        books.add(target);
        watcher.observe(target, { attributes: true, attributeFilter: ["class"] });
      }
    }
    if (windows) updatePause();
  });
  watcher.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
  document.addEventListener("visibilitychange", updatePause);
  updatePause();
}
