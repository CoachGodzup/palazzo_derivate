/**
 * Vapore procedurale in tempo reale, per l'Hammam.
 *
 * Nessuna texture e nessun fotogramma preparato: ad ogni fotogramma un piccolo
 * fragment shader (WebGL) ricalcola il vapore da una formula. La tecnica è un
 * rumore frattale (fbm) con domain warping: il rumore viene piegato da un
 * secondo rumore e sale piano, così le volute si arrotolano e non ripetono mai
 * lo stesso disegno. È un'idea classica (Inigo Quilez, «warping»); il codice è
 * scritto da noi. Non è una simulazione di fluidi: per una sala termale basta
 * una foschia che sale e ristagna, e costa una sola passata di shader.
 *
 * Stile del gioco: il vapore ha fasce piatte (ombra, corpo, nucleo chiaro) con
 * il tempo campionato a pochi fps, senza bagliori morbidi, e un'opacità bassa
 * perché i fasci di luce della volta restino leggibili.
 *
 * Due forme (`shape`):
 *
 * - `plume`: un pennacchio che sale dal basso e si allarga (vasca, bocca di
 *   una condotta, porta della camera calda);
 * - `haze`: una foschia più fitta in basso, che ristagna sul pavimento e si
 *   dirada verso l'alto, per tutta la larghezza.
 *
 * Un solo contesto WebGL fuori schermo serve tutte le superfici: per ognuna
 * disegna e copia il risultato sul suo `<canvas>` (dentro un `<foreignObject>`,
 * vedi `steamSurface`). Le superfici nascoste si saltano. Con
 * `prefers-reduced-motion` ogni superficie si disegna una volta sola, ferma.
 * Senza WebGL restano le nuvolette di riserva sotto il canvas (la classe
 * `steam-live` sull'elemento radice dice che lo shader funziona).
 */

/** Pixel del canvas per unità di scena. */
const RES = 0.7;
const FPS = 30;
/** Istante del fotogramma fermo, in secondi. */
const STILL_TIME = 5;
/** Classe dei canvas del vapore. */
const CLASS = "fo-steam";

const VERT = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;      // pixel dell'area
uniform float uTime;
uniform float uSeed;
uniform float uSpeed;
uniform float uDensity; // 0 niente, 1 fitto
uniform float uMode;    // 0 pennacchio, 1 foschia
uniform float uFps;     // fotogrammi al secondo del vapore: bassi = anime
uniform vec3 uColor;    // colore del nucleo
uniform vec3 uShade;    // colore dell'ombra del vapore

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}

// Tre ottave, ruotate fra loro per nascondere il reticolo.
float fbm(vec2 p) {
  const mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v / 0.875;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float h = uv.y;   // 0 in basso, 1 in alto
  float t = floor(uTime * uFps) / max(uFps, 1.0) * uSpeed;
  float s = uSeed * 7.0;
  float aspect = uRes.x / uRes.y;

  // Dominio: il rumore sale (y diminuisce col tempo) e deriva piano di lato.
  vec2 p = vec2(uv.x * aspect * 2.2 + s, h * 2.0 - t * 0.35);
  if (uMode > 0.5) p = vec2(uv.x * aspect * 1.1 + s + t * 0.05, h * 1.6 - t * 0.12);
  // Warping: il primo rumore piega il secondo.
  vec2 q = vec2(fbm(p + vec2(0.0, t * 0.10)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.06, 0.0)));
  float n = fbm(p + 1.9 * q);

  float env;
  if (uMode > 0.5) {
    // Foschia: più fitta in basso, si dirada in alto; sfuma ai lati.
    env = pow(clamp(1.0 - h, 0.0, 1.0), 1.4) * smoothstep(0.0, 0.16, h) * smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x);
  } else {
    // Pennacchio: stretto in basso, si allarga salendo, svanisce in cima.
    float half_ = mix(0.20, 0.52, pow(h, 0.7));
    float side = 1.0 - abs(uv.x - 0.5) / half_;
    env = clamp(side, 0.0, 1.0) * smoothstep(0.0, 0.10, h) * (1.0 - smoothstep(0.45, 1.0, h));
  }

  float f = n * (0.55 + 0.7 * uDensity) * env * 1.9 - 0.30;
  // Fasce piatte: ombra, corpo, nucleo chiaro.
  float body = smoothstep(0.00, 0.03, f);
  float mid = smoothstep(0.16, 0.19, f);
  float core = smoothstep(0.34, 0.37, f);
  vec3 col = mix(uShade, uColor, 0.55);
  col = mix(col, uColor, mid);
  col = mix(col, vec3(1.0), core * 0.55);
  float alpha = body * (0.26 + 0.20 * mid + 0.16 * core) * clamp(uDensity * 1.4, 0.0, 1.0);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

interface Renderer {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  u: Record<string, WebGLUniformLocation | null>;
}

const UNIFORMS = [
  "uRes",
  "uTime",
  "uSeed",
  "uSpeed",
  "uDensity",
  "uMode",
  "uFps",
  "uColor",
  "uShade",
] as const;

function createRenderer(): Renderer | null {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    // Il buffer resta leggibile finché lo copiamo sul canvas visibile.
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;
  const compile = (type: number, source: string): WebGLShader | null => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    console.warn("steam: shader non compilato", gl.getShaderInfoLog(shader));
    return null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  if (!vs || !fs) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const attribute = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  const u: Record<string, WebGLUniformLocation | null> = {};
  for (const name of UNIFORMS) u[name] = gl.getUniformLocation(program, name);
  return { gl, canvas, u };
}

/** Da `#rrggbb` ai tre canali normalizzati; bianco se il colore non è valido. */
export function rgb(hex: string): [number, number, number] {
  const match = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!match) return [1, 1, 1];
  return [
    Number.parseInt(match[1] ?? "ff", 16) / 255,
    Number.parseInt(match[2] ?? "ff", 16) / 255,
    Number.parseInt(match[3] ?? "ff", 16) / 255,
  ];
}

/** Disegna una superficie: shader sul contesto condiviso, poi copia sul suo canvas. */
function paint(r: Renderer, target: HTMLCanvasElement, time: number): void {
  const w = target.width;
  const h = target.height;
  if (r.canvas.width < w || r.canvas.height < h) {
    r.canvas.width = Math.max(r.canvas.width, w);
    r.canvas.height = Math.max(r.canvas.height, h);
  }
  const { gl, u } = r;
  const d = target.dataset;
  gl.viewport(0, 0, w, h);
  gl.uniform2f(u.uRes ?? null, w, h);
  gl.uniform1f(u.uTime ?? null, time);
  gl.uniform1f(u.uSeed ?? null, Number(d.seed));
  gl.uniform1f(u.uSpeed ?? null, Number(d.speed));
  gl.uniform1f(u.uDensity ?? null, Number(d.density));
  gl.uniform1f(u.uMode ?? null, d.shape === "haze" ? 1 : 0);
  gl.uniform1f(u.uFps ?? null, Number(d.fps));
  gl.uniform3f(u.uColor ?? null, ...rgb(d.color ?? ""));
  gl.uniform3f(u.uShade ?? null, ...rgb(d.shade ?? ""));
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const ctx = target.getContext("2d");
  // Il viewport parte in basso a sinistra: la nostra area è nell'angolo in basso.
  ctx?.clearRect(0, 0, w, h);
  ctx?.drawImage(r.canvas, 0, r.canvas.height - h, w, h, 0, 0, w, h);
}

let seedCounter = 0;

export interface SteamOptions {
  /** `plume` (predefinito) sale da un punto; `haze` ristagna in basso per tutta la larghezza. */
  shape?: "plume" | "haze";
  /** `seed` diverso fa sembrare diversi due vapori vicini. */
  seed?: number;
  /** Velocità di risalita (predefinito 1). */
  speed?: number;
  /** 0 niente, 1 fitto (predefinito 0,8). */
  density?: number;
  /** Colore del vapore e della sua ombra (predefinito avorio caldo). */
  color?: string;
  shade?: string;
  /** Fotogrammi al secondo (predefinito 15). */
  fps?: number;
  /** Pixel per unità di scena (predefinito `RES`). */
  res?: number;
}

/**
 * Una nuvola di vapore di `width` × `height` unità di scena: un
 * `<foreignObject>` con il suo canvas, da mettere in un `<svg>`. L'animazione
 * parte da sola (una volta sola per tutte le superfici).
 */
export function steamSurface(width: number, height: number, options: SteamOptions = {}): string {
  startSteam();
  const {
    shape = "plume",
    seed: fixedSeed,
    speed = 1,
    density = 0.8,
    color = "#fff6e2",
    shade = "#d9c4a0",
    fps = 15,
    res = RES,
  } = options;
  const seed = fixedSeed ?? (seedCounter++ * 0.41) % 5;
  const pw = Math.max(1, Math.round(width * res));
  const ph = Math.max(1, Math.round(height * res));
  return (
    `<foreignObject width="${width}" height="${height}">` +
    `<canvas xmlns="http://www.w3.org/1999/xhtml" class="${CLASS}" width="${pw}" height="${ph}" ` +
    `data-seed="${seed.toFixed(2)}" data-speed="${speed}" data-density="${density}" data-shape="${shape}" ` +
    `data-fps="${fps}" data-color="${color}" data-shade="${shade}" ` +
    `style="display:block;width:100%;height:100%;pointer-events:none"></canvas></foreignObject>`
  );
}

let started = false;

/** Accende il ciclo: va chiamata una volta; le chiamate successive non fanno nulla. */
export function startSteam(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  // Dopo il primo disegno della scena: il contesto WebGL non deve ritardarla.
  window.setTimeout(() => {
    const renderer = createRenderer();
    if (!renderer) return;
    // Le nuvolette di riserva servono solo a chi non ha WebGL.
    document.documentElement.classList.add("steam-live");
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const surfaces = document.getElementsByClassName(CLASS) as HTMLCollectionOf<HTMLCanvasElement>;
    const start = performance.now();
    let last = 0;
    const tick = (now: number): void => {
      window.requestAnimationFrame(tick);
      if (now - last < 1000 / FPS) return;
      last = now;
      const time = (now - start) / 1000;
      const stage = document.getElementById("room-stage");
      for (const surface of Array.from(surfaces)) {
        // Fermo con `prefers-reduced-motion` e, nello sfondo, finché la sala è spenta.
        const still =
          reduced ||
          (surface.closest(".layer-background") !== null &&
            !(stage?.classList.contains("is-complete") ?? false));
        const mode = still ? "still" : "live";
        if (still && surface.dataset.drawn === mode) continue;
        // Nascosta (altro layout, meccanismo spento): niente da disegnare.
        if (surface.getClientRects().length === 0) continue;
        const box = surface.getBoundingClientRect();
        if (
          box.bottom < 0 ||
          box.top > window.innerHeight ||
          box.right < 0 ||
          box.left > window.innerWidth
        )
          continue;
        paint(renderer, surface, still ? STILL_TIME : time);
        surface.dataset.drawn = mode;
      }
    };
    window.requestAnimationFrame(tick);
  }, 0);
}
