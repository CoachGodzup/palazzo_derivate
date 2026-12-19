/**
 * Il motore delle superfici in tempo reale: acqua (`water.ts`), vapore
 * (`steam.ts`) e sabbia (`sand.ts`). Ogni effetto porta il suo fragment shader
 * e i valori delle uniform; il resto sta qui.
 *
 * Un contesto WebGL fuori schermo per effetto serve tutte le sue superfici: per
 * ognuna disegna e copia il risultato sul suo `<canvas>` (dentro un
 * `<foreignObject>`). Un solo ciclo muove tutti gli effetti e non disegna:
 *
 * - le superfici nascoste (altro layout, scena spenta) o fuori dallo schermo;
 * - i fotogrammi uguali a quello già sul canvas (`key`);
 * - niente del tutto finché il libro o il duello coprono la sala.
 */

const FPS = 30;

/** Schermate opache a tutto schermo: sotto non si vede la sala. */
const COVERS = ".book[open]:not(.is-leaving), .duel[open]";

const VERT = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

export type Uniforms = Record<string, number | readonly number[]>;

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

/** Disegna una superficie sul contesto condiviso, poi la copia sul suo canvas. */
function paint({ gl, canvas, set }: Renderer, target: HTMLCanvasElement, uniforms: Uniforms): void {
  const { width: w, height: h } = target;
  if (canvas.width < w || canvas.height < h) {
    canvas.width = Math.max(canvas.width, w);
    canvas.height = Math.max(canvas.height, h);
  }
  gl.viewport(0, 0, w, h);
  set("uRes", [w, h]);
  for (const name in uniforms) set(name, uniforms[name] ?? 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const ctx = target.getContext("2d");
  // Il viewport parte in basso a sinistra: la nostra area è nell'angolo in basso.
  ctx?.clearRect(0, 0, w, h);
  ctx?.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
}

function isOnScreen(surface: HTMLCanvasElement): boolean {
  if (surface.getClientRects().length === 0) return false;
  const box = surface.getBoundingClientRect();
  return (
    box.bottom >= 0 &&
    box.top <= window.innerHeight &&
    box.right >= 0 &&
    box.left <= window.innerWidth
  );
}

type Tick = (now: number, dt: number, covered: boolean) => void;

const ticks: Tick[] = [];
let last = 0;

function loop(now: number): void {
  window.requestAnimationFrame(loop);
  if (now - last < 1000 / FPS) return;
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  const covered = document.querySelector(COVERS) !== null;
  for (const tick of ticks) tick(now, dt, covered);
}

const started = new Set<string>();

/** Accende un effetto: le chiamate successive alla prima non fanno nulla. */
export function startSurfaces(effect: SurfaceEffect): void {
  const { className, liveClass } = effect;
  if (started.has(className) || typeof window === "undefined") return;
  started.add(className);
  // Dopo il primo disegno della scena: il contesto WebGL non deve ritardarla.
  window.setTimeout(() => {
    const renderer = createRenderer(effect);
    if (!renderer) return;
    if (liveClass) document.documentElement.classList.add(liveClass);
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const surfaces = document.getElementsByClassName(className);
    const drawn = new WeakMap<Element, string>();
    const start = performance.now();
    ticks.push((now, dt, covered) => {
      if (surfaces.length === 0) return;
      effect.step?.(dt, reduced);
      if (covered) return;
      const time = (now - start) / 1000;
      const complete =
        document.getElementById("room-stage")?.classList.contains("is-complete") ?? false;
      for (const surface of Array.from(surfaces) as HTMLCanvasElement[]) {
        // Immobile con `prefers-reduced-motion` e, nello sfondo, finché la sala è spenta.
        const still = reduced || (!complete && surface.closest(".layer-background") !== null);
        const key = effect.key(surface, time, still);
        if (drawn.get(surface) === key || !isOnScreen(surface)) continue;
        paint(renderer, surface, effect.uniforms(surface, time, still));
        drawn.set(surface, key);
      }
    });
    if (ticks.length === 1) window.requestAnimationFrame(loop);
  }, 0);
}
