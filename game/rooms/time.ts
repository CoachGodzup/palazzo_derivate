/**
 * La Camera del Tempo (capitolo 7, fuori dal tempo).
 *
 * Una sala chiusa nel cuore del palazzo, con tre finestre ad arco sul cielo
 * viola e immobile di `sky("fuori-dal-tempo")`: muro e pavimento sono un po'
 * raffreddati verso il viola, per staccarla dalle sale diurne. Qui si fermano
 * le ruote della torre, la sabbia della clessidra e gli astri. I quattro
 * meccanismi sono:
 *
 * - `firstgear`: una grande ruota d'ottone con una piccola di rame; spente sono
 *   ferme, accese girano in versi opposti (la piccola più in fretta);
 * - `hourglass`: la grande clessidra del palazzo; spenta è vuota, accesa la
 *   sabbia scende dal bulbo alto e riempie quello basso (vedi
 *   `docs/design/narrative.md`, sezione 4);
 * - `orbit`: un anello su un piedistallo; spento c'è solo l'arco spezzato e il
 *   pianeta fermo al punto di rottura, acceso l'anello si chiude e il pianeta
 *   gira lungo l'ellisse;
 * - `final` (l'uscita): il portale col sigillo e il lucchetto sulle ante; accesa
 *   il sigillo ruota, il lucchetto cade e le ante si aprono sull'alba. Accanto
 *   c'è il leggio col quaderno sulla pagina bianca: il Visir non è disegnato,
 *   ne resta ciò che ha in mano (narrative.md, sezione 5).
 *
 * Il dettaglio che si accende a stanza completata è l'alba nel cielo comune
 * (`when-on` del cielo). Ruote, pavimento, muro, colonne e portale vengono
 * dalla torre; la clessidra è Sand Clock di sonild (CC0 dichiarato sulla pagina
 * di OpenGameArt), incorporata come SVG per animare le due sabbie; il resto è
 * Kenney. Si disegnano in codice solo il leggio, il gradiente dell'alba nella
 * porta, i granelli e l'ombra sotto gli oggetti. Crediti in `CREDITS.md`.
 */
import "./time.css";
import type { SceneDefinition } from "../scene";
import { sky } from "./sky";
import book from "../assets/time/book.png";
import lock from "../assets/time/lock.svg";
import orbitArc from "../assets/time/orbit-arc.png";
import orbitRing from "../assets/time/orbit-ring.png";
import quill from "../assets/time/quill.png";
import sandclock from "../assets/time/sandclock.svg";
import sandclockRaw from "../assets/time/sandclock.svg?raw";
import sealRing from "../assets/time/seal-ring.png";
import glow from "../assets/sky/glow.png";
import planetSand from "../assets/sky/planet5.png";
import planetViolet from "../assets/sky/planet9.png";
import sunOrange from "../assets/sky/sun-orange.png";
import column from "../assets/tower/arch/column.png";
import dado from "../assets/tower/arch/dado.png";
import doorLeft from "../assets/tower/arch/door-left.png";
import doorRight from "../assets/tower/arch/door-right.png";
import portal from "../assets/tower/arch/portal.png";
import wall from "../assets/tower/arch/wall.png";
import floorCenter from "../assets/tower/kenney/terrain_sand_block_center.svg";
import floorTop from "../assets/tower/kenney/terrain_sand_block_top.svg";
import gearBrass from "../assets/tower/kenney/gear_brass.svg";
import gearCopper from "../assets/tower/kenney/gear_copper.svg";
import star from "../assets/tower/kenney/star.svg";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
/** Davanzale delle finestre. */
const SILL = 410;
const INK = "#3a2418";
const WOOD = "#b97a43";
const SAND = "#f0c46a";

const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;
const group = (className: string, content: string): string =>
  `<g class="${className}">${content}</g>`;
const at = (x: number, y: number, content: string): string =>
  `<g transform="translate(${x} ${y})">${content}</g>`;
const shadow = (cx: number, cy: number, rx: number): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="9" fill="${INK}" opacity="0.22"/>`;

/** Fascia orizzontale ottenuta ripetendo un'immagine. */
function tiled(id: string, href: string, y: number, w: number, h: number, height = h): string {
  return (
    `<defs><pattern id="${id}" x="0" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${image(href, 0, 0, w + 0.5, h + 0.5)}</pattern></defs>` +
    `<rect x="-1300" y="${y}" width="3900" height="${height}" fill="url(#${id})"/>`
  );
}

/* --- Sfondo: cielo, muro con finestre ad arco, colonne, pavimento -------------- */

/** Velo viola sopra le superfici calde: raffredda senza spegnere i mattoni. */
const veil = (x: number, y: number, w: number, h: number, alpha: number): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#5b3f99" opacity="${alpha}"/>`;

function room(): string {
  const PIER = 92;
  const SPRING = 262;
  const HALF = 64;
  const r = HALF * 1.16;
  // Il portale (larghezza 316) è tra le due prime colonne; poi una ogni 240.
  const piers: number[] = [];
  for (let j = 0; j < 12; j += 1) piers.push(828 + 240 * j, 452 - 240 * j);
  const centers = piers.filter((p) => p >= 828).map((p) => p + 120);
  const bays = [...centers, ...centers.map((c) => 1280 - c)];
  const opening = (cx: number, bottom: number): string =>
    `M ${cx - HALF} ${bottom} L ${cx - HALF} ${SPRING} A ${r} ${r} 0 1 1 ${cx + HALF} ${SPRING} L ${cx + HALF} ${bottom}`;

  const top = FLOOR - 336 * 6;
  const mask =
    `<defs><mask id="tm-windows" maskUnits="userSpaceOnUse" x="-1300" y="${top}" width="3900" height="${FLOOR - top}">` +
    `<rect x="-1300" y="${top}" width="3900" height="${FLOOR - top}" fill="#fff"/>` +
    bays.map((c) => `<path d="${opening(c, SILL)} Z" fill="#000"/>`).join("") +
    `</mask></defs>`;
  // Le ripetizioni verso l'alto coprono gli schermi molto verticali.
  const walls = `<g mask="url(#tm-windows)">${tiled("tm-wall", wall, top, 240, 336, 336 * 6)}${veil(-1300, top, 3900, FLOOR - top, 0.34)}</g>`;
  const outlines = bays
    .map(
      (c) =>
        `<path d="${opening(c, SILL)}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
    )
    .join("");
  // Davanzali di pietra sotto le finestre.
  const sills = bays
    .map(
      (c) =>
        `<rect x="${c - HALF - 12}" y="${SILL - 4}" width="${2 * HALF + 24}" height="16" rx="8" fill="#e9c88f" stroke="${INK}" stroke-width="4"/>`,
    )
    .join("");
  const columns = piers
    .map((p) => image(column, p - PIER / 2, 130, PIER, FLOOR + 4 - 130))
    .join("");
  return mask + walls + outlines + sills + columns;
}

function background(): string {
  return [
    sky("fuori-dal-tempo"),
    room(),
    tiled("tm-dado", dado, FLOOR - 64, 178, 64),
    veil(-1300, FLOOR - 64, 3900, 64, 0.2),
    tiled("tm-floor", floorCenter, FLOOR + 63, 64, 64, 1100),
    tiled("tm-ledge", floorTop, FLOOR, 64, 64),
    veil(-1300, FLOOR, 3900, 1200, 0.3),
  ].join("");
}

/** Basamento di pietra: fronte di maiolica con coronamento di sabbia, centrato in x = 0. */
function plinth(width: number, y: number, height: number): string {
  const x = -width / 2;
  return (
    `<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${image(dado, 0, (height - width * 0.36) / 2, width, width * 0.36)}</svg>` +
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="8" fill="none" stroke="${INK}" stroke-width="5"/>` +
    `<rect x="${x - 10}" y="${y - 12}" width="${width + 20}" height="18" rx="9" fill="#e9c88f" stroke="${INK}" stroke-width="5"/>`
  );
}

const sparkle = (x: number, y: number, size = 40): string =>
  image(star, x - size / 2, y - size / 2, size);

/* --- Il primo ingranaggio ------------------------------------------------------- */

/** Ruota dentata centrata in (x, y): l'animazione ruota attorno al suo perno. */
function wheel(href: string, x: number, y: number, size: number, className: string): string {
  return at(x, y, group(`wheel ${className}`, image(href, -size / 2, -size / 2, size)));
}

/** Una grande ruota d'ottone su una pila di casse e una piccola di rame che le ingrana. */
function firstgear(): string {
  return (
    shadow(0, 138, 150) +
    plinth(300, 64, 66) +
    group(
      "bounce",
      wheel(gearBrass, -44, -34, 196, "wheel-cw") + wheel(gearCopper, 76, -108, 112, "wheel-ccw"),
    ) +
    group("when-on sparkles", sparkle(-150, -118) + sparkle(160, -20, 30))
  );
}

/* --- La clessidra ------------------------------------------------------------ */

/** I sei pezzi dell'SVG di Sand Clock: vetro, due sabbie, due basi, riflesso. */
const SANDCLOCK_PARTS = (sandclockRaw.match(/<(?:path|polygon)\b[^>]*>/g) ?? []).map((part) =>
  part.replace(/\sid="[^"]*"/, ""),
);

/** Origine al centro della base inferiore; altezza 232, larghezza 151. */
function hourglass(): string {
  const H = 232;
  const W = (H * 930) / 1430;
  const [glass = "", top = "", bottom = "", baseBottom = "", baseTop = "", shine = ""] =
    SANDCLOCK_PARTS;
  const asClass = (part: string, className: string): string =>
    part.replace(/^<(\w+)/, `<$1 class="${className}"`);
  // Il collo sta a x = 1455 e y tra 1500 e 1770 nelle coordinate dell'SVG.
  const grains = [1, 2, 3]
    .map(
      (i) =>
        `<g class="tm-grain${i > 1 ? ` t${i}` : ""}"><circle cx="1456" cy="1500" r="15" fill="${SAND}" stroke="${INK}" stroke-width="7"/></g>`,
    )
    .join("");
  const art =
    `<svg x="${-W / 2}" y="${-H}" width="${W}" height="${H}" viewBox="990 700 930 1430" overflow="visible" style="--tm-fall:260px">` +
    glass +
    group("when-on", asClass(top, "tm-sand-top") + asClass(bottom, "tm-sand-bottom") + grains) +
    baseBottom +
    baseTop +
    shine +
    `</svg>`;
  return (
    shadow(0, 4, 96) +
    group("bounce", art) +
    group("when-on sparkles", sparkle(-100, -150, 32) + sparkle(104, -60, 28))
  );
}

/* --- L'orbita spezzata -------------------------------------------------------- */

/** Origine come nella torre: le casse stanno sotto il pavimento. Anello a y = -52. */
function orbit(): string {
  const CY = 0;
  const RING = 320;
  const squash = `translate(0 ${CY}) scale(1 0.4)`;
  const ring = (href: string): string =>
    `<g transform="${squash}">${image(href, -RING / 2, -RING / 2, RING)}</g>`;
  const planet = (size: number, href: string): string =>
    `<circle r="${size / 2 + 3}" fill="${INK}"/>` + image(href, -size / 2, -size / 2, size);
  const centre = at(0, CY, image(glow, -100, -100, 200) + planet(58, planetViolet));
  const moving = at(0, CY, group("tm-orbit-x", group("tm-orbit-y", planet(40, planetSand))));
  return (
    group(
      "bounce",
      // Spento: l'arco spezzato e il pianeta fermo al punto di rottura.
      group("when-off", ring(orbitArc) + centre + at(84, CY - 26, planet(40, planetSand))) +
        group("when-on", group("tm-ring-in", ring(orbitRing)) + centre + moving),
    ) + group("when-on sparkles", sparkle(-170, -150) + sparkle(172, -60, 30))
  );
}

/* --- L'uscita: il portale, il sigillo e il leggio -------------------------------- */

/** Il quaderno aperto sulla pagina bianca, su un leggio di legno, con la penna. */
function lectern(x: number): string {
  return at(
    x,
    0,
    shadow(0, FLOOR, 38) +
      `<rect x="-9" y="${FLOOR - 74}" width="18" height="74" rx="6" fill="${WOOD}" stroke="${INK}" stroke-width="4"/>` +
      `<rect x="-34" y="${FLOOR - 14}" width="68" height="16" rx="8" fill="${WOOD}" stroke="${INK}" stroke-width="4"/>` +
      image(book, -44, FLOOR - 78 - 82, 88, 85) +
      `<rect x="-52" y="${FLOOR - 82}" width="104" height="14" rx="7" fill="#d79a5c" stroke="${INK}" stroke-width="4"/>` +
      `<g transform="translate(34 ${FLOOR - 96}) rotate(24)">${image(quill, -12, -46, 25, 55)}</g>`,
  );
}

function final(): string {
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
  // Dietro le ante: l'alba, dal viola della notte all'arancio dell'orizzonte.
  const dawn =
    `<svg x="${door.x}" y="${door.y}" width="${door.half * 2}" height="${door.height}" viewBox="0 0 160 256" preserveAspectRatio="xMidYMid slice">` +
    `<defs><linearGradient id="tm-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3585"/><stop offset="0.55" stop-color="#c0679c"/><stop offset="0.85" stop-color="#ffb35c"/><stop offset="1" stop-color="#ffd98a"/></linearGradient></defs>` +
    `<rect width="160" height="256" fill="url(#tm-dawn)"/>` +
    image(sunOrange, 40, 150, 80) +
    `</svg>`;
  const SEAL_Y = top + 150;
  return (
    image(portal, -width / 2, top, width, height) +
    dawn +
    leaf(-1) +
    leaf(1) +
    lectern(-196) +
    group("when-off", image(lock, -22, door.y + 14, 44)) +
    group("when-on", `<g class="tm-lock">${image(lock, -22, door.y + 14, 44)}</g>`) +
    // Il sigillo: un cerchio di nodi con la stella al centro, sopra la porta.
    `<circle cx="0" cy="${SEAL_Y}" r="64" fill="#3b2a6b" stroke="${INK}" stroke-width="5" opacity="0.9"/>` +
    `<g opacity="0.95"><g class="tm-seal">${image(sealRing, -78, SEAL_Y - 78, 156)}</g></g>` +
    group("when-on", image(glow, -80, SEAL_Y - 80, 160)) +
    `<g class="tm-star">${image(star, -22, SEAL_Y - 22, 44)}</g>` +
    group(
      "when-on sparkles",
      sparkle(-176, 120, 40) + sparkle(178, 250, 32) + sparkle(-150, 330, 28),
    )
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const TIME: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: {
        final: { x: 640, y: 0, scale: 1 },
        firstgear: { x: 252, y: 476, scale: 0.92 },
        hourglass: { x: 890, y: 640, scale: 1 },
        orbit: { x: 1010, y: 290, scale: 0.74 },
      },
    },
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: {
        final: { x: 640, y: 0, scale: 1 },
        firstgear: { x: 470, y: 704, scale: 0.62 },
        hourglass: { x: 640, y: 770, scale: 0.72 },
        orbit: { x: 800, y: 660, scale: 0.56 },
      },
    },
  },
  background,
  artwork: {
    final,
    firstgear,
    hourglass,
    orbit,
  },
  layers: ["final", "firstgear", "orbit", "hourglass"],
  icons: {
    firstgear: icon(gearBrass),
    hourglass: icon(sandclock),
    orbit: icon(planetSand),
    final: icon(star),
  },
};
