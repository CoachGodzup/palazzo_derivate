/**
 * La sabbia della clessidra, in tempo reale.
 *
 * Uno shader WebGL disegna a ogni fotogramma i granelli di sabbia della
 * clessidra della Camera del Tempo (Sand Clock di sonild): la sabbia scivola
 * verso il collo seguendo un imbuto, un filo di granelli cade e rimbalza sul
 * cumulo, e sul pendio scorre uno strato di sabbia che frana. Ispirato al
 * comportamento di Dusty (granelli veri che si ammucchiano), ma senza fisica:
 * è tutto una formula, quindi non ripete mai lo stesso disegno.
 *
 * La clessidra non si svuota mai: i livelli sono costanti e a muoversi sono solo
 * i granelli, quindi la sabbia può cadere all'infinito, per finta. I livelli
 * cambiano soltanto con le fasi della sala (vuota e ferma finché il vetro è
 * fumé, piena e in moto dalla fase 3), con una dissolvenza morbida.
 *
 * Il canvas copre la tavola dell'SVG (`SAND_BOX`, 930 × 1430) ed è ritagliato
 * dal profilo del vetro da chi lo inserisce (`clip-path`). Il colore è quello
 * CSS `color` del canvas, così le transizioni di `time.css` valgono anche qui.
 * Con `prefers-reduced-motion` si disegna un solo fotogramma, fermo. Se WebGL
 * non c'è, restano le sagome di riserva sotto il canvas (classe `sand-live`).
 */

/** Dimensioni della tavola dell'SVG, e origine nelle sue coordinate. */
export const SAND_BOX = { x: 990, y: 700, width: 930, height: 1430 };

const RES = 0.6;
const FPS = 30;
const CLASS = "fo-sand";

/** Livelli: quota della superficie della sabbia alta, vertice del cumulo, in unità della tavola. */
const STOPPED = { top: 770, apex: 940, flow: 0 };
const RUNNING = { top: 400, apex: 1010, flow: 1 };

const VERT = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;      // secondi di sabbia in moto (si ferma con il flusso)
uniform float uTop;       // quota della superficie nel bulbo alto
uniform float uApex;      // quota del vertice del cumulo
uniform float uFlow;      // 0 ferma, 1 in moto
uniform vec3 uSand;
uniform vec3 uInk;

const vec2 BOX = vec2(${SAND_BOX.width}.0, ${SAND_BOX.height}.0);
const float CX = 465.0;
const float NECK = 725.0;
const float SLOPE = 0.62;
const float STREAM = 6.0;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}

// Un granello: tono quantizzato in quattro livelli, un po' più chiaro al centro.
float grain(vec2 q, float cell) {
  vec2 c = floor(q / cell);
  vec2 f = fract(q / cell) - 0.5;
  float tone = floor(hash21(c) * 4.0) / 3.0;
  return 0.72 + 0.5 * tone + 0.1 * smoothstep(0.5, 0.1, length(f));
}

// Superficie della sabbia alta: un cratere a imbuto sopra il collo.
float topSurface(float x) {
  float dx = x - CX;
  float crater = 85.0 * exp(-sqrt(dx * dx + 400.0) / 130.0);
  float ripple = 4.0 * sin(dx * 0.05 - uTime * 1.6) * uFlow;
  return uTop + crater * uFlow + ripple + 3.0 * noise(vec2(dx * 0.06, uTime * 0.7));
}

// Superficie del cumulo: cono arrotondato, con onde che scivolano verso fuori.
float heapSurface(float x) {
  float dx = x - CX;
  float cone = uApex + SLOPE * (sqrt(dx * dx + 900.0) - 30.0);
  float slide = 5.0 * sin(abs(dx) * 0.07 - uTime * 2.4) * smoothstep(10.0, 90.0, abs(dx)) * uFlow;
  return cone + slide + 3.0 * noise(vec2(dx * 0.08, uTime * 0.8)) * uFlow;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes * BOX;
  float dx = p.x - CX;
  float apexY = heapSurface(CX);
  bool top = uTop < NECK - 30.0;
  bool flowing = uFlow > 0.02 && top;

  float tone = 0.0;     // 0 = niente sabbia
  float edge = 99.0;    // distanza dal bordo disegnato dallo shader, in unità

  // Bulbo alto: sabbia sotto la superficie, che scivola verso il collo.
  if (top && p.y <= NECK) {
    float surface = topSurface(p.x);
    float depth = p.y - surface;
    if (depth > -3.0) {
      vec2 d = p - vec2(CX, NECK - 20.0);
      float r = length(d);
      float th = atan(d.y, d.x);
      vec2 polar = vec2(r + uTime * 55.0, th * 230.0);
      vec2 streak = vec2(p.x, (p.y + uTime * 420.0) * 0.4);
      float g = mix(grain(streak, 6.0), grain(polar, 11.0), smoothstep(50.0, 120.0, r));
      tone = g * (0.88 + 0.24 * noise(polar * 0.03));
      float slope = 0.5 * abs(topSurface(p.x + 4.0) - topSurface(p.x - 4.0)) / 4.0;
      edge = (depth + 3.0) / sqrt(1.0 + slope * slope);
    }
  }

  // Il collo e il filo di granelli che cade fino al cumulo.
  if (flowing && p.y > NECK - 6.0 && p.y < apexY + 6.0) {
    float sway = 3.0 * sin(p.y * 0.02 - uTime * 3.0);
    float w = abs(dx - sway);
    float hw = STREAM * (0.75 + 0.25 * smoothstep(NECK, NECK + 120.0, p.y));
    if (w < hw + 3.0) {
      float g = grain(vec2(dx - sway, (p.y + uTime * 520.0) * 0.35), 6.0);
      if (w < hw) {
        tone = g;
        edge = hw - w;
      } else if (edge > 90.0) {
        tone = 1.0;
        edge = 0.0;
      }
    }
  }

  // Granelli sciolti che si staccano dal filo e saltano sul vertice.
  if (flowing && p.y > NECK) {
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float age = fract(uTime * 1.2 + fi / 6.0);
      float seed = floor(uTime * 1.2 + fi / 6.0) + fi * 7.1;
      float h1 = hash21(vec2(seed, fi)) - 0.5;
      float h2 = hash21(vec2(fi, seed + 3.0));
      vec2 q = vec2(CX + h1 * 140.0 * age, apexY - (110.0 + h2 * 70.0) * age + 380.0 * age * age * 0.5 * h2);
      float falling = fract(uTime * 0.9 + fi * 0.17);
      vec2 f = vec2(CX + h1 * 22.0 * falling, mix(NECK + 60.0, apexY, falling * falling));
      if (length(p - q) < 3.8 || length(p - f) < 3.4) {
        tone = 1.05;
        edge = 6.0;
      }
    }
  }

  // Bulbo basso: il cumulo, con uno strato di sabbia che scivola sul pendio.
  if (p.y > NECK + 30.0) {
    float surface = heapSurface(p.x);
    float depth = p.y - surface;
    if (depth > -3.0) {
      float sgn = dx < 0.0 ? -1.0 : 1.0;
      float g;
      if (depth < 26.0 && uFlow > 0.02) {
        g = grain(p - uTime * 60.0 * vec2(sgn, SLOPE), 9.0);
      } else {
        g = grain(p, 13.0) * 0.86;
      }
      tone = g * (0.9 + 0.2 * noise(p * 0.02)) * (1.0 - 0.18 * smoothstep(0.0, 260.0, depth));
      float slope = SLOPE;
      edge = (depth + 3.0) / sqrt(1.0 + slope * slope);
    }
  }

  if (tone <= 0.0) {
    gl_FragColor = vec4(0.0);
    return;
  }
  vec3 col = uSand * tone;
  if (edge < 9.0) col *= 1.0 + 0.22 * smoothstep(9.0, 3.0, edge);
  if (edge < 3.0 + 3.5) col = mix(col, uInk, smoothstep(6.5, 3.5, edge));
  gl_FragColor = vec4(col, 1.0);
}
`;

interface Renderer {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  uRes: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uTop: WebGLUniformLocation | null;
  uApex: WebGLUniformLocation | null;
  uFlow: WebGLUniformLocation | null;
  uSand: WebGLUniformLocation | null;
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
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;
  const compile = (type: number, source: string): WebGLShader | null => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    console.error("sand shader:", gl.getShaderInfoLog(shader));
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
  const at = (name: string): WebGLUniformLocation | null => gl.getUniformLocation(program, name);
  return {
    gl,
    canvas,
    uRes: at("uRes"),
    uTime: at("uTime"),
    uTop: at("uTop"),
    uApex: at("uApex"),
    uFlow: at("uFlow"),
    uSand: at("uSand"),
    uInk: at("uInk"),
  };
}

/** Da `rgb(r, g, b)` (o `rgba(...)`) ai tre canali normalizzati. */
function parseColor(css: string): [number, number, number] {
  const m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(css);
  if (!m) return [0.94, 0.77, 0.42];
  return [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255];
}

const INK: [number, number, number] = [0x3a / 255, 0x24 / 255, 0x18 / 255];

/**
 * Il canvas della sabbia, in un `<foreignObject>` grande come la tavola
 * (`SAND_BOX`). `clip` è l'id di un `<clipPath>` con il profilo interno del vetro.
 */
export function sandSurface(clip: string): string {
  startSand();
  const { x, y, width, height } = SAND_BOX;
  return (
    `<foreignObject x="${x}" y="${y}" width="${width}" height="${height}" clip-path="url(#${clip})">` +
    `<canvas xmlns="http://www.w3.org/1999/xhtml" class="${CLASS}" ` +
    `width="${Math.round(width * RES)}" height="${Math.round(height * RES)}" ` +
    `style="display:block;width:100%;height:100%;pointer-events:none"></canvas></foreignObject>`
  );
}

let started = false;

/** Accende il ciclo: va chiamata una volta; le chiamate successive non fanno nulla. */
export function startSand(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  window.setTimeout(() => {
    const renderer = createRenderer();
    if (!renderer) return;
    document.documentElement.classList.add("sand-live");
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const surfaces = document.getElementsByClassName(CLASS) as HTMLCollectionOf<HTMLCanvasElement>;
    const level = { ...STOPPED };
    let clock = 3;
    let last = performance.now();
    let lastDrawn = "";
    const tick = (now: number): void => {
      window.requestAnimationFrame(tick);
      if (now - last < 1000 / FPS) return;
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      const stage = document.getElementById("room-stage");
      const phase = Number(stage?.dataset.phase ?? 0);
      const running = phase >= 3 || (stage?.classList.contains("is-complete") ?? false);
      const goal = running ? RUNNING : STOPPED;
      // Dissolvenza morbida verso i livelli della fase (subito, a movimento ridotto).
      const k = reduced ? 1 : 1 - Math.exp(-dt / 1.1);
      level.top += (goal.top - level.top) * k;
      level.apex += (goal.apex - level.apex) * k;
      level.flow += (goal.flow - level.flow) * (reduced ? 1 : 1 - Math.exp(-dt / 0.6));
      if (!reduced) clock += dt * level.flow;
      for (const surface of Array.from(surfaces)) {
        if (surface.getClientRects().length === 0) continue;
        const box = surface.getBoundingClientRect();
        if (
          box.bottom < 0 ||
          box.top > window.innerHeight ||
          box.right < 0 ||
          box.left > window.innerWidth
        )
          continue;
        const sand = parseColor(getComputedStyle(surface).color);
        // Sabbia ferma (sala corrotta o movimento ridotto): il fotogramma sarebbe identico.
        const key = `${level.top.toFixed(1)}|${level.apex.toFixed(1)}|${clock.toFixed(3)}|${sand.join(",")}`;
        if (key === lastDrawn) continue;
        lastDrawn = key;
        paint(renderer, surface, clock, level, sand);
      }
    };
    window.requestAnimationFrame(tick);
  }, 0);
}

function paint(
  r: Renderer,
  target: HTMLCanvasElement,
  time: number,
  level: { top: number; apex: number; flow: number },
  sand: [number, number, number],
): void {
  const w = target.width;
  const h = target.height;
  if (r.canvas.width < w || r.canvas.height < h) {
    r.canvas.width = Math.max(r.canvas.width, w);
    r.canvas.height = Math.max(r.canvas.height, h);
  }
  const { gl } = r;
  gl.viewport(0, 0, w, h);
  gl.uniform2f(r.uRes, w, h);
  gl.uniform1f(r.uTime, time);
  gl.uniform1f(r.uTop, level.top);
  gl.uniform1f(r.uApex, level.apex);
  gl.uniform1f(r.uFlow, level.flow);
  gl.uniform3f(r.uSand, ...sand);
  gl.uniform3f(r.uInk, ...INK);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const ctx = target.getContext("2d");
  ctx?.clearRect(0, 0, w, h);
  ctx?.drawImage(r.canvas, 0, r.canvas.height - h, w, h, 0, 0, w, h);
}
