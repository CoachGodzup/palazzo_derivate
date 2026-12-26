/**
 * The engine of the real-time surfaces: water (`water.ts`), steam (`steam.ts`)
 * and sand (`sand.ts`). Each effect brings its fragment shader and its uniform
 * values; the rest is here. The clock is the scene's ticker (`../ticker.ts`).
 *
 * One off-screen WebGL context per effect serves all its surfaces: for each one
 * it draws and copies the result onto its `<canvas>` (inside a
 * `<foreignObject>`). An effect is subscribed to the ticker only while one of its
 * surfaces is on screen (`IntersectionObserver`), and it does not draw:
 *
 * - hidden surfaces (other layout, room off) or off screen, and the off-screen
 *   part of those half in view (`Part`): on a phone held upright the scene is
 *   wider than the screen;
 * - frames equal to the one already on the canvas (`key`): when nothing changes
 *   the effect tells the ticker, which sleeps until the room changes again;
 * - twin surfaces (same size and same `data-*`): the first is computed and
 *   copied onto the others;
 * - periodic effects (`loop`) after the first round: the shader computes it once,
 *   then the recorded frames are played back;
 * - anything at all while a window (puzzle, map, book, duel) covers the room:
 *   the ticker is paused.
 */

import { rate, subscribe, wake, type Frame } from "../ticker";

/**
 * Below about 128 × 129 pixels Chrome keeps a 2D canvas in CPU memory: copying
 * the WebGL drawing onto it may force a read back from the GPU. Better stay above.
 */
const MIN_PIXELS = 17000;

const VERT = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

export type Uniforms = Record<string, number | readonly number[]>;

/** Gli attributi `width` e `height` del canvas di una superficie di `width` × `height` unità. */
export function canvasSize(width: number, height: number, res: number): string {
  const k = Math.max(res, Math.sqrt(MIN_PIXELS / (width * height)));
  return `width="${Math.ceil(width * k)}" height="${Math.ceil(height * k)}"`;
}

export interface SurfaceEffect {
  /** Classe dei canvas dell'effetto. */
  className: string;
  fragment: string;
  /** Classe messa sull'elemento radice quando lo shader funziona (nasconde le riserve in CSS). */
  liveClass?: string;
  /** Una volta per fotogramma, prima delle superfici: `dt` in secondi. */
  step?: (dt: number, reduced: boolean) => void;
  /** Identifica il fotogramma: se è quello già sul canvas, non si ridisegna. */
  key: (surface: HTMLCanvasElement, time: number, still: boolean) => string;
  /**
   * Durata in secondi di un effetto periodico, se lo è: il primo giro si registra
   * e lo shader non serve più. A `time` + durata il disegno dev'essere identico.
   */
  loop?: (surface: HTMLCanvasElement) => number | undefined;
  /** Valori delle uniform, oltre a `uRes`; il numero di componenti ne dà il tipo. */
  uniforms: (surface: HTMLCanvasElement, time: number, still: boolean) => Uniforms;
}

interface Renderer {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  set: (name: string, value: number | readonly number[]) => void;
}

function createRenderer({ className, fragment }: SurfaceEffect): Renderer | null {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  if (!gl) return null;
  const compile = (type: number, source: string): WebGLShader | null => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    console.warn(`${className}: shader non compilato`, gl.getShaderInfoLog(shader));
    return null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram();
  if (!vs || !fs) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const attribute = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
  gl.clearColor(0, 0, 0, 0);
  // Lo shader calcola solo la parte che si vede (`paint`).
  gl.enable(gl.SCISSOR_TEST);

  const places = new Map<string, WebGLUniformLocation | null>();
  const set: Renderer["set"] = (name, value) => {
    let place = places.get(name);
    if (place === undefined) {
      place = gl.getUniformLocation(program, name);
      places.set(name, place);
    }
    const v = typeof value === "number" ? [value] : value;
    if (v.length === 1) gl.uniform1fv(place, v);
    else if (v.length === 2) gl.uniform2fv(place, v);
    else if (v.length === 3) gl.uniform3fv(place, v);
    else gl.uniform4fv(place, v);
  };
  return { gl, canvas, set };
}

/** La parte di un canvas da disegnare, in pixel del canvas dall'angolo in alto a sinistra. */
interface Part {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Margine attorno alla parte visibile, in frazione del lato: copre i piccoli movimenti. */
const PART_MARGIN = 0.06;

/**
 * La parte di `target` che cade sullo schermo, con un margine; `undefined` se è
 * quasi tutta visibile (si disegna intera). Solo per superfici non capovolte e
 * non ruotate, dove il riquadro sullo schermo corrisponde a quello del canvas.
 */
export function visiblePart(
  target: Pick<HTMLCanvasElement, "width" | "height">,
  {
    boundingClientRect: box,
    intersectionRect: seen,
  }: Pick<IntersectionObserverEntry, "boundingClientRect" | "intersectionRect">,
): Part | undefined {
  if (box.width <= 0 || box.height <= 0) return undefined;
  const left = Math.max(0, (seen.left - box.left) / box.width - PART_MARGIN);
  const right = Math.min(1, (seen.right - box.left) / box.width + PART_MARGIN);
  const top = Math.max(0, (seen.top - box.top) / box.height - PART_MARGIN);
  const bottom = Math.min(1, (seen.bottom - box.top) / box.height + PART_MARGIN);
  if ((right - left) * (bottom - top) > 0.85) return undefined;
  const { width, height } = target;
  const x = Math.floor(left * width);
  const y = Math.floor(top * height);
  return { x, y, w: Math.ceil(right * width) - x, h: Math.ceil(bottom * height) - y };
}

/** Il canvas sta sulla scena dritto: né capovolto né ruotato (allora `visiblePart` vale). */
function upright(target: HTMLCanvasElement): boolean {
  const matrix = target.closest("foreignObject")?.getScreenCTM();
  return (
    matrix !== null &&
    matrix !== undefined &&
    matrix.a > 0 &&
    matrix.d > 0 &&
    matrix.b === 0 &&
    matrix.c === 0
  );
}

/**
 * Disegna una superficie sul contesto condiviso, poi la copia sul suo canvas;
 * con `part`, solo quella parte (lo shader non calcola il resto).
 */
function paint(
  { gl, canvas, set }: Renderer,
  target: HTMLCanvasElement,
  uniforms: Uniforms,
  part?: Part,
): void {
  const { width: w, height: h } = target;
  if (canvas.width < w || canvas.height < h) {
    canvas.width = Math.max(canvas.width, w);
    canvas.height = Math.max(canvas.height, h);
  }
  const { x, y, w: pw, h: ph } = part ?? { x: 0, y: 0, w, h };
  gl.viewport(0, 0, w, h);
  // Il viewport parte in basso a sinistra: la nostra area è nell'angolo in basso.
  gl.scissor(x, h - y - ph, pw, ph);
  set("uRes", [w, h]);
  for (const name in uniforms) set(name, uniforms[name] ?? 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const ctx = target.getContext("2d");
  ctx?.clearRect(x, y, pw, ph);
  ctx?.drawImage(canvas, x, canvas.height - h + y, pw, ph, x, y, pw, ph);
}

/** Copia il fotogramma di una superficie gemella. */
function copy(from: HTMLCanvasElement, to: HTMLCanvasElement): void {
  const ctx = to.getContext("2d");
  ctx?.clearRect(0, 0, to.width, to.height);
  ctx?.drawImage(from, 0, 0);
}

/** Due superfici con la stessa firma mostrano lo stesso disegno. */
const signature = (surface: HTMLCanvasElement): string =>
  `${surface.width}x${surface.height}|${Object.values(surface.dataset).join("|")}`;

/** I fotogrammi di un giro, affiancati in un solo canvas. */
interface Film {
  sheet: HTMLCanvasElement;
  columns: number;
  recorded: Set<number>;
}

function createFilm({ width, height }: HTMLCanvasElement, frames: number): Film {
  const columns = Math.ceil(Math.sqrt((frames * height) / width));
  const sheet = document.createElement("canvas");
  sheet.width = columns * width;
  sheet.height = Math.ceil(frames / columns) * height;
  return { sheet, columns, recorded: new Set() };
}

/** Passa il fotogramma `frame` dal canvas al film (`record`) o dal film al canvas. */
function passFrame(film: Film, surface: HTMLCanvasElement, frame: number, record: boolean): void {
  const { width: w, height: h } = surface;
  const x = (frame % film.columns) * w;
  const y = Math.floor(frame / film.columns) * h;
  if (record) {
    film.sheet.getContext("2d")?.drawImage(surface, x, y);
    film.recorded.add(frame);
    return;
  }
  const ctx = surface.getContext("2d");
  ctx?.clearRect(0, 0, w, h);
  ctx?.drawImage(film.sheet, x, y, w, h, 0, 0, w, h);
}

const started = new Set<string>();

/**
 * Wakes the ticker when the room changes in a way a still surface must follow:
 * a mechanism lights up (`is-on`), the room is complete, the Time Chamber moves
 * to another phase.
 */
let watchingStage = false;
function watchStage(): void {
  if (watchingStage) return;
  watchingStage = true;
  const stage = document.getElementById("room-stage") ?? document.body;
  // Only the stage itself and its layers: a room's own script animations (the
  // Time Chamber's defrag) change classes deeper down many times a second.
  new MutationObserver((records) => {
    const changed = records.some(
      ({ target }) =>
        target === stage || (target instanceof Element && target.classList.contains("layer")),
    );
    if (changed) wake();
  }).observe(stage, {
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "data-phase", "data-phases"],
  });
}

/** Turns an effect on: calls after the first do nothing. */
export function startSurfaces(effect: SurfaceEffect): void {
  const { className, liveClass } = effect;
  if (started.has(className) || typeof window === "undefined") return;
  started.add(className);
  // After the first paint of the scene: the WebGL context must not delay it.
  window.setTimeout(() => {
    const renderer = createRenderer(effect);
    if (!renderer) return;
    if (liveClass) document.documentElement.classList.add(liveClass);
    watchStage();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const surfaces = document.getElementsByClassName(className);
    const drawn = new WeakMap<Element, string>();
    const signatures = new WeakMap<Element, string>();
    // The browser says which surfaces are on screen, and how much: measuring them
    // at each step costs a layout. The fine thresholds update the visible part
    // (`visiblePart`) when the scene is framed again (rotation, wider window).
    // In document order, so a twin is copied from the first one drawn.
    const visible = new Set<HTMLCanvasElement>();
    const parts = new WeakMap<Element, Part>();
    // Computed once per canvas and never invalidated: no scene flips or rotates
    // a surface at runtime today. If one ever does, drop the cached value then.
    const straight = new WeakMap<Element, boolean>();
    let unsubscribe: (() => void) | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const target = entry.target as HTMLCanvasElement;
          if (entry.isIntersecting && target.isConnected) visible.add(target);
          else visible.delete(target);
          let flat = straight.get(target);
          if (flat === undefined) straight.set(target, (flat = upright(target)));
          const part = flat ? visiblePart(target, entry) : undefined;
          if (part) parts.set(target, part);
          else parts.delete(target);
          if (!target.isConnected) {
            observer.unobserve(target);
            signatures.delete(target);
          }
        }
        // Subscribed only while something is on screen.
        if (visible.size > 0 && !unsubscribe) unsubscribe = subscribe(tick);
        else if (visible.size === 0 && unsubscribe) {
          unsubscribe();
          unsubscribe = undefined;
        }
        wake();
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    /** Starts observing the surfaces not seen yet (the scene can add some later). */
    const discover = (): void => {
      for (const surface of Array.from(surfaces) as HTMLCanvasElement[]) {
        if (signatures.has(surface)) continue;
        signatures.set(surface, signature(surface));
        observer.observe(surface);
      }
    };
    const films = new Map<string, Film>();
    const start = performance.now();
    // The current step: films move on one frame at a time, without jumps.
    let step = 0;
    /** A recorded round (`loop`): records the frame the first time, then copies it. */
    const playFilm = (surface: HTMLCanvasElement, sign: string, loopTime: number): void => {
      const frames = Math.round(loopTime * rate());
      const frame = step % frames;
      let film = films.get(sign);
      if (!film) films.set(sign, (film = createFilm(surface, frames)));
      if (film.recorded.has(frame)) passFrame(film, surface, frame, false);
      else {
        paint(renderer, surface, effect.uniforms(surface, (frame / frames) * loopTime, false));
        passFrame(film, surface, frame, true);
      }
      drawn.set(surface, `film ${frame}`);
    };
    /** One step of the effect: `true` while some surface changed. */
    const tick = ({ now, dt }: Frame): boolean => {
      effect.step?.(dt, reduced);
      step += 1;
      const time = (now - start) / 1000;
      const complete =
        document.getElementById("room-stage")?.classList.contains("is-complete") ?? false;
      const painted = new Map<string, HTMLCanvasElement>();
      let busy = false;
      for (const surface of visible) {
        const sign = signatures.get(surface);
        if (sign === undefined) continue;
        // Still with `prefers-reduced-motion` and, in the background, while the room is off.
        const still = reduced || (!complete && surface.closest(".layer-background") !== null);
        const loopTime = still ? undefined : effect.loop?.(surface);
        if (loopTime !== undefined) {
          playFilm(surface, sign, loopTime);
          busy = true;
          continue;
        }
        // Still frames are drawn whole: they are not drawn again.
        const part = still ? undefined : parts.get(surface);
        const key = `${effect.key(surface, time, still)}|${part ? `${part.x},${part.y},${part.w},${part.h}` : "whole"}`;
        if (drawn.get(surface) === key) continue;
        const twin = painted.get(`${sign}|${key}`);
        if (twin) copy(twin, surface);
        else {
          paint(renderer, surface, effect.uniforms(surface, time, still), part);
          painted.set(`${sign}|${key}`, surface);
        }
        drawn.set(surface, key);
        busy = true;
      }
      return busy;
    };
    discover();
    new MutationObserver(discover).observe(document.getElementById("scene") ?? document.body, {
      childList: true,
      subtree: true,
    });
  }, 0);
}
