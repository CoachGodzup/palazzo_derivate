/**
 * L'osservatorio celeste (capitolo 6, notte fonda).
 *
 * Una sala-loggia con archi a ferro di cavallo aperti sul cielo della notte
 * (`sky("notte-fonda")`: luna, stelle, pianeti); muro e pavimento sono quelli della
 * torre, scuriti e raffreddati da un filtro. Dentro lavorano gli astri:
 *
 * - `vault`: la rete di un astrolabio appesa al muro, dentro un anello
 *   graduato; spenta è ferma e le stelline sono opache, accesa gira e le
 *   stelline brillano a fasi sfasate (seno e coseno: il moto circolare);
 * - `orrery`: un planetario su piedistallo; spento ha i bracci fermi e un
 *   mozzo spento, acceso il sole si accende, i bracci girano e il braccio del
 *   pianeta principale si allunga e si accorcia (il prodotto: ampiezza per
 *   oscillazione);
 * - `orbits`: un oblò su cavalletto con un astro centrale; spento la cometa
 *   è ferma e piccola, acceso percorre l'orbita oscillando e la testa cresce
 *   (e^x · cos x), con la scia che gira;
 * - `telescope` (l'uscita): un cannocchiale di ottone davanti al portale;
 *   spento è quasi orizzontale, acceso s'inclina fino a puntare in alto
 *   (la tangente), le ante del portale si aprono sulla notte e dall'obiettivo
 *   esce l'ultima stella.
 *
 * Tutto è immagine pronta (`assets/observatory/`, `assets/sky/`, `assets/tower/`).
 * Disegnati in codice, perché nessun pack li ha: l'anello graduato dell'astrolabio
 * e dell'oblò (cerchi con contorno e tacche), i dischi blu notte e il fusto del
 * planetario. Il dettaglio che si accende a stanza completata è la stella polare
 * sopra il portale (oltre al cielo comune). Crediti in `CREDITS.md`.
 */
import "./observatory.css";
import type { SceneDefinition } from "../scene";
import { sky } from "./sky";
import armLong from "../assets/observatory/arm_long.png";
import armThin from "../assets/observatory/arm_thin.png";
import band from "../assets/observatory/band.png";
import baseTriangle from "../assets/observatory/base_triangle.png";
import cometHead from "../assets/observatory/comet_head.png";
import counterweight from "../assets/observatory/counterweight.svg";
import glintStar05 from "../assets/observatory/glint_star05.png";
import glintStar06 from "../assets/observatory/glint_star06.png";
import hubRing from "../assets/observatory/hub_ring.png";
import lensRing from "../assets/observatory/lens_ring.png";
import moonFull from "../assets/observatory/moon_full.png";
import orbitRing from "../assets/observatory/orbit_ring.png";
import planet03 from "../assets/observatory/planet03.png";
import planet05 from "../assets/observatory/planet05.png";
import planet08 from "../assets/observatory/planet08.png";
import polestar from "../assets/observatory/polestar.png";
import star from "../assets/observatory/star.svg";
import trailTwirl from "../assets/observatory/trail_twirl.png";
import tube from "../assets/observatory/tube.png";
import glow from "../assets/sky/glow.png";
import sun from "../assets/sky/sun.png";
import rimMiddle from "../assets/fountains/terrain_sand_horizontal_middle.svg";
import column from "../assets/tower/arch/column.png";
import dado from "../assets/tower/arch/dado.png";
import doorLeft from "../assets/tower/arch/door-left.png";
import doorRight from "../assets/tower/arch/door-right.png";
import portal from "../assets/tower/arch/portal.png";
import wall from "../assets/tower/arch/wall.png";
import gearBrass from "../assets/tower/kenney/gear_brass.svg";
import floorCenter from "../assets/tower/kenney/terrain_sand_block_center.svg";
import floorTop from "../assets/tower/kenney/terrain_sand_block_top.svg";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
/** Cima del muro basso: da qui in su la loggia è aperta sul cielo. */
const WALL_TOP = 412;
const INK = "#3a2418";
const BRASS = "#e0a63e";
const NIGHT = "#141c4a";

const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;
/** Immagine centrata nell'origine. */
const centered = (href: string, width: number, height = width): string =>
  image(href, -width / 2, -height / 2, width, height);
const group = (className: string, content: string, style = ""): string =>
  `<g class="${className}"${style ? ` style="${style}"` : ""}>${content}</g>`;
const at = (x: number, y: number, content: string): string =>
  `<g transform="translate(${x} ${y})">${content}</g>`;

/** Fascia orizzontale ottenuta ripetendo un'immagine. */
function tiled(id: string, href: string, y: number, w: number, h: number, height = h): string {
  return (
    `<defs><pattern id="${id}" x="0" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${image(href, 0, 0, w + 0.5, h + 0.5)}</pattern></defs>` +
    `<rect x="-1300" y="${y}" width="3900" height="${height}" fill="url(#${id})"/>`
  );
}

/* --- Sfondo: cielo notturno, loggia, muro basso, pavimento ---------------- */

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
    `<defs><mask id="os-arches" maskUnits="userSpaceOnUse" x="-1300" y="120" width="3900" height="${WALL_TOP + 10 - 120}">` +
    `<rect x="-1300" y="120" width="3900" height="${WALL_TOP + 10 - 120}" fill="#fff"/>` +
    bays.map((c) => `<path d="${opening(c, WALL_TOP + 10)} Z" fill="#000"/>`).join("") +
    `</mask></defs>`;
  const band_ = `<g mask="url(#os-arches)">${tiled("os-wall", wall, 120, 240, 336, WALL_TOP - 120 + 2)}</g>`;
  const outlines = bays
    .map(
      (c) =>
        `<path d="${opening(c, WALL_TOP)}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
    )
    .join("");
  const columns = piers
    .map((p) => image(column, p - PIER / 2, 208, PIER, WALL_TOP + 4 - 208))
    .join("");
  const cornice = `<defs><pattern id="os-cornice" x="0" y="0" width="38" height="38" patternUnits="userSpaceOnUse">${image(rimMiddle, 0, 0, 38.5, 38)}</pattern></defs><rect x="-1300" y="100" width="3900" height="38" fill="url(#os-cornice)"/>`;
  return mask + band_ + outlines + cornice + columns;
}

function hall(): string {
  return (
    arcade() +
    tiled("os-low-wall", wall, WALL_TOP, 240, 336, FLOOR - WALL_TOP) +
    tiled("os-dado", dado, FLOOR - 64, 178, 64) +
    `<defs><pattern id="os-coping" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">${image(rimMiddle, 0, 0, 40.5, 40)}</pattern></defs><rect x="-1300" y="${WALL_TOP - 20}" width="3900" height="40" fill="url(#os-coping)"/>` +
    tiled("os-floor", floorCenter, FLOOR + 63, 64, 64, 1100) +
    tiled("os-ledge", floorTop, FLOOR, 64, 64)
  );
}

function background(): string {
  return [
    sky("notte-fonda"),
    // Muro, colonne e pavimento, scuriti dal filtro di `observatory.css`.
    group("os-hall", hall()),
    // A stanza completata la stella polare si accende sopra il portale.
    group(
      "when-on sky-fade",
      image(glow, 310, -20, 240, 240) + at(430, 100, group("os-polestar", centered(polestar, 120))),
    ),
  ].join("");
}

/* --- Pezzi comuni ---------------------------------------------------------- */

/** Anello di ottone con contorno e tacche, centrato nell'origine. */
function graduatedRing(radius: number, ticks: number): string {
  const marks = Array.from({ length: ticks }, (_, i) => {
    const a = (i / ticks) * Math.PI * 2;
    const long = i % 6 === 0;
    const r0 = radius - (long ? 20 : 15);
    const r1 = radius - 8;
    return `M ${(Math.sin(a) * r0).toFixed(1)} ${(-Math.cos(a) * r0).toFixed(1)} L ${(Math.sin(a) * r1).toFixed(1)} ${(-Math.cos(a) * r1).toFixed(1)}`;
  }).join(" ");
  return (
    `<circle r="${radius}" fill="none" stroke="${INK}" stroke-width="22"/>` +
    `<circle r="${radius}" fill="none" stroke="${BRASS}" stroke-width="12"/>` +
    `<circle r="${radius - 2}" fill="none" stroke="#f6d27a" stroke-width="3" opacity="0.8"/>` +
    `<path d="${marks}" stroke="#f6d27a" stroke-width="3" stroke-linecap="round" fill="none"/>`
  );
}

const sparkle = (x: number, y: number, size = 40): string =>
  image(star, x - size / 2, y - size / 2, size);

/* --- La volta stellata ------------------------------------------------------ */

/**
 * L'astrolabio: disco blu notte con la rete di ottone che gira e le stelline
 * fissate sulla rete. Origine al centro.
 */
function vault(): string {
  const R = 96;
  // (angolo in gradi, raggio, grandezza, fase): stelline sulla rete.
  const stars: [number, number, number, number][] = [
    [0, 62, 26, 0],
    [60, 44, 22, 1],
    [118, 66, 28, 2],
    [185, 50, 22, 3],
    [240, 68, 26, 1],
    [300, 40, 22, 2],
  ];
  const fixed = [
    [-70, -30],
    [66, -52],
    [-30, 62],
    [34, 20],
    [-58, 38],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff4cc" opacity="0.8"/>`)
    .join("");
  const placed = stars.map(([deg, radius, size, phase]) => {
    const a = (deg * Math.PI) / 180;
    return [Math.sin(a) * radius, -Math.cos(a) * radius, size, phase] as const;
  });
  const rete =
    centered(gearBrass, 150) +
    placed
      .map(([x, y, size, phase]) =>
        group(
          `os-star p${phase}`,
          image(star, x - size / 2, y - size / 2, size) +
            group(
              "when-on",
              `<g class="os-glow p${phase}">${image(glintStar05, x - 36, y - 36, 72)}</g>`,
            ),
        ),
      )
      .join("");
  return (
    `<circle r="${R}" fill="${NIGHT}" stroke="${INK}" stroke-width="6"/>` +
    `<defs><clipPath id="os-vault-clip"><circle r="${R - 6}"/></clipPath></defs>` +
    `<g clip-path="url(#os-vault-clip)">${fixed}${group("os-rete", rete)}</g>` +
    graduatedRing(R + 4, 24) +
    // il segno fisso in alto
    `<path d="M 0 ${-R - 22} l 11 -18 l -22 0 Z" fill="${BRASS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`
  );
}

/* --- Il planetario ----------------------------------------------------------- */

/**
 * Il planetario: base e fusto di ottone, mozzo con il sole e tre bracci con
 * pianeti. Origine al centro della base, sul pavimento.
 */
function orrery(): string {
  const HUB = -190;
  const stem = `<rect x="-9" y="${HUB}" width="18" height="${-HUB - 80}" rx="4" fill="#d9a441" stroke="${INK}" stroke-width="4"/>`;
  const base = image(baseTriangle, -100, -100, 200, 100);
  // Braccio con pianeta: `reach` è il centro del pianeta; il braccio lungo si stira.
  const arm = (
    className: string,
    angle: number,
    armImg: string,
    length: number,
    thick: number,
    planet: string,
    planetSize: number,
    reach: number,
    stretch = false,
  ): string => {
    const body = image(armImg, 6, -thick / 2, length, thick);
    const ball = centered(planet, planetSize);
    return group(
      `os-arm ${className}`,
      (stretch ? group("os-reach-arm", body) : body) +
        at(reach, 0, stretch ? group("os-reach-planet", ball) : ball),
      `--a:${angle}deg`,
    );
  };
  const hub =
    group(
      "when-off",
      centered(sun, 96) +
        `<circle r="36" fill="#e8a53a" stroke="${INK}" stroke-width="5"/>` +
        `<circle r="36" fill="#5a2a1a" opacity="0.25"/>`,
    ) +
    group(
      "when-on",
      centered(glow, 230) +
        `<circle r="54" fill="#ffd23f" opacity="0.6"/>` +
        `<g class="os-sun">${centered(sun, 100)}<circle r="36" fill="#ffcf3a" stroke="${INK}" stroke-width="5"/></g>`,
    ) +
    centered(hubRing, 78);
  return (
    stem +
    base +
    at(
      0,
      HUB,
      arm("a1", -50, armLong, 92, 38, planet03, 50, 120, true) +
        arm("a2", 90, armThin, 66, 32, planet08, 38, 88) +
        arm("a3", 210, armThin, 56, 30, moonFull, 32, 76) +
        hub,
    )
  );
}

/* --- Il moto degli astri ------------------------------------------------------ */

/**
 * L'oblò: un disco blu notte in una cornice di ottone, su un cavalletto. Al
 * centro un astro, attorno una cometa. Origine al centro della base.
 */
function orbits(): string {
  const CY = -196;
  const R = 90;
  const stand =
    `<rect x="-9" y="${CY}" width="18" height="${-CY - 70}" rx="4" fill="#d9a441" stroke="${INK}" stroke-width="4"/>` +
    image(baseTriangle, -96, -96, 192, 96);
  const dots = [
    [-60, -48, 2.6],
    [52, -58, 2.2],
    [64, 40, 2.8],
    [-48, 56, 2.2],
    [-8, -70, 2],
    [18, 66, 2],
  ]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff4cc" opacity="0.85"/>`)
    .join("");
  const inside =
    dots +
    `<g transform="scale(1 0.5)" opacity="0.9">${centered(orbitRing, 152)}</g>` +
    group("when-on", `<g class="os-twirl">${centered(trailTwirl, 160)}</g>`) +
    centered(planet05, 50) +
    // Spenta: una cometa piccola e ferma sull'orbita.
    group("when-off", at(58, 0, centered(cometHead, 26))) +
    group(
      "when-on",
      `<g class="os-comet-x"><g class="os-comet-y"><g class="os-head">${centered(cometHead, 84)}</g></g></g>`,
    );
  return (
    stand +
    at(
      0,
      CY,
      `<circle r="${R}" fill="${NIGHT}"/>` +
        `<defs><clipPath id="os-orbits-clip"><circle r="${R - 4}"/></clipPath></defs>` +
        `<g clip-path="url(#os-orbits-clip)">${inside}</g>` +
        graduatedRing(R + 4, 18) +
        group("when-on sparkles", sparkle(R + 6, -R + 14, 30) + sparkle(-R - 4, R - 20, 26)),
    )
  );
}

/* --- Il cannocchiale (uscita) ------------------------------------------------- */

/**
 * L'uscita: il portale aperto sulla notte e davanti il cannocchiale di ottone
 * su un treppiede. Origine in alto al centro (x = 640 nella scena).
 */
function telescope(): string {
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
  // Dietro le ante il cielo della notte: un rettangolo blu con qualche stella.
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
  const PIVOT = 372;
  const scopeParts =
    // treppiede: base, fusto e forcella
    `<ellipse cx="0" cy="${FLOOR + 2}" rx="120" ry="9" fill="${INK}" opacity="0.28"/>` +
    `<rect x="-9" y="${PIVOT}" width="18" height="${FLOOR - PIVOT - 70}" rx="4" fill="#d9a441" stroke="${INK}" stroke-width="4"/>` +
    image(baseTriangle, -105, FLOOR - 104, 210, 104) +
    at(
      0,
      PIVOT,
      group(
        "os-tube",
        // contrappeso appeso alla coda, tubo, fascetta a metà e bocca dell'obiettivo
        image(counterweight, -180, -4, 52) +
          image(tube, -140, -40, 280, 80) +
          image(band, -34, -34, 68) +
          `<g transform="translate(138 0) scale(0.55 1)">${centered(lensRing, 82)}</g>` +
          group(
            "when-on",
            `<g class="os-pulse" transform="translate(170 0)">${centered(glintStar06, 120)}</g>`,
          ),
      ) + centered(band, 30),
    );
  // Più piccolo e a sinistra del portale, con il piede sempre sul pavimento.
  const K = 0.6;
  const scope = at(-195, FLOOR * (1 - K), `<g transform="scale(${K})">${scopeParts}</g>`);
  return (
    image(portal, -width / 2, top, width, height) +
    nightView +
    leaf(-1) +
    leaf(1) +
    scope +
    group(
      "when-on sparkles",
      sparkle(-150, 320, 32) + sparkle(-290, 360, 26) + sparkle(190, 250, 28),
    )
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const OBSERVATORY: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: {
        vault: { x: 330, y: 192, scale: 0.75 },
        telescope: { x: 640, y: 0, scale: 1 },
        orbits: { x: 260, y: FLOOR, scale: 0.8 },
        orrery: { x: 1000, y: FLOOR, scale: 1 },
      },
    },
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: {
        vault: { x: 435, y: 228, scale: 0.48 },
        telescope: { x: 640, y: 0, scale: 1 },
        orbits: { x: 500, y: 790, scale: 0.7 },
        orrery: { x: 790, y: 780, scale: 0.66 },
      },
    },
  },
  background,
  artwork: {
    vault: () => group("bounce", vault()),
    telescope,
    orbits: () => group("bounce", orbits()),
    orrery: () => group("bounce", orrery()),
  },
  layers: ["telescope", "vault", "orbits", "orrery"],
  icons: {
    vault: icon(star),
    orrery: icon(planet03),
    orbits: icon(planet05),
    telescope: icon(tube),
  },
};
