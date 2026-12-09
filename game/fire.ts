/**
 * Fiamme procedurali in tempo reale.
 *
 * Porting WebGL dello shader «HYPER VFX Fire» di GonchoMaster Industries
 * (MIT): un rumore frattale che sale, sagomato a goccia, diviso in fasce di
 * calore. Nessuna texture e nessun fotogramma preparato: ogni pixel si ricalcola
 * da una formula, quindi la fiamma non ripete mai lo stesso disegno.
 *
 * Rispetto all'originale, pensato per un quad 3D, qui il fuoco sta in un
 * `<foreignObject>` dentro l'SVG della scena e ha due adattamenti:
 *
 * - le fasce di calore sono nette, con il tempo campionato a `fps` bassi, per
 *   stare nello stile cartoon/anime della sala;
 * - il contorno d'inchiostro (`#3a2418`) è disegnato dallo shader stesso, come
 *   negli altri oggetti del bazar.
 *
 * Un solo contesto WebGL fuori schermo serve tutte le fiamme: per ognuna
 * disegna e copia il risultato sul suo `<canvas>`. Le fiamme nascoste (sala
 * spenta, altro layout) si saltano. Con `prefers-reduced-motion` ogni fiamma si
 * disegna una volta sola, ferma. Se WebGL non c'è, restano le immagini di
 * riserva sotto il canvas (vedi `bazaar.css`).
 */

/** Pixel del canvas per unità di scena. */
const RES = 1.6;
const FPS = 30;
/** Istante del fotogramma fermo, in secondi. */
const STILL_TIME = 3;
/** Classe dei canvas delle fiamme. */
const CLASS = "fo-fire";

const VERT = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;        // pixel dell'area
uniform float uTime;
uniform float uSeed;
uniform float uSpeed;
uniform float uWidth;     // semilarghezza della fiamma, in frazione della larghezza
uniform float uTurb;
uniform float uEdge;      // morbidezza del bordo
uniform float uOutline;   // spessore del contorno d'inchiostro
uniform float uEnergy;
uniform float uFps;       // fotogrammi al secondo della fiamma: bassi = anime
uniform float uAmount;    // grandezza e opacità della fiamma (0 spenta, 1 piena)
uniform float uTop;       // altezza della punta: sotto 1 la fiamma si accorcia
uniform float uFade;      // 1 accesa, 0 spenta: raffredda e si assottiglia
uniform vec3 uPrimary;    // colore caldo, all'interno
uniform vec3 uSecondary;  // colore freddo, all'esterno
uniform vec3 uInk;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Rumore di valore con dissolvenza quintica: niente reticolo visibile.
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Quattro ottave, ruotate fra loro per nascondere il reticolo.
float fbm(vec2 p) {
  const mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v / 0.9375;
}

// Fasce nette: bordo freddo, corpo caldo, nucleo quasi bianco.
vec3 heat_ramp(float heat) {
  vec3 hot = mix(uPrimary, vec3(1.0), 0.12);
  vec3 c = mix(uSecondary * 0.78, uSecondary, smoothstep(0.0, 0.20, heat));
  c = mix(c, uPrimary, smoothstep(0.30, 0.40, heat));
  c = mix(c, hot, smoothstep(0.86, 0.94, heat));
  return c;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  // La goccia cresce dal basso: h = 0 alla base, 1 in punta.
  float h = uv.y;
  float t = floor(uTime * uFps) / max(uFps, 1.0) * uSpeed + uSeed * 11.0;
  float n = fbm(vec2(uv.x * 2.6 + uSeed * 7.0, h * 1.9 - t));
  float n2 = fbm(vec2(uv.x * 5.2 - uSeed * 3.0, h * 3.8 - t * 1.45));
  float sway = (noise(vec2(h * 1.3 - t * 0.5, uSeed * 5.0)) - 0.5) * 0.30 * uTurb;
  float lean = (fract(uSeed * 0.618) - 0.5) * 0.24;
  float x = uv.x - 0.5 - lean * h * h - sway * h + (n - 0.5) * 0.42 * uTurb * h;

  // Profilo a goccia: base tonda, corpo quasi diritto, punta affilata.
  float taper = pow(clamp(1.0 - h, 0.0, 1.0), 0.35);
  float tip = 1.0 - smoothstep(0.78, 1.0, h);
  float profile = uWidth * uAmount * smoothstep(0.0, 0.10, h) * (0.55 * taper + 0.45 * tip);
  float s = 1.0 - abs(x) / max(profile, 0.0005);
  float f = s - (n2 - 0.5) * (0.6 + 0.7 * h) * uTurb - h * 0.2
          - (1.0 - smoothstep(0.0, 0.08, h)) * 0.12;
  f *= 1.0 - smoothstep(0.86 * uTop, uTop, h);
  f -= (1.0 - uTop) * 1.15 * n2;

  float dying = 1.0 - clamp(uFade, 0.0, 1.0);
  f -= dying * (0.25 + 0.55 * n2) * (0.6 + 0.8 * h);

  float a_in = smoothstep(0.0, uEdge, f);
  float a_out = smoothstep(0.0, uEdge, f + uOutline);
  float heat = smoothstep(0.05, 0.90, f) * (1.0 - h * 0.55) * (1.0 - 0.6 * dying);

  vec3 col = mix(uInk, heat_ramp(heat) * uEnergy, a_in);
  // Il bordo superiore del canvas non deve disegnare una linea d'inchiostro.
  float top_fade = 1.0 - smoothstep(0.94, 1.0, h);
  float alpha = clamp(a_out * min(uAmount * 3.0, 1.0) * uFade * top_fade, 0.0, 1.0);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

interface Renderer {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  uRes: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uSeed: WebGLUniformLocation | null;
  uSpeed: WebGLUniformLocation | null;
  uWidth: WebGLUniformLocation | null;
  uTurb: WebGLUniformLocation | null;
  uEdge: WebGLUniformLocation | null;
  uOutline: WebGLUniformLocation | null;
  uEnergy: WebGLUniformLocation | null;
  uFps: WebGLUniformLocation | null;
  uAmount: WebGLUniformLocation | null;
  uTop: WebGLUniformLocation | null;
  uFade: WebGLUniformLocation | null;
  uPrimary: WebGLUniformLocation | null;
  uSecondary: WebGLUniformLocation | null;
  uInk: WebGLUniformLocation | null;
}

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
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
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
  const at = (name: string): WebGLUniformLocation | null => gl.getUniformLocation(program, name);
  return {
    gl,
    canvas,
    uRes: at("uRes"),
    uTime: at("uTime"),
    uSeed: at("uSeed"),
    uSpeed: at("uSpeed"),
    uWidth: at("uWidth"),
    uTurb: at("uTurb"),
    uEdge: at("uEdge"),
    uOutline: at("uOutline"),
    uEnergy: at("uEnergy"),
    uFps: at("uFps"),
    uAmount: at("uAmount"),
    uTop: at("uTop"),
    uFade: at("uFade"),
    uPrimary: at("uPrimary"),
    uSecondary: at("uSecondary"),
    uInk: at("uInk"),
  };
}

/** Da `#rrggbb` ai tre canali normalizzati; nero se il colore non è valido. */
function rgb(hex: string): [number, number, number] {
  const match = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!match) return [0, 0, 0];
  return [
    Number.parseInt(match[1] ?? "0", 16) / 255,
    Number.parseInt(match[2] ?? "0", 16) / 255,
    Number.parseInt(match[3] ?? "0", 16) / 255,
  ];
}

const INK = rgb("#3a2418");

/** Disegna una fiamma: shader sul contesto condiviso, poi copia sul suo canvas. */
function paint(r: Renderer, target: HTMLCanvasElement, time: number): void {
  const w = target.width;
  const h = target.height;
  if (r.canvas.width < w || r.canvas.height < h) {
    r.canvas.width = Math.max(r.canvas.width, w);
    r.canvas.height = Math.max(r.canvas.height, h);
  }
  const { gl } = r;
  const primary = rgb(target.dataset.primary ?? "");
  const secondary = rgb(target.dataset.secondary ?? "");
  gl.viewport(0, 0, w, h);
  gl.uniform2f(r.uRes, w, h);
  gl.uniform1f(r.uTime, time);
  gl.uniform1f(r.uSeed, Number(target.dataset.seed));
  gl.uniform1f(r.uSpeed, Number(target.dataset.speed));
  gl.uniform1f(r.uWidth, Number(target.dataset.width));
  gl.uniform1f(r.uTurb, Number(target.dataset.turb));
  gl.uniform1f(r.uEdge, Number(target.dataset.edge));
  gl.uniform1f(r.uOutline, Number(target.dataset.outline));
  gl.uniform1f(r.uEnergy, Number(target.dataset.energy));
  gl.uniform1f(r.uFps, Number(target.dataset.fps));
  gl.uniform1f(r.uAmount, Number(target.dataset.amount));
  gl.uniform1f(r.uTop, Number(target.dataset.top));
  gl.uniform1f(r.uFade, Number(target.dataset.fade));
  gl.uniform3f(r.uPrimary, ...primary);
  gl.uniform3f(r.uSecondary, ...secondary);
  gl.uniform3f(r.uInk, ...INK);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const ctx = target.getContext("2d");
  // Il viewport parte in basso a sinistra: la nostra area è nell'angolo in basso.
  ctx?.clearRect(0, 0, w, h);
  ctx?.drawImage(r.canvas, 0, r.canvas.height - h, w, h, 0, 0, w, h);
}

let seedCounter = 0;

export interface FlameOptions {
  /** Colore caldo all'interno e colore freddo all'esterno. */
  primary: string;
  secondary: string;
  /** `seed` diverso fa sembrare diverse due fiamme vicine. */
  seed?: number;
  /** Velocità di risalita (predefinito 1). */
  speed?: number;
  /** Semilarghezza della fiamma, in frazione della larghezza del canvas (predefinito 0,36). */
  width?: number;
  /** Quanto è mossa la fiamma (predefinito 1). */
  turbulence?: number;
  /** Morbidezza del bordo: 0,04 netto, 0,3 morbido (predefinito 0,06). */
  edge?: number;
  /** Spessore del contorno d'inchiostro (predefinito 0,035; 0 per toglierlo). */
  outline?: number;
  /** Luminosità (predefinito 1). */
  energy?: number;
  /** Fotogrammi al secondo della fiamma (predefinito 12, come l'animazione 2D). */
  fps?: number;
  /** Grandezza e opacità della fiamma: 0 spenta, 1 piena (predefinito 1). */
  amount?: number;
  /** Altezza della punta: sotto 1 la fiamma si accorcia (predefinito 1). */
  top?: number;
  /** 1 accesa, 0 spenta: raffredda e si assottiglia (predefinito 1). */
  fade?: number;
  /** Pixel per unità di scena (predefinito `RES`). */
  res?: number;
}

/**
 * Una fiamma di `width` × `height` unità di scena: un `<foreignObject>` con il
 * suo canvas, da mettere in un `<svg>` con la punta verso l'alto e la base in
 * basso. L'animazione parte da sola (una volta sola per tutte le fiamme).
 */
export function fireSurface(width: number, height: number, options: FlameOptions): string {
  startFire();
  const {
    primary,
    secondary,
    seed: fixedSeed,
    speed = 1,
    width: profile = 0.36,
    turbulence = 1,
    edge = 0.06,
    outline = 0.035,
    energy = 1.0,
    fps = 12,
    amount = 1.0,
    top = 1.0,
    fade = 1.0,
    res = RES,
  } = options;
  const seed = fixedSeed ?? (seedCounter++ * 0.43) % 5;
  const pw = Math.max(1, Math.round(width * res));
  const ph = Math.max(1, Math.round(height * res));
  return (
    `<foreignObject width="${width}" height="${height}">` +
    `<canvas xmlns="http://www.w3.org/1999/xhtml" class="${CLASS}" width="${pw}" height="${ph}" ` +
    `data-w="${width}" data-h="${height}" data-seed="${seed.toFixed(2)}" data-speed="${speed}" ` +
    `data-width="${profile}" data-turb="${turbulence}" data-edge="${edge}" data-outline="${outline}" ` +
    `data-energy="${energy}" data-fps="${fps}" data-amount="${amount}" data-top="${top}" data-fade="${fade}" ` +
    `data-primary="${primary}" data-secondary="${secondary}" ` +
    `style="display:block;width:100%;height:100%;pointer-events:none"></canvas></foreignObject>`
  );
}

const DATA_KEYS: Record<string, string> = {
  seed: "seed",
  speed: "speed",
  width: "width",
  turbulence: "turb",
  edge: "edge",
  outline: "outline",
  energy: "energy",
  fps: "fps",
  amount: "amount",
  top: "top",
  fade: "fade",
  primary: "primary",
  secondary: "secondary",
};

/**
 * Cambia i parametri delle fiamme già disegnate, anche mentre bruciano: lo
 * shader li rilegge a ogni fotogramma. `root` limita la scelta (un elemento o un
 * selettore, ad es. `.bz-flame`); senza, vale per tutte le fiamme.
 */
export function setFlame(
  params: Partial<FlameOptions>,
  root: ParentNode | string = document,
): void {
  const scope = typeof root === "string" ? document.querySelector(root) : root;
  if (!scope) return;
  for (const canvas of Array.from(scope.querySelectorAll<HTMLCanvasElement>(`.${CLASS}`))) {
    for (const [key, value] of Object.entries(params)) {
      const name = DATA_KEYS[key];
      if (name && value !== undefined) canvas.dataset[name] = String(value);
    }
  }
}

if (typeof window !== "undefined") {
  // Per provare i valori dalla console: `fire.set({ energy: 1.4, turbulence: 1 }, ".bz-flame")`.
  (window as unknown as { fire: { set: typeof setFlame } }).fire = { set: setFlame };
}

let started = false;

/** Accende il ciclo: va chiamata una volta; le chiamate successive non fanno nulla. */
export function startFire(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  // Dopo il primo disegno della scena: il contesto WebGL non deve ritardarla.
  window.setTimeout(() => {
    const renderer = createRenderer();
    if (!renderer) return;
    // Le immagini di riserva servono solo a chi non ha WebGL.
    document.documentElement.classList.add("fire-live");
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
        // Con `prefers-reduced-motion` (o a sala spenta, se la fiamma è nello
        // sfondo) un solo fotogramma, fermo.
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
