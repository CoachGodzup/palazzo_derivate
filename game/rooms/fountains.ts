/**
 * Il cortile delle fontane (capitolo 1, mattina).
 *
 * Una loggia aperta sul cielo del mattino (`sky("mattina")`): un muro basso
 * con coronamento, archi a ferro di cavallo su colonne, palme che spuntano
 * dietro. Davanti sta l'idraulica del palazzo: nell'architettura araba l'acqua
 * scorre quieta, non zampilla. I quattro meccanismi sono:
 *
 * - `dry`: un salsabil, la lastra di marmo a onde su cui l'acqua scivola lenta
 *   in una vasca bassa; spento è secca (e nella vasca c'è lo scheletro di un
 *   pesce), acceso un velo d'acqua scende e riempie la vasca;
 * - `channels`: condotte di ottone con tre valvole sopra una canaletta; spente
 *   le valvole sono chiuse e i tubi vuoti, accese girano, l'acqua passa nei tubi
 *   e sgorga nella canaletta (le potenze negative: quanto rallenta il flusso
 *   lontano dalla sorgente);
 * - `well`: una noria, la ruota idraulica a secchi; spenta è ferma, accesa gira
 *   lenta, i secchi salgono pieni e versano in un piccolo acquedotto;
 * - `grand` (l'uscita): una vasca a specchio bassa davanti al portale, alimentata
 *   da un canale che esce dalla porta; accesa l'acqua scorre, la vasca si riempie
 *   e riflette, le ante si aprono sul cielo come nella torre.
 *
 * Scenario e meccanismi sono immagini pronte (`assets/fountains/`, `assets/sky/`
 * e `assets/tower/`; tubi e valvole dal Pirate Pack, ruota dalla torre). Si
 * disegnano in codice solo il velo d'acqua del salsabil, i rivoli dei tubi, le
 * righe di riflesso e le incisioni del marmo. Il dettaglio che si accende a
 * stanza completata è il sole nel cielo (`when-on` del cielo comune). Crediti
 * in `CREDITS.md`.
 */
import "./fountains.css";
import type { SceneDefinition } from "../scene";
import { sky } from "./sky";
import bucket from "../assets/fountains/bucket.svg";
import bush from "../assets/fountains/bush.svg";
import bubbleDot from "../assets/fountains/bubble_dot.svg";
import bubbleRing from "../assets/fountains/bubble_ring.svg";
import fishOrange from "../assets/fountains/fish_orange.svg";
import fishSkeleton from "../assets/fountains/fish_skeleton.svg";
import palm from "../assets/fountains/palm.png";
import pipeH_ from "../assets/fountains/pipe_h.png";
import pipeV from "../assets/fountains/pipe_v.png";
import plank from "../assets/fountains/plank.svg";
import rimLeft from "../assets/fountains/terrain_sand_horizontal_left.svg";
import rimMiddle from "../assets/fountains/terrain_sand_horizontal_middle.svg";
import rimRight from "../assets/fountains/terrain_sand_horizontal_right.svg";
import valveHub from "../assets/fountains/valve_hub.png";
import water from "../assets/fountains/water.svg";
import waterTop from "../assets/fountains/water_top.svg";
import column from "../assets/tower/arch/column.png";
import dado from "../assets/tower/arch/dado.png";
import doorLeft from "../assets/tower/arch/door-left.png";
import doorRight from "../assets/tower/arch/door-right.png";
import portal from "../assets/tower/arch/portal.png";
import wall from "../assets/tower/arch/wall.png";
import floorCenter from "../assets/tower/kenney/terrain_sand_block_center.svg";
import floorTop from "../assets/tower/kenney/terrain_sand_block_top.svg";
import doorSky from "../assets/tower/kenney/sky_clouds.svg";
import star from "../assets/tower/kenney/star.svg";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
/** Cima del muro basso: da qui in su la loggia è aperta sul cielo. */
const WALL_TOP = 412;
const INK = "#3a2418";
const WATER = "#7ccbff";

const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;
const group = (className: string, content: string): string =>
  `<g class="${className}">${content}</g>`;
const at = (x: number, y: number, content: string): string =>
  `<g transform="translate(${x} ${y})">${content}</g>`;
/** Finestra che ritaglia il contenuto (le coordinate interne ripartono da 0). */
const clip = (x: number, y: number, w: number, h: number, content: string): string =>
  `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${content}</svg>`;

/** Fascia orizzontale ottenuta ripetendo un'immagine. */
function tiled(id: string, href: string, y: number, w: number, h: number, height = h): string {
  return (
    `<defs><pattern id="${id}" x="0" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${image(href, 0, 0, w + 0.5, h + 0.5)}</pattern></defs>` +
    `<rect x="-1300" y="${y}" width="3900" height="${height}" fill="url(#${id})"/>`
  );
}

/** Cornice di pietra: capsula di sabbia con le due estremità arrotondate. */
function rim(x0: number, x1: number, y: number, h: number): string {
  const cap = h * 0.9;
  const middles = Math.ceil((x1 - x0 - 2 * cap) / cap);
  const parts = [image(rimLeft, x0, y, cap + 0.5, h)];
  for (let i = 0; i < middles; i += 1)
    parts.push(image(rimMiddle, x0 + cap + i * cap, y, cap + 0.5, h));
  parts.push(image(rimRight, x1 - cap, y, cap, h));
  return parts.join("");
}

/* --- Vasche -------------------------------------------------------------- */

interface Basin {
  /** Centro e larghezza. */
  cx: number;
  width: number;
  /** Cima della cornice lontana. */
  top: number;
  /** Altezza dell'acqua (o del fondo) che si vede dentro la vasca. */
  inner: number;
  /** Altezza della fronte di maiolica. */
  face: number;
  /** Contenuto della vasca, nelle coordinate della sua finestra (0, 0, larghezza, inner). */
  inside: (width: number, height: number) => string;
  /** Disegnato in coordinate di scena dietro la cornice vicina (colonnine, getti, massi). */
  between?: string;
}

const RIM = 28;

/** Una vasca vista di fronte e un po' dall'alto: cornice, acqua, cornice, maiolica. */
function basin({ cx, width, top, inner, face, inside, between = "" }: Basin): {
  svg: string;
  bottom: number;
} {
  const x0 = cx - width / 2;
  const innerTop = top + 18;
  const nearTop = innerTop + inner - 12;
  const faceTop = nearTop + RIM - 6;
  const bottom = faceTop + face;
  const dadoHeight = Math.max(face, width * 0.36);
  const svg =
    `<ellipse cx="${cx}" cy="${bottom}" rx="${width * 0.56}" ry="9" fill="${INK}" opacity="0.22"/>` +
    clip(x0 + 8, innerTop, width - 16, inner, inside(width - 16, inner)) +
    rim(x0 + 12, x0 + width - 12, top + 2, RIM - 4) +
    between +
    // Ombra sotto la cornice vicina e fronte di maiolica.
    clip(
      x0 + 3,
      faceTop,
      width - 6,
      face,
      image(dado, 0, (face - dadoHeight) / 2, width - 6, dadoHeight) +
        `<rect x="0" y="0" width="${width - 6}" height="9" fill="${INK}" opacity="0.2"/>`,
    ) +
    `<rect x="${x0 + 3}" y="${faceTop}" width="${width - 6}" height="${face}" rx="6" fill="none" stroke="${INK}" stroke-width="5"/>` +
    rim(x0, x0 + width, nearTop, RIM);
  return { svg, bottom };
}

/** Acqua con la riga delle onde che scorre; `fast` per i canali. */
function waterRows(width: number, height: number, fast = false): string {
  const tiles = Math.ceil(width / 64) + 2;
  const row = Array.from({ length: tiles }, (_, i) =>
    image(waterTop, i * 64, 0, 64.5, height),
  ).join("");
  return (
    `<rect width="${width}" height="${height}" fill="${WATER}"/>` +
    group(`fo-wave${fast ? " fo-wave-fast" : ""}`, row) +
    `<rect width="${width}" height="7" fill="${INK}" opacity="0.18"/>`
  );
}

/** Fondo asciutto: la sabbia del pavimento, scurita in alto, con qualche crepa. */
function dryBed(width: number, height: number): string {
  const tiles = Math.ceil(width / 64) + 1;
  const row = Array.from({ length: tiles }, (_, i) =>
    image(floorCenter, i * 64, 0, 64.5, 64.5),
  ).join("");
  const cracks = [0.2, 0.52, 0.8]
    .map((t) => {
      const x = width * t;
      return `<path d="M ${x} 2 l 6 ${height * 0.3} l -9 ${height * 0.25} l 8 ${height * 0.3}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>`;
    })
    .join("");
  return (
    row +
    `<rect width="${width}" height="${height}" fill="${INK}" opacity="0.1"/>` +
    `<rect width="${width}" height="9" fill="${INK}" opacity="0.28"/>` +
    cracks
  );
}

const bubble = (x: number, y: number, size: number, variant: 1 | 2 | 3 = 1, ring = false): string =>
  `<g class="fo-bubble t${variant}">${image(ring ? bubbleRing : bubbleDot, x, y, size)}</g>`;

const sparkle = (x: number, y: number, size = 40): string =>
  image(star, x - size / 2, y - size / 2, size);

/* --- Sfondo: cielo, loggia, muro basso, pavimento ------------------------- */

function arcade(): string {
  const PIER = 62;
  const SPRING = 312;
  const HALF = 90;
  const r = HALF * 1.16;
  // Il portale (larghezza 316) è tra le due prime colonne; poi una ogni 240.
  const piers: number[] = [];
  for (let j = 0; j < 12; j += 1) piers.push(828 + 240 * j, 452 - 240 * j);
  const centers = piers.filter((p) => p >= 828).map((p) => p + 120);
  const bays = [...centers, ...centers.map((c) => 1280 - c)];
  const opening = (cx: number, bottom: number): string =>
    `M ${cx - HALF} ${bottom} L ${cx - HALF} ${SPRING} A ${r} ${r} 0 1 1 ${cx + HALF} ${SPRING} L ${cx + HALF} ${bottom}`;

  const mask =
    `<defs><mask id="fo-arches" maskUnits="userSpaceOnUse" x="-1300" y="120" width="3900" height="${WALL_TOP + 10 - 120}">` +
    `<rect x="-1300" y="120" width="3900" height="${WALL_TOP + 10 - 120}" fill="#fff"/>` +
    bays.map((c) => `<path d="${opening(c, WALL_TOP + 10)} Z" fill="#000"/>`).join("") +
    `</mask></defs>`;
  const band = `<g mask="url(#fo-arches)">${tiled("fo-wall", wall, 120, 240, 336, WALL_TOP - 120 + 2)}</g>`;
  const outlines = bays
    .map(
      (c) =>
        `<path d="${opening(c, WALL_TOP)}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
    )
    .join("");
  const columns = piers
    .map((p) => image(column, p - PIER / 2, 208, PIER, WALL_TOP + 4 - 208))
    .join("");
  // Palme dietro gli archi, alla base nascoste dal muro.
  const sizes = [190, 150, 210, 170, 160, 200];
  const palms = bays
    .map((c, i) => {
      const w = sizes[i % sizes.length] ?? 180;
      return image(palm, c - w / 2 + (i % 2 ? 14 : -10), WALL_TOP + 6 - w * 1.19, w, w * 1.19);
    })
    .join("");
  const cornice = `<defs><pattern id="fo-cornice" x="0" y="0" width="38" height="38" patternUnits="userSpaceOnUse">${image(rimMiddle, 0, 0, 38.5, 38)}</pattern></defs><rect x="-1300" y="100" width="3900" height="38" fill="url(#fo-cornice)"/>`;
  return palms + mask + band + outlines + cornice + columns;
}

function background(): string {
  return [
    sky("mattina"),
    arcade(),
    // Muro basso con dado di maiolica e coronamento di sabbia.
    tiled("fo-low-wall", wall, WALL_TOP, 240, 336, FLOOR - WALL_TOP),
    tiled("fo-dado", dado, FLOOR - 64, 178, 64),
    `<defs><pattern id="fo-coping" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">${image(rimMiddle, 0, 0, 40.5, 40)}</pattern></defs><rect x="-1300" y="${WALL_TOP - 20}" width="3900" height="40" fill="url(#fo-coping)"/>`,
    // Cespugli davanti al muro, ai lati.
    [150, 470, 810, 1130, -100, 1380].map((x) => image(bush, x - 34, FLOOR - 62, 68)).join(""),
    tiled("fo-floor", floorCenter, FLOOR + 63, 64, 64, 1100),
    tiled("fo-ledge", floorTop, FLOOR, 64, 64),
  ].join("");
}

/* --- Meccanismi ----------------------------------------------------------- */

/** Linee chiare che scorrono, per il velo d'acqua e i riflessi. */
const glints = (xs: number[], y: number, width: number, className: string): string =>
  xs
    .map(
      (x, i) =>
        `<rect class="${className}${i % 2 ? " t2" : ""}" x="${x}" y="${y + (i % 3) * 7}" width="${width}" height="3.5" rx="1.75" fill="#ffffff" opacity="0.8"/>`,
    )
    .join("");

/** Poligono di un trapezio con la base in basso più larga (la lastra inclinata). */
const trapezoid = (top: number, bottom: number, topHalf: number, bottomHalf: number): string =>
  `${-topHalf},${top} ${topHalf},${top} ${bottomHalf},${bottom} ${-bottomHalf},${bottom}`;

/**
 * Il salsabil: una lastra di marmo inclinata (vista di scorcio: stretta in alto,
 * larga in basso) con incisioni a V e sponde, da cui scende un velo d'acqua in
 * una vasca bassa.
 */
function dry(): string {
  const TOP = -184;
  const BOTTOM = -22;
  const hw = (y: number, inset = 0): number =>
    56 + (122 - 56) * ((y - TOP) / (BOTTOM - TOP)) - inset;
  const inner = trapezoid(TOP, BOTTOM, hw(TOP, 14), hw(BOTTOM, 14));
  const tiles = Array.from({ length: 5 }, (_, r) =>
    Array.from({ length: 5 }, (_, c) =>
      image(floorCenter, -160 + c * 64, TOP + r * 64, 64.5, 64.5),
    ).join(""),
  ).join("");
  const chevrons = [0.12, 0.3, 0.5, 0.72, 0.92]
    .map((t) => {
      const y = TOP + (BOTTOM - TOP) * t;
      const w = hw(y, 20);
      return `<path d="M ${-w} ${y} L 0 ${y + 10 + t * 8} L ${w} ${y}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.32"/>`;
    })
    .join("");
  const veilTiles = Array.from({ length: 4 }, (_, c) =>
    Array.from({ length: 5 }, (_, r) =>
      image(water, -128 + c * 64, TOP - 64 + r * 64, 64.5, 64.5),
    ).join(""),
  ).join("");
  const veilInset = trapezoid(TOP, BOTTOM, hw(TOP, 26), hw(BOTTOM, 26));
  const slabSvg =
    `<defs><clipPath id="fo-slab-clip"><polygon points="${inner}"/></clipPath><clipPath id="fo-veil-clip"><polygon points="${veilInset}"/></clipPath></defs>` +
    // sponde di pietra
    `<polygon points="${trapezoid(TOP - 4, BOTTOM + 4, hw(TOP, -4), hw(BOTTOM, -4))}" fill="#f0c58f" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` +
    `<g clip-path="url(#fo-slab-clip)">${tiles}<rect x="-130" y="${TOP}" width="260" height="${BOTTOM - TOP}" fill="#fff4dc" opacity="0.45"/>${chevrons}<rect x="-130" y="${TOP}" width="260" height="16" fill="${INK}" opacity="0.2"/></g>` +
    `<polygon points="${inner}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" opacity="0.7"/>` +
    group(
      "when-on",
      `<g clip-path="url(#fo-veil-clip)"><g opacity="0.85">${group("fo-veil", veilTiles)}</g>${glints([-40, 0, 36, -14], TOP + 10, 22, "fo-streak")}</g>`,
    ) +
    // la bocca in alto, da cui arriva il tubo
    rim(-70, 70, TOP - 26, 28) +
    image(valveHub, -19, TOP - 22, 38);
  const inside = (w: number, h: number): string =>
    group("when-off", dryBed(w, h) + at(w * 0.6, h * 0.1, image(fishSkeleton, 0, 0, 62))) +
    group(
      "when-on",
      waterRows(w, h) +
        group("fo-fish", at(w * 0.3, h * 0.28, image(fishOrange, 0, 0, 48))) +
        bubble(w * 0.2, h * 0.55, 10, 1, true) +
        bubble(w * 0.7, h * 0.6, 9, 2),
    );
  return slabSvg + basin({ cx: 0, width: 262, top: -36, inner: 46, face: 36, inside }).svg;
}

/* --- Condotte sul muro ----------------------------------------------------- */

/** Lato del riquadro dei tubi: il tubo è alto circa il 69 % del lato. */
const S = 60;
/** Passo delle capsule d'acqua dentro i tubi (uguale a `fo-pipe` nel CSS). */
const P = 36;

/** Tratto orizzontale di tubo tra x0 e x1, centrato sulla quota y; `flow` ne anima l'acqua. */
function pipeH(x0: number, x1: number, y: number, flow: "fo-pipe-r" | "fo-pipe-l"): string {
  const w = x1 - x0;
  const row = Array.from({ length: Math.ceil(w / S) }, (_, i) =>
    image(pipeH_, i * S, 0, S + 0.5, S),
  ).join("");
  const dashes = Array.from(
    { length: Math.ceil(w / P) + 2 },
    (_, i) =>
      `<rect x="${i * P - P}" y="${S / 2 - 6}" width="22" height="12" rx="6" fill="${WATER}" stroke="${INK}" stroke-width="2"/>`,
  ).join("");
  return (
    clip(x0, y - S / 2, w, S, row) +
    group("when-on", clip(x0, y - S / 2, w, S, group(flow, dashes)))
  );
}

/** Tratto verticale di tubo tra y0 e y1, centrato su x. */
function pipeVert(x: number, y0: number, y1: number, flow: "fo-pipe-u" | "fo-pipe-d"): string {
  const h = y1 - y0;
  const col = Array.from({ length: Math.ceil(h / S) }, (_, i) =>
    image(pipeV, 0, i * S, S, S + 0.5),
  ).join("");
  const dashes = Array.from(
    { length: Math.ceil(h / P) + 2 },
    (_, i) =>
      `<rect x="${S / 2 - 6}" y="${i * P - P}" width="12" height="22" rx="6" fill="${WATER}" stroke="${INK}" stroke-width="2"/>`,
  ).join("");
  return (
    clip(x - S / 2, y0, S, h, col) +
    group("when-on", clip(x - S / 2, y0, S, h, group(flow, dashes)))
  );
}

/** Flangia rotonda di ottone, per i gomiti. */
const flange = (x: number, y: number, size = 56): string =>
  image(valveHub, x - size / 2, y - size / 2, size);

/** Valvola a volantino: flangia grande e leva che gira di un quarto da accesa. */
function valve(x: number, y: number): string {
  return (
    flange(x, y, 70) +
    `<g class="fo-valve"><rect x="${x - 5}" y="${y - 40}" width="10" height="80" rx="5" fill="#e0a444" stroke="${INK}" stroke-width="4"/>` +
    `<circle cx="${x}" cy="${y - 40}" r="8" fill="#f0c060" stroke="${INK}" stroke-width="3.5"/><circle cx="${x}" cy="${y + 40}" r="8" fill="#f0c060" stroke="${INK}" stroke-width="3.5"/>` +
    `<circle cx="${x}" cy="${y}" r="9" fill="#f0c060" stroke="${INK}" stroke-width="3.5"/></g>`
  );
}

/**
 * Le condotte: escono ai due lati del portale, corrono sul muro lungo la fascia
 * di maiolica e portano l'acqua al salsabil (a sinistra, con un tubo che sale) e
 * alla noria (a destra, con un tubo che scende nella vasca). Il livello sta
 * dietro ai meccanismi: i tubi spariscono dietro il portale e le vasche.
 * Coordinate di scena (il livello non si sposta).
 */
function channels(): string {
  const Y = 492;
  return (
    // a sinistra: dal portale, un gomito, il tubo che sale fino alla bocca del salsabil
    pipeH(300, 520, 340, "fo-pipe-l") +
    pipeVert(452, 340, Y, "fo-pipe-u") +
    pipeH(452, 520, Y, "fo-pipe-l") +
    flange(452, 340) +
    flange(452, Y) +
    valve(452, 416) +
    // a destra: dal portale, la valvola e il tubo che scende nella vasca della noria
    pipeH(780, 884, Y, "fo-pipe-r") +
    pipeVert(884, Y, 540, "fo-pipe-d") +
    flange(884, Y) +
    valve(836, Y)
  );
}

/** Asse di legno lungo `length`, che parte dall'origine con l'angolo dato (gradi). */
const board = (angle: number, length: number, thick = 17, from = 0): string =>
  `<g transform="rotate(${angle})">${image(plank, from, -thick / 2, length, thick)}</g>`;

/**
 * La noria: una ruota di legno con mozzo, raggi e secchi sul bordo, immersa a
 * metà in una vasca, e un piccolo acquedotto in cima che riceve l'acqua dei secchi.
 */
function well(): string {
  const cx = -10;
  const cy = -50;
  const R = 80;
  const buckets = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    const x = Math.sin(a) * (R + 6);
    const y = -Math.cos(a) * (R + 6);
    return `<g class="fo-bucket-up">${at(x, y, image(bucket, -15, -13, 30) + group("when-on", `<ellipse cx="0" cy="-5" rx="9" ry="3.5" fill="${WATER}" stroke="${INK}" stroke-width="1.5"/>`))}</g>`;
  }).join("");
  const spokes = [0, 45, 90, 135].map((a) => board(a, 2 * R, 16, -R)).join("");
  const wheel = at(
    cx,
    cy,
    group(
      "fo-noria",
      `<circle r="${R}" fill="none" stroke="${INK}" stroke-width="19"/>` +
        `<circle r="${R}" fill="none" stroke="#b97a43" stroke-width="10"/>` +
        spokes +
        buckets +
        image(valveHub, -22, -22, 44),
    ),
  );
  // Il cavalletto: due assi dal mozzo alla vasca.
  const stand = at(cx, cy, board(112, 110, 16) + board(68, 110, 16));
  const trough =
    image(column, 88, -130, 44, 160) +
    clip(
      -40,
      -154,
      150,
      28,
      group("when-off", dryBed(150, 28)) + group("when-on", waterRows(150, 28, true)),
    ) +
    rim(-46, 116, -168, 22) +
    rim(-46, 116, -134, 22) +
    group(
      "when-on",
      `<rect class="fo-pour" x="100" y="-128" width="10" height="170" rx="5" fill="${WATER}" stroke="${INK}" stroke-width="2.5"/>`,
    );
  const inside = (w: number, h: number): string =>
    group("when-off", dryBed(w, h)) + group("when-on", waterRows(w, h));
  return basin({
    cx: 0,
    width: 240,
    top: 6,
    inner: 42,
    face: 34,
    inside,
    between: trough + stand + wheel,
  }).svg;
}

/**
 * L'uscita: il portale con davanti un ampio specchio d'acqua basso e un canale
 * che esce dalla soglia. Origine in alto al centro (x = 640 nella scena); le
 * misure seguono `portal.png`, un po' più alto che nella torre.
 */
function grand(): string {
  const height = 440;
  const k = height / 856;
  const width = 616 * k;
  const top = FLOOR - height;
  const door = { x: -104 * k, y: top + 440 * k, half: 104 * k, height: 408 * k };
  const leaf = (side: -1 | 1): string =>
    at(
      side * door.half,
      0,
      group(
        "door-panel",
        image(
          side < 0 ? doorLeft : doorRight,
          side < 0 ? 0 : -door.half,
          door.y,
          door.half,
          door.height,
        ),
      ),
    );
  const W = 420;
  const x0 = -W / 2;
  const WIN = { x: x0 + 6, y: 540, w: W - 12, h: 92 };
  const doorSkyView = `<svg x="${door.x}" y="${door.y}" width="${door.half * 2}" height="${door.height}" viewBox="0 0 160 256" preserveAspectRatio="xMidYMid slice">${image(doorSky, -48, 0, 256)}</svg>`;
  // Il riflesso è il portale rovesciato sulla linea dell'acqua e accorciato (0,42):
  // la prospettiva lo schiaccia, così la porta aperta ci sta intera.
  const mirrored =
    `<g transform="translate(0 ${FLOOR * 1.42}) scale(1 -0.42)" opacity="0.62">` +
    image(portal, -width / 2, top, width, height) +
    doorSkyView +
    `</g>`;
  const poolWindow = clip(
    WIN.x,
    WIN.y,
    WIN.w,
    WIN.h,
    group("when-off", dryBed(WIN.w, WIN.h)) +
      group(
        "when-on",
        waterRows(WIN.w, WIN.h) +
          `<g transform="translate(${WIN.w / 2} ${-WIN.y})">${mirrored}</g>` +
          `<g opacity="0.35">${waterRows(WIN.w + 20, WIN.h, true)}</g>` +
          `<g transform="translate(${WIN.w / 2} 0)">${glints([-170, -100, 80, 150], 20, 44, "fo-streak")}</g>`,
      ),
  );
  const rillShape = (fill: string): string =>
    `<polygon points="${-11 + 26},0 ${11 + 26},0 ${19 + 26},19 ${-19 + 26},19" fill="${fill}"/>`;
  const rill =
    clip(
      -26,
      522,
      52,
      19,
      group("when-off", rillShape("#b9784a")) +
        group(
          "when-on",
          rillShape(WATER) +
            `<g transform="translate(26 0)">${glints([-6, 2, -2], 0, 4, "fo-rill").replace(/height="3.5"/g, 'height="8"')}</g>`,
        ),
    ) +
    `<path d="M -11 522 L -19 541 M 11 522 L 19 541" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  return (
    image(portal, -width / 2, top, width, height) +
    doorSkyView +
    leaf(-1) +
    leaf(1) +
    `<ellipse cx="0" cy="${WIN.y + WIN.h + 14}" rx="${W * 0.56}" ry="9" fill="${INK}" opacity="0.2"/>` +
    rim(x0, x0 + W, 530, 16) +
    poolWindow +
    rill +
    `<rect x="${WIN.x}" y="${WIN.y}" width="${WIN.w}" height="${WIN.h}" rx="6" fill="none" stroke="${INK}" stroke-width="6"/>` +
    `<rect x="${WIN.x + 4}" y="${WIN.y + WIN.h + 3}" width="${WIN.w - 8}" height="8" rx="4" fill="#f6d3a0" stroke="${INK}" stroke-width="3"/>` +
    group(
      "when-on sparkles",
      sparkle(-226, 540, 40) + sparkle(228, 560, 32) + sparkle(-150, 650, 28),
    )
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const FOUNTAINS: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: {
        channels: { x: 0, y: 0, scale: 1 },
        grand: { x: 640, y: 0, scale: 1 },
        dry: { x: 300, y: 520, scale: 1 },
        well: { x: 990, y: 520, scale: 1 },
      },
    },
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: {
        channels: { x: 0, y: 0, scale: 1 },
        grand: { x: 640, y: 0, scale: 1 },
        dry: { x: 490, y: 776, scale: 0.64 },
        well: { x: 790, y: 756, scale: 0.6 },
      },
    },
  },
  background,
  artwork: {
    grand,
    dry: () => group("bounce", dry()),
    channels,
    well: () => group("bounce", well()),
  },
  layers: ["channels", "grand", "dry", "well"],
  icons: {
    dry: icon(waterTop),
    channels: icon(valveHub),
    well: icon(plank),
    grand: icon(water),
  },
};
