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
 * Ciclo, contesto WebGL e superfici da saltare: `surface.ts`. Con
 * `prefers-reduced-motion` ogni superficie si disegna una volta sola, ferma.
 * Senza WebGL resta il colore piatto di sotto.
 */

import { canvasSize, startSurfaces, type Uniforms } from "./surface";

/** Pixel del canvas per unità di scena. */
const RES = 1.5;
/** Schiacciamento verticale predefinito del piano d'acqua visto di sbieco. */
const SQUASH = 0.36;
/** Istante del fotogramma fermo, in secondi. */
const STILL_TIME = 4;
/** Disegni al secondo del Voronoi, che scorre piano. */
const SLOW_FPS = 15;
/** Durata del giro degli zampilli, in secondi interi: si registra e si ripassa. */
const SPRAY_LOOP = 3;
/** Classe dei canvas d'acqua. */
const CLASS = "fo-water";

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
uniform vec3 uLane;     // suolo: canalette (passo, x della prima, semilarghezza, in unità di suolo); passo 0 = tutto il suolo
uniform vec4 uBand;     // suolo: canale di traverso in cima (quota alta e bassa, celle, schiacciamento); alta = bassa: niente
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

// Zampillo: ogni goccia è una macchia morbida e le macchie si sommano, così le
// gocce vicine si fondono in un getto solo. Dove l'acqua è sottile c'è schiuma
// chiara, dove è densa il cuore azzurro (l'idea è di «2D Fountain» di
// CasualGarageCoder, MIT; lì le macchie sono particelle, qui una formula).
// Tutto si ripete ogni SPRAY_LOOP secondi: periodi e pulsazioni ci stanno un numero
// intero di volte, così il giro registrato da «surface.ts» si chiude senza salti.
const float SPRAY_LOOP = ${SPRAY_LOOP}.0;
const int MAX_DROPS = 16;
float whole(float dur) { return SPRAY_LOOP / floor(SPRAY_LOOP / dur + 0.5); }
float beat(float w) { return 6.2831853 * floor(w * SPRAY_LOOP / 6.2831853 + 0.5) / SPRAY_LOOP; }
const int FOAM = 6;
float blob(vec2 d, float r) {
  float q = max(0.0, 1.0 - dot(d, d) / (r * r * 5.3));
  return q * q;
}
float spray(vec2 p, vec4 jet, float period, float radius, float t) {
  float sum = 0.0;
  for (int i = 0; i < MAX_DROPS; i++) {
    float n = float(i);
    if (n >= jet.x) break;
    float side = mod(n, 2.0) < 0.5 ? -1.0 : 1.0;
    float dx = side * jet.y * (0.35 + 0.65 * fract((n + 1.0) * 0.618));
    float rise = jet.z * (0.6 + 0.4 * fract((n + 1.0) * 0.414));
    float dur = whole(period * (0.8 + 0.5 * fract((n + 1.0) * 0.731)));
    float r = radius * (0.75 + 0.5 * fract((n + 1.0) * 0.277));
    float u = fract(t / dur + n / jet.x);
    // Sale rallentando fino al 38% della corsa, poi ricade accelerando.
    float up = 1.0 - u / 0.38;
    float down = (u - 0.38) / 0.62;
    float y = u < 0.38 ? -rise * (1.0 - up * up) : mix(-rise, jet.w, down * down);
    sum += blob(p - vec2(dx * u, y), r) * smoothstep(0.0, 0.1, u) * (1.0 - smoothstep(0.88, 1.0, u));
  }
  // Gli zampilli alti hanno una colonna d'acqua, che pulsa e si assottiglia in cima.
  if (jet.z > 30.0) {
    float h = jet.z * (0.72 + 0.06 * sin(t * beat(5.3)) + 0.04 * sin(t * beat(8.9)));
    float k = clamp(-p.y / h, 0.0, 1.0);
    float sway = sin(t * beat(4.0) + p.y * 0.14) * radius * 0.35 * k;
    sum += 1.25 * blob(vec2(p.x - sway, p.y + k * h), radius * mix(1.25, 0.75, k));
  }
  return sum;
}
// La schiuma dove l'acqua ricade: sbuffi bassi e larghi che si toccano e respirano.
float foam(vec2 p, vec4 jet, float radius, float t) {
  float sum = 0.0;
  float size = max(radius * 0.8, jet.y * 0.12);
  for (int i = 0; i < FOAM; i++) {
    float n = float(i);
    float h = fract((n + 1.0) * 0.618);
    float puff = 0.5 + 0.5 * sin(t * beat(1.7 + 2.6 * h) + n * 2.4);
    float bx = jet.y * 0.62 * ((n + 0.7 * h) / float(FOAM - 1) * 2.0 - 1.1);
    sum += blob((p - vec2(bx, jet.w)) * vec2(1.0, 1.9), size * (0.7 + 0.35 * h + 0.35 * puff));
  }
  return sum;
}

void main() {
  float v = 1.0 - gl_FragCoord.y / uRes.y;           // 0 in alto (lontano), 1 in basso
  float x = gl_FragCoord.x / uRes.x * uSize.x;
  float t = uTime * uSpeed;
  vec2 o = vec2(uSeed * 7.31, uSeed * 3.17);
  if (uMode > 3.5) {
    vec2 p = vec2(x, v * uSize.y) - uSprayO;
    float f = spray(p, uSprayA, uSprayT.x, uSprayT.y, t) + spray(p, uSprayB, uSprayT.z, uSprayT.w, t);
    // Un pixel e il filo di contorno, misurati sul campo al bordo di una goccia.
    float px = 0.65 / uSprayT.y * uSize.x / uRes.x;
    float rim = 0.65 / uSprayT.y * 0.7;
    float a = smoothstep(0.6 - px, 0.6 + px, f);
    vec3 c = mix(vec3(0.290, 0.639, 0.878), vec3(0.953, 0.984, 1.0), smoothstep(0.6 + rim - px, 0.6 + rim + px, f));
    c = mix(c, vec3(0.608, 0.859, 1.0), smoothstep(1.0 - px, 1.0 + px, f));
    c = mix(c, vec3(0.486, 0.796, 1.0), smoothstep(1.5 - px, 1.5 + px, f));
    // La schiuma sta davanti, bianca e senza contorno, con un'ombra celeste in basso.
    float g = foam(p, uSprayA, uSprayT.y, t);
    float b = smoothstep(0.6 - px, 0.6 + px, g);
    vec3 white = mix(vec3(0.780, 0.906, 0.984), vec3(0.965, 0.988, 1.0), smoothstep(0.95 - px, 0.95 + px, g));
    gl_FragColor = vec4(mix(c * a, white, b), max(a, b));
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
    if (sy < uBand.y) {
      // Il canale di traverso: scorre lungo x, come una vasca vista di fronte (ramo sotto).
      float vb = clamp((sy - uBand.x) / (uBand.y - uBand.x), 0.0, 1.0);
      float tb = t * 1.6;
      k = mix(0.55, 1.0, vb);
      float u = (sx - uG0.z) / (CELL * uBand.z * k);
      float z = (vb * (uBand.y - uBand.x)) / (CELL * uBand.z * uBand.w * k);
      a = voronoi(vec2(u + tb * 0.16, z + tb * 0.03) + o, tb * 0.9);
      b = voronoi(vec2(u * 1.35 - tb * 0.11, z * 1.35 + tb * 0.05) + o * 1.3 + 11.0, tb * 1.1 + 2.0);
    } else {
      // Fuori dalle canalette il ritaglio nasconde tutto: niente Voronoi.
      if (uLane.x > 0.0 && abs(mod(xg - uLane.y + 0.5 * uLane.x, uLane.x) - 0.5 * uLane.x) > uLane.z) {
        gl_FragColor = vec4(0.0);
        return;
      }
      float u = xg / CELLG;
      // Le canalette laterali, più oblique, stirerebbero le celle lungo il loro verso: si accorciano.
      float slant = (xg - uG0.z) * uG1.y;
      float z = (uG1.z / kc) / (CELLG * sqrt(1.0 + slant * slant));
      k = clamp(kc, 0.55, 1.0);
      a = voronoi(vec2(u, z + t * 0.4) + o, t * 0.9);
      b = voronoi(vec2(u * 1.35 + 3.0, z * 1.35 + t * 0.55) + o * 1.3 + 11.0, t * 1.1 + 2.0);
    }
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

/** Numeri separati da virgole in un `data-*`. */
const list = (text?: string): number[] => (text ? text.split(",").map(Number) : []);

/**
 * Vasche e suolo (Voronoi) scorrono piano: bastano `SLOW_FPS` disegni al secondo,
 * metà superfici a un passo e metà all'altro, secondo il seme. Le cascate no.
 */
function waterKey({ dataset: d }: HTMLCanvasElement, time: number, still: boolean): string {
  if (still) return "still";
  if (d.mode !== "0" && d.mode !== "3") return String(time);
  const turn = Math.round(Number(d.seed) * 100) % 2 === 0 ? 0 : 0.5;
  return String(Math.floor(time * SLOW_FPS + turn));
}

/** Le uniformi del suolo in prospettiva (modo 3), con canalette e canale di traverso. */
function groundUniforms(d: DOMStringMap): Uniforms {
  const [gx = 0, gy = 0, gcx = 0, gk0 = 1, gy0 = 0, gslope = 0, gdepth = 1] = list(d.ground);
  const [period = 0, first = 0, half = 0] = list(d.lanes);
  const [bandTop = 0, bandBottom = 0, bandCell = 1, bandSquash = 1] = list(d.band);
  return {
    uG0: [gx, gy, gcx, gk0],
    uG1: [gy0, gslope, gdepth],
    uLane: [period, first, half],
    uBand: [bandTop, bandBottom, bandCell, bandSquash],
  };
}

function waterUniforms({ dataset: d }: HTMLCanvasElement, time: number, still: boolean): Uniforms {
  const [edgeTop = 0, edgeBottom = 0, foam = 0] = list(d.edge);
  const spray = list(d.spray);
  return {
    uTime: still ? STILL_TIME : time,
    uSize: [Number(d.w), Number(d.h)],
    uSeed: Number(d.seed),
    uSpeed: Number(d.speed),
    uMode: Number(d.mode),
    uEdge: [edgeTop, edgeBottom, foam],
    uShift: Number(d.shift ?? 0),
    uCell: Number(d.cell ?? 1),
    uSquash: Number(d.squash ?? SQUASH),
    ...groundUniforms(d),
    ...(spray.length > 0 && {
      uSprayA: spray.slice(0, 4),
      uSprayB: spray.slice(4, 8),
      uSprayT: spray.slice(8, 12),
      uSprayO: spray.slice(12, 14),
    }),
  };
}

/** Accende l'acqua: conta solo la prima chiamata. */
const startWater = (): void =>
  startSurfaces({
    className: CLASS,
    fragment: FRAG,
    key: waterKey,
    loop: ({ dataset }) => (dataset.spray ? SPRAY_LOOP : undefined),
    uniforms: waterUniforms,
  });

let seedCounter = 0;

/** Gli attributi `data-` del suolo in prospettiva, letti da `groundUniforms`. */
function groundData(ground: GroundProjection | undefined): string {
  if (!ground) return `data-ground="" `;
  const { lanes, band } = ground;
  return (
    `data-ground="${[ground.x, ground.y, ground.cx, ground.k0, ground.y0, ground.slope, ground.depth].join(",")}" ` +
    (lanes ? `data-lanes="${[lanes.period, lanes.first, lanes.half].join(",")}" ` : "") +
    (band ? `data-band="${[band.top, band.bottom, band.cell, band.squash].join(",")}" ` : "")
  );
}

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
  /**
   * Solo canalette: ogni `period` unità di suolo a partire da `first`, larghe
   * `2·half`. Il resto lo nasconde un ritaglio, e lo shader lo salta.
   */
  lanes?: { period: number; first: number; half: number };
  /**
   * Un canale di traverso in cima, fra le quote `top` e `bottom` della scena:
   * scorre lungo x come una vasca (`cell`, `squash` come in `waterSurface`).
   */
  band?: { top: number; bottom: number; cell: number; squash: number };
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
  const fallMode = fall?.turn ? 2 : 1;
  const flatMode = fall ? fallMode : 0;
  const mode = ground ? 3 : flatMode;
  const edge = fall ? `${fall.top},${fall.bottom},${fall.foam === false ? 0 : 1}` : "0,0,0";
  return (
    `<foreignObject width="${width}" height="${height}">` +
    `<canvas xmlns="http://www.w3.org/1999/xhtml" class="${CLASS}" ${canvasSize(width, height, res)} ` +
    `data-w="${width}" data-h="${height}" data-seed="${seed.toFixed(2)}" data-speed="${fast ? 1.6 : 1}" data-mode="${mode}" data-edge="${edge}" data-shift="${shift}" data-cell="${cell}" data-squash="${squash}" ` +
    groundData(ground) +
    `style="display:block;width:100%;height:100%"></canvas></foreignObject>`
  );
}

/** Passo verticale delle strisce di un filo d'acqua, in unità di scena. */
const THREAD_STEP = 26;

/**
 * Un filo d'acqua sottile (fino a una decina di unità), largo `width` e alto
 * `height`, con l'angolo in alto a sinistra in (0, 0): acqua piatta e strisce
 * chiare che scendono, mosse dal CSS (`.water-thread` in `scene.css`). Niente
 * shader: largo pochi pixel, il Voronoi non si vedrebbe e costerebbe un canvas.
 * Il ritaglio sulla forma del filo lo mette chi lo usa.
 */
export function waterThread(width: number, height: number): string {
  const streaks = [];
  for (let y = -THREAD_STEP; y < height + THREAD_STEP; y += THREAD_STEP) {
    streaks.push(
      `<rect x="${(width * 0.22).toFixed(1)}" y="${y}" width="${(width * 0.26).toFixed(1)}" height="11" rx="${(width * 0.13).toFixed(1)}" fill="#e9edff" opacity="0.75"/>` +
        `<rect x="${(width * 0.6).toFixed(1)}" y="${y + THREAD_STEP / 2}" width="${(width * 0.2).toFixed(1)}" height="7" rx="${(width * 0.1).toFixed(1)}" fill="#9bdbff"/>`,
    );
  }
  return (
    `<rect width="${width}" height="${height}" fill="#5db4ee"/>` +
    `<rect x="${(width * 0.12).toFixed(1)}" width="${(width * 0.76).toFixed(1)}" height="${height}" fill="#7ccbff"/>` +
    `<g class="water-thread">${streaks.join("")}</g>`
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
  const margin = Math.max(...jets.map((jet) => (jet.r ?? 2) * 1.8)) + 1;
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
    `<canvas xmlns="http://www.w3.org/1999/xhtml" class="${CLASS}" ${canvasSize(width, height, SPRAY_RES)} ` +
    `data-w="${width}" data-h="${height}" data-seed="0" data-speed="1" data-mode="4" data-spray="${data.join(",")}" ` +
    `style="display:block;width:100%;height:100%"></canvas></foreignObject></g>`
  );
}
