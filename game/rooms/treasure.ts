/**
 * La sala del tesoro dei quaranta ladroni (capitolo 3, primo pomeriggio).
 *
 * Una caverna scavata nella roccia, sottoterra: il cielo comune
 * (`sky("pomeriggio")`) è il buio caldo con lo spiraglio dorato in alto, visibile
 * da una fessura sopra la porta e nelle nicchie ad arco ai lati. I quattro
 * meccanismi sono:
 *
 * - `chest`: il primo forziere (FreeArt Treasure Chest di spriteattack, CC0);
 *   spento è chiuso, acceso si apre e le monete salgono in un flusso continuo e
 *   si dissolvono in alto;
 * - `scale`: la bilancia del cambiavalute, un giogo di legno su un fusto con
 *   due piatti d'ottone; spenta è inclinata e ferma sotto il peso delle monete,
 *   accesa il giogo oscilla smorzandosi verso l'equilibrio (i piatti restano
 *   appesi in verticale) e poi ondeggia appena;
 * - `casket`: lo scrigno delle radici su un piedistallo; spento è chiuso col
 *   lucchetto rosso, acceso il lucchetto salta, il fondo si accende d'oro e le
 *   gemme salgono ruotando, una dopo l'altra, in archi che si abbassano;
 * - `sesame` (l'uscita): la roccia che chiude il passaggio, in una cornice
 *   scavata. Spenta è intera, scura, con una crepa al centro; accesa le due
 *   metà scivolano di lato con un tremolio, sbuffa la polvere e dietro compare
 *   la scala che risale al bazar, nella luce dorata.
 *
 * Scenario e meccanismi sono immagini pronte (`assets/treasure/`, `assets/sky/`
 * e `assets/tower/`). In codice si disegnano solo raccordi: i piatti della
 * bilancia, le monete, le nicchie e la cornice di roccia, la crepa, i raggi di
 * luce. Il dettaglio che si accende a stanza completata sono le torce (e il
 * raggio dello spiraglio che si allarga, dal cielo comune). Crediti in
 * `CREDITS.md`.
 */
import "./treasure.css";
import type { SceneDefinition } from "../scene";
import { sky } from "./sky";
import beam from "../assets/treasure/beam.svg";
import boulder from "../assets/treasure/boulder.svg";
import bricks from "../assets/treasure/bricks.svg";
import casketClosed from "../assets/treasure/casket_closed.svg";
import casketOpen from "../assets/treasure/casket_open.svg";
import chestClosed from "../assets/treasure/chest_closed.svg";
import chestOpen from "../assets/treasure/chest_open.svg";
import dust from "../assets/treasure/dust.png";
import gemBlue from "../assets/treasure/gem_blu.svg";
import gemGreen from "../assets/treasure/gem_verde.svg";
import gemRed from "../assets/treasure/gem_rossa.svg";
import gemYellow from "../assets/treasure/gem_gialla.svg";
import ladder from "../assets/treasure/ladder_mid.svg";
import lockRed from "../assets/treasure/lock_red.svg";
import rock from "../assets/treasure/rock_center.svg";
import chain from "../assets/tower/kenney/chain.svg";
import column from "../assets/tower/arch/column.png";
import floorCenter from "../assets/tower/kenney/terrain_sand_block_center.svg";
import floorTop from "../assets/tower/kenney/terrain_sand_block_top.svg";
import star from "../assets/tower/kenney/star.svg";
import torchA from "../assets/tower/kenney/torch_on_a.svg";
import torchB from "../assets/tower/kenney/torch_on_b.svg";
import torchOff from "../assets/tower/kenney/torch_off.svg";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
/** Base della parete di roccia: sotto c'è lo zoccolo di muratura. */
const WALL_BOTTOM = FLOOR - 64;
const INK = "#3a2418";
const GOLD = "#ffcc00";
const GOLD_LIGHT = "#fff27a";

const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;
const group = (className: string, content: string): string =>
  `<g class="${className}">${content}</g>`;
const at = (x: number, y: number, content: string): string =>
  `<g transform="translate(${x} ${y})">${content}</g>`;
const sparkle = (x: number, y: number, size = 40): string =>
  image(star, x - size / 2, y - size / 2, size);

/** Fascia orizzontale ottenuta ripetendo un'immagine. */
function tiled(id: string, href: string, y: number, w: number, h: number, height = h): string {
  return (
    `<defs><pattern id="${id}" x="0" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${image(href, 0, 0, w + 0.5, h + 0.5)}</pattern></defs>` +
    `<rect x="-1300" y="${y}" width="3900" height="${height}" fill="url(#${id})"/>`
  );
}

/** Moneta d'oro vista di tre quarti (ellisse con riflesso), centrata in (0, 0). */
const coin = (rx = 16, ry = 8.5): string =>
  `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>` +
  `<ellipse cx="0" cy="-0.5" rx="${rx * 0.55}" ry="${ry * 0.5}" fill="${GOLD_LIGHT}" opacity="0.9"/>`;

/** Mucchietto di monete appoggiato a terra, con la base in (cx, y). */
function coinPile(cx: number, y: number, scale = 1): string {
  const spots: [number, number][] = [
    [-40, -7],
    [-14, -9],
    [14, -7],
    [40, -6],
    [-28, -20],
    [0, -22],
    [27, -19],
    [-10, -35],
    [12, -36],
  ];
  return `<g transform="translate(${cx} ${y}) scale(${scale})">${spots.map(([x, yy]) => at(x, yy, coin())).join("")}</g>`;
}

/* --- Sfondo: roccia, nicchie, spiraglio, torce, pavimento ------------------ */

/** Torcia spenta; si accende quando l'intera stanza è risolta. */
function torch(x: number, y: number): string {
  return (
    group("when-off", image(torchOff, x - 36, y - 36, 72)) +
    group(
      "when-on",
      image(torchA, x - 36, y - 36, 72) + group("flame", image(torchB, x - 36, y - 36, 72)),
    )
  );
}

/** Il bordo scheggiato della fessura da cui entra la luce dello spiraglio. */
const CREVICE = [
  [560, -2000],
  [720, -2000],
  [706, -240],
  [722, -150],
  [690, -60],
  [696, 30],
  [664, 100],
  [660, 160],
  [640, 214],
  [622, 150],
  [616, 96],
  [588, 24],
  [596, -66],
  [560, -150],
  [572, -240],
] as const;

function cave(): string {
  const PIER = 62;
  const SPRING = 312;
  const HALF = 90;
  const r = HALF * 1.16;
  // Il portale sta tra le due colonne centrali; poi una ogni 240.
  const piers: number[] = [];
  for (let j = 0; j < 12; j += 1) piers.push(828 + 240 * j, 452 - 240 * j);
  const centers = piers.filter((p) => p >= 828).map((p) => p + 120);
  const bays = [...centers, ...centers.map((c) => 1280 - c)];
  const opening = (cx: number, bottom: number): string =>
    `M ${cx - HALF} ${bottom} L ${cx - HALF} ${SPRING} A ${r} ${r} 0 1 1 ${cx + HALF} ${SPRING} L ${cx + HALF} ${bottom}`;
  const bottom = WALL_BOTTOM + 10;
  const crevice = CREVICE.map(([x, y]) => `${x},${y}`).join(" ");

  const mask =
    `<defs><mask id="tr-holes" maskUnits="userSpaceOnUse" x="-1300" y="-2000" width="3900" height="${bottom + 2000}">` +
    `<rect x="-1300" y="-2000" width="3900" height="${bottom + 2000}" fill="#fff"/>` +
    bays.map((c) => `<path d="${opening(c, bottom)} Z" fill="#000"/>`).join("") +
    `<polygon points="${crevice}" fill="#000"/>` +
    `</mask>` +
    // ombra della volta: la roccia scurisce verso l'alto
    `<linearGradient id="tr-vault" gradientUnits="userSpaceOnUse" x1="0" y1="-420" x2="0" y2="330"><stop offset="0" stop-color="${INK}" stop-opacity="0.72"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></linearGradient>` +
    `<radialGradient id="tr-nook"><stop offset="0" stop-color="#ffd24a" stop-opacity="0.5"/><stop offset="1" stop-color="#ffd24a" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="tr-ray" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="${FLOOR}"><stop offset="0" stop-color="#fff2b0" stop-opacity="0.38"/><stop offset="1" stop-color="#ffcf66" stop-opacity="0"/></linearGradient>` +
    `</defs>`;
  const wall =
    `<g mask="url(#tr-holes)">` +
    tiled("tr-rock", rock, -2000, 96, 96, bottom + 2000) +
    `<rect x="-1300" y="-2000" width="3900" height="${bottom + 2000}" fill="${INK}" opacity="0.1"/>` +
    `<rect x="-1300" y="-2000" width="3900" height="${330 + 2000}" fill="url(#tr-vault)"/>` +
    `</g>`;
  // Dentro le nicchie: buio caldo, un velo d'ambra e un mucchio di monete.
  const nooks = bays
    .map(
      (c) =>
        `<path d="${opening(c, WALL_BOTTOM)} Z" fill="#2a1208" opacity="0.55"/>` +
        `<ellipse cx="${c}" cy="${WALL_BOTTOM - 20}" rx="120" ry="90" fill="url(#tr-nook)"/>` +
        coinPile(c, WALL_BOTTOM, 1.05),
    )
    .join("");
  const outlines =
    bays
      .map(
        (c) =>
          `<path d="${opening(c, WALL_BOTTOM)}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
      )
      .join("") +
    `<polygon points="${crevice}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
  const columns = piers
    .map((p) => image(column, p - PIER / 2, 208, PIER, WALL_BOTTOM + 4 - 208))
    .join("");
  // Il raggio dello spiraglio scende sulla roccia e sulla soglia; si allarga a stanza finita.
  const rays =
    `<polygon points="560,-60 720,-60 860,${FLOOR} 420,${FLOOR}" fill="url(#tr-ray)"/>` +
    group(
      "when-on sky-fade",
      `<polygon points="520,-60 760,-60 1000,${FLOOR} 280,${FLOOR}" fill="url(#tr-ray)"/>`,
    );
  return mask + wall + nooks + outlines + rays + columns;
}

function background(): string {
  const boulders = [-90, 190, 1090, 1370]
    .map((x, i) => image(boulder, x - 40, FLOOR - 60 - (i % 2) * 4, 86 - (i % 2) * 14))
    .join("");
  return [
    sky("pomeriggio"),
    cave(),
    // Zoccolo di muratura sotto la roccia.
    tiled("tr-bricks", bricks, WALL_BOTTOM, 64, 64),
    `<rect x="-1300" y="${WALL_BOTTOM}" width="3900" height="8" fill="${INK}" opacity="0.28"/>`,
    boulders,
    torch(452, 300),
    torch(828, 300),
    tiled("tr-floor", floorCenter, FLOOR + 63, 64, 64, 1100),
    tiled("tr-ledge", floorTop, FLOOR, 64, 64),
  ].join("");
}

/* --- chest: il primo forziere ---------------------------------------------- */

/** Monete che escono dal forziere: si alzano, girano su sé stesse e svaniscono. */
function risingCoins(): string {
  const coins: [number, number, number][] = [
    // [x di partenza, deriva laterale, ritardo (s)]
    [-52, -34, 0],
    [-18, -8, 0.5],
    [20, 24, 1.0],
    [52, 46, 1.5],
    [-34, 12, 2.0],
    [6, -26, 2.5],
  ];
  return coins
    .map(
      ([x, dx, delay], i) =>
        `<g transform="translate(${x} -176)"><g class="tr-coin" style="--dx: ${dx}px; --dy: ${-50 - i * 26}px; animation-delay: ${delay}s"><g class="tr-coin-spin" style="animation-delay: ${delay}s">${coin(15, 9)}</g></g></g>`,
    )
    .join("");
}

function chest(): string {
  const scale = 1.5;
  const closed = { w: 142 * scale, h: 124 * scale };
  const open = { w: 146 * scale, h: 150 * scale };
  // Le due immagini hanno il fondo alla stessa quota; 7 px di margine in basso.
  return (
    `<ellipse cx="0" cy="2" rx="130" ry="11" fill="${INK}" opacity="0.25"/>` +
    group(
      "bounce",
      group("when-off", image(chestClosed, -closed.w / 2, -closed.h + 7, closed.w, closed.h)) +
        group(
          "when-on",
          image(chestOpen, -open.w / 2, -open.h + 7, open.w, open.h) + risingCoins(),
        ) +
        // monete cadute sul pavimento, davanti
        coinPile(112, 8, 0.5) +
        at(-104, 4, coin(13, 7)),
    ) +
    group("when-on sparkles", sparkle(-124, -200, 38) + sparkle(120, -226, 30))
  );
}

/* --- scale: la bilancia del cambiavalute ------------------------------------ */

const BEAM_HALF = 128;
const PIVOT = -150;

/** Pila di monete sul piatto (con il fondo in (0, 0)). */
const stack = (count: number, dx = 0): string =>
  Array.from({ length: count }, (_, i) => at(dx + (i % 2 ? 5 : -4), -i * 7, coin(17, 7.5))).join(
    "",
  );

/**
 * Un piatto appeso al giogo: l'origine è il punto di aggancio. Il gruppo interno
 * si contro-ruota (`tr-hang`), così il piatto resta in verticale mentre il giogo
 * oscilla.
 */
function pan(side: -1 | 1, coins: number): string {
  const links = [0, 1, 2].map((i) => image(chain, -17, i * 20 - 4, 34)).join("");
  const rim = 86;
  const bowl =
    `<path d="M ${-62} ${rim} Q -52 ${rim + 36} 0 ${rim + 38} Q 52 ${rim + 36} 62 ${rim} Z" fill="#e0a83c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    `<ellipse cx="0" cy="${rim}" rx="62" ry="12" fill="#f2c45a" stroke="${INK}" stroke-width="5"/>` +
    `<ellipse cx="0" cy="${rim + 1}" rx="50" ry="7.5" fill="#b97f2a"/>`;
  const strings = [-1, 1]
    .map(
      (s) =>
        `<path d="M 0 50 L ${s * 58} ${rim - 2}" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M 0 50 L ${s * 58} ${rim - 2}" stroke="#d7a460" stroke-width="2.5" stroke-linecap="round" fill="none"/>`,
    )
    .join("");
  return at(
    side * BEAM_HALF,
    0,
    `<g class="tr-hang">${strings}${links}${bowl}${at(0, rim + 2, stack(coins))}</g>`,
  );
}

function scale(): string {
  const heavy = 4;
  const light = 1;
  const post =
    `<ellipse cx="0" cy="2" rx="104" ry="10" fill="${INK}" opacity="0.25"/>` +
    `<rect x="-62" y="-18" width="124" height="20" rx="10" fill="#c99a62" stroke="${INK}" stroke-width="5"/>` +
    image(column, -24, PIVOT + 6, 48, -PIVOT - 14);
  const yoke =
    `<g transform="translate(0 ${PIVOT})"><g class="tr-beam">` +
    image(beam, -BEAM_HALF - 12, -16, 2 * BEAM_HALF + 24, 36) +
    group("when-off", pan(-1, heavy) + pan(1, light)) +
    group("when-on", pan(-1, 3) + pan(1, 3)) +
    `</g>` +
    `<circle r="15" fill="#f2c45a" stroke="${INK}" stroke-width="5"/><circle r="5" fill="#b97f2a"/></g>`;
  return (
    group("bounce", post + yoke) +
    group("when-on sparkles", sparkle(-150, -90, 38) + sparkle(150, -56, 30) + sparkle(0, -250, 34))
  );
}

/* --- casket: lo scrigno delle radici ----------------------------------------- */

function casket(): string {
  const brick = 72;
  const body = 132;
  const top = -brick; // cima del piedistallo
  const pedestal = [-1.5, -0.5, 0.5]
    .map((k) => image(bricks, k * brick, -brick, brick + 0.5, brick))
    .join("");
  const gems: [string, number, number][] = [
    // [immagine, deriva laterale, ritardo (s)]
    [gemRed, -46, 0],
    [gemBlue, 38, 1.1],
    [gemGreen, -16, 1.9],
    [gemYellow, 56, 2.5],
  ];
  const rising = gems
    .map(
      ([href, dx, delay], i) =>
        `<g transform="translate(0 ${top - body * 0.55})"><g class="tr-gem-x" style="--dx: ${dx}px; --dy: ${-50 - i * 36}px; animation-delay: ${delay}s"><g class="tr-gem-y" style="animation-delay: ${delay}s"><g class="tr-gem-spin" style="animation-delay: ${delay}s">${image(href, -19, -19, 38)}</g></g></g></g>`,
    )
    .join("");
  const cx = -body / 2;
  const cy = top - body + 4;
  return (
    `<ellipse cx="0" cy="2" rx="124" ry="10" fill="${INK}" opacity="0.25"/>` +
    group(
      "bounce",
      pedestal +
        `<rect x="${-1.5 * brick}" y="${-brick}" width="${3 * brick}" height="${brick}" rx="8" fill="none" stroke="${INK}" stroke-width="5"/>` +
        group(
          "when-off",
          image(casketClosed, cx, cy, body) + image(lockRed, -34, cy + body / 2 - 40, 68),
        ) +
        group(
          "when-on",
          image(casketOpen, cx, cy, body) +
            `<g transform="translate(0 ${cy + body / 2 - 6})"><g class="tr-lock-pop">${image(lockRed, -34, -34, 68)}</g></g>` +
            rising,
        ),
    ) +
    group("when-on sparkles", sparkle(-92, -180, 36) + sparkle(94, -210, 30))
  );
}

/* --- sesame: la roccia che si apre --------------------------------------------- */

/**
 * L'uscita: un passaggio ad arco chiuso da due metà di roccia. Origine in alto al
 * centro (x = 640 nella scena); l'arco è lo stesso a ferro di cavallo delle
 * nicchie. La cornice scavata copre il bordo delle metà, che scivolano nel muro.
 */
function sesame(): string {
  const HALF = 104;
  const FRAME = 34;
  const SPRING = 330;
  const arch = (half: number, bottom: number): string => {
    const r = half * 1.16;
    return `M ${-half} ${bottom} L ${-half} ${SPRING} A ${r} ${r} 0 1 1 ${half} ${SPRING} L ${half} ${bottom} Z`;
  };
  const HOLE = arch(HALF, FLOOR);
  const OUTER = arch(HALF + FRAME, FLOOR);
  const TOP = 120;
  const HEIGHT = FLOOR - TOP;
  const grid = (x0: number, x1: number): string => {
    const tile = 96;
    let tiles = "";
    for (let y = TOP; y < FLOOR; y += tile)
      for (let x = x0; x < x1; x += tile) tiles += image(rock, x, y, tile + 0.5, tile + 0.5);
    return tiles;
  };
  // Il bordo di taglio è spezzato; le metà hanno un lato di sovrapposizione sotto la cornice.
  const teeth = (side: -1 | 1): string => {
    let d = "";
    for (let y = TOP; y <= FLOOR; y += 38) d += ` L ${((y / 38) % 2 ? 7 : -5) * side} ${y}`;
    return d;
  };
  const half = (side: -1 | 1): string => {
    const outer = side * (HALF + 18);
    const polygon = `M ${outer} ${TOP}${teeth(side)} L ${outer} ${FLOOR} Z`;
    const id = `tr-half-${side < 0 ? "l" : "r"}`;
    return group(
      `tr-half ${side < 0 ? "tr-half-l" : "tr-half-r"}`,
      `<defs><clipPath id="${id}"><path d="${polygon}"/></clipPath></defs>` +
        `<g clip-path="url(#${id})">${grid(side < 0 ? -HALF - 18 - 6 : -6, side < 0 ? 6 : HALF + 18 + 6)}` +
        `<rect x="${Math.min(0, side * (HALF + 18)) - 2}" y="${TOP}" width="${HALF + 22}" height="${HEIGHT}" fill="${INK}" opacity="0.2"/></g>` +
        `<path d="${polygon}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
    );
  };
  // Dietro la roccia: la scala che risale, nella luce dello spiraglio.
  const ladderTiles = Array.from({ length: 5 }, (_, i) =>
    image(ladder, -42, FLOOR - 60 - i * 62, 84, 64),
  ).join("");
  const passage =
    `<defs><clipPath id="tr-passage"><path d="${HOLE}"/></clipPath><linearGradient id="tr-passage-light" gradientUnits="userSpaceOnUse" x1="0" y1="${TOP}" x2="0" y2="${FLOOR}"><stop offset="0" stop-color="#ffe9a0"/><stop offset="0.55" stop-color="#e3a54a"/><stop offset="1" stop-color="#8a4f26"/></linearGradient></defs>` +
    `<g clip-path="url(#tr-passage)"><rect x="${-HALF}" y="${TOP}" width="${2 * HALF}" height="${HEIGHT}" fill="#26110a"/>` +
    group(
      "when-on",
      `<rect x="${-HALF}" y="${TOP}" width="${2 * HALF}" height="${HEIGHT}" fill="url(#tr-passage-light)"/>` +
        ladderTiles +
        `<rect x="${-HALF}" y="${TOP}" width="${2 * HALF}" height="40" fill="#fff6c0" opacity="0.5"/>`,
    ) +
    `</g>`;
  const frame =
    `<path d="${OUTER} ${HOLE}" fill="#a87a48" fill-rule="evenodd"/>` +
    `<path d="${OUTER} ${HOLE}" fill="${INK}" opacity="0.14" fill-rule="evenodd"/>` +
    `<path d="${HOLE}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="${OUTER}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
  // Conci della cornice: tacche radiali regolari lungo l'arco.
  const studs = [-1, 1]
    .map((s) =>
      [200, 250, 300, 350, 400, 450, 495]
        .map(
          (y) =>
            `<rect x="${s * (HALF + FRAME / 2) - 8}" y="${y}" width="16" height="30" rx="5" fill="#c99a62" stroke="${INK}" stroke-width="3.5"/>`,
        )
        .join(""),
    )
    .join("");
  const crack = group(
    "when-off",
    `<path d="M 0 ${TOP} L 6 190 L -5 250 L 7 310 L -6 370 L 5 430 L -3 ${FLOOR}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M 0 ${TOP} L 6 190 L -5 250 L 7 310 L -6 370 L 5 430 L -3 ${FLOOR}" fill="none" stroke="#ffd24a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>`,
  );
  const sill = `<rect x="${-HALF - FRAME - 12}" y="${FLOOR - 14}" width="${2 * (HALF + FRAME + 12)}" height="16" rx="8" fill="#e0b47a" stroke="${INK}" stroke-width="5"/>`;
  const puffs = [-1, 1]
    .map(
      (s) =>
        `<g transform="translate(${s * 70} ${FLOOR - 56})"><g class="tr-dust">${image(dust, -64, -64, 128)}</g></g>`,
    )
    .join("");
  return (
    passage +
    `<defs><clipPath id="tr-outer"><path d="${OUTER}"/></clipPath></defs>` +
    `<g clip-path="url(#tr-outer)">${half(-1)}${half(1)}</g>` +
    crack +
    frame +
    studs +
    sill +
    puffs +
    group("when-on sparkles", sparkle(-170, 190, 40) + sparkle(172, 330, 32) + sparkle(0, 150, 34))
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const TREASURE: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: {
        sesame: { x: 640, y: 0, scale: 1 },
        chest: { x: 300, y: FLOOR, scale: 1 },
        scale: { x: 640, y: 600, scale: 0.85 },
        casket: { x: 988, y: FLOOR, scale: 1 },
      },
    },
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: {
        sesame: { x: 640, y: 0, scale: 1 },
        chest: { x: 478, y: 752, scale: 0.7 },
        scale: { x: 640, y: 578, scale: 0.66 },
        casket: { x: 806, y: 752, scale: 0.7 },
      },
    },
  },
  background,
  artwork: { sesame, chest, scale, casket },
  layers: ["sesame", "chest", "casket", "scale"],
  icons: {
    chest: icon(chestClosed),
    scale: icon(beam),
    casket: icon(gemRed),
    sesame: icon(rock),
  },
};
