/**
 * La torre degli ingranaggi (tema "officina"): l'interno di un campanile.
 *
 * Sullo sfondo, in penombra: il muro con le bifore sul cielo, il castello di
 * travi, il movimento dell'orologio (ruote scure legate da assi), il pendolo e
 * i contrappesi ai lati; tutto gira o oscilla piano solo a torre completata.
 * Dal portale scendono i gradini (`stairs()`): i tre meccanismi a terra stanno
 * sullo stesso gradino, legati da un albero di trasmissione (`drive()`, che
 * cambia gradino con l'inquadratura: `PLACES`). Davanti, chiari e colorati,
 * quattro meccanismi di sagoma diversa:
 *
 * - `pair`: ruota grande e piccola su due montanti, manovella e contagiri;
 * - `eccentric`: una camma che gira fuori centro e un maglio che la segue;
 * - `root`: un argano che solleva un secchio verso il piano di sopra;
 * - `great` (l'uscita): il quadrante dell'orologio sopra il portale; le
 *   lancette girano e le ante si aprono sulla scala.
 *
 * Ogni pezzo che gira è disegnato attorno al suo perno, nell'origine del suo
 * gruppo (`pivot()`), e ruota con `transform-origin: 0 0` (`tower.css`).
 * Asset: Kenney (`assets/tower/kenney/` e altre sale), viste frontali della
 * demo-4 (`assets/tower/arch/`), Openclipart (`assets/tower/clock/`,
 * `assets/tower/floor/`); travi, gradini e pendolo sono disegnati in codice.
 * Crediti in `CREDITS.md`.
 */
import "./tower.css";
import type { SceneDefinition } from "./scene";
import { sky } from "./rooms/sky";
import clockBack from "./assets/tower/clock/clock_back.svg";
import ladder from "./assets/treasure/ladder_mid.svg";
import bucket from "./assets/fountains/bucket.svg";
import floorLattice from "./assets/tower/floor/floor_lattice.svg";
import column from "./assets/tower/arch/column.png";
import dado from "./assets/tower/arch/dado.png";
import doorLeft from "./assets/tower/arch/door-left.png";
import doorRight from "./assets/tower/arch/door-right.png";
import portal from "./assets/tower/arch/portal.png";
import wall from "./assets/tower/arch/wall.png";
import chain from "./assets/tower/kenney/chain.svg";
import crate from "./assets/tower/kenney/block_planks.svg";
import gearBrass from "./assets/tower/kenney/gear_brass.svg";
import gearCopper from "./assets/tower/kenney/gear_copper.svg";
import gearTeal from "./assets/tower/kenney/gear_teal.svg";
import torchA from "./assets/tower/kenney/torch_on_a.svg";
import torchB from "./assets/tower/kenney/torch_on_b.svg";
import torchOff from "./assets/tower/kenney/torch_off.svg";
import weight from "./assets/tower/kenney/weight.svg";

/** Quota del pavimento, uguale a quella della corte. */
const FLOOR = 522;

type Place = { x: number; y: number; scale: number };
type FloorKind = "pair" | "eccentric" | "root";

/**
 * Dove stanno i tre meccanismi a terra: tutti sullo stesso gradino (il primo
 * in orizzontale, il terzo in verticale), così lo sfondo sa dove stendere
 * l'albero di trasmissione e le cinghie.
 */
const PLACES: Record<"landscape" | "portrait", Record<FloorKind, Place>> = {
  landscape: {
    eccentric: { x: 300, y: 582, scale: 0.88 },
    root: { x: 495, y: 582, scale: 0.84 },
    pair: { x: 1000, y: 582, scale: 0.9 },
  },
  portrait: {
    eccentric: { x: 432, y: 702, scale: 0.72 },
    root: { x: 866, y: 702, scale: 0.72 },
    pair: { x: 640, y: 702, scale: 0.72 },
  },
};

/** Perno principale di ogni meccanismo, nelle sue coordinate: lì arriva la cinghia. */
const DRIVE: Record<FloorKind, { x: number; y: number }> = {
  eccentric: { x: 0, y: -80 },
  root: { x: 0, y: -86 },
  pair: { x: -30, y: -130 },
};

/** I gradini che scendono dal portale: passo di 60, pedata di 30 vista di scorcio. */
const STEP = 60;
const TREAD = 30;
const STEPS = 5;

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

function hangingChain(x: number, from: number, links: number, size = 56): string {
  return Array.from({ length: links }, (_, i) =>
    image(chain, x - size / 2, from + i * size, size),
  ).join("");
}

/** Ruota dentata in ombra sul muro: gira piano solo a torre completata. */
function shadowWheel(href: string, x: number, y: number, size: number, turn: "cw" | "ccw"): string {
  return at(x, y, group(`tw-far tw-far-${turn}`, image(href, -size / 2, -size / 2, size)));
}

/** Asse di ferro fra due ruote lontane. */
const shaft = (x1: number, y1: number, x2: number, y2: number, width = 12): string =>
  `<line class="tw-shaft" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${width}"/>`;

/**
 * Trave di legno squadrata: una sola sagoma piena, con contorno, una fascia di
 * luce sul lato e due venature. Disegnata in codice (è un raccordo): le tavole
 * dei pack, ripetute a questo spessore, mostrano le giunture.
 */
function beam(x: number, y: number, length: number, thickness: number, vertical = false): string {
  const [w, h] = vertical ? [thickness, length] : [length, thickness];
  const t = thickness;
  const light = vertical
    ? `<rect x="${x + t * 0.16}" y="${y + 4}" width="${t * 0.22}" height="${h - 8}" fill="#e39a62"/>`
    : `<rect x="${x + 4}" y="${y + t * 0.16}" width="${w - 8}" height="${t * 0.22}" fill="#e39a62"/>`;
  const grain = [0.58, 0.78]
    .map((f) =>
      vertical
        ? `<line x1="${x + t * f}" y1="${y + 10}" x2="${x + t * f}" y2="${y + h - 10}" stroke="#8a4526" stroke-width="2.5" stroke-dasharray="${t * 2.4} ${t * 0.9}"/>`
        : `<line x1="${x + 10}" y1="${y + t * f}" x2="${x + w - 10}" y2="${y + t * f}" stroke="#8a4526" stroke-width="2.5" stroke-dasharray="${t * 2.4} ${t * 0.9}"/>`,
    )
    .join("");
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#c46a3a" stroke="#3a2418" stroke-width="5"/>` +
    light +
    grain
  );
}

/** Il castello di legno del campanile: montanti, traverse e il solaio di sopra. */
function timber(): string {
  return group(
    "tw-timber",
    [
      beam(-1300, -70, 3900, 72),
      beam(-1300, -340, 3900, 72),
      beam(-1300, -610, 3900, 72),
      ...[-560, 108, 1102, 1790].map((x) => beam(x, -900, FLOOR + 900, 72, true)),
    ].join(""),
  );
}

/** Il movimento lontano: ruote in ombra legate da assi, fino al quadrante. */
function farWorks(): string {
  return group(
    "tw-works",
    [
      shaft(640, -700, 640, 130, 14),
      shaft(1000, -700, 1000, -40, 14),
      shaft(200, -700, 200, 120, 10),
      shaft(1340, -700, 1340, 160, 10),
      shadowWheel(gearCopper, 1000, -40, 236, "ccw"),
      shadowWheel(gearBrass, 1190, 40, 140, "cw"),
      shadowWheel(gearCopper, 1340, 160, 120, "ccw"),
      shadowWheel(gearBrass, 790, -150, 120, "ccw"),
      shadowWheel(gearTeal, 200, 60, 150, "ccw"),
      shadowWheel(gearCopper, 90, -60, 110, "cw"),
      shadowWheel(gearBrass, 520, -300, 170, "cw"),
    ].join(""),
  );
}

/** Una luce ad arco nel muro: `half` è metà larghezza, l'arco è a tutto sesto. */
interface Lancet {
  cx: number;
  half: number;
  spring: number;
  bottom: number;
}

const WINDOW_BOTTOM = 400;
/**
 * Le bifore: due luci divise da una colonnina. Una all'estrema sinistra e una
 * all'estrema destra dell'inquadratura, altre due oltre i montanti per gli
 * schermi larghi.
 */
const BIFORE = [-330, 270, 1020, 1610];
const LANCETS: Lancet[] = BIFORE.flatMap((cx) =>
  [-1, 1].map((side) => ({ cx: cx + side * 34, half: 24, spring: 170, bottom: WINDOW_BOTTOM })),
);

const lancetPath = ({ cx, half, spring, bottom }: Lancet): string =>
  `M ${cx - half} ${bottom} L ${cx - half} ${spring} A ${half} ${half} 0 0 1 ${cx + half} ${spring} L ${cx + half} ${bottom} Z`;

/** Maschera che apre le finestre nel muro (e nella sua penombra). */
const windowMask = (): string =>
  `<defs><mask id="tw-windows" maskUnits="userSpaceOnUse" x="-1300" y="-2400" width="3900" height="${FLOOR + 2400}">` +
  `<rect x="-1300" y="-2400" width="3900" height="${FLOOR + 2400}" fill="#fff"/>` +
  LANCETS.map((l) => `<path d="${lancetPath(l)}" fill="#000"/>`).join("") +
  `</mask></defs>`;

/** Strombatura in pietra, contorno, davanzale e colonnina delle bifore. */
function windowFrames(): string {
  const frames = LANCETS.map(
    (l) =>
      `<path d="${lancetPath(l)}" fill="none" stroke="#c9a77a" stroke-width="16" stroke-linejoin="round"/>` +
      `<path d="${lancetPath(l)}" fill="none" stroke="#3a2418" stroke-width="5" stroke-linejoin="round"/>`,
  ).join("");
  const details = BIFORE.map(
    (cx) =>
      image(column, cx - 10, 166, 20, WINDOW_BOTTOM - 166) +
      `<rect x="${cx - 74}" y="${WINDOW_BOTTOM}" width="148" height="16" rx="4" fill="#d8b98c" stroke="#3a2418" stroke-width="4"/>`,
  ).join("");
  return frames + details;
}

/**
 * L'albero di trasmissione steso sul gradino dei meccanismi: una cinghia sale
 * da una puleggia dell'albero al perno di ognuno. È tutta una macchina: ogni
 * ruota ne trascina un'altra. Cambia gradino con l'inquadratura.
 */
function drive(layout: "landscape" | "portrait"): string {
  const places = PLACES[layout];
  const top = places.pair.y;
  const axle = top + 8;
  const xs = Object.values(places).map((p) => p.x);
  const [x1, x2] = [Math.min(...xs) - 60, Math.max(...xs) + 60];
  const belts = (Object.keys(DRIVE) as FloorKind[])
    .map((kind) => {
      const place = places[kind];
      const hx = place.x + DRIVE[kind].x * place.scale;
      const hy = place.y + DRIVE[kind].y * place.scale;
      const belt = `M ${hx - 9} ${hy} L ${hx - 14} ${axle} M ${hx + 9} ${hy} L ${hx + 14} ${axle}`;
      return (
        `<path d="${belt}" stroke="#3a2418" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="${belt}" stroke="#8a4a2a" stroke-width="3" stroke-linecap="round"/>` +
        `<rect x="${hx - 17}" y="${axle - 15}" width="34" height="30" rx="7" fill="#b07a2a" stroke="#3a2418" stroke-width="4"/>`
      );
    })
    .join("");
  return group(
    `tw-drive tw-only-${layout}`,
    `<line x1="${x1}" y1="${axle}" x2="${x2}" y2="${axle}" stroke="#3a2418" stroke-width="13" stroke-linecap="round"/>` +
      `<line x1="${x1}" y1="${axle}" x2="${x2}" y2="${axle}" stroke="#9fa6ad" stroke-width="5" stroke-linecap="round"/>` +
      belts,
  );
}

/**
 * I gradini che scendono dal portale: pedate in cotto a lanterna, alzate di
 * maiolica (la stessa dello zoccolo), un bordo di pietra a ogni scalino; sotto
 * l'ultimo continua il pavimento.
 */
function stairs(): string {
  const parts: string[] = [
    `<defs><pattern id="tw-tread" x="0" y="0" width="120" height="44" patternUnits="userSpaceOnUse">${image(floorLattice, 0, 0, 120.5, 44.5)}</pattern></defs>`,
  ];
  for (let k = 0; k < STEPS; k += 1) {
    const top = FLOOR + k * STEP;
    const riser = top + TREAD;
    parts.push(
      // Pedata in luce, alzata in ombra: così si leggono come gradini.
      `<rect x="-1300" y="${top}" width="3900" height="${TREAD}" fill="url(#tw-tread)"/>`,
      `<rect x="-1300" y="${top}" width="3900" height="${TREAD}" fill="#ffe2b0" opacity="0.18"/>`,
      tiled(`tw-riser-${k}`, dado, riser, 100, STEP - TREAD),
      `<rect x="-1300" y="${riser}" width="3900" height="${STEP - TREAD}" fill="#2a170d" opacity="0.42"/>`,
      `<rect x="-1300" y="${riser - 6}" width="3900" height="10" fill="#e6cc9c" stroke="#3a2418" stroke-width="3"/>`,
    );
  }
  const bottom = FLOOR + STEPS * STEP;
  parts.push(
    tiled("tower-floor", floorLattice, bottom, 120, 75, 1100),
    `<defs><linearGradient id="tw-floor-shade" gradientUnits="userSpaceOnUse" x1="0" y1="${FLOOR}" x2="0" y2="${bottom + 300}"><stop offset="0" stop-color="#2a170d" stop-opacity="0.45"/><stop offset="0.3" stop-color="#2a170d" stop-opacity="0.08"/><stop offset="0.7" stop-color="#2a170d" stop-opacity="0.05"/><stop offset="1" stop-color="#2a170d" stop-opacity="0.4"/></linearGradient></defs>`,
    `<rect x="-1300" y="${FLOOR}" width="3900" height="1100" fill="url(#tw-floor-shade)"/>`,
    `<rect x="-1300" y="${FLOOR - 3}" width="3900" height="6" fill="#3a2418"/>`,
  );
  return parts.join("");
}

/** Contrappeso appeso a una catena che scende dal solaio fino a `bottom`. */
function counterweight(x: number, bottom: number): string {
  const links = Math.ceil((bottom + 900) / 56);
  return hangingChain(x, bottom - links * 56, links) + image(weight, x - 40, bottom - 14, 80);
}

/** Il pendolo dell'orologio: oscilla solo a torre completata. */
function pendulum(x: number, y: number, length: number): string {
  return at(
    x,
    y,
    group(
      "tw-pendulum",
      `<line x1="0" y1="0" x2="0" y2="${length}" stroke="#3a2418" stroke-width="14" stroke-linecap="round"/>` +
        `<line x1="0" y1="0" x2="0" y2="${length}" stroke="#c9a46a" stroke-width="6" stroke-linecap="round"/>` +
        `<circle cy="${length}" r="40" fill="#d9a85c" stroke="#3a2418" stroke-width="6"/>` +
        `<circle cy="${length}" r="22" fill="none" stroke="#b07a2a" stroke-width="5"/>` +
        hub(0, 0, 10),
    ),
  );
}

function background(): string {
  return [
    sky("mattina"),
    windowMask(),
    `<g mask="url(#tw-windows)">`,
    // Le ripetizioni verso l'alto coprono gli schermi molto verticali.
    group("tw-wall", tiled("tower-wall", wall, FLOOR - 336 * 6, 240, 336, 336 * 6)),
    `<defs><linearGradient id="tw-dusk" gradientUnits="userSpaceOnUse" x1="0" y1="-700" x2="0" y2="${FLOOR}"><stop offset="0" stop-color="#2a170d" stop-opacity="0.85"/><stop offset="0.6" stop-color="#2a170d" stop-opacity="0.25"/><stop offset="1" stop-color="#2a170d" stop-opacity="0"/></linearGradient></defs>`,
    `<rect x="-1300" y="-2400" width="3900" height="${FLOOR + 2400}" fill="url(#tw-dusk)" pointer-events="none"/>`,
    `</g>`,
    group("tw-frames", windowFrames()),
    farWorks(),
    timber(),
    // Ai lati, oltre le bifore: il pendolo e i contrappesi dell'orologio.
    group(
      "tw-works",
      pendulum(10, 2, 380) +
        counterweight(-170, 300) +
        counterweight(650, -40) +
        counterweight(1215, 330) +
        counterweight(1300, 440),
    ),
    tiled("tower-dado", dado, FLOOR - 64, 178, 64),
    // Le torce sono appese ai montanti del castello di legno.
    torch(144, 300),
    torch(1138, 300),
    stairs(),
    drive("landscape"),
    drive("portrait"),
  ].join("");
}

/** Pezzo che gira attorno al proprio perno, messo in (x, y). */
const pivot = (x: number, y: number, className: string, content: string): string =>
  at(x, y, group(className, content));

/** Manovella: braccio e pomello, dal perno verso l'alto. */
const crank = (length: number): string =>
  `<line x1="0" y1="0" x2="0" y2="${-length}" stroke="#3a2418" stroke-width="11" stroke-linecap="round"/>` +
  `<line x1="0" y1="0" x2="0" y2="${-length}" stroke="#c98a4a" stroke-width="5" stroke-linecap="round"/>` +
  `<circle cy="${-length - 4}" r="11" fill="#b5562f" stroke="#3a2418" stroke-width="4"/>`;

/** Mozzo fisso sopra un perno. */
const hub = (x: number, y: number, r = 7): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#9fa6ad" stroke="#3a2418" stroke-width="4"/>`;

/**
 * La prima coppia: due ruote ingranate su due montanti, con una manovella sulla
 * grande e un contagiri sulla piccola. I periodi stanno come i diametri
 * (160 : 92): la piccola gira più in fretta, al contrario. Origine a terra.
 */
function pair(): string {
  const big = { x: -30, y: -130, size: 160 };
  const small = { x: 76, y: -184, size: 92 };
  return (
    beam(-150, -32, 300, 32) +
    beam(big.x - 18, big.y, -32 - big.y, 36, true) +
    beam(small.x - 18, -272, 240, 36, true) +
    `<circle cx="${small.x}" cy="-292" r="26" fill="#fbecc4" stroke="#3a2418" stroke-width="5"/>` +
    group(
      "bounce",
      pivot(
        small.x,
        -292,
        "tw-small",
        `<line x1="0" y1="0" x2="0" y2="-19" stroke="#b5562f" stroke-width="5" stroke-linecap="round"/>`,
      ) +
        hub(small.x, -292, 5) +
        pivot(
          small.x,
          small.y,
          "tw-small",
          image(gearCopper, -small.size / 2, -small.size / 2, small.size),
        ) +
        pivot(
          big.x,
          big.y,
          "tw-big",
          image(gearBrass, -big.size / 2, -big.size / 2, big.size) + crank(58),
        ) +
        hub(small.x, small.y) +
        hub(big.x, big.y),
    )
  );
}

/**
 * La ruota eccentrica: una camma, cioè una ruota che gira attorno a un perno
 * fuori centro (eccentricità 24), e un maglio che la segue fra due guide. Il
 * maglio sale di 2 × 24 = 48 e torna giù in un giro. Origine a terra.
 */
function eccentric(): string {
  const axle = -80;
  const e = 24;
  const r = 54;
  const rest = axle + e - r; // bordo alto della camma, a riposo
  return (
    image(crate, -92, -44, 184, 44) +
    beam(-86, -390, 346, 36, true) +
    beam(50, -390, 346, 36, true) +
    beam(-102, -406, 204, 34) +
    `<rect x="-86" y="${axle - 7}" width="172" height="14" rx="4" fill="#6f7780" stroke="#3a2418" stroke-width="3"/>` +
    group(
      "bounce",
      group(
        "tw-ram",
        `<rect x="-11" y="${rest - 112}" width="22" height="112" rx="5" fill="#9fa6ad" stroke="#3a2418" stroke-width="4"/>` +
          image(weight, -38, rest - 112 - 64, 76, 68),
      ) +
        pivot(
          0,
          axle,
          "tw-cam",
          image(gearTeal, -r, e - r, r * 2) +
            `<line x1="0" y1="0" x2="0" y2="${e}" stroke="#3a2418" stroke-width="6" stroke-linecap="round"/>`,
        ) +
        hub(0, axle, 8),
    )
  );
}

/**
 * La ruota e la radice: un argano. La fune passa su una carrucola appesa a un
 * braccio e regge un secchio: acceso, l'argano gira e il secchio sale verso il
 * piano di sopra, poi torna giù. Origine a terra.
 */
function root(): string {
  const drum = { x: 0, y: -86, size: 84 };
  const pulley = { x: -40, y: -400, size: 44 };
  const ropeTop = pulley.y;
  const bucketTop = -64;
  return (
    image(crate, -150, -48, 210, 48) +
    beam(-146, -440, 392, 36, true) +
    beam(-160, -470, 196, 34) +
    `<line x1="${pulley.x}" y1="-436" x2="${pulley.x}" y2="${pulley.y}" stroke="#3a2418" stroke-width="7"/>` +
    `<rect x="-21" y="${ropeTop}" width="5" height="${drum.y - ropeTop}" fill="#c9a46a" stroke="#3a2418" stroke-width="1.5"/>` +
    group(
      "bounce",
      `<rect class="tw-rope" x="-64" y="${ropeTop}" width="5" height="${bucketTop - ropeTop + 4}" fill="#c9a46a" stroke="#3a2418" stroke-width="1.5"/>` +
        group("tw-bucket", image(bucket, -92, bucketTop, 60)) +
        pivot(
          pulley.x,
          pulley.y,
          "tw-winch",
          image(gearTeal, -pulley.size / 2, -pulley.size / 2, pulley.size),
        ) +
        hub(pulley.x, pulley.y, 5) +
        pivot(
          drum.x,
          drum.y,
          "tw-winch",
          image(gearCopper, -drum.size / 2, -drum.size / 2, drum.size) + crank(40),
        ) +
        hub(drum.x, drum.y),
    )
  );
}

/**
 * Il grande meccanismo: il quadrante dell'orologio sopra il portale, visto da
 * dentro, controluce. Acceso, le
 * lancette corrono, le ruote ai lati girano e le ante si aprono sulla scala
 * per la galleria degli specchi. Origine in alto al centro (x = 640 nella
 * scena); le misure seguono `portal.png`.
 */
function great(): string {
  const height = 404;
  const k = height / 856;
  const width = 616 * k;
  const top = FLOOR - height;
  const door = { x: -104 * k, y: top + 440 * k, half: 104 * k, height: 408 * k };
  const dial = { y: 222, r: 96 };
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
  const steps = Array.from({ length: 4 }, (_, i) =>
    image(ladder, -26, door.y + i * 52, 52, 52),
  ).join("");
  const hand = (length: number, width: number, angle: number, className: string): string =>
    at(
      0,
      dial.y,
      `<g transform="rotate(${angle})">${group(
        className,
        `<line x1="0" y1="10" x2="0" y2="${-length}" stroke="#3a2418" stroke-width="${width + 6}" stroke-linecap="round"/>` +
          `<line x1="0" y1="10" x2="0" y2="${-length}" stroke="#d9a85c" stroke-width="${width}" stroke-linecap="round"/>`,
      )}</g>`,
    );
  return (
    `<defs><radialGradient id="tw-dial-glow"><stop offset="0.55" stop-color="#ffe7a8" stop-opacity="0.7"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient></defs>` +
    `<circle cx="0" cy="${dial.y}" r="${dial.r * 1.8}" fill="url(#tw-dial-glow)"/>` +
    image(portal, -width / 2, top, width, height) +
    `<rect x="${door.x}" y="${door.y}" width="${door.half * 2}" height="${door.height}" fill="#f3d9a0"/>` +
    steps +
    leaf(-1) +
    leaf(1) +
    group(
      "bounce",
      pivot(-122, 300, "tw-side-a", image(gearBrass, -36, -36, 72)) +
        pivot(122, 300, "tw-side-b", image(gearCopper, -36, -36, 72)) +
        image(clockBack, -dial.r, dial.y - dial.r, dial.r * 2) +
        hand(52, 8, -60, "tw-hour") +
        hand(78, 5, 60, "tw-minute") +
        hub(0, dial.y, 8),
    )
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const TOWER: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: { great: { x: 640, y: 0, scale: 1 }, ...PLACES.landscape },
    },
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: { great: { x: 640, y: 0, scale: 1 }, ...PLACES.portrait },
    },
  },
  background,
  artwork: { great, pair, eccentric, root },
  layers: ["great", "eccentric", "root", "pair"],
  icons: {
    pair: icon(gearBrass),
    eccentric: icon(gearTeal),
    root: icon(bucket),
    great: icon(clockBack),
  },
};
