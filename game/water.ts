/**
 * L'acqua a doppia mappa di Voronoi, calcolata in tempo reale.
 *
 * Nessun fotogramma preparato e nessun loop: ad ogni fotogramma un piccolo
 * fragment shader (WebGL) ricalcola l'acqua da una formula, col tempo che scorre
 * senza mai ricominciare. L'idea viene da cbunt/unity-voronoi-water (MIT-0): due
 * mappe di Voronoi sovrapposte, a scala e direzione di flusso diverse. Il
 * valore delle celle dà le fasce di colore piatte, i bordi (F2 − F1) delle due
 * mappe danno le creste: dove i bordi dei due strati si incrociano nasce la
 * rete di luce tipica dell'acqua.
 *
 * Prospettiva: il piano dell'acqua si vede di sbieco. Per ogni pixel si risale
 * al punto del piano (più lontano in alto): le celle in alto sono più piccole e
 * strette, quelle in basso più grandi, e tutto è schiacciato in verticale.
 *
 * Un solo contesto WebGL fuori schermo serve tutte le superfici d'acqua: per
 * ognuna disegna e copia il risultato sul suo `<canvas>` (dentro un
 * `<foreignObject>`, vedi `waterSurface`). Le superfici nascoste (altro
 * layout, scena spenta) si saltano. Con `prefers-reduced-motion` ogni
 * superficie si disegna una volta sola, ferma. Senza WebGL resta il colore piatto
 * di sotto.
 */

/** Pixel del canvas per unità di scena. */
const RES = 1.5;
const FPS = 30;
/** Schiacciamento verticale predefinito del piano d'acqua visto di sbieco. */
const SQUASH = 0.36;
/** Istante del fotogramma fermo, in secondi. */
const STILL_TIME = 4;
/** Classe dei canvas d'acqua. */
const CLASS = "fo-water";

const VERT = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;      // pixel dell'area
uniform vec2 uSize;     // dimensioni in unità di scena
uniform float uTime;
uniform float uSeed;
uniform float uSpeed;
uniform float uShift;   // vasca: spostamento in x, per tratti di un canale lungo che devono combaciare
uniform vec4 uG0;       // suolo: origine del canvas (x, y) in scena, centro di fuga x, scala k0
uniform vec3 uG1;       // suolo: quota y0 di k0, pendenza di k su y, profondità F
uniform float uCell;    // vasca: moltiplicatore della grandezza delle celle
uniform float uSquash;  // vasca: schiacciamento verticale (1 = visto di fronte)
uniform float uMode;    // 0 vasca (piano di sbieco), 1 cascata verso il basso, 2 cascata verso destra, 3 suolo, 4 zampillo
uniform vec4 uSprayA;   // zampillo: numero di gocce, apertura, salita, ricaduta
uniform vec4 uSprayB;   // secondo getto dello stesso zampillo (0 gocce = non c'è)
uniform vec4 uSprayT;   // periodo e raggio del primo getto, poi del secondo
uniform vec2 uSprayO;   // sorgente dello zampillo, dall'angolo in alto a sinistra
uniform vec3 uEdge;     // cascata: semilarghezza alla sorgente e alla foce (unità di scena), schiuma di labbro e base (0/1)

const float CELL = 62.0;   // lato di una cella al bordo vicino, in unità di scena
const float CELLG = 56.0;   // lato di una cella sul suolo, in unità di scena a scala 1

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}

// F1 e F2: distanze dai due punti più vicini; i punti girano piano sul posto.
vec2 voronoi(vec2 p, float t) {
  vec2 c = floor(p);
  vec2 f = fract(p);
  float f1 = 9.0;
  float f2 = 9.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 h = hash2(c + g);
      vec2 pt = g + 0.5 + 0.38 * sin(t + 6.2831 * h);
      float d = length(pt - f);
      if (d < f1) { f2 = f1; f1 = d; }
      else if (d < f2) { f2 = d; }
    }
  }
  return vec2(f1, f2);
}

float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x),
             mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y);
}

// Cascata, sul modello di Cyanilux (waterfall shader breakdown): bordi che
// ondeggiano, rumore che scorre lungo il flusso a fasce, schiuma sui lati, in
// cima e alla base, gradiente disturbato dal rumore. Le misure (ondulazione,
// schiuma, contorno) si scalano con la larghezza «across», così regge anche nei
// fili d'acqua stretti; «along» è la frazione di corsa lungo il flusso (0 alla
// sorgente), «x» la posizione di traverso, «len» la corsa in unità di scena.
vec4 waterfall(float along, float x, float t, float across, float len, float grad) {
  float sc = clamp(across / 60.0, 0.12, 1.0);
  float c = across * 0.5;
  float upu = (1.0 - along) * len;                      // distanza dalla foce
  float half_ = mix(uEdge.x, uEdge.y, along);
  float wob = (sin(upu * 0.046 + t * 1.3) * 2.2 + sin(upu * 0.12 - t * 1.9) * 0.8) * sc;
  float de = half_ - abs(x - c - wob);                  // distanza dal bordo, > 0 dentro
  float alpha = smoothstep(0.0, 1.2 * max(sc, 0.3), de);

  float n1 = vnoise(vec2(x / 17.0, along * len / 88.0 - t * 0.75) + uSeed);
  float n2 = vnoise(vec2(x / 8.0 + 3.0, along * len / 75.0 - t * 1.25) + uSeed * 2.0);

  float g = 0.14 + grad * 0.7 + (n1 - 0.5) * 0.45;
  vec3 deep = vec3(0.365, 0.706, 0.933);
  vec3 mid  = vec3(0.486, 0.796, 1.000);
  vec3 pale = vec3(0.608, 0.859, 1.000);
  vec3 crest = vec3(0.914, 0.929, 1.000);
  vec3 col = mix(pale, mid, smoothstep(0.30, 0.33, g));
  col = mix(col, deep, smoothstep(0.58, 0.61, g));
  col = mix(col, crest, smoothstep(0.70, 0.73, n2) * 0.9);

  // Schiuma: lati sempre; labbro in cima e base solo se richiesti (uEdge.z).
  float side = 1.0 - smoothstep(1.6 * sc, 3.0 * sc, de + (n2 - 0.5) * 2.0 * sc);
  float lip = (1.0 - smoothstep(0.0, 0.05, along)) * uEdge.z;
  float base = smoothstep(0.80, 0.97, along + (n1 - 0.5) * 0.14) * uEdge.z;
  col = mix(col, crest, clamp(max(side, max(lip, base)), 0.0, 1.0));
  // Contorno d'inchiostro, come gli altri oggetti della scena.
  col = mix(vec3(0.227, 0.141, 0.094), col, smoothstep(0.7 * sc, 1.2 * sc, de));
  return vec4(col * alpha, alpha);
}

// Zampillo: ogni goccia percorre una parabola calcolata dal suo numero, quindi
// non serve nessun elemento nella pagina. «p» è il punto rispetto alla sorgente
// (y verso il basso), «jet» = gocce, apertura, salita, ricaduta.
const int MAX_DROPS = 16;
vec4 spray(vec4 under, vec2 p, vec4 jet, float period, float radius, float t) {
  vec4 col = under;
  float px = uSize.x / uRes.x;                         // un pixel, in unità di scena
  for (int i = 0; i < MAX_DROPS; i++) {
    float n = float(i);
    if (n >= jet.x) break;
    float side = mod(n, 2.0) < 0.5 ? -1.0 : 1.0;
    float dx = side * jet.y * (0.35 + 0.65 * fract((n + 1.0) * 0.618));
    float rise = jet.z * (0.6 + 0.4 * fract((n + 1.0) * 0.414));
    float dur = period * (0.85 + 0.3 * fract((n + 1.0) * 0.731));
    float r = radius * (0.75 + 0.5 * fract((n + 1.0) * 0.277));
    float u = fract(t / dur + n / jet.x);
    // Sale rallentando fino al 38% della corsa, poi ricade accelerando.
    float up = 1.0 - u / 0.38;
    float down = (u - 0.38) / 0.62;
    float y = u < 0.38 ? -rise * (1.0 - up * up) : mix(-rise, jet.w, down * down);
    float d = length(p - vec2(dx * u, y));
    float a = (1.0 - smoothstep(r + 0.4 - px * 0.5, r + 0.4 + px * 0.5, d)) *
              smoothstep(0.0, 0.1, u) * (1.0 - smoothstep(0.88, 1.0, u));
    vec3 c = mix(vec3(0.659, 0.863, 1.0), vec3(0.290, 0.639, 0.878),
                 smoothstep(r - 0.4 - px * 0.5, r - 0.4 + px * 0.5, d));
    col = vec4(c * a, a) + col * (1.0 - a);
  }
  return col;
}

void main() {
  float v = 1.0 - gl_FragCoord.y / uRes.y;           // 0 in alto (lontano), 1 in basso
  float x = gl_FragCoord.x / uRes.x * uSize.x;
  float t = uTime * uSpeed;
  vec2 o = vec2(uSeed * 7.31, uSeed * 3.17);
  if (uMode > 3.5) {
    vec2 p = vec2(x, v * uSize.y) - uSprayO;
    vec4 first = spray(vec4(0.0), p, uSprayA, uSprayT.x, uSprayT.y, t);
    gl_FragColor = spray(first, p, uSprayB, uSprayT.z, uSprayT.w, t);
    return;
  }
  if (uMode > 0.5 && uMode < 2.5) {
    bool turn = uMode > 1.5;                           // 2: il flusso va verso destra
    float across = turn ? uSize.y : uSize.x;
    float len = turn ? uSize.x : uSize.y;
    float along = turn ? x / uSize.x : v;
    float xa = turn ? v * uSize.y : x;
    gl_FragColor = waterfall(along, xa, t, across, len, v);
    return;
  }
  vec2 a;
  vec2 b;
  float k;
  if (uMode > 2.5) {
    // Suolo: il piano è quello della scena, scala k(y) lineare verso chi guarda
    // (come la proiezione del disegno). Si risale alle coordinate sul suolo e
    // l'acqua scorre verso chi guarda.
    float sx = uG0.x + gl_FragCoord.x / uRes.x * uSize.x;
    float sy = uG0.y + v * uSize.y;
    float kc = uG0.w + (sy - uG1.x) * uG1.y;
    float xg = uG0.z + (sx - uG0.z) / kc;
    float u = xg / CELLG;
    // Le canalette laterali, più oblique, stirerebbero le celle lungo il loro verso: si accorciano.
    float slant = (xg - uG0.z) * uG1.y;
    float z = (uG1.z / kc) / (CELLG * sqrt(1.0 + slant * slant));
    k = clamp(kc, 0.55, 1.0);
    a = voronoi(vec2(u, z + t * 0.4) + o, t * 0.9);
    b = voronoi(vec2(u * 1.35 + 3.0, z * 1.35 + t * 0.55) + o * 1.3 + 11.0, t * 1.1 + 2.0);
  } else {
    // Prospettiva: in alto il piano è più compresso.
    k = mix(0.55, 1.0, v);
    float u = (x - uSize.x * 0.5 + uShift) / (CELL * uCell * k);
    float z = (v * uSize.y) / (CELL * uCell * uSquash * k);
    // Due mappe: scala e flusso diversi (la seconda va controcorrente).
    a = voronoi(vec2(u + t * 0.16, z + t * 0.03) + o, t * 0.9);
    b = voronoi(vec2(u * 1.35 - t * 0.11, z * 1.35 + t * 0.05) + o * 1.3 + 11.0, t * 1.1 + 2.0);
  }

  float near = (a.x + b.x) * 0.5;
  float edge = min(a.y - a.x, (b.y - b.x) * 1.15);

  vec3 deep = vec3(0.365, 0.706, 0.933);   // #5db4ee
  vec3 mid  = vec3(0.486, 0.796, 1.000);   // #7ccbff
  vec3 pale = vec3(0.608, 0.859, 1.000);   // #9bdbff
  vec3 crest = vec3(0.914, 0.929, 1.000);  // #e9edff

  vec3 col = mix(pale, mid, smoothstep(0.27, 0.30, near));
  col = mix(col, deep, smoothstep(0.43, 0.46, near));
  // Creste: più sottili in lontananza.
  float w = 0.06 * k;
  col = mix(col, crest, 1.0 - smoothstep(w, w + 0.025, edge));
  gl_FragColor = vec4(col, 1.0);
}
`;

interface Renderer {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  uRes: WebGLUniformLocation | null;
  uSize: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uSeed: WebGLUniformLocation | null;
  uSpeed: WebGLUniformLocation | null;
  uMode: WebGLUniformLocation | null;
  uEdge: WebGLUniformLocation | null;
  uShift: WebGLUniformLocation | null;
  uCell: WebGLUniformLocation | null;
  uSquash: WebGLUniformLocation | null;
  uG0: WebGLUniformLocation | null;
  uG1: WebGLUniformLocation | null;
  uSprayA: WebGLUniformLocation | null;
  uSprayB: WebGLUniformLocation | null;
  uSprayT: WebGLUniformLocation | null;
  uSprayO: WebGLUniformLocation | null;
}

function createRenderer(): Renderer | null {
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
    uSize: at("uSize"),
    uTime: at("uTime"),
    uSeed: at("uSeed"),
    uSpeed: at("uSpeed"),
    uMode: at("uMode"),
    uEdge: at("uEdge"),
    uShift: at("uShift"),
    uCell: at("uCell"),
    uSquash: at("uSquash"),
    uG0: at("uG0"),
    uG1: at("uG1"),
    uSprayA: at("uSprayA"),
    uSprayB: at("uSprayB"),
    uSprayT: at("uSprayT"),
    uSprayO: at("uSprayO"),
  };
}

/** Disegna una superficie: shader sul contesto condiviso, poi copia sul suo canvas. */
function paint(r: Renderer, target: HTMLCanvasElement, time: number): void {
  const w = target.width;
  const h = target.height;
  if (r.canvas.width < w || r.canvas.height < h) {
    r.canvas.width = Math.max(r.canvas.width, w);
    r.canvas.height = Math.max(r.canvas.height, h);
  }
  const { gl } = r;
  gl.viewport(0, 0, w, h);
  gl.uniform2f(r.uRes, w, h);
  gl.uniform2f(r.uSize, Number(target.dataset.w), Number(target.dataset.h));
  gl.uniform1f(r.uTime, time);
  gl.uniform1f(r.uSeed, Number(target.dataset.seed));
  gl.uniform1f(r.uSpeed, Number(target.dataset.speed));
  gl.uniform1f(r.uMode, Number(target.dataset.mode));
  const [edgeTop = 0, edgeBottom = 0, foam = 0] = (target.dataset.edge ?? "")
    .split(",")
    .map(Number);
  gl.uniform3f(r.uEdge, edgeTop, edgeBottom, foam);
  gl.uniform1f(r.uShift, Number(target.dataset.shift ?? 0));
  gl.uniform1f(r.uCell, Number(target.dataset.cell ?? 1));
  gl.uniform1f(r.uSquash, Number(target.dataset.squash ?? SQUASH));
  const [gx = 0, gy = 0, gcx = 0, gk0 = 1, gy0 = 0, gslope = 0, gdepth = 1] = (
    target.dataset.ground ?? ""
  )
    .split(",")
    .map(Number);
  gl.uniform4f(r.uG0, gx, gy, gcx, gk0);
  gl.uniform3f(r.uG1, gy0, gslope, gdepth);
  if (target.dataset.spray) {
    const n = target.dataset.spray.split(",").map(Number);
    gl.uniform4fv(r.uSprayA, n.slice(0, 4));
    gl.uniform4fv(r.uSprayB, n.slice(4, 8));
    gl.uniform4fv(r.uSprayT, n.slice(8, 12));
    gl.uniform2fv(r.uSprayO, n.slice(12, 14));
  }
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const ctx = target.getContext("2d");
  // Il viewport parte in basso a sinistra: la nostra area è nell'angolo in basso.
  ctx?.clearRect(0, 0, w, h);
  ctx?.drawImage(r.canvas, 0, r.canvas.height - h, w, h, 0, 0, w, h);
}

let seedCounter = 0;

/**
 * Il suolo di una scena in prospettiva: la scala in x vale `k0 + (y − y0)·slope`
 * attorno al centro di fuga `cx`; `x`, `y` sono l'angolo in alto a sinistra
 * della superficie in scena; `depth` regola quanto si schiaccia in verticale
 * (più è alto, più le celle sono basse).
 */
export interface GroundProjection {
  x: number;
  y: number;
  cx: number;
  k0: number;
  y0: number;
  slope: number;
  depth: number;
}

export interface WaterfallOptions {
  /** Semilarghezza alla sorgente e alla foce, in unità di scena. */
  top: number;
  bottom: number;
  /** Schiuma di labbro in cima e di base in fondo (predefinito sì). */
  foam?: boolean;
  /** Flusso verso destra invece che verso il basso (canali orizzontali). */
  turn?: boolean;
}

/**
 * Una superficie d'acqua di `width` × `height` unità di scena: un
 * `<foreignObject>` con il suo canvas, da mettere in un `<svg>` sopra un
 * rettangolo del colore piatto. Senza `fall` è l'acqua a Voronoi di una vasca
 * (`fast` per i canali: scorre più veloce); con `fall` è una cascata, verso il
 * basso o, con `turn`, verso destra.
 */
export function waterSurface(
  width: number,
  height: number,
  options: {
    fast?: boolean;
    fall?: WaterfallOptions;
    /** Pezzo di acqua orizzontale che deve combaciare con i vicini: spostamento in x. */
    shift?: number;
    /** Acqua sul suolo di una scena in prospettiva (vedi `GroundProjection`). */
    ground?: GroundProjection;
    seed?: number;
    /** Pixel per unità di scena (predefinito `RES`): meno per superfici molto grandi. */
    res?: number;
    /** Vasca: moltiplicatore della grandezza delle celle (predefinito 1). */
    cell?: number;
    /** Vasca: schiacciamento verticale; 1 per un canale visto di fronte (predefinito 0,36). */
    squash?: number;
  } = {},
): string {
  startWater();
  const {
    fast = false,
    fall,
    shift = 0,
    ground,
    seed: fixedSeed,
    res = RES,
    cell = 1,
    squash = SQUASH,
  } = options;
  const seed = fixedSeed ?? (seedCounter++ * 0.37) % 5;
  const pw = Math.max(1, Math.round(width * res));
  const ph = Math.max(1, Math.round(height * res));
  const mode = ground ? 3 : fall ? (fall.turn ? 2 : 1) : 0;
  const edge = fall ? `${fall.top},${fall.bottom},${fall.foam === false ? 0 : 1}` : "0,0,0";
  return (
    `<foreignObject width="${width}" height="${height}">` +
    `<canvas xmlns="http://www.w3.org/1999/xhtml" class="${CLASS}" width="${pw}" height="${ph}" ` +
    `data-w="${width}" data-h="${height}" data-seed="${seed.toFixed(2)}" data-speed="${fast ? 1.6 : 1}" data-mode="${mode}" data-edge="${edge}" data-shift="${shift}" data-cell="${cell}" data-squash="${squash}" ` +
    `data-ground="${ground ? [ground.x, ground.y, ground.cx, ground.k0, ground.y0, ground.slope, ground.depth].join(",") : ""}" ` +
    `style="display:block;width:100%;height:100%"></canvas></foreignObject>`
  );
}

/** Un getto di gocce: quante, quanto si aprono, salgono e ricadono (unità di scena). */
export interface SprayJet {
  /** Al massimo 16 (`MAX_DROPS` nello shader). */
  count: number;
  spread: number;
  rise: number;
  /** Quanto scendono sotto la sorgente (predefinito 0). */
  fall?: number;
  /** Durata media di un salto, in secondi (predefinito 1,6). */
  period?: number;
  /** Raggio medio di una goccia (predefinito 2). */
  r?: number;
}

/** Pixel per unità di scena degli zampilli: le gocce sono piccole. */
const SPRAY_RES = 2.5;

/**
 * Uno zampillo con la sorgente in (x, y): uno o due getti di gocce, in un solo
 * canvas. Senza WebGL non si vede; con `prefers-reduced-motion` lo nasconde il CSS.
 */
export function spraySurface(x: number, y: number, first: SprayJet, second?: SprayJet): string {
  startWater();
  const jets = second ? [first, second] : [first];
  const margin = Math.max(...jets.map((jet) => (jet.r ?? 2) * 1.25)) + 1;
  const left = Math.max(...jets.map((jet) => jet.spread)) + margin;
  const up = Math.max(...jets.map((jet) => jet.rise)) + margin;
  const width = 2 * left;
  const height = up + Math.max(...jets.map((jet) => jet.fall ?? 0)) + margin;
  const shape = (jet?: SprayJet): number[] =>
    jet ? [jet.count, jet.spread, jet.rise, jet.fall ?? 0] : [0, 0, 0, 0];
  const timing = (jet?: SprayJet): number[] => [jet?.period ?? 1.6, jet?.r ?? 2];
  const data = [...shape(first), ...shape(second), ...timing(first), ...timing(second), left, up];
  return (
    `<g class="fo-spray" transform="translate(${x - left} ${y - up})">` +
    `<foreignObject width="${width}" height="${height}">` +
    `<canvas xmlns="http://www.w3.org/1999/xhtml" class="${CLASS}" width="${Math.round(width * SPRAY_RES)}" height="${Math.round(height * SPRAY_RES)}" ` +
    `data-w="${width}" data-h="${height}" data-seed="0" data-speed="1" data-mode="4" data-spray="${data.join(",")}" ` +
    `style="display:block;width:100%;height:100%"></canvas></foreignObject></g>`
  );
}

let started = false;

/** Accende il ciclo: va chiamata una volta; le chiamate successive non fanno nulla. */
export function startWater(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  // Dopo il primo disegno della scena: il contesto WebGL non deve ritardarla.
  window.setTimeout(() => {
    const renderer = createRenderer();
    if (!renderer) return;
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
        // Immobile (un solo fotogramma) con `prefers-reduced-motion` e, per l'acqua
        // dello sfondo, finché la sala è spenta: parte quando la sala si accende.
        const still =
          reduced ||
          (surface.closest(".layer-background") !== null &&
            !(stage?.classList.contains("is-complete") ?? false));
        const mode = still ? "still" : "live";
        if (still && surface.dataset.drawn === mode) continue;
        // Nascosta (altro layout, scena spenta): niente da disegnare.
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
