# Rendering loop

How the room decides when to redraw. Started 24 December 2026, after players
reported iPhones heating up and draining the battery. Phone budgets and the
choices about what to draw (fewer surfaces, planes, still splashes) stay in
`style.md`, section 5.1.

## One clock: the ticker

Everything in the room that redraws by script subscribes to one clock,
`game/scene/ticker.ts`, instead of running its own `requestAnimationFrame` or
timer loop. The pattern is the _Update Method_ of _Game Programming Patterns_
with a dirty flag: a subscriber is a function `(frame) => boolean` that does one
step of work and says whether it still has work to do.

```ts
const leave = subscribe(({ now, dt }) => {
  // one step of work
  return stillMoving;
});
// later
leave();
```

The ticker:

- **runs only while someone is subscribed**, and **sleeps** once every subscriber
  returns `false`. A still room asks the browser for no frames at all. `wake()`
  starts it again;
- **pauses** while a window covers the room (puzzle, map, notebook, book, duel)
  or the tab is hidden. The same decision pauses the room's CSS animations: the
  ticker puts `scene-paused` on the root element and `scene.css` stops every
  animation under `#room-stage`. The list of windows lives only in `ticker.ts`.
  The watch looks at the `open` attribute on the whole page, and at class
  changes only on each book (it leaves by `is-leaving`): class changes of
  toasts, feedback and the HUD never reach it;
- **steps at most `rate()` times a second**: 30 on every screen. Until
  26 December 2026 touch screens stepped at 15; 30 is the smoothness the game
  wants on phones too, and the pause and the sleep keep the battery cost low.
  Between two steps it waits on a timer and asks for no frame. Each frame the
  page asks for makes the browser redo style, paint and layers for every CSS
  animation of the room, which otherwise run alone on the compositor;
- passes `dt` in seconds, capped at 0.25 s, and 0 on the first step after a
  pause or a sleep: the world moves on, it does not jump.

`startTicker()` runs once from `mountScene`, so CSS animations pause even in
rooms with no WebGL surface.

### Subscribers today

| Subscriber          | Where                           | Busy while                                      |
| ------------------- | ------------------------------- | ----------------------------------------------- |
| Each WebGL effect   | `game/scene/effects/surface.ts` | a visible surface got a new frame               |
| Time Chamber defrag | `game/rooms/time.ts`            | the room is not complete (it sleeps once it is) |

Not on the ticker, on purpose: short tweens that run inside a window above the
paused room (the duel arena, the tangent slider, audio fades). They end by
themselves and the room is not drawing meanwhile.

## Subscribe only what is on screen

A WebGL effect watches its canvases with an `IntersectionObserver` and is
subscribed only while at least one is on screen; it leaves the ticker when the
last one goes off screen. A `MutationObserver` on the scene picks up canvases
added later. Inside a step the effect still skips frames equal to the one on the
canvas (`key`), copies twin surfaces and replays recorded loops: when nothing
changed it returns `false`, and the ticker sleeps.

A still surface changes only when the room does: a mechanism lights up
(`is-on` on a `.layer`), the room is complete, the Time Chamber moves to another
phase. A `MutationObserver` on `#room-stage` wakes the ticker for exactly those
changes. It ignores class changes deeper in the scene, which a room's own script
animation may make many times a second.

## Measured

Chromium with the Mac GPU, phone viewport 390 × 844 at density 3, 5 seconds per
case. Frames asked for by the page per second, and main-thread task time:

| Room         | State       | Frames/s before → after | Main thread ms/s before → after |
| ------------ | ----------- | ----------------------: | ------------------------------: |
| Fountains    | off         |                  15 → 0 |                          51 → 3 |
| Fountains    | on          |                 15 → 15 |                         73 → 73 |
| Fountains    | puzzle open |                  14 → 0 |                          30 → 9 |
| Court        | off         |                  15 → 0 |                          22 → 2 |
| Court        | on          |                 15 → 15 |                         42 → 38 |
| Time Chamber | off         |                 15 → 15 |                       274 → 261 |
| Hammam       | on          |                 15 → 15 |                         60 → 59 |

Rooms that are moving cost about the same: the gain is in rooms that are still
and under windows, where the page used to keep asking for frames.

The Time Chamber was heavy for another reason: its defrag floor (333 SVG
polygons) changed colour with a 0.25 s `fill` transition, and a colour cannot
run on the compositor, so the whole background layer was repainted at every
frame. Colours now snap, as in the real defrag: the empty room went from 553 to
366 ms/s of CPU, and its main thread from 255 to 108 ms/s.

## Next steps

Decided on 24 December 2026, in this order:

1. **Done:** the ticker and on-screen subscriptions (this page).
2. **Later, if the iPhone still heats up:** one WebGL canvas for every surface,
   drawn with `viewport` and `scissor` over placeholders in the scene (the
   _Multiple Canvases, Multiple Scenes_ pattern of the three.js manual). It
   removes the copy per canvas and the `<foreignObject>`, but it needs every
   surface to clip itself to what is in front of it: a refactor of the whole
   drawing, not of the loop.

## References

- Robert Nystrom, _Game Programming Patterns_:
  [Game Loop](https://gameprogrammingpatterns.com/game-loop.html) and
  [Update Method](https://gameprogrammingpatterns.com/update-method.html).
- [Motion, `frame`](https://motion.dev/docs/frame): one loop with read, update
  and render phases.
- [three.js manual, Multiple Canvases Multiple Scenes](https://threejs.org/manual/en/multiple-scenes.html).
- [web.dev, Stick to compositor-only properties and manage layer count](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count).
- [MDN, `Document.getAnimations()`](https://developer.mozilla.org/docs/Web/API/Document/getAnimations).
