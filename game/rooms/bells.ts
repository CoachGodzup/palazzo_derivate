/**
 * Le sale del Vento e delle Campane (capitolo 5, notte).
 *
 * Una sala di notte con grandi finestre ad arco aperte sul cielo
 * (`sky("notte")`); muro, colonne e pavimento sono quelli della torre, scuriti e
 * raffreddati da un filtro. Dentro il vento e le campane:
 *
 * - `curtain`: una tenda appesa a un'asta davanti alla finestra; spenta è
 *   gonfia e immobile, accesa ondeggia nel vento (il moto è periodico e le
 *   righe del vento la attraversano);
 * - `bell`: una campana su un telaio di legno; spenta è ferma a metà
 *   oscillazione (inclinata), accesa oscilla da una parte all'altra, il
 *   battaglio la insegue sfasato (seno e coseno);
 * - `carillon`: una ruota con i pioli e tre campanelle appese; spento è fermo,
 *   acceso la ruota gira, le campanelle oscillano sfasate e salgono note;
 * - `greatbell` (l'uscita): la grande campana di rame su un telaio accanto al
 *   portale; spenta è muta e ferma, accesa oscilla, risuona (onde) e le ante
 *   del portale si aprono sulla notte.
 *
 * Asset ripresi dalla torre (`assets/tower/`): muro, colonne, portale, stelle,
 * pavimento. Disegnati in SVG semplice nello stile (nessun pack ha campane,
 * tende o carillon), in `assets/bells/`. Il dettaglio che si accende a stanza
 * completata: nastri e foglie portati dal vento nelle finestre (oltre al cielo
 * comune). Crediti in `CREDITS.md`.
 */
import "./bells.css";
import type { SceneDefinition } from "../scene";
import { sky } from "./sky";
import bellBronze from "../assets/bells/bell_bronze.svg";
import bellCopper from "../assets/bells/bell_copper.svg";
import bellTeal from "../assets/bells/bell_teal.svg";
import carillonWheel from "../assets/bells/carillon_wheel.svg";
import curtain from "../assets/bells/curtain.svg";
import leaf from "../assets/bells/leaf.svg";
import note from "../assets/bells/note.svg";
import ribbonGold from "../assets/bells/ribbon_gold.svg";
import ribbonRose from "../assets/bells/ribbon_rose.svg";
import ribbonTeal from "../assets/bells/ribbon_teal.svg";
import rimMiddle from "../assets/fountains/terrain_sand_horizontal_middle.svg";
import column from "../assets/tower/arch/column.png";
import dado from "../assets/tower/arch/dado.png";
import doorLeft from "../assets/tower/arch/door-left.png";
import doorRight from "../assets/tower/arch/door-right.png";
import portal from "../assets/tower/arch/portal.png";
import wall from "../assets/tower/arch/wall.png";
import floorCenter from "../assets/tower/kenney/terrain_sand_block_center.svg";
import floorTop from "../assets/tower/kenney/terrain_sand_block_top.svg";
import star from "../assets/tower/kenney/star.svg";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
const INK = "#3a2418";
const WOOD = "#b5793a";
const WOOD_LIGHT = "#d9a066";
const BRASS = "#e0a63e";
const NIGHT = "#141c4a";
/** Finestre ad arco: centri, mezza larghezza, imposta e davanzale. */
const BAYS = [-620, 220, 1060, 1900];
const HALF = 110;
const SPRING = 262;
const SILL = 410;

const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;
const group = (className: string, content: string, style = ""): string =>
  `<g class="${className}"${style ? ` style="${style}"` : ""}>${content}</g>`;
const at = (x: number, y: number, content: string): string =>
  `<g transform="translate(${x} ${y})">${content}</g>`;
const sparkle = (x: number, y: number, size = 40): string =>
  image(star, x - size / 2, y - size / 2, size);
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 4): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${INK}" stroke-width="4"/>`;

/** Fascia orizzontale ottenuta ripetendo un'immagine. */
function tiled(id: string, href: string, y: number, w: number, h: number, height = h): string {
  return (
    `<defs><pattern id="${id}" x="0" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${image(href, 0, 0, w + 0.5, h + 0.5)}</pattern></defs>` +
    `<rect x="-1300" y="${y}" width="3900" height="${height}" fill="url(#${id})"/>`
  );
}

/* --- Sfondo: cielo notturno, sala con finestre ad arco, pavimento ---------- */

const R = HALF * 1.16;
const opening = (cx: number, bottom: number): string =>
  `M ${cx - HALF} ${bottom} L ${cx - HALF} ${SPRING} A ${R} ${R} 0 1 1 ${cx + HALF} ${SPRING} L ${cx + HALF} ${bottom}`;

function hall(): string {
  const top = FLOOR - 336 * 6;
  const mask =
    `<defs><mask id="bl-arches" maskUnits="userSpaceOnUse" x="-1300" y="${top}" width="3900" height="${FLOOR - top}">` +
    `<rect x="-1300" y="${top}" width="3900" height="${FLOOR - top}" fill="#fff"/>` +
    BAYS.map((c) => `<path d="${opening(c, SILL + 6)} Z" fill="#000"/>`).join("") +
    `</mask></defs>`;
  const walls = `<g mask="url(#bl-arches)">${tiled("bl-wall", wall, top, 240, 336, FLOOR - top)}</g>`;
  const outlines = BAYS.map(
    (c) =>
      `<path d="${opening(c, SILL)}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
  ).join("");
  const sills =
    `<defs><pattern id="bl-sill" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">${image(rimMiddle, 0, 0, 40.5, 40)}</pattern></defs>` +
    BAYS.map(
      (c) =>
        `<rect x="${c - HALF - 14}" y="${SILL - 6}" width="${HALF * 2 + 28}" height="40" fill="url(#bl-sill)"/>`,
    ).join("");
  const columns = BAYS.flatMap((c) => [c - HALF - 36, c + HALF + 36])
    .map((x) => image(column, x - 36, FLOOR - 372, 72, 374))
    .join("");
  return (
    mask +
    walls +
    outlines +
    sills +
    columns +
    tiled("bl-dado", dado, FLOOR - 64, 178, 64) +
    tiled("bl-floor", floorCenter, FLOOR + 63, 64, 64, 1100) +
    tiled("bl-ledge", floorTop, FLOOR, 64, 64)
  );
}

/** Nastri e foglie portati dal vento, visibili nelle finestre a stanza completata. */
function windBorne(): string {
  const things: [string, number, number, number, number][] = [
    // immagine, quota, larghezza, durata del viaggio, ritardo (negativo)
    [ribbonGold, 250, 150, 12, 0],
    [ribbonRose, 330, 130, 14, -5],
    [ribbonTeal, 215, 120, 16, -10],
    [leaf, 300, 44, 11, -3],
    [leaf, 360, 36, 13, -8],
    [ribbonGold, 280, 110, 15, -12],
    [ribbonRose, 240, 120, 13, -7],
    [leaf, 330, 40, 12, -1],
  ];
  return things
    .map(
      ([href, y, w, dur, delay], i) =>
        `<g class="bl-drift" style="--dur:${dur}s;--delay:${delay}s">` +
        at(
          0,
          y,
          group(
            `bl-bob p${i % 3}`,
            image(href, -w / 2, -w / 8, w, href === leaf ? w * 0.6 : w / 4),
          ),
        ) +
        `</g>`,
    )
    .join("");
}

function background(): string {
  return [sky("notte"), group("when-on sky-fade", windBorne()), group("bl-hall", hall())].join("");
}

/* --- La tenda ------------------------------------------------------------- */

/** Origine: centro dell'asta, in alto. */
function curtainMechanism(): string {
  const rings = [-96, -64, -32, 0, 32, 64, 96]
    .map(
      (x) =>
        `<ellipse cx="${x}" cy="6" rx="7" ry="9" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="${x}" cy="6" rx="7" ry="9" fill="none" stroke="${BRASS}" stroke-width="3"/>`,
    )
    .join("");
  const wind = [
    [60, 0],
    [130, 1],
    [200, 2],
  ]
    .map(
      ([y, p]) =>
        `<g class="bl-wind p${p}"><path d="M -150 ${y} q 40 -22 80 0 t 80 0 t 80 0 t 80 0" fill="none" stroke="#cfe8ff" stroke-width="5" stroke-linecap="round"/></g>`,
    )
    .join("");
  return (
    group("bl-cloth", image(curtain, -110, 10, 220, 340)) +
    rings +
    `<rect x="-140" y="-2" width="280" height="14" rx="7" fill="${BRASS}" stroke="${INK}" stroke-width="5"/>` +
    `<circle cx="-146" cy="5" r="12" fill="#f7d27a" stroke="${INK}" stroke-width="5"/>` +
    `<circle cx="146" cy="5" r="12" fill="#f7d27a" stroke="${INK}" stroke-width="5"/>` +
    group("when-on", wind) +
    group("when-on sparkles", sparkle(-150, 90, 34) + sparkle(150, 190, 30))
  );
}

/* --- Telai con campana --------------------------------------------------- */

/**
 * Un telaio di legno con una campana appesa. Origine: centro della base, sul
 * pavimento. `scale` è la scala della campana (immagine 100 x 120).
 */
function frame(
  bellHref: string,
  half: number,
  beamY: number,
  scale: number,
  swing: string,
  extra = "",
): string {
  const bw = 100 * scale;
  const bh = 120 * scale;
  const pivotY = beamY + 22;
  const crown = 13 * scale;
  const lip = bh - crown;
  const posts = [-half, half - 18]
    .map((x) => rect(x, beamY, 18, -beamY, WOOD) + rect(x - 8, -14, 34, 14, WOOD_LIGHT, 3))
    .join("");
  const beam = rect(-half - 10, beamY - 6, half * 2 + 20, 24, WOOD_LIGHT);
  const hanging =
    group(
      `bl-swing ${swing}`,
      group(
        "bl-clapper",
        `<line x1="0" y1="${crown + 10}" x2="0" y2="${lip + 5 * scale}" stroke="${INK}" stroke-width="5"/>` +
          `<circle cx="0" cy="${lip + 5 * scale}" r="${11 * scale}" fill="#7a4a2a" stroke="${INK}" stroke-width="5"/>`,
      ) + image(bellHref, -bw / 2, -crown, bw, bh),
    ) + `<circle cx="0" cy="0" r="7" fill="${INK}"/>`;
  return (
    `<ellipse cx="0" cy="2" rx="${half + 30}" ry="9" fill="${INK}" opacity="0.28"/>` +
    posts +
    at(0, pivotY, hanging) +
    beam +
    extra
  );
}

function bellMechanism(): string {
  return frame(
    bellBronze,
    78,
    -250,
    1.3,
    "bl-bell",
    group("when-on sparkles", sparkle(-110, -230, 34) + sparkle(112, -120, 28)),
  );
}

/* --- Il carillon --------------------------------------------------------- */

/** Origine: centro della base, sul pavimento. */
function carillonMechanism(): string {
  const CY = -222;
  const BAR = -128;
  const small = [
    [-56, 0],
    [0, 1],
    [56, 2],
  ]
    .map(([x, p]) =>
      at(x ?? 0, BAR + 10, group(`bl-small p${p}`, image(bellTeal, -27.5, -7, 55, 66))),
    )
    .join("");
  const notes = [
    [-70, -300, 0],
    [60, -320, 1],
    [0, -350, 2],
  ]
    .map(([x, y, p]) => group(`bl-note p${p}`, at(x ?? 0, y ?? 0, image(note, -14, -20, 28, 40))))
    .join("");
  return (
    `<ellipse cx="0" cy="2" rx="110" ry="9" fill="${INK}" opacity="0.28"/>` +
    rect(-90, -30, 180, 30, WOOD_LIGHT, 6) +
    rect(-14, CY, 28, -CY - 28, WOOD) +
    at(0, CY, group("bl-wheel", image(carillonWheel, -100, -100, 200))) +
    rect(-96, BAR - 8, 192, 18, WOOD_LIGHT, 8) +
    small +
    group("when-on", notes) +
    group("when-on sparkles", sparkle(-118, -250, 32) + sparkle(122, -170, 28))
  );
}

/* --- La grande campana (uscita) ------------------------------------------ */

/**
 * L'uscita: il portale aperto sulla notte e, a destra, la grande campana su un
 * telaio. Origine in alto al centro (x = 640 nella scena).
 */
function greatBell(): string {
  const height = 404;
  const k = height / 856;
  const width = 616 * k;
  const top = FLOOR - height;
  const door = { x: -104 * k, y: top + 440 * k, half: 104 * k, height: 408 * k };
  const leaf_ = (side: -1 | 1): string =>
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
  const nightView =
    `<rect x="${door.x}" y="${door.y}" width="${door.half * 2}" height="${door.height}" fill="${NIGHT}"/>` +
    [
      [-40, 40, 2.5],
      [30, 70, 2],
      [-12, 120, 2.8],
      [46, 160, 2.2],
      [-46, 200, 2],
      [8, 240, 2.6],
    ]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${door.y + (y ?? 0)}" r="${r}" fill="#fff4cc"/>`)
      .join("");
  const waves = [0, 1, 2]
    .map(
      (p) =>
        `<g class="bl-wave p${p}"><circle cx="0" cy="-130" r="80" fill="none" stroke="#f7d27a" stroke-width="6"/></g>`,
    )
    .join("");
  const K = 0.8;
  const bell = at(
    235,
    FLOOR,
    `<g transform="scale(${K})">` +
      frame(bellCopper, 92, -290, 1.9, "bl-great", group("when-on", waves)) +
      `</g>`,
  );
  return (
    image(portal, -width / 2, top, width, height) +
    nightView +
    leaf_(-1) +
    leaf_(1) +
    bell +
    group(
      "when-on sparkles",
      sparkle(-150, 320, 32) + sparkle(200, 250, 28) + sparkle(-190, 230, 26),
    )
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const BELLS: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: {
        curtain: { x: 220, y: 158, scale: 1 },
        bell: { x: 1070, y: FLOOR, scale: 0.95 },
        carillon: { x: 455, y: 574, scale: 0.9 },
        greatbell: { x: 640, y: 0, scale: 1 },
      },
    },
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: {
        curtain: { x: 470, y: 500, scale: 0.72 },
        bell: { x: 815, y: 790, scale: 0.66 },
        carillon: { x: 640, y: 800, scale: 0.66 },
        greatbell: { x: 585, y: 0, scale: 0.9 },
      },
    },
  },
  background,
  artwork: {
    curtain: () => group("bounce", curtainMechanism()),
    bell: () => group("bounce", bellMechanism()),
    carillon: () => group("bounce", carillonMechanism()),
    greatbell: greatBell,
  },
  layers: ["greatbell", "curtain", "carillon", "bell"],
  icons: {
    curtain: icon(curtain),
    bell: icon(bellBronze),
    carillon: icon(carillonWheel),
    greatbell: icon(bellCopper),
  },
};
