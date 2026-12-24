/**
 * Il motore delle superfici in tempo reale: acqua (`water.ts`), vapore
 * (`steam.ts`) e sabbia (`sand.ts`). Ogni effetto porta il suo fragment shader
 * e i valori delle uniform; il resto sta qui.
 *
 * Un contesto WebGL fuori schermo per effetto serve tutte le sue superfici: per
 * ognuna disegna e copia il risultato sul suo `<canvas>` (dentro un
 * `<foreignObject>`). Un solo ciclo muove tutti gli effetti e non disegna:
 *
 * - le superfici nascoste (altro layout, scena spenta) o fuori dallo schermo,
 *   e di quelle a metà la parte fuori (`Part`): sul telefono in verticale la
 *   scena è più larga dello schermo;
 * - i fotogrammi uguali a quello già sul canvas (`key`);
 * - le superfici gemelle (stesse misure e stessi `data-*`): si calcola la prima
 *   e si copia sulle altre;
 * - gli effetti periodici (`loop`) dopo il primo giro: lo shader li calcola una
 *   volta, poi si ripassano i fotogrammi registrati;
 * - niente del tutto finché una finestra (enigma, mappa, libro, duello) sta
 *   sopra la sala.
 *
 * Sugli schermi touch (telefoni, tablet) il ciclo va a 15 disegni al secondo invece di 30: conta la
 * batteria, e un disegno ogni quattro fotogrammi resta allineato ai 60 Hz.
 */

/** Disegni al secondo, al massimo: 15 sugli schermi touch, 30 altrove. */
let FPS = 30;
/**
 * Anticipo sull'attesa fra due passi, in ms: il fotogramma chiesto cade sul
 * refresh successivo, e senza margine a 60 Hz il ciclo ne salterebbe a volte uno.
 */
const SLACK = 4;

/**
 * Sotto circa 128 × 129 pixel Chrome tiene il canvas 2D in memoria CPU: copiarci
 * il disegno WebGL può obbligare a rileggerlo dalla GPU. Meglio restare sopra.
 */
const MIN_PIXELS = 17000;

/**
 * Finestre sopra la sala: libro e duello la coprono, le altre la scuriscono. In
 * entrambi i casi la sala si ferma (le animazioni CSS le ferma `scene.css`).
 */
const COVERS = ".book[open]:not(.is-leaving), .duel[open], .modal[open]";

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
function visiblePart(
  target: HTMLCanvasElement,
  { boundingClientRect: box, intersectionRect: seen }: IntersectionObserverEntry,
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

type Tick = (now: number, dt: number, covered: boolean) => void;

const ticks: Tick[] = [];
let last = 0;

/**
 * Un passo del ciclo, poi il prossimo fra 1/FPS. Fra un passo e l'altro la pagina
 * non chiede fotogrammi: ognuno costringe il browser a rifare stili, disegno e
 * livelli di tutte le animazioni CSS della sala, che altrimenti girano da sole
 * sul compositore. Chiederlo a ogni refresh (60 o 120 Hz) per disegnare 15 volte
 * al secondo raddoppiava il lavoro delle Fontane (24 dicembre 2026).
 */
function loop(now: number): void {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  const covered = document.querySelector(COVERS) !== null;
  for (const tick of ticks) tick(now, dt, covered);
  const wait = 1000 / FPS - SLACK - (performance.now() - now);
  window.setTimeout(() => window.requestAnimationFrame(loop), Math.max(0, wait));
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
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (window.matchMedia("(pointer: coarse)").matches) FPS = 15;
    const surfaces = document.getElementsByClassName(className);
    const drawn = new WeakMap<Element, string>();
    const signatures = new WeakMap<Element, string>();
    // Le superfici visibili, e quanto, le dice il browser: misurarle a ogni passo
    // costa un layout. Le soglie fitte aggiornano la parte visibile (`visiblePart`)
    // quando la scena si inquadra di nuovo (rotazione, finestra più larga).
    const visible = new WeakSet<Element>();
    const parts = new WeakMap<Element, Part>();
    const straight = new WeakMap<Element, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const target = entry.target as HTMLCanvasElement;
          if (entry.isIntersecting) visible.add(target);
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
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    const films = new Map<string, Film>();
    const start = performance.now();
    // Il passo corrente: i film avanzano di un fotogramma per volta, senza salti.
    let step = 0;
    /** Un giro registrato (`loop`): registra il fotogramma la prima volta, poi lo copia. */
    const playFilm = (surface: HTMLCanvasElement, sign: string, loopTime: number): void => {
      const frames = Math.round(loopTime * FPS);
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
    ticks.push((now, dt, covered) => {
      if (surfaces.length === 0) return;
      effect.step?.(dt, reduced);
      if (covered) return;
      step += 1;
      const time = (now - start) / 1000;
      const complete =
        document.getElementById("room-stage")?.classList.contains("is-complete") ?? false;
      const painted = new Map<string, HTMLCanvasElement>();
      for (const surface of Array.from(surfaces) as HTMLCanvasElement[]) {
        let sign = signatures.get(surface);
        if (sign === undefined) {
          sign = signature(surface);
          signatures.set(surface, sign);
          observer.observe(surface);
        }
        if (!visible.has(surface)) continue;
        // Immobile con `prefers-reduced-motion` e, nello sfondo, finché la sala è spenta.
        const still = reduced || (!complete && surface.closest(".layer-background") !== null);
        const loopTime = still ? undefined : effect.loop?.(surface);
        if (loopTime !== undefined) {
          playFilm(surface, sign, loopTime);
          continue;
        }
        // I fotogrammi fermi si disegnano interi: non si ridisegnano più.
        const part = still ? undefined : parts.get(surface);
        const key = `${effect.key(surface, time, still)}|${part ? `${part.x},${part.y},${part.w},${part.h}` : "tutta"}`;
        if (drawn.get(surface) === key) continue;
        const twin = painted.get(`${sign}|${key}`);
        if (twin) copy(twin, surface);
        else {
          paint(renderer, surface, effect.uniforms(surface, time, still), part);
          painted.set(`${sign}|${key}`, surface);
        }
        drawn.set(surface, key);
      }
    });
    if (ticks.length === 1) window.requestAnimationFrame(loop);
  }, 0);
}
