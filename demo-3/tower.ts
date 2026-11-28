/**
 * La torre degli ingranaggi (tema "officina").
 *
 * La scena non disegna nulla: compone immagini già pronte. Meccanismi, catene,
 * torce e pavimento sono sprite di Kenney (`assets/tower/kenney/`), muro,
 * maiolica, finestre, colonne e portale sono viste frontali dello scenario CC0
 * della demo-4 (`assets/tower/arch/`). L'SVG serve solo a posizionarle nei
 * livelli condivisi con la corte. Crediti in `CREDITS.md`.
 */
import type { SceneDefinition } from "./scene";
import column from "./assets/tower/arch/column.png";
import dado from "./assets/tower/arch/dado.png";
import doorLeft from "./assets/tower/arch/door-left.png";
import doorRight from "./assets/tower/arch/door-right.png";
import portal from "./assets/tower/arch/portal.png";
import wall from "./assets/tower/arch/wall.png";
import windowGrille from "./assets/tower/arch/window.png";
import chain from "./assets/tower/kenney/chain.svg";
import crate from "./assets/tower/kenney/block_planks.svg";
import floorCenter from "./assets/tower/kenney/terrain_sand_block_center.svg";
import floorTop from "./assets/tower/kenney/terrain_sand_block_top.svg";
import gearBrass from "./assets/tower/kenney/gear_brass.svg";
import gearCopper from "./assets/tower/kenney/gear_copper.svg";
import gearTeal from "./assets/tower/kenney/gear_teal.svg";
import leverLeft from "./assets/tower/kenney/lever_left.svg";
import leverRight from "./assets/tower/kenney/lever_right.svg";
import sky from "./assets/tower/kenney/sky_clouds.svg";
import star from "./assets/tower/kenney/star.svg";
import torchA from "./assets/tower/kenney/torch_on_a.svg";
import torchB from "./assets/tower/kenney/torch_on_b.svg";
import torchOff from "./assets/tower/kenney/torch_off.svg";
import weight from "./assets/tower/kenney/weight.svg";

/** Quota del pavimento, uguale a quella della corte. */
const FLOOR = 522;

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

function background(): string {
  const windows = [-430, 250, 922, 1602].map((x) => image(windowGrille, x, 196, 108, 148)).join("");
  const columns = [-176, 114, 364, 804, 1054, 1344]
    .map((x) => image(column, x, FLOOR - 372, 56 * 2, 374))
    .join("");
  const chains = [-70, 205, 1350].map((x) => hangingChain(x, -240, 8)).join("");
  return [
    // Le ripetizioni verso l'alto coprono gli schermi molto verticali.
    tiled("tower-wall", wall, FLOOR - 336 * 6, 240, 336, 336 * 6),
    windows,
    chains,
    tiled("tower-dado", dado, FLOOR - 64, 178, 64),
    columns,
    torch(420, 292),
    torch(860, 292),
    tiled("tower-floor", floorCenter, FLOOR + 63, 64, 64, 1100),
    tiled("tower-ledge", floorTop, FLOOR, 64, 64),
  ].join("");
}

/** Ruota dentata centrata in (x, y): l'animazione ruota attorno al suo perno. */
function wheel(href: string, x: number, y: number, size: number, className: string): string {
  return at(x, y, group(`wheel ${className}`, image(href, -size / 2, -size / 2, size)));
}

const sparkle = (x: number, y: number, size = 40): string =>
  image(star, x - size / 2, y - size / 2, size);

/** La prima coppia: due ruote ingranate su due casse. */
function pair(): string {
  return (
    image(crate, -112, 52, 92) +
    image(crate, -22, 52, 92) +
    group(
      "bounce",
      wheel(gearBrass, -30, -22, 174, "wheel-cw") + wheel(gearCopper, 83, -88, 114, "wheel-ccw"),
    ) +
    group("when-on sparkles", sparkle(-122, -100) + sparkle(150, -22, 30))
  );
}

/** La ruota eccentrica: gira fuori centro e solleva un contrappeso. */
function eccentric(): string {
  return (
    image(crate, -90, 56, 96) +
    // La catena scorre sotto la carrucola: il riquadro ne nasconde l'eccedenza.
    `<svg x="40" y="-158" width="96" height="320" viewBox="40 -158 96 320">${group("lift", hangingChain(88, -210, 5) + image(weight, 40, 12, 96))}</svg>` +
    wheel(gearTeal, 88, -158, 62, "wheel-cw") +
    image(crate, 40, 108, 96, 44) +
    group("bounce", wheel(gearTeal, -42, -20, 170, "wheel-eccentric")) +
    group("when-on sparkles", sparkle(-134, -96) + sparkle(130, -60, 30))
  );
}

/** La ruota e la radice: una leva che mette in moto la ruota. */
function root(): string {
  return (
    image(crate, -112, 22, 100, 52) +
    image(crate, -2, 22, 100, 52) +
    group(
      "bounce",
      group("when-off", image(leverLeft, -122, -92, 120)) +
        group("when-on", image(leverRight, -122, -92, 120)) +
        wheel(gearCopper, 48, -34, 118, "wheel-cw"),
    ) +
    group("when-on sparkles", sparkle(-130, -86, 34) + sparkle(130, -80))
  );
}

/**
 * Il grande meccanismo: la ruota sopra il portale sblocca le ante. Origine in
 * alto al centro (x = 640 nella scena); le misure seguono `portal.png`.
 */
function great(): string {
  const height = 404;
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
  return (
    image(portal, -width / 2, top, width, height) +
    `<svg x="${door.x}" y="${door.y}" width="${door.half * 2}" height="${door.height}" viewBox="0 0 160 256" preserveAspectRatio="xMidYMid slice">${image(sky, -48, 0, 256)}</svg>` +
    leaf(-1) +
    leaf(1) +
    group(
      "bounce",
      wheel(gearCopper, -76, 292, 76, "wheel-ccw") +
        wheel(gearCopper, 76, 292, 76, "wheel-ccw") +
        wheel(gearBrass, 0, 244, 146, "wheel-cw"),
    ) +
    group("when-on sparkles", sparkle(-166, 200, 46) + sparkle(168, 330, 36))
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const TOWER: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: {
        great: { x: 640, y: 0, scale: 1 },
        pair: { x: 308, y: 482, scale: 0.98 },
        root: { x: 640, y: 586, scale: 0.9 },
        eccentric: { x: 964, y: 478, scale: 0.98 },
      },
    },
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: {
        great: { x: 640, y: 0, scale: 1 },
        pair: { x: 478, y: 704, scale: 0.7 },
        root: { x: 640, y: 584, scale: 0.7 },
        eccentric: { x: 806, y: 700, scale: 0.7 },
      },
    },
  },
  background,
  artwork: { great, pair, eccentric, root },
  layers: ["great", "pair", "eccentric", "root"],
  icons: {
    pair: icon(gearBrass),
    eccentric: icon(weight),
    root: icon(leverLeft),
    great: icon(gearCopper),
  },
};
