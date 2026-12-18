/**
 * La torre degli ingranaggi (tema "officina"): l'interno di un campanile.
 *
 * Sullo sfondo, in penombra: il muro con le bifore sul cielo, il castello di
 * travi, il movimento dell'orologio (ruote scure legate da assi), il pendolo e
 * i contrappesi ai lati; tutto gira o oscilla piano solo a torre completata.
 * Il pavimento è un'unica superficie piana di cotto a traliccio moresco, senza gradini.
 * I tre meccanismi a terra poggiano ciascuno sul proprio basamento di legno e
 * sono legati da un albero di trasmissione steso a terra davanti ai piedi
 * (`drive()`; cambia misura con l'inquadratura: `PLACES`). Davanti, chiari e
 * colorati, quattro meccanismi di sagoma diversa, con carpenteria di legno
 * (`post()`, `sleeper()`, `brace()`, `plank()`):
 *
 * - `pair`: ruota grande e piccola su due montanti, manovella e contagiri;
 * - `eccentric`: una camma che gira fuori centro e solleva un maglio, che poi
 *   ricade e si posa sul basamento di legno;
 * - `root`: un argano che solleva un secchio verso il piano di sopra;
 * - `great` (l'uscita): il quadrante dell'orologio sopra il portale; le
 *   lancette girano e le ante si aprono sulla scala.
 *
 * Ogni pezzo che gira è disegnato attorno al suo perno, nell'origine del suo
 * gruppo (`pivot()`), e ruota con `transform-origin: 0 0` (`tower.css`).
 * Asset: Kenney (`assets/tower/kenney/` e altre sale), viste frontali della
 * demo-4 (`assets/tower/arch/`), Openclipart (`assets/tower/clock/`, cotto a traliccio in
 * `assets/tower/floor/`), ruote di sfondo di Bluce e raccordi disegnati
 * (`assets/tower/gears/`); la carpenteria e il pendolo sono disegnati in codice.
 * Crediti in `CREDITS.md`.
 */
import "./tower.css";
import type { SceneDefinition } from "./scene";
import { sky } from "./rooms/sky";
import clockBack from "./assets/tower/clock/clock_back.svg";
import ladder from "./assets/treasure/ladder_mid.svg";
import bucket from "./assets/fountains/bucket.svg";
import floorLattice from "./assets/tower/floor/floor_lattice.svg";
import escapement from "./assets/tower/gears/ruota_scappamento.svg";
import lantern from "./assets/tower/gears/rocchetto_lanterna.svg";
import spokes8Copper from "./assets/tower/gears/ruota_raggi8_rame.png";
import pegWheel from "./assets/tower/gears/ruota_caviglie_legno.svg";
import pinionCopper from "./assets/tower/gears/pignone_raggi4_rame.png";
import spokes4Brass from "./assets/tower/gears/ruota_raggi4_ottone.png";
import windowsBrass from "./assets/tower/gears/ruota_finestre_ottone.png";
import crossIron from "./assets/tower/gears/ruota_traversa_ferro.png";
import column from "./assets/tower/arch/column.png";
import dado from "./assets/tower/arch/dado.png";
import doorLeft from "./assets/portale/door-left.svg";
import doorRight from "./assets/portale/door-right.svg";
import portal from "./assets/portale/portal.svg";
import wall from "./assets/tower/arch/wall.png";
import chain from "./assets/tower/kenney/chain.svg";
import gearBrass from "./assets/tower/kenney/gear_brass.svg";
import gearCopper from "./assets/tower/kenney/gear_copper.svg";
import gearTeal from "./assets/tower/kenney/gear_teal.svg";
import weight from "./assets/tower/kenney/weight.svg";
import { torch } from "./torch";

/** Quota del pavimento, uguale a quella della corte. */
const FLOOR = 522;

type Place = { x: number; y: number; scale: number };
type FloorKind = "pair" | "eccentric" | "root";

/**
 * Dove stanno i tre meccanismi a terra: tutti sul pavimento, con i piedi
 * alla stessa quota, così lo sfondo sa dove stendere l'albero di
 * trasmissione e le cinghie.
 */
const PLACES: Record<"landscape" | "portrait", Record<FloorKind, Place>> = {
  landscape: {
    eccentric: { x: 262, y: 582, scale: 0.84 },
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
  eccentric: { x: -132, y: -200 },
  root: { x: 0, y: -86 },
  pair: { x: -30, y: -130 },
};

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

function hangingChain(x: number, from: number, links: number, size = 56): string {
  return Array.from({ length: links }, (_, i) =>
    image(chain, x - size / 2, from + i * size, size),
  ).join("");
}

/**
 * Ruota dentata in ombra sul muro: gira piano solo a torre completata. Un
 * giro dura `seconds` (le ruote piccole girano più in fretta); senza, il
 * valore di `tower.css`.
 */
function shadowWheel(
  href: string,
  x: number,
  y: number,
  size: number,
  turn: "cw" | "ccw",
  seconds?: number,
): string {
  const style = seconds ? ` style="--spin:${seconds}s"` : "";
  return at(
    x,
    y,
    `<g class="tw-far tw-far-${turn}"${style}>${image(href, -size / 2, -size / 2, size)}</g>`,
  );
}

/** Asse di ferro fra due ruote lontane. */
const shaft = (x1: number, y1: number, x2: number, y2: number, width = 12): string =>
  `<line class="tw-shaft" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${width}"/>`;

const WOOD = { base: "#c46a3a", light: "#e39a62", dark: "#a85730", grain: "#8a4526" };
const IRON = { base: "#9fa6ad", dark: "#6f7780" };

/**
 * Tavola o trave squadrata: una sola sagoma con contorno, una fascia di luce
 * sul lato in luce, una d'ombra sull'altro e una venatura. Disegnata in codice
 * (è un raccordo): le tavole dei pack, ripetute a questo spessore, mostrano le
 * giunture.
 */
function plank(x: number, y: number, w: number, h: number, vertical = false): string {
  const t = Math.min(w, h);
  const band = Math.max(3, Math.round(t * 0.2));
  const light = vertical
    ? `<rect x="${x + 4}" y="${y + 4}" width="${band}" height="${h - 8}" rx="2" fill="${WOOD.light}"/>`
    : `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${band}" rx="2" fill="${WOOD.light}"/>`;
  const shade = vertical
    ? `<rect x="${x + w - 4 - band}" y="${y + 4}" width="${band}" height="${h - 8}" rx="2" fill="${WOOD.dark}"/>`
    : `<rect x="${x + 4}" y="${y + h - 4 - band}" width="${w - 8}" height="${band}" rx="2" fill="${WOOD.dark}"/>`;
  const grain =
    t < 14
      ? ""
      : vertical
        ? `<line x1="${x + w * 0.5}" y1="${y + 14}" x2="${x + w * 0.5}" y2="${y + h - 14}" stroke="${WOOD.grain}" stroke-width="2" stroke-dasharray="${t * 2} ${t * 0.8}"/>`
        : `<line x1="${x + 14}" y1="${y + h * 0.5}" x2="${x + w - 14}" y2="${y + h * 0.5}" stroke="${WOOD.grain}" stroke-width="2" stroke-dasharray="${t * 2} ${t * 0.8}"/>`;
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${WOOD.base}" stroke="#3a2418" stroke-width="5"/>` +
    light +
    shade +
    grain
  );
}

/** Trave del castello dello sfondo (in penombra): una tavola squadrata. */
function beam(x: number, y: number, length: number, thickness: number, vertical = false): string {
  return vertical ? plank(x, y, thickness, length, true) : plank(x, y, length, thickness);
}

/** Chiavarda o rivetto di ferro. */
const bolt = (x: number, y: number, r = 4.5): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${IRON.base}" stroke="#3a2418" stroke-width="3"/>`;

/** Fascia di ferro con due rivetti, per rinforzare un giunto. */
function strap(x: number, y: number, w: number, h: number): string {
  const horizontal = w >= h;
  const [a, b] = horizontal
    ? [
        [x + 7, y + h / 2],
        [x + w - 7, y + h / 2],
      ]
    : [
        [x + w / 2, y + 7],
        [x + w / 2, y + h - 7],
      ];
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${IRON.dark}" stroke="#3a2418" stroke-width="3"/>` +
    bolt(a[0], a[1], 3) +
    bolt(b[0], b[1], 3)
  );
}

/**
 * Saetta: un puntone diagonale di legno fra due punti, con contorno, luce e
 * due chiavarde alle estremità (giunto a tenone).
 */
function brace(x1: number, y1: number, x2: number, y2: number, t = 22): string {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const nx = (-(y2 - y1) / len) * t * 0.26;
  const ny = ((x2 - x1) / len) * t * 0.26;
  const line = (extra: number, color: string, dx = 0, dy = 0, shrink = 0): string => {
    const ux = ((x2 - x1) / len) * shrink;
    const uy = ((y2 - y1) / len) * shrink;
    return `<line x1="${x1 + dx + ux}" y1="${y1 + dy + uy}" x2="${x2 + dx - ux}" y2="${y2 + dy - uy}" stroke="${color}" stroke-width="${extra}"/>`;
  };
  return (
    line(t + 6, "#3a2418") +
    line(t, WOOD.base) +
    line(t * 0.24, WOOD.light, nx, ny, 5) +
    line(t * 0.24, WOOD.dark, -nx, -ny, 5) +
    bolt(x1 + ((x2 - x1) / len) * 9, y1 + ((y2 - y1) / len) * 9) +
    bolt(x2 - ((x2 - x1) / len) * 9, y2 - ((y2 - y1) / len) * 9)
  );
}

/**
 * Montante: fusto con piede e capitello più larghi (come un pilastro di
 * officina), dalla quota `top` alla quota `bottom` (il piede tocca `bottom`).
 */
function post(cx: number, top: number, bottom: number, w = 34): string {
  const wide = w * 1.4;
  return (
    plank(cx - w / 2, top, w, bottom - top, true) +
    plank(cx - wide / 2, bottom - 16, wide, 16) +
    plank(cx - wide / 2, top, wide, 16)
  );
}

/**
 * Basamento: una grossa traversa appoggiata a terra, con testate rinforzate da
 * fasce di ferro e un'ombra di contatto sul pavimento. `x1`..`x2` in
 * orizzontale, alto `h`, il fondo sta a 0.
 */
function sleeper(x1: number, x2: number, h = 34): string {
  return (
    // Ombra di contatto a due fasce: larga e chiara, poi stretta e scura.
    `<ellipse cx="${(x1 + x2) / 2 + 10}" cy="16" rx="${(x2 - x1) / 2 + 56}" ry="36" fill="#2a170d" opacity="0.4"/>` +
    `<ellipse cx="${(x1 + x2) / 2 + 4}" cy="6" rx="${(x2 - x1) / 2 + 22}" ry="16" fill="#2a170d" opacity="0.5"/>` +
    plank(x1, -h, x2 - x1, h) +
    strap(x1 + 14, -h + 4, 14, h - 8) +
    strap(x2 - 28, -h + 4, 14, h - 8)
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

/**
 * Il movimento lontano: solo ruote nuove, in ombra, a coppie ingranate (centri
 * a r1 + r2 meno la dentatura) con versi opposti e durate proporzionali ai
 * diametri. Restano sopra le bifore e ai lati del portale, così si vedono
 * anche sul desktop senza coprire i meccanismi.
 */
function farWorks(): string {
  return group(
    "tw-works",
    [
      shaft(640, -700, 640, 130, 14),
      shaft(380, -700, 380, 40, 12),
      shaft(990, -700, 990, 30, 12),
      shadowWheel(spokes4Brass, 380, 40, 190, "ccw", 46),
      shadowWheel(pinionCopper, 504, 40, 70, "cw", 17),
      shadowWheel(pegWheel, 212, 40, 150, "cw", 40),
      shadowWheel(escapement, 850, 30, 100, "cw", 12),
      shadowWheel(windowsBrass, 990, 30, 190, "ccw", 44),
      shadowWheel(spokes8Copper, 1138, 62, 110, "cw", 28),
      shadowWheel(crossIron, 870, 262, 130, "cw", 36),
      shadowWheel(lantern, 870, 358, 70, "ccw", 19),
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
 * L'albero di trasmissione steso a terra, davanti ai piedi dei
 * meccanismi: una cinghia sale da una puleggia dell'albero al perno di
 * ognuno. È tutta una macchina: ogni ruota ne trascina un'altra.
 */
function drive(layout: "landscape" | "portrait"): string {
  const places = PLACES[layout];
  const axle = places.pair.y + 14;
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
        `<rect x="${hx - 13}" y="${axle - 11}" width="26" height="22" rx="6" fill="#b07a2a" stroke="#3a2418" stroke-width="4"/>`
      );
    })
    .join("");
  return group(
    `tw-drive tw-only-${layout}`,
    `<line x1="${x1}" y1="${axle}" x2="${x2}" y2="${axle}" stroke="#3a2418" stroke-width="11" stroke-linecap="round"/>` +
      `<line x1="${x1}" y1="${axle}" x2="${x2}" y2="${axle}" stroke="#9fa6ad" stroke-width="4" stroke-linecap="round"/>` +
      belts,
  );
}

/**
 * Il pavimento: un'unica superficie continua di cotto a traliccio moresco dalla quota
 * `FLOOR` in giù, senza gradini, bordi o fasce, velato di scuro.
 */
function floor(): string {
  // Il cotto è velato di scuro: un campanile è più in ombra della corte.
  return (
    tiled("tower-floor", floorLattice, FLOOR, 120, 75, 1100) +
    `<rect x="-1300" y="${FLOOR}" width="3900" height="1100" fill="#2a170d" opacity="0.3"/>`
  );
}

/**
 * Contrappeso appeso a una catena che scende dal solaio fino a `bottom`. A
 * torre completata catena e peso salgono e scendono piano insieme (la catena
 * esce dal solaio, fuori quadro): un ciclo dura `seconds`, sfasato di `delay`.
 */
function counterweight(x: number, bottom: number, seconds: number, delay: number): string {
  const links = Math.ceil((bottom + 900) / 56);
  return `<g class="tw-counterweight" style="--drop: ${seconds}s; --drop-delay: ${-delay}s">${hangingChain(x, bottom - links * 56, links) + image(weight, x - 40, bottom - 14, 80)}</g>`;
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
    tiled("tower-dado", dado, FLOOR - 64, 178, 64),
    // Ai lati, oltre le bifore: il pendolo e i contrappesi dell'orologio,
    // davanti alla fascia di maioliche dello zoccolo.
    group(
      "tw-works",
      pendulum(10, 2, 380) +
        // A coppie sfasate di mezzo ciclo: uno sale mentre l'altro scende.
        counterweight(-170, 300, 14, 0) +
        counterweight(650, -40, 18, 9) +
        counterweight(1215, 330, 16, 8) +
        counterweight(1300, 440, 16, 0),
    ),
    // Le torce sono appese ai montanti del castello di legno.
    torch(144, 300),
    torch(1138, 300),
    floor(),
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
 * La prima coppia: due ruote ingranate su due montanti di altezza diversa, con
 * una manovella sulla grande e un contagiri sulla piccola; saette ai lati
 * tengono i montanti sul basamento. I periodi stanno come i diametri
 * (160 : 92): la piccola gira più in fretta, al contrario. Origine a terra.
 */
function pair(): string {
  const big = { x: -30, y: -130, size: 160 };
  const small = { x: 76, y: -184, size: 92 };
  return (
    sleeper(-150, 150) +
    brace(big.x, -86, -124, -34, 20) +
    brace(small.x, -110, 140, -34, 20) +
    post(big.x, big.y - 16, -34) +
    post(small.x, -272, -34) +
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
 * fuori centro (eccentricità 24), dentro un portale di legno (due montanti,
 * traversa e due saette d'angolo). Il maglio è un telaio rovesciato: la
 * traversa poggia sulla camma e due staffe scendono ai lati fino al peso, che
 * a riposo sta sul basamento di legno. Tenuta a `GAP` sopra la camma, la
 * traversa resta ferma finché la camma non la raggiunge: il peso sosta sul
 * basamento (circa un terzo di giro), poi sale di 38 e ricade (`tw-ram`).
 * Una puleggia sull'asse, a sinistra, porta la cinghia dell'albero. Origine a
 * terra.
 */
function eccentric(): string {
  const axle = -200;
  const e = 24;
  const r = 54;
  const gap = 14;
  const baseTop = -36;
  const rest = axle + e - r - gap; // la traversa a riposo, sopra la camma
  const weightTop = baseTop - 68; // il peso, alto 68, poggia sul basamento
  const pulley = { x: -132, y: axle };
  return (
    sleeper(-128, 128) +
    post(-94, -396, baseTop) +
    post(94, -396, baseTop) +
    plank(-132, -428, 264, 34) +
    brace(-76, -340, -36, -394, 18) +
    brace(76, -340, 36, -394, 18) +
    strap(-113, axle - 22, 38, 44) +
    strap(75, axle - 22, 38, 44) +
    `<rect x="-142" y="${axle - 6}" width="222" height="12" rx="4" fill="${IRON.dark}" stroke="#3a2418" stroke-width="3"/>` +
    group(
      "bounce",
      group(
        "tw-ram",
        [-1, 1]
          .map(
            (side) =>
              `<rect x="${side * 62 - 5}" y="${rest - 16}" width="10" height="${weightTop + 6 - rest + 16}" rx="3" fill="#9fa6ad" stroke="#3a2418" stroke-width="3"/>`,
          )
          .join("") +
          `<rect x="-70" y="${rest - 16}" width="140" height="16" rx="5" fill="#9fa6ad" stroke="#3a2418" stroke-width="4"/>` +
          `<rect x="-67" y="${weightTop - 6}" width="134" height="12" rx="4" fill="#9fa6ad" stroke="#3a2418" stroke-width="3"/>` +
          image(weight, -38, weightTop + 2, 76, 68),
      ) +
        pivot(
          0,
          axle,
          "tw-cam",
          image(gearTeal, -r, e - r, r * 2) +
            `<line x1="0" y1="0" x2="0" y2="${e}" stroke="#3a2418" stroke-width="6" stroke-linecap="round"/>`,
        ) +
        pivot(
          pulley.x,
          pulley.y,
          "tw-cam",
          `<circle r="19" fill="#b07a2a" stroke="#3a2418" stroke-width="4"/><circle r="9" fill="#8a4a2a" stroke="#3a2418" stroke-width="3"/><line x1="-19" y1="0" x2="19" y2="0" stroke="#3a2418" stroke-width="3"/>`,
        ) +
        hub(0, axle, 8),
    )
  );
}

/**
 * Carrucola: una puleggia di legno con la gola per la fune e tre razze,
 * disegnata attorno al perno (raggio `r`). Legno di un colore solo, senza
 * fasce di luce: gira, e una luce che gira con lei si vedrebbe.
 */
function sheave(r: number): string {
  const spokes = [0, 120, 240]
    .map(
      (angle) =>
        `<line x1="0" y1="0" x2="0" y2="${-(r - 9)}" transform="rotate(${angle})" stroke="#3a2418" stroke-width="5" stroke-linecap="round"/>`,
    )
    .join("");
  return (
    `<circle r="${r}" fill="#9a6338" stroke="#3a2418" stroke-width="4"/>` +
    `<circle r="${r - 7}" fill="none" stroke="#3a2418" stroke-width="2.5"/>` +
    spokes
  );
}

/**
 * La ruota e la radice: un argano. Un alto montante con braccio a sbalzo e
 * saetta regge la carrucola; il tamburo gira su un cavalletto basso. La fune
 * passa sulla carrucola e regge un secchio: acceso, l'argano gira e il secchio
 * sale verso il piano di sopra, poi torna giù. Origine a terra.
 */
function root(): string {
  const drum = { x: 0, y: -86, size: 84 };
  const pulley = { x: -40, y: -400, size: 44 };
  const ropeTop = pulley.y;
  const baseTop = -34;
  const bucketTop = baseTop - 60; // a riposo il secchio poggia sul basamento
  return (
    sleeper(-150, 60) +
    post(-128, -436, baseTop, 36) +
    plank(-166, -470, 214, 34) +
    brace(-128, -330, -74, -436, 22) +
    post(0, drum.y - 8, baseTop, 26) +
    `<line x1="${pulley.x}" y1="-436" x2="${pulley.x}" y2="${pulley.y}" stroke="#3a2418" stroke-width="7"/>` +
    `<rect x="-21" y="${ropeTop}" width="5" height="${drum.y - ropeTop}" fill="#c9a46a" stroke="#3a2418" stroke-width="1.5"/>` +
    group(
      "bounce",
      `<rect class="tw-rope" x="-64" y="${ropeTop}" width="5" height="${bucketTop - ropeTop + 4}" fill="#c9a46a" stroke="#3a2418" stroke-width="1.5"/>` +
        group("tw-bucket", image(bucket, -92, bucketTop, 60)) +
        pivot(pulley.x, pulley.y, "tw-winch", sheave(pulley.size / 2)) +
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
 * scena); le misure seguono `portale/portal.svg`.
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
  // La scala sta tutta nel vano della porta: quattro pioli alti un quarto del vano.
  const rung = door.height / 4;
  const steps = Array.from({ length: 4 }, (_, i) =>
    image(ladder, -rung / 2, door.y + i * rung, rung, rung),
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
