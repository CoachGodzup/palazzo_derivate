/**
 * La sala dei quaranta ladroni (stanza segreta, sottoterra).
 *
 * Una caverna scavata nella roccia, sottoterra: il cielo comune
 * (`sky("pomeriggio")`) è il buio caldo con lo spiraglio dorato in alto, visibile
 * da una fessura sopra la porta e nelle nicchie ad arco ai lati. Il pavimento è
 * di lastre di arenaria in prospettiva frontale (come la cucina), con un
 * tappeto che porta alla porta, tappeti sotto i meccanismi e mucchi di monete
 * fissi; a stanza finita si scalda alla luce delle torce e dello spiraglio e
 * l'oro riflette. Tutti gli oggetti sono visti di fronte. I quattro meccanismi:
 *
 * - `chest`: il primo forziere (FreeArt Treasure Chest di spriteattack, CC0);
 *   spento è chiuso, acceso il coperchio si apre sull'oro;
 * - `scale`: la bilancia del cambiavalute, in un posto suo (a destra in
 *   orizzontale, davanti in verticale); spenta pende sotto il peso delle
 *   monete, accesa il giogo oscilla smorzandosi e si ferma in equilibrio, con
 *   l'ago che si allinea al segno;
 * - `casket`: lo scrigno delle radici (disegnato in codice, col segno di
 *   radice sul coperchio); spento è chiuso col lucchetto rosso, acceso il
 *   lucchetto cade a terra, il coperchio si apre e le gemme brillano dentro;
 * - `sesame` (l'uscita): la roccia che chiude il passaggio, in una cornice
 *   scavata. Spenta è intera, scura, con una crepa al centro; accesa le due
 *   metà scivolano di lato con un tremolio, sbuffa la polvere e dietro compare
 *   la scala che risale al bazar, nella luce dorata.
 *
 * Niente decorazioni sparse: il movimento viene solo dai meccanismi. Scenario e
 * meccanismi sono immagini pronte (`assets/treasure/`, `assets/sky/` e
 * `assets/tower/`); in codice si disegnano le monete (un solo modulo riusato
 * con `<use>`), i tappeti, il pavimento, i piatti della bilancia, lo scrigno,
 * le nicchie, la cornice di roccia, la crepa, i raggi di luce. Crediti in
 * `CREDITS.md`.
 */
import "./treasure.css";
import type { SceneDefinition } from "../scene";
import { sky } from "./sky";
import beam from "../assets/treasure/beam.svg";
import bricks from "../assets/treasure/bricks.svg";
import chestClosed from "../assets/treasure/chest_closed.svg";
import chestOpen from "../assets/treasure/chest_open.svg";
import gemBlue from "../assets/treasure/gem_blu.svg";
import gemGreen from "../assets/treasure/gem_verde.svg";
import gemRed from "../assets/treasure/gem_rossa.svg";
import gemYellow from "../assets/treasure/gem_gialla.svg";
import ladder from "../assets/treasure/ladder_mid.svg";
import rock from "../assets/treasure/rock_center.svg";
import chain from "../assets/tower/kenney/chain.svg";
import column from "../assets/tower/arch/column.png";
import { torch } from "../torch";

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

/** Fascia orizzontale ottenuta ripetendo un'immagine. */
function tiled(id: string, href: string, y: number, w: number, h: number, height = h): string {
  return (
    `<defs><pattern id="${id}" x="0" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${image(href, 0, 0, w + 0.5, h + 0.5)}</pattern></defs>` +
    `<rect x="-1300" y="${y}" width="3900" height="${height}" fill="url(#${id})"/>`
  );
}

/* --- Monete: un solo modulo, riusato con <use> ----------------------------- */

/** Moduli delle monete (disco visto di fronte, due tinte); definiti nello sfondo. */
const COIN_DEFS =
  `<defs>` +
  [
    ["tr-coin-a", GOLD, "#d99a00"],
    ["tr-coin-b", "#ffb81f", "#c98400"],
  ]
    .map(
      ([id, fill, ring]) =>
        `<g id="${id}"><circle r="15" fill="${fill}" stroke="${INK}" stroke-width="3.5"/>` +
        `<circle r="8.5" fill="none" stroke="${ring}" stroke-width="2.5"/>` +
        `<path d="M -10 -3 A 10.5 10.5 0 0 1 0 -10" fill="none" stroke="${GOLD_LIGHT}" stroke-width="2.5" stroke-linecap="round"/></g>`,
    )
    .join("") +
  `</defs>`;

const coinUse = (x: number, y: number, k: number): string =>
  `<use href="#tr-coin-${k % 2 ? "b" : "a"}" transform="translate(${x} ${y}) rotate(${((k * 53) % 41) - 20})"/>`;

/**
 * Mucchio di monete visto di fronte, appoggiato a terra con la base in (cx, y):
 * file di dischi che si restringono, più qualche moneta caduta di taglio.
 * Dietro ha un alone dorato che si accende a stanza finita (`when-on`).
 */
function coinHeap(cx: number, y: number, scale = 1, rows = 5): string {
  let coins = "";
  for (let j = rows - 1; j >= 0; j -= 1) {
    const n = rows - j + 1;
    for (let i = 0; i < n; i += 1)
      coins += coinUse((i - (n - 1) / 2) * 25, -14 - j * 19, i + j * 3);
  }
  const fallen =
    `<g transform="translate(${-(rows + 1) * 12 - 22} -5)">${flatCoin()}</g>` +
    `<g transform="translate(${(rows + 1) * 12 + 30} -4)">${flatCoin()}</g>`;
  const glow = group(
    "when-on",
    `<ellipse cx="0" cy="-6" rx="${(rows + 2) * 17}" ry="14" fill="#ffe58a" opacity="0.45"/>`,
  );
  return `<g transform="translate(${cx} ${y}) scale(${scale})">${glow}${coins}${fallen}</g>`;
}

/** Moneta caduta, di taglio. */
const flatCoin = (): string =>
  `<rect x="-15" y="-4" width="30" height="8" rx="4" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`;

/** Pila di monete di taglio, con il fondo in (0, 0). */
const stack = (count: number): string =>
  Array.from({ length: count }, (_, i) =>
    at(
      i % 2 ? 3 : -3,
      -4 - i * 8,
      `<rect x="-17" y="-4" width="34" height="8.5" rx="4.2" fill="${i % 2 ? "#ffb81f" : GOLD}" stroke="${INK}" stroke-width="3"/>`,
    ),
  ).join("");

/* --- Pavimento: lastre di arenaria in prospettiva frontale ----------------- */

const VANISH = 250;
const ROWS = [1, 0.86, 0.74, 0.64, 0.55, 0.48, 0.42, 0.36, 0.31, 0.27];
const rowY = (k: number): number => VANISH + (FLOOR - VANISH) / (ROWS[k] ?? 0.27);
/** Ingrandimento del pavimento alla quota y (1 sulla soglia). */
const depth = (y: number): number => (y - VANISH) / (FLOOR - VANISH);
/** Punto del pavimento: u è l'ascissa rispetto al centro alla quota della soglia. */
const ground = (u: number, y: number): string =>
  `${(640 + u * depth(y)).toFixed(1)},${y.toFixed(1)}`;
/** Ascissa `u` che corrisponde allo schermo x alla quota y. */
const toU = (x: number, y: number): number => (x - 640) / depth(y);

const SLAB_TONES = ["#c9a874", "#bd9a68", "#d3b585", "#b59363"];
const SLAB = 130;

function floor(): string {
  const last = rowY(ROWS.length - 1);
  const fills: string[] = SLAB_TONES.map(() => "");
  let bevel = "";
  for (let k = 0; k < ROWS.length - 1; k += 1) {
    const y0 = rowY(k);
    const y1 = rowY(k + 1);
    for (let i = -14; i <= 14; i += 1) {
      const u0 = (i + (k % 2) * 0.5) * SLAB;
      const u1 = u0 + SLAB;
      const tone = (((i * 7 + k * 3 + ((i * k) % 5)) % 4) + 4) % 4;
      fills[tone] +=
        `M${ground(u0, y0)} L${ground(u1, y0)} L${ground(u1, y1)} L${ground(u0, y1)} Z `;
      bevel += `M${ground(u0, y0 + 2.5)} L${ground(u1, y0 + 2.5)} `;
    }
  }
  const slabs = fills
    .map(
      (d, i) =>
        `<path d="${d}" fill="${SLAB_TONES[i]}" stroke="#6b4a2e" stroke-width="3" stroke-linejoin="round"/>`,
    )
    .join("");
  const shade =
    `<defs><linearGradient id="tr-floor-shade" gradientUnits="userSpaceOnUse" x1="0" y1="${FLOOR}" x2="0" y2="${FLOOR + 130}"><stop offset="0" stop-color="#2a140c" stop-opacity="0.5"/><stop offset="1" stop-color="#2a140c" stop-opacity="0"/></linearGradient></defs>` +
    `<rect x="-1300" y="${FLOOR}" width="3900" height="130" fill="url(#tr-floor-shade)"/>`;
  return (
    `<rect x="-1300" y="${FLOOR}" width="3900" height="${last - FLOOR + 400}" fill="#bd9a68"/>` +
    slabs +
    `<path d="${bevel}" fill="none" stroke="#f7e6c0" stroke-width="2" opacity="0.45" stroke-linecap="round"/>` +
    shade +
    `<rect x="-1300" y="${FLOOR - 3}" width="3900" height="7" fill="${INK}"/>`
  );
}

/**
 * Tappeto rettangolare nel pavimento: da `u0` a `u1` (ascisse alla quota della
 * soglia) e da `yTop` a `yBottom`, con bordo d'oro, un filare di losanghe e le
 * frange alle due estremità.
 */
function rug(u0: number, u1: number, yTop: number, yBottom: number, body: string): string {
  const quad = (a0: number, a1: number, ya: number, yb: number): string =>
    `M${ground(a0, ya)} L${ground(a1, ya)} L${ground(a1, yb)} L${ground(a0, yb)} Z`;
  const edge = 0.16 * (u1 - u0);
  const inset = (y0: number, y1: number): number => Math.min(0.1 * (y1 - y0), 14);
  const yi0 = yTop + inset(yTop, yBottom);
  const yi1 = yBottom - inset(yTop, yBottom);
  const mid = (u0 + u1) / 2;
  const rows = Math.max(2, Math.round((yBottom - yTop) / 60));
  let diamonds = "";
  for (let r = 0; r < rows; r += 1) {
    const a = yi0 + ((yi1 - yi0) * r) / rows;
    const b = yi0 + ((yi1 - yi0) * (r + 1)) / rows;
    const m = (a + b) / 2;
    const w = (u1 - u0) * 0.2;
    diamonds += `<path d="M${ground(mid, a + 3)} L${ground(mid + w, m)} L${ground(mid, b - 3)} L${ground(mid - w, m)} Z" fill="#f2c45a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  }
  let fringe = "";
  for (const y of [yTop, yBottom])
    for (let u = u0 + edge * 0.4; u <= u1 - edge * 0.3; u += (u1 - u0) / 14)
      fringe += `M${ground(u, y)} L${ground(u, y + (y === yTop ? -9 : 9) * 0.6)} `;
  return (
    `<path d="${quad(u0, u1, yTop, yBottom)}" fill="#e0a83c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="${quad(u0 + edge * 0.45, u1 - edge * 0.45, yTop + 4, yBottom - 4)}" fill="${body}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<path d="${quad(u0 + edge, u1 - edge, yi0, yi1)}" fill="${INK}" opacity="0.16"/>` +
    diamonds +
    `<path d="${fringe}" stroke="#e8cf9a" stroke-width="3" stroke-linecap="round" fill="none"/>`
  );
}

/** Tappeti e mucchi fissi sul pavimento; alcuni solo in una delle due inquadrature. */
function floorDecor(): string {
  const CRIMSON = "#a3302a";
  const TEAL = "#2d727c";
  const runner = rug(-72, 72, FLOOR + 14, 1000, CRIMSON);
  // Orizzontale: un tappeto sotto forziere e scrigno, uno sotto la bilancia.
  const landscape =
    rug(toU(96, 600), toU(500, 600), 574, 690, TEAL) +
    rug(toU(836, 600), toU(1166, 600), 574, 690, TEAL) +
    coinHeap(1196, 585, 0.7, 4);
  // Verticale: un tappeto sotto ciascuno dei due meccanismi laterali, mucchi ai lati della bilancia.
  const portrait =
    rug(toU(376, 660), toU(544, 660), 630, 716, TEAL) +
    rug(toU(736, 660), toU(904, 660), 630, 716, TEAL) +
    coinHeap(430, 800, 0.7, 3) +
    coinHeap(850, 800, 0.7, 3);
  return runner + group("tr-land", landscape) + group("tr-port", portrait);
}

/** A stanza finita: il pavimento si scalda alla luce delle torce e dello spiraglio. */
function floorWarmth(): string {
  const warm = (cx: number, id: string): string =>
    `<ellipse cx="${cx}" cy="${FLOOR + 50}" rx="330" ry="120" fill="url(#${id})"/>`;
  return group(
    "when-on sky-fade",
    `<defs><radialGradient id="tr-warm"><stop offset="0" stop-color="#ff9a2e" stop-opacity="0.5"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="tr-spill" gradientUnits="userSpaceOnUse" x1="0" y1="${FLOOR}" x2="0" y2="900"><stop offset="0" stop-color="#ffe49a" stop-opacity="0.6"/><stop offset="1" stop-color="#ffd060" stop-opacity="0"/></linearGradient></defs>` +
      warm(452, "tr-warm") +
      warm(828, "tr-warm") +
      `<polygon points="502,${FLOOR + 14} 778,${FLOOR + 14} 1010,900 270,900" fill="url(#tr-spill)"/>`,
  );
}

/* --- Sfondo: roccia, nicchie, spiraglio, torce, pavimento ------------------ */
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
        // niente mucchio nella nicchia dietro la bilancia (948): il giogo gli passerebbe davanti
        (c === 948 ? "" : coinHeap(c, WALL_BOTTOM, 0.9, 4)),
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
  return [
    sky("pomeriggio"),
    COIN_DEFS,
    cave(),
    // Zoccolo di muratura sotto la roccia.
    tiled("tr-bricks", bricks, WALL_BOTTOM, 64, 64),
    `<rect x="-1300" y="${WALL_BOTTOM}" width="3900" height="8" fill="${INK}" opacity="0.28"/>`,
    torch(452, 300),
    torch(828, 300),
    floor(),
    floorDecor(),
    floorWarmth(),
  ].join("");
}
/* --- chest: il primo forziere ---------------------------------------------- */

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
        group("when-on", image(chestOpen, -open.w / 2, -open.h + 7, open.w, open.h)) +
        // monete cadute a terra, davanti
        coinHeap(132, 8, 0.42, 3) +
        at(-112, 2, flatCoin()),
    )
  );
}

/* --- scale: la bilancia del cambiavalute ------------------------------------ */

const BEAM_HALF = 104;
const PIVOT = -182;
const PAN_HALF = 56;

/**
 * Un piatto appeso al giogo: l'origine è il punto di aggancio. Il gruppo interno
 * si contro-ruota (`tr-hang`), così il piatto resta in verticale mentre il giogo
 * oscilla. Visto di fronte: la scodella è una mezza luna con l'orlo dritto.
 */
function pan(side: -1 | 1, coins: number): string {
  const links = [0, 1, 2].map((i) => image(chain, -17, i * 20 - 4, 34)).join("");
  const rim = 88;
  const bowl =
    `<path d="M ${-PAN_HALF} ${rim} Q ${-PAN_HALF + 4} ${rim + 38} 0 ${rim + 40} Q ${PAN_HALF - 4} ${rim + 38} ${PAN_HALF} ${rim} Z" fill="#e0a83c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M ${-PAN_HALF + 12} ${rim + 12} Q ${-PAN_HALF + 16} ${rim + 28} -8 ${rim + 32}" fill="none" stroke="#fff0b0" stroke-width="4" stroke-linecap="round"/>` +
    `<rect x="${-PAN_HALF - 5}" y="${rim - 6}" width="${2 * PAN_HALF + 10}" height="10" rx="5" fill="#f2c45a" stroke="${INK}" stroke-width="5"/>`;
  const strings = [-1, 1]
    .map(
      (s) =>
        `<path d="M 0 50 L ${s * (PAN_HALF - 2)} ${rim - 4}" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M 0 50 L ${s * (PAN_HALF - 2)} ${rim - 4}" stroke="#d7a460" stroke-width="2.5" stroke-linecap="round" fill="none"/>`,
    )
    .join("");
  return at(
    side * BEAM_HALF,
    0,
    `<g class="tr-hang">${strings}${links}${bowl}${at(0, rim - 6, stack(coins))}</g>`,
  );
}

function scale(): string {
  const post =
    `<ellipse cx="0" cy="2" rx="112" ry="10" fill="${INK}" opacity="0.25"/>` +
    `<rect x="-78" y="-22" width="156" height="24" rx="12" fill="#c99a62" stroke="${INK}" stroke-width="5"/>` +
    `<rect x="-54" y="-44" width="108" height="26" rx="10" fill="#d9b07a" stroke="${INK}" stroke-width="5"/>` +
    image(column, -24, PIVOT + 6, 48, -PIVOT - 48);
  // Il segno fisso dell'equilibrio: l'ago del giogo gli si allinea.
  const markY = PIVOT + 92;
  const mark =
    `<rect x="-34" y="${markY + 2}" width="68" height="12" rx="6" fill="#f2e2bd" stroke="${INK}" stroke-width="4"/>` +
    `<rect x="-3" y="${markY + 2}" width="6" height="12" fill="#2f9a4f" stroke="${INK}" stroke-width="2"/>`;
  const needle = `<path d="M -7 4 L 0 ${markY - PIVOT + 2} L 7 4 Z" fill="#c0392b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  const yoke =
    `<g transform="translate(0 ${PIVOT})"><g class="tr-beam">` +
    image(beam, -BEAM_HALF - 12, -16, 2 * BEAM_HALF + 24, 36) +
    needle +
    group("when-off", pan(-1, 5) + pan(1, 1)) +
    group("when-on", pan(-1, 3) + pan(1, 3)) +
    `</g>` +
    `<circle r="15" fill="#f2c45a" stroke="${INK}" stroke-width="5"/><circle r="5" fill="#b97f2a"/></g>`;
  return group("bounce", post + mark + yoke);
}

/* --- casket: lo scrigno delle radici ----------------------------------------- */

/** Lucchetto rosso visto di fronte, col centro del corpo in (0, 0). */
const padlock = (): string =>
  `<path d="M -13 -8 V -22 A 13 13 0 0 1 13 -22 V -8" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>` +
  `<path d="M -13 -8 V -22 A 13 13 0 0 1 13 -22 V -8" fill="none" stroke="#d5dbe2" stroke-width="5" stroke-linecap="round"/>` +
  `<rect x="-23" y="-10" width="46" height="38" rx="9" fill="#d63c2f" stroke="${INK}" stroke-width="5"/>` +
  `<path d="M -15 -2 H 8" stroke="#ff8a78" stroke-width="4" stroke-linecap="round"/>` +
  `<circle cx="0" cy="8" r="5" fill="${INK}"/><path d="M -2.5 10 L -3.5 20 H 3.5 L 2.5 10 Z" fill="${INK}"/>`;

/** Scrigno visto di fronte, disegnato in codice; la base è in (0, 0). */
function casket(): string {
  const W = 84;
  const WOOD = "#8a4a26";
  const BRONZE = "#c99a62";
  const lidShape = `M -92 -84 L -92 -108 Q -92 -148 0 -148 Q 92 -148 92 -108 L 92 -84 Z`;
  const rivets = (y: number): string =>
    [-1, 1].map((s) => `<circle cx="${s * 54}" cy="${y}" r="3" fill="#7a4f22"/>`).join("");
  const band = (x: number, y: number, h: number): string =>
    `<rect x="${x}" y="${y}" width="16" height="${h}" fill="${BRONZE}" stroke="${INK}" stroke-width="4"/>`;
  const body =
    `<rect x="${-W}" y="-84" width="${2 * W}" height="84" rx="9" fill="${WOOD}" stroke="${INK}" stroke-width="5"/>` +
    `<path d="M ${-W + 8} -56 H ${W - 8} M ${-W + 8} -28 H ${W - 8}" stroke="#6a3a1c" stroke-width="4" stroke-linecap="round"/>` +
    band(-62, -84, 84) +
    band(46, -84, 84) +
    rivets(-70) +
    rivets(-14);
  // Segno di radice sulla placca del coperchio.
  const plaque =
    `<rect x="-26" y="-140" width="52" height="32" rx="8" fill="${BRONZE}" stroke="${INK}" stroke-width="4"/>` +
    `<path d="M -14 -123 L -8 -116 L 0 -133 H 14" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const lidClosed =
    `<defs><clipPath id="tr-lid"><path d="${lidShape}"/></clipPath></defs>` +
    `<path d="${lidShape}" fill="#a65f33"/>` +
    `<g clip-path="url(#tr-lid)">${band(-62, -150, 70)}${band(46, -150, 70)}<path d="M -90 -108 H 90" stroke="#7a4220" stroke-width="4"/></g>` +
    `<path d="${lidShape}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    plaque;
  const lock = at(0, -66, padlock());
  // Aperto: il coperchio è ribaltato all'indietro, si vede la fodera; le gemme brillano.
  const lidBack =
    `<path d="M -88 -90 L -80 -180 Q 0 -204 80 -180 L 88 -90 Z" fill="#6a3a1c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M -70 -98 L -64 -168 Q 0 -186 64 -168 L 70 -98 Z" fill="#f0b43a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M -50 -108 L -46 -158 Q -30 -166 -20 -164" fill="none" stroke="#fff0a8" stroke-width="5" stroke-linecap="round"/>`;
  const glow = `<ellipse class="tr-glow" cx="0" cy="-118" rx="92" ry="52" fill="url(#tr-casket-glow)"/>`;
  const gems: [string, number, number, number][] = [
    // [immagine, x, y, ritardo]
    [gemRed, -52, -112, 0],
    [gemBlue, -18, -126, 0.6],
    [gemGreen, 18, -118, 1.2],
    [gemYellow, 52, -110, 1.8],
    [gemRed, 0, -142, 2.4],
  ];
  const jewels = gems
    .map(
      ([href, x, y, delay]) =>
        `<g transform="translate(${x} ${y})"><g class="tr-gem" style="animation-delay: ${delay}s">${image(href, -23, -23, 46)}</g></g>`,
    )
    .join("");
  const lip = `<rect x="${-W - 5}" y="-92" width="${2 * W + 10}" height="14" rx="7" fill="${BRONZE}" stroke="${INK}" stroke-width="5"/>`;
  return (
    `<defs><radialGradient id="tr-casket-glow"><stop offset="0" stop-color="#fff2a0" stop-opacity="0.9"/><stop offset="1" stop-color="#ffd24a" stop-opacity="0"/></radialGradient></defs>` +
    `<ellipse cx="0" cy="2" rx="118" ry="10" fill="${INK}" opacity="0.25"/>` +
    group(
      "bounce",
      group("when-off", body + lidClosed + lock) +
        group("when-on", lidBack + glow + jewels + body + lip),
    ) +
    // Il lucchetto cade a terra davanti allo scrigno e resta lì.
    group("when-on", at(0, -66, `<g class="tr-lock-fall">${padlock()}</g>`))
  );
}

/** Nuvola di polvere (cerchi sovrapposti con un solo contorno). */
function puff(): string {
  const dots: [number, number, number][] = [
    [-26, 6, 24],
    [0, -8, 28],
    [28, 6, 24],
    [-8, 18, 22],
    [16, 20, 20],
  ];
  return (
    dots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${INK}"/>`).join("") +
    dots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e6d2ad"/>`).join("")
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
        `<g transform="translate(${s * 70} ${FLOOR - 40})"><g class="tr-dust">${puff()}</g></g>`,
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
    puffs
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const TREASURE: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 90, y: 70, width: 1100, height: 590 },
      places: {
        sesame: { x: 640, y: 0, scale: 1 },
        chest: { x: 192, y: 622, scale: 0.95 },
        casket: { x: 404, y: 626, scale: 0.93 },
        scale: { x: 1000, y: 624, scale: 1 },
      },
    },
    portrait: {
      focus: { x: 370, y: 120, width: 540, height: 700 },
      places: {
        sesame: { x: 640, y: 0, scale: 1 },
        chest: { x: 452, y: 680, scale: 0.72 },
        casket: { x: 826, y: 680, scale: 0.82 },
        scale: { x: 640, y: 776, scale: 0.8 },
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
