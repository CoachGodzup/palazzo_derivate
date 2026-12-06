/**
 * Il palazzo degli specchi (capitolo 6, notte fonda).
 *
 * Una loggia notturna sotto `sky("notte-fonda")`: archi a ferro di cavallo su
 * colonne, e in ogni arcata uno specchio in cornice d'ottone che da acceso
 * riflette la luna (si accendono tutti insieme a stanza completata, insieme al
 * grande alone della luna nel cielo). Una fascia di specchietti (l'āyina-kārī)
 * corre sotto il cornicione. I quattro meccanismi sono:
 *
 * - `facets`: uno specchio a cinque facce, come un paravento. Spento le facce
 *   sono scure e vuote; acceso la luna compare in tutte, una dopo l'altra, e
 *   nella faccia centrale c'è un riflesso più piccolo dentro il riflesso (la
 *   funzione dentro la funzione: `(3x² + 1)⁵`); un lampo passa sulle facce;
 * - `shattered`: uno specchio incrinato che mostra solo metà luna, con le
 *   schegge a terra; acceso le schegge risalgono, la lastra torna intera e la
 *   luna appare tutta;
 * - `twin` (il riflesso doppio; disegno provvisorio della vecchia galleria dei suoni): una galleria di canne di vetro appese a un telaio. Spenta pende
 *   muta; accesa le canne oscillano con fasi diverse, da ognuna partono anelli
 *   d'onda e salgono note;
 * - `echoes` (l'uscita): il portale con davanti le ante. Spento ha le ante
 *   chiuse e un solo specchio buio sopra; acceso le ante si aprono e dentro
 *   compaiono cornici annidate sempre più piccole (gli echi) che portano al
 *   viola della Camera del Tempo, mentre un anello si espande.
 *
 * Scenario (muro, colonne, portale e ante) da `assets/tower/arch/`, scurito
 * verso l'indaco con un filtro (`feColorMatrix`) senza copiare i file. Il vetro
 * viene da Physics Assets di Kenney (`assets/mirrors/`), le cornici sono
 * ricolorate in ottone. Si disegnano in codice solo i raccordi: i fondi indaco
 * degli specchi, il telaio delle canne, la plinto d'ottone e il tunnel
 * viola dietro le ante. Crediti in `CREDITS.md`.
 */
import "./mirrors.css";
import type { SceneDefinition } from "../scene";
import { sky } from "./sky";
import crest from "../assets/mirrors/crest.png";
import echoFrame from "../assets/mirrors/echoes_frame_tall.svg";
import echoRing from "../assets/mirrors/echo_ring.png";
import facetPane from "../assets/mirrors/facets_pane.svg";
import glintStar from "../assets/mirrors/glint_star8.png";
import iconEchoes from "../assets/mirrors/icon_echoes.svg";
import iconFacets from "../assets/mirrors/icon_facets.svg";
import lightStreak from "../assets/mirrors/light_streak.png";
import mirrorFrame from "../assets/mirrors/mirror_frame_wall.svg";
import mosaicBlue from "../assets/mirrors/mosaic_diamond_blue.png";
import mosaicOctagon from "../assets/mirrors/mosaic_octagon.png";
import mosaicStar from "../assets/mirrors/mosaic_star4.png";
import note from "../assets/mirrors/note.png";
import paneCracked from "../assets/mirrors/shattered_pane_cracked.svg";
import paneWhole from "../assets/mirrors/shattered_pane_whole.svg";
import shardA from "../assets/mirrors/shattered_shard_a.svg";
import shardB from "../assets/mirrors/shattered_shard_b.svg";
import shardC from "../assets/mirrors/shattered_shard_c.svg";
import chain from "../assets/mirrors/sounds_chain.svg";
import chimeBar from "../assets/mirrors/sounds_chime_bar.svg";
import waveRing from "../assets/mirrors/wave_ring.png";
import moonFull from "../assets/sky/moonFull.png";
import column from "../assets/tower/arch/column.png";
import dado from "../assets/tower/arch/dado.png";
import doorLeft from "../assets/tower/arch/door-left.png";
import doorRight from "../assets/tower/arch/door-right.png";
import portal from "../assets/tower/arch/portal.png";
import wall from "../assets/tower/arch/wall.png";
import floorCenter from "../assets/tower/kenney/terrain_sand_block_center.svg";
import floorTop from "../assets/tower/kenney/terrain_sand_block_top.svg";
import rimMiddle from "../assets/fountains/terrain_sand_horizontal_middle.svg";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
/** Cima del muro basso: da qui in su la loggia è aperta sul cielo. */
const WALL_TOP = 412;
const INK = "#3a2418";
const INDIGO = "#2a2550";
const DEEP = "#1a1640";
const BRASS = "#d6a64f";

/**
 * Scurisce verso l'indaco ciò che è dello scenario della torre (moltiplica i
 * canali): evita di copiare i file. Il filtro sta nello sfondo e nel livello
 * dell'uscita, ognuno con il proprio id.
 */
const nightFilter = (id: string): string =>
  `<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.52 0 0 0 0  0 0.48 0 0 0  0 0 0.8 0 0  0 0 0 1 0"/></filter></defs>`;

const image = (
  href: string,
  x: number,
  y: number,
  width: number,
  height = width,
  extra = "",
): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"${extra}/>`;
const night = (id: string): string => ` filter="url(#${id})"`;
const group = (className: string, content: string, extra = ""): string =>
  `<g class="${className}"${extra}>${content}</g>`;
const at = (x: number, y: number, content: string): string =>
  `<g transform="translate(${x} ${y})">${content}</g>`;
/** Finestra che ritaglia il contenuto (le coordinate interne ripartono da 0). */
const clip = (x: number, y: number, w: number, h: number, content: string): string =>
  `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${content}</svg>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, extra = ""): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

/** Fascia orizzontale ottenuta ripetendo un'immagine (scurita, se `filter`). */
function tiled(
  id: string,
  href: string,
  y: number,
  w: number,
  h: number,
  height = h,
  filter = "mi-night",
): string {
  return (
    `<defs><pattern id="${id}" x="0" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${image(href, 0, 0, w + 0.5, h + 0.5, night(filter))}</pattern></defs>` +
    rect(-1300, y, 3900, height, `url(#${id})`)
  );
}

const sparkle = (x: number, y: number, size = 34): string =>
  image(glintStar, x - size / 2, y - size / 2, size);

/* --- Sfondo: cielo, loggia con specchi, muro basso, pavimento ------------- */

/** Specchio nell'arcata: fondo indaco, luna riflessa a stanza completata. */
function wallMirror(c: number, i: number): string {
  const W = 107;
  const H = 168;
  const x = c - W / 2;
  const y = 244;
  const inner = { x: x + 6, y: y + 6, w: W - 12, h: H - 12 };
  // La luna si sposta un poco da uno specchio all'altro, come vista di scorcio.
  const shift = ((i * 37) % 31) - 15;
  const moon = clip(
    inner.x,
    inner.y,
    inner.w,
    inner.h,
    image(moonFull, inner.w / 2 - 30 + shift * 0.5, 34 + ((i * 17) % 23), 60) +
      image(glintStar, inner.w - 36, 16, 22, 22, ' opacity="0.9"'),
  );
  return (
    rect(inner.x, inner.y, inner.w, inner.h, INDIGO) +
    group("when-on", moon) +
    image(mirrorFrame, x, y, W, H)
  );
}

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
    `<defs><mask id="mi-arches" maskUnits="userSpaceOnUse" x="-1300" y="120" width="3900" height="${WALL_TOP + 10 - 120}">` +
    rect(-1300, 120, 3900, WALL_TOP + 10 - 120, "#fff") +
    bays.map((c) => `<path d="${opening(c, WALL_TOP + 10)} Z" fill="#000"/>`).join("") +
    `</mask></defs>`;
  const band = `<g mask="url(#mi-arches)">${tiled("mi-wall", wall, 120, 240, 336, WALL_TOP - 120 + 2)}</g>`;
  const outlines = bays
    .map(
      (c) =>
        `<path d="${opening(c, WALL_TOP)}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
    )
    .join("");
  const columns = piers
    .map((p) => image(column, p - PIER / 2, 208, PIER, WALL_TOP + 4 - 208, night("mi-night")))
    .join("");
  const mirrors = bays.map((c, i) => wallMirror(c, i)).join("");
  // Cornicione: fascia di specchietti (diamanti azzurri, ottagoni e stelle).
  const T = 34;
  const mosaic =
    `<defs><pattern id="mi-mosaic" x="0" y="0" width="${T * 4}" height="38" patternUnits="userSpaceOnUse">` +
    rect(0, 0, T * 4 + 1, 38, INDIGO) +
    [mosaicOctagon, mosaicBlue, mosaicStar, mosaicBlue]
      .map((href, k) => image(href, k * T + 0.5, 2, T - 1, T - 1))
      .join("") +
    `</pattern></defs>` +
    rect(-1300, 100, 3900, 38, "url(#mi-mosaic)") +
    rect(-1300, 98, 3900, 4, INK) +
    rect(-1300, 136, 3900, 4, INK);
  return mask + band + outlines + mirrors + mosaic + columns;
}

function background(): string {
  return [
    sky("notte-fonda"),
    nightFilter("mi-night"),
    arcade(),
    // Muro basso con dado di maiolica e coronamento di sabbia.
    tiled("mi-low-wall", wall, WALL_TOP, 240, 336, FLOOR - WALL_TOP),
    tiled("mi-dado", dado, FLOOR - 64, 178, 64),
    `<defs><pattern id="mi-coping" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">${image(rimMiddle, 0, 0, 40.5, 40, night("mi-night"))}</pattern></defs>` +
      rect(-1300, WALL_TOP - 20, 3900, 40, "url(#mi-coping)"),
    tiled("mi-floor", floorCenter, FLOOR + 63, 64, 64, 1100),
    tiled("mi-ledge", floorTop, FLOOR, 64, 64),
  ].join("");
}

/* --- Meccanismi ----------------------------------------------------------- */

/** Zoccolo d'ottone su cui poggiano gli specchi. */
const plinth = (half: number): string =>
  `<rect x="${-half}" y="-13" width="${half * 2}" height="13" rx="6" fill="${BRASS}" stroke="${INK}" stroke-width="4"/>` +
  `<rect x="${-half + 8}" y="-10" width="${half * 2 - 16}" height="3" rx="1.5" fill="#f2d48a"/>`;

/**
 * Lo specchio a cinque facce: cinque lastre a paravento, la centrale più alta
 * con lo stemma. Origine al centro del piede.
 */
function facets(): string {
  const spacing = 62;
  const heights = [150, 172, 198, 172, 150];
  const widths = [80, 80, 90, 80, 80];
  // Ordine di disegno: dalle esterne alla centrale (che sta sopra le vicine).
  const order = [0, 4, 1, 3, 2];
  // Ordine di accensione: da sinistra a destra.
  const rank = [0, 2, 3, 4, 1];
  const pane = (i: number): string => {
    const w = widths[i] ?? 80;
    const h = heights[i] ?? 150;
    const x = (i - 2) * spacing - w / 2;
    const y = -13 - h;
    const iw = w - 14;
    const ih = h - 14;
    const delay = (rank[i] ?? 0) * 0.28;
    // Riflesso: la luna; nella centrale anche una lastra piccola con la sua luna.
    let reflection = image(moonFull, iw / 2 - 22, 22, 44);
    if (i === 2) {
      reflection =
        image(moonFull, iw / 2 - 24, 20, 48) +
        rect(iw / 2 - 16, ih - 74, 32, 58, INDIGO) +
        image(moonFull, iw / 2 - 9, ih - 58, 18) +
        image(facetPane, iw / 2 - 19, ih - 80, 38, 70);
    }
    const inside = clip(
      x + 7,
      y + 7,
      iw,
      ih,
      rect(0, 0, iw, ih, DEEP) + group("mi-moon", reflection, ` style="--d:${delay + 0.35}s"`),
    );
    return group(
      "mi-pane bounce",
      inside + image(facetPane, x, y, w, h),
      ` style="animation-delay:${delay}s"`,
    );
  };
  const extent = spacing * 2 + 45;
  const streakClip =
    `<defs><clipPath id="mi-facets-clip">` +
    heights
      .map((h, i) => {
        const w = widths[i] ?? 80;
        return `<rect x="${(i - 2) * spacing - w / 2 + 5}" y="${-13 - h + 5}" width="${w - 10}" height="${h - 10}"/>`;
      })
      .join("") +
    `</clipPath></defs>`;
  const streak = group(
    "when-on",
    `<g clip-path="url(#mi-facets-clip)"><g transform="translate(0 -100) rotate(22)">${image(lightStreak, -18, -80, 36, 160, ' class="mi-streak"')}</g></g>`,
  );
  return (
    `<ellipse cx="0" cy="-2" rx="${extent + 14}" ry="9" fill="${INK}" opacity="0.22"/>` +
    plinth(extent) +
    order.map(pane).join("") +
    streakClip +
    streak +
    image(crest, -24, -13 - 198 - 44, 48) +
    group(
      "when-on sparkles",
      sparkle(-extent + 6, -190, 34) + sparkle(extent - 6, -150, 28) + sparkle(30, -250, 24),
    )
  );
}

/**
 * Lo specchio infranto: una lastra in cornice d'ottone su uno zoccolo. Spenta è
 * incrinata e riflette mezza luna, con le schegge a terra; accesa le schegge
 * risalgono, la lastra è intera e la luna appare tutta.
 */
function shattered(): string {
  const W = 118;
  const H = 185;
  const x = -W / 2;
  const y = -13 - H;
  const iw = W - 14;
  const ih = H - 16;
  const moonX = iw / 2 - 32;
  const moonY = 46;
  const halfClip = `<defs><clipPath id="mi-half"><rect x="0" y="0" width="${iw / 2}" height="${ih}"/></clipPath></defs>`;
  const inside = clip(
    x + 7,
    y + 8,
    iw,
    ih,
    rect(0, 0, iw, ih, DEEP) +
      `<g clip-path="url(#mi-half)">${image(moonFull, moonX, moonY, 64)}</g>` +
      group("mi-moon-full", image(moonFull, moonX, moonY, 64)) +
      group("mi-glint", image(glintStar, iw - 44, 22, 30)),
  );
  // Le schegge: posizione a terra e punto verso cui risalgono (verso la lastra).
  const shards: [string, number, number, number, number, number][] = [
    [shardA, -88, -6, 38, 12, -240],
    [shardB, -52, 0, 42, -8, 200],
    [shardC, 78, -4, 38, -14, 280],
  ];
  const shardMarkup = shards
    .map(([href, sx, sy, size, , rot], i) => {
      const tx = -sx;
      const ty = -110 - sy;
      const width = size;
      return at(
        sx,
        sy,
        `<g class="mi-shard" style="--tx:${tx}px;--ty:${ty}px;--r:${rot}deg;--d:${i * 0.12}s">${image(href, -width / 2, -width * 0.85, width, width * 0.9)}</g>`,
      );
    })
    .join("");
  return (
    `<ellipse cx="0" cy="-2" rx="92" ry="9" fill="${INK}" opacity="0.22"/>` +
    plinth(72) +
    halfClip +
    group(
      "bounce mi-mirror",
      inside +
        group("mi-glass-whole", image(paneWhole, x, y, W, H)) +
        group("mi-glass-cracked", image(paneCracked, x, y, W, H)),
    ) +
    shardMarkup +
    group("when-on sparkles", sparkle(-76, -160, 34) + sparkle(78, -100, 26))
  );
}

/** Colori delle canne: dietro il vetro, che è semitrasparente. */
const CHIME_TINTS = ["#46b8b0", "#f0b84a", "#e8809e", "#8f78e0", "#5cc0ea"];

/**
 * La galleria dei suoni: un telaio d'ottone con cinque canne di vetro appese
 * con catenelle, sempre più lunghe. Origine al centro del piede.
 */
function twin(): string {
  const RAIL = -176;
  const spacing = 46;
  const lengths = [72, 86, 100, 114, 128];
  const swing = (i: number): string => {
    const x = (i - 2) * spacing;
    const len = lengths[i] ?? 100;
    const w = 36;
    const top = 28;
    const inner = { x: -w / 2 + 4, y: top + 4, w: w - 8, h: len - 8 };
    const amplitude = 2.5 + i * 1.5;
    const body =
      rect(inner.x, inner.y, inner.w, inner.h, INDIGO, ' class="when-off"') +
      rect(inner.x, inner.y, inner.w, inner.h, CHIME_TINTS[i] ?? "#46b8b0", ' class="when-on"') +
      image(chimeBar, -w / 2, top, w, len) +
      image(chain, -8, 0, 16, 36);
    return at(
      x,
      RAIL + 6,
      group(
        "mi-swing",
        body,
        ` style="--a:${amplitude}deg;--d:${-i * 0.7}s;--t:${2.8 + i * 0.25}s"`,
      ),
    );
  };
  const ringsMarkup = [0, 2, 4]
    .map((i) =>
      at(
        (i - 2) * spacing,
        -34,
        `<g class="mi-ring" style="--d:${i * 0.45}s">${image(waveRing, -50, -50, 100, 100, ' opacity="0.9"')}</g>`,
      ),
    )
    .join("");
  const notes = [
    [-70, -200, 0],
    [8, -214, 1.1],
    [74, -196, 2.2],
  ]
    .map(([nx = 0, ny = 0, d = 0]) =>
      at(nx, ny, `<g class="mi-note" style="--d:${d}s">${image(note, -22, -22, 44)}</g>`),
    )
    .join("");
  const post = (px: number): string =>
    `<rect x="${px - 7}" y="${RAIL}" width="14" height="${-RAIL}" rx="5" fill="${BRASS}" stroke="${INK}" stroke-width="4"/>` +
    `<circle cx="${px}" cy="${RAIL - 3}" r="9" fill="#f2d48a" stroke="${INK}" stroke-width="4"/>`;
  const px = 124;
  return (
    `<ellipse cx="0" cy="-2" rx="150" ry="9" fill="${INK}" opacity="0.22"/>` +
    plinth(px + 20) +
    post(-px) +
    post(px) +
    `<rect x="${-px}" y="${RAIL - 2}" width="${px * 2}" height="14" rx="6" fill="${BRASS}" stroke="${INK}" stroke-width="4"/>` +
    [0, 1, 2, 3, 4].map(swing).join("") +
    group("when-on", ringsMarkup + notes)
  );
}

/**
 * L'uscita: il portale con le ante. Spenta ha un solo specchio buio sulle ante
 * chiuse; accesa le ante si aprono su un tunnel di cornici sempre più piccole.
 * Origine in alto al centro (x = 640 nella scena); misure da `portal.png`.
 */
function echoes(): string {
  const height = 440;
  const k = height / 856;
  const width = 616 * k;
  const top = FLOOR - height;
  const door = { x: -104 * k, y: top + 440 * k, half: 104 * k, height: 408 * k };
  const dw = door.half * 2;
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
          night("mi-night-x"),
        ),
      ),
    );
  // Tunnel: cornici annidate, ognuna più piccola e più vicina al punto di fuga.
  const frames = [
    { w: 100, h: 157, cy: 108, back: "#1f1b4a", o: 1 },
    { w: 70, h: 110, cy: 100, back: "#2b2366", o: 0.92 },
    { w: 49, h: 77, cy: 94, back: "#3a2a82", o: 0.84 },
    { w: 34, h: 54, cy: 89, back: "#4c339d", o: 0.76 },
    { w: 24, h: 38, cy: 85, back: "#6a3cb8", o: 0.68 },
  ];
  const tunnel = frames
    .map((f, i) => {
      const x = dw / 2 - f.w / 2;
      const y = f.cy - f.h / 2;
      const b = Math.max(3, f.w * 0.055);
      return group(
        "mi-echo",
        rect(x + b, y + b, f.w - 2 * b, f.h - 2 * b, f.back) + image(echoFrame, x, y, f.w, f.h),
        ` style="--d:${0.25 + i * 0.32}s;opacity:${f.o}"`,
      );
    })
    .join("");
  const tunnelView =
    `<svg x="${door.x}" y="${door.y}" width="${dw}" height="${door.height}" viewBox="0 0 ${dw} ${door.height}">` +
    rect(0, 0, dw, door.height, "#150f38") +
    group("when-on", tunnel) +
    `</svg>`;
  const ringY = door.y + 96;
  const ripple = (delay: number): string =>
    at(
      0,
      ringY,
      `<g class="mi-eco-ring" style="--d:${delay}s">${image(echoRing, -110, -110, 220)}</g>`,
    );
  // Specchio buio appeso alle ante chiuse.
  const darkMirror = group(
    "when-off",
    at(0, door.y + 105, rect(-44, -70, 88, 140, "#1a1640") + image(echoFrame, -50, -78, 100, 157)),
  );
  return (
    nightFilter("mi-night-x") +
    image(portal, -width / 2, top, width, height, night("mi-night-x")) +
    tunnelView +
    leaf(-1) +
    leaf(1) +
    darkMirror +
    group("when-on", ripple(0.8) + ripple(2.6)) +
    group("when-on sparkles", sparkle(-176, 230, 36) + sparkle(178, 300, 28) + sparkle(0, 60, 30))
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const MIRRORS: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: {
        echoes: { x: 640, y: 0, scale: 1 },
        facets: { x: 290, y: 612, scale: 0.88 },
        shattered: { x: 1000, y: 612, scale: 0.9 },
        twin: { x: 640, y: 654, scale: 0.74 },
      },
    },
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: {
        echoes: { x: 640, y: 0, scale: 1 },
        facets: { x: 448, y: 790, scale: 0.62 },
        shattered: { x: 842, y: 790, scale: 0.7 },
        twin: { x: 648, y: 806, scale: 0.56 },
      },
    },
  },
  background,
  artwork: {
    echoes,
    facets,
    shattered,
    twin,
  },
  layers: ["echoes", "facets", "shattered", "twin"],
  icons: {
    facets: icon(iconFacets),
    shattered: icon(paneCracked),
    twin: icon(note),
    echoes: icon(iconEchoes),
  },
};
