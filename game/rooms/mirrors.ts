/**
 * La galleria degli specchi (capitolo 4, tramonto), AL CHIUSO.
 *
 * Un salone persiano a specchi (āyina-kārī): pareti e pilastri rivestiti di
 * tessere di specchio, in alto una fila di nicchie ad arco acuto con uno
 * specchio alto ciascuna, una fascia di archetti sfalsati al posto dei
 * muqarnas, lanterne appese e un pavimento di marmo lucido. L'unica apertura
 * è il rosone sopra il portale: il cielo del tramonto (`sky("tramonto")`) si
 * vede solo da lì, e da lì scende un raggio arancio, la sola luce della sala.
 *
 * Spenta, la sala è storta: gli specchi di fondo sono ruotati di qualche grado
 * (a segno alterno) e mostrano riflessi deformati (sole schiacciato, onde); il
 * pavimento è opaco. A stanza completata gli specchi si raddrizzano e brillano
 * a cascata dal centro verso i lati, le lanterne si accendono e il pavimento
 * riflette la sala (copia ribaltata, a bassa opacità).
 *
 * Tre fasci di luce (uno per meccanismo, nel livello del meccanismo e quindi
 * visibili solo da acceso) partono dal suo specchio e vanno al sigillo sopra
 * il portale: compaiono uno alla volta, in ordine libero, e con tutti e tre
 * accesi convergono nello stesso punto. I fasci sono poligoni in codice,
 * calcolati per entrambi i layout (orizzontale e verticale) e mostrati da
 * `data-layout`.
 *
 * - `facets`: paravento a cinque ante. Spento è chiuso a zig-zag e buio;
 *   acceso si apre, il sole compare di anta in anta e nell'anta centrale c'è
 *   un riflesso più piccolo dentro il riflesso (`((x - 1)/(x + 1))⁵`);
 * - `shattered`: specchio ovale su cavalletto girevole. Spento è incrinato,
 *   con le schegge a terra; acceso le schegge risalgono, la lastra è intera e
 *   l'ovale ruota verso il raggio;
 * - `twin`: dittico di due specchi tondi incernierati su un leggio, con una
 *   catenella. Spento è chiuso e la catena floscia; acceso si apre, i due
 *   riflessi (ognuno con un riflesso dentro) oscillano insieme e la catena
 *   pulsa;
 * - `echoes` (l'uscita): il portale con le ante. Spento ha un solo specchio
 *   buio; acceso compaiono cornici sempre più piccole (il corridoio infinito)
 *   e le ante si aprono sul blu notte, verso le campane.
 *
 * Asset: rosone, tessera di specchio e lanterne da Openclipart (pubblico
 * dominio), vetri e cornici di Kenney, portale e ante dalla torre. Si
 * disegnano in codice nicchie, pavimento, paravento, cavalletto, leggio, fasci
 * e raccordi. Crediti in `CREDITS.md`.
 */
import "./mirrors.css";
import type { SceneDefinition } from "../scene";
import { sky } from "./sky";
import crest from "../assets/mirrors/crest.png";
import echoFrame from "../assets/mirrors/echoes_frame_tall.svg";
import glintStar from "../assets/mirrors/glint_star8.png";
import iconEchoes from "../assets/mirrors/icon_echoes.svg";
import iconFacets from "../assets/mirrors/icon_facets.svg";
import iconTwin from "../assets/mirrors/icon_twin.svg";
import lanternsOff from "../assets/mirrors/lanterne_off.svg";
import lanternsOn from "../assets/mirrors/lanterne_on.svg";
import paneCracked from "../assets/mirrors/shattered_pane_cracked.svg";
import paneWhole from "../assets/mirrors/shattered_pane_whole.svg";
import rosette from "../assets/mirrors/rosone.svg";
import shardA from "../assets/mirrors/shattered_shard_a.svg";
import shardB from "../assets/mirrors/shattered_shard_b.svg";
import shardC from "../assets/mirrors/shattered_shard_c.svg";
import tessera from "../assets/mirrors/tessera.svg";
import twinChain from "../assets/mirrors/twin_chain.svg";
import sunOrange from "../assets/sky/sun-orange.png";
import doorLeft from "../assets/portale/door-left.svg";
import doorRight from "../assets/portale/door-right.svg";
import portal from "../assets/portale/portal.svg";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
const INK = "#3a2418";
const BRASS = "#d6a64f";
const BRASS_LIGHT = "#f2d48a";
const BRASS_DARK = "#c99a4a";
const WOOD = "#8a5634";
const PLUM = "#4a2a68";
const DEEP = "#2f1a4a";
/** Asse del salone, rosone e sigillo. */
const AXIS = 640;
const ROSETTE = { x: AXIS, y: 88, r: 52 };
/** Il punto sopra il portale in cui convergono i tre fasci (il sigillo). */
const SEAL = { x: AXIS, y: 236 };
/** Il portale: altezza e cima (le misure vengono da `portale/portal.svg`, 616 × 856). */
const PORTAL_H = 380;
const PORTAL_TOP = FLOOR - PORTAL_H;
const K = PORTAL_H / 856;

const image = (
  href: string,
  x: number,
  y: number,
  width: number,
  height = width,
  extra = "",
): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"${extra}/>`;
const group = (className: string, content: string, extra = ""): string =>
  `<g class="${className}"${extra}>${content}</g>`;
const at = (x: number, y: number, content: string, extra = ""): string =>
  `<g transform="translate(${x} ${y})${extra}">${content}</g>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, extra = ""): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
const sparkle = (x: number, y: number, size = 30, extra = ""): string =>
  image(glintStar, x - size / 2, y - size / 2, size, size, extra);
const range = (from: number, to: number, step: number): number[] =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
const stroked = (width: number): string =>
  `stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"`;

/** Arco acuto con la base in (0, 0) e la cima in (0, -h): l'arco ha raggio w. */
function arch(w: number, h: number): string {
  const s = h - 0.866 * w;
  return `M ${-w / 2} 0 V ${-s} A ${w} ${w} 0 0 1 0 ${-h} A ${w} ${w} 0 0 1 ${w / 2} ${-s} V 0 Z`;
}

/** Vetro acceso: il tramonto riflesso, a fasce piene dal viola all'oro. */
function glowBands(x: number, y: number, w: number, h: number): string {
  const bands: [number, string][] = [
    [0, "#7a3b8c"],
    [0.42, "#d0558a"],
    [0.66, "#ff9a52"],
    [0.86, "#ffd27a"],
  ];
  return bands
    .map(([from, fill], i) => {
      const next = bands[i + 1]?.[0] ?? 1;
      return rect(x, y + h * from, w, h * (next - from) + 0.5, fill);
    })
    .join("");
}

/* --- Sfondo: salone a specchi ---------------------------------------------- */

const NICHE_W = 76;
const NICHE_H = 200;
const NICHE_BASE = 252;
const MIRROR_W = NICHE_W - 20;
const MIRROR_H = NICHE_H - 26;
const PITCH = 100;
const CEILING = -64;
const DADO_TOP = 458;
/**
 * L'unico sole delle nicchie, in coordinate della sala: le nicchie sono
 * finestre sullo stesso tramonto, così il disco sta in una sola (la prima a
 * destra del portale, visibile anche in verticale), basso sull'orizzonte, e il
 * suo ventaglio di raggi arancio continua in tutte le altre.
 */
const NICHE_SUN = { x: AXIS + 250, y: NICHE_BASE - 40, size: 50, halo: 130 };

/** Sfumature del sole, centrate sull'origine: si usano dentro `at(x, y, …)`. */
function sunDefs(): string {
  return (
    `<defs>` +
    `<radialGradient id="mi-sun-halo" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${NICHE_SUN.halo}"><stop offset="0" stop-color="#ffa53d" stop-opacity="0.95"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="mi-sun-rays" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1700"><stop offset="0" stop-color="#ffc561" stop-opacity="0.75"/><stop offset="0.2" stop-color="#ffab4a" stop-opacity="0.6"/><stop offset="1" stop-color="#ff9a45" stop-opacity="0.45"/></radialGradient>` +
    `<g id="mi-sun-fan">${SUNSET_FAN}</g>` +
    `</defs>`
  );
}

/** Un raggio dal sole (nell'origine), largo `half` gradi per lato. */
function sunRay(angle: number, length: number, half: number): string {
  const pt = (degrees: number): string => {
    const a = (degrees * Math.PI) / 180;
    return `${(length * Math.cos(a)).toFixed(1)},${(length * Math.sin(a)).toFixed(1)}`;
  };
  return `<polygon points="0,0 ${pt(angle - half)} ${pt(angle + half)}" fill="url(#mi-sun-rays)"/>`;
}

/** Il sole riflesso negli specchi dei meccanismi: solo il disco, senza raggi. */
const reflectedSun = (x: number, y: number, size: number): string =>
  image(sunOrange, x - size / 2, y - size / 2, size);

/**
 * I raggi del tramonto, uguali sui due lati: gradi sopra l'orizzonte. Fitti in
 * basso, così ne arriva qualcuno anche nelle nicchie lontane; nessuno è
 * orizzontale.
 */
const SUNSET_RAYS = [9, 13, 18, 25, 35, 50, 70];

/** Il ventaglio intero, centrato sul sole: ogni nicchia ne ritaglia il suo pezzo. */
const SUNSET_FAN = [...SUNSET_RAYS.flatMap((angle) => [-angle, angle - 180]), -90]
  .map((angle) => {
    const elevation = Math.min(-angle, 180 + angle);
    return sunRay(angle, 1700, 0.35 + elevation * 0.045);
  })
  .join("");

/**
 * Il pezzo di tramonto che si vede dalla nicchia centrata in `cx` (origine alla
 * base dello specchio): stesso sole e stessi raggi per tutte, così le linee
 * continuano da una finestra all'altra.
 */
function nicheSunlight(cx: number): string {
  const { x, y, size, halo } = NICHE_SUN;
  const distance = Math.abs(cx - x);
  return at(
    x - cx,
    y - (NICHE_BASE - 10),
    `<g class="mi-sunlight"><use href="#mi-sun-fan"/>` +
      (distance < halo + MIRROR_W / 2 ? `<circle r="${halo}" fill="url(#mi-sun-halo)"/>` : "") +
      (distance < PITCH / 2 ? image(sunOrange, -size / 2, -size / 2, size) : "") +
      `</g>`,
  );
}

/** Un specchio nella nicchia: storto e deformato da spento, dritto e brillante da acceso. */
function nicheMirror(cx: number, index: number): string {
  const dir = index % 2 === 0 ? 1 : -1;
  const tilt = dir * (4 + (index % 3) * 1.5);
  const delay = (Math.abs(cx - AXIS) / PITCH) * 0.2;
  const mid = -MIRROR_H / 2;
  const wave = (y: number, amp: number): string =>
    `<path d="M ${-MIRROR_W / 2} ${y} q ${MIRROR_W / 8} ${-amp} ${MIRROR_W / 4} 0 t ${MIRROR_W / 4} 0 t ${MIRROR_W / 4} 0 t ${MIRROR_W / 4} 0" fill="none" stroke="#9577b8" stroke-width="4" stroke-linecap="round"/>`;
  // Spento: il sole schiacciato e storto, onde al posto dell'orizzonte.
  const distorted =
    `<path d="${arch(MIRROR_W, MIRROR_H)}" fill="#5d3f80"/>` +
    `<g clip-path="url(#mi-glass-clip)">` +
    `<ellipse cx="${dir * 6}" cy="${-52}" rx="26" ry="8" fill="#c98a6a" transform="rotate(${-dir * 14} 0 -52)"/>` +
    wave(-96, 7) +
    wave(-122, 9) +
    wave(-148, 6) +
    `<path d="M ${-dir * 30} ${-MIRROR_H} L ${dir * 12} ${-20}" stroke="#7f62a4" stroke-width="7" opacity="0.7"/>` +
    `</g>`;
  const straight =
    `<g clip-path="url(#mi-glass-clip)">` +
    glowBands(-MIRROR_W / 2, -MIRROR_H, MIRROR_W, MIRROR_H) +
    nicheSunlight(cx) +
    `</g>` +
    `<path d="${arch(MIRROR_W, MIRROR_H)}" fill="none" stroke="#f6f1e8" stroke-width="3" opacity="0.7"/>` +
    sparkle(MIRROR_W / 4, -MIRROR_H + 44, 20, ` class="mi-glint" style="--d:${delay + 0.8}s"`);
  const off = group(
    "when-off",
    at(0, -10, `<g transform="rotate(${tilt} 0 ${mid})">${distorted}</g>`) +
      `<path d="${arch(MIRROR_W, MIRROR_H)}" transform="translate(0 -10) rotate(${tilt} 0 ${mid})" fill="none" ${stroked(3)}/>`,
  );
  const on = group(
    "when-on",
    at(
      0,
      -10,
      `<g class="mi-straight" style="--r:${tilt}deg;--d:${delay}s">${straight}<path d="${arch(MIRROR_W, MIRROR_H)}" fill="none" ${stroked(3)}/></g>`,
    ),
  );
  return off + on;
}

function niche(cx: number, index: number): string {
  return at(
    cx,
    NICHE_BASE,
    `<path d="${arch(NICHE_W + 16, NICHE_H + 8)}" fill="${BRASS}" ${stroked(4)}/>` +
      `<path d="${arch(NICHE_W + 2, NICHE_H)}" fill="${DEEP}" ${stroked(3)}/>` +
      `<g clip-path="url(#mi-niche-clip)">${nicheMirror(cx, index)}</g>`,
  );
}

/**
 * Ombreggiatura a fasce (come il forno della cucina): una fascia chiara a
 * sinistra e una scura a destra, staccate dal contorno. Dà volume ai fusti.
 */
function shaftShade(x: number, y: number, w: number, h: number): string {
  const gap = w * 0.12;
  return (
    rect(x + gap, y, w * 0.2, h, "#fff3d6", ' opacity="0.42"') +
    rect(x + w - gap - w * 0.3, y, w * 0.3, h, DEEP, ' opacity="0.42"')
  );
}

/** Fascia chiara in alto e scura in basso su un capitello o una base d'ottone. */
function brassBlock(x: number, y: number, w: number, h: number): string {
  return (
    rect(x, y, w, h, BRASS, ` ${stroked(3.5)}`) +
    rect(x + 3, y + 2.5, w - 6, h * 0.2, BRASS_LIGHT) +
    rect(x + 3, y + h - 2.5 - h * 0.22, w - 6, h * 0.22, "#a87a34")
  );
}

/** Pilastro rivestito di tessere, con capitello e base d'ottone. */
function pilaster(cx: number): string {
  const w = 30;
  return (
    rect(cx - w / 2, CEILING, w, FLOOR - CEILING, "url(#mi-tile)", ` ${stroked(4)}`) +
    rect(cx - w / 2, CEILING, w, FLOOR - CEILING, "#4a2a68", ' opacity="0.28"') +
    shaftShade(cx - w / 2, CEILING, w, FLOOR - CEILING) +
    brassBlock(cx - w / 2 - 5, NICHE_BASE - 4, w + 10, 12) +
    brassBlock(cx - w / 2 - 5, DADO_TOP - 12, w + 10, 14)
  );
}

function lantern(cx: number): string {
  const w = 66;
  const h = (w * 1440) / 930;
  const y = 30;
  return (
    `<path d="M ${cx} ${CEILING} V ${y + 6}" stroke="${INK}" stroke-width="3.5"/>` +
    group("when-off", image(lanternsOff, cx - w / 2, y, w, h)) +
    group(
      "when-on",
      `<ellipse cx="${cx}" cy="${y + h * 0.5}" rx="${w * 0.95}" ry="${h * 0.7}" fill="url(#mi-halo)"/>` +
        group("mi-flicker", image(lanternsOn, cx - w / 2, y, w, h)),
    )
  );
}

/** Il salone: tutto ciò che sta sopra il pavimento (si riflette a stanza completata). */
function hall(): string {
  const xs = range(AXIS - 1500, AXIS + 1500, PITCH).map((x) => x + PITCH / 2);
  const niches = xs.filter((x) => Math.abs(x - AXIS) > 200);
  const pilasters = range(-1000, 1000, 400)
    .map((d) => AXIS + d)
    .filter((x) => Math.abs(x - AXIS) > 150);
  const lanterns = pilasters.filter((x) => Math.abs(x - AXIS) <= 600);
  const stars = niches
    .filter((_, i) => i % 2 === 0)
    .map((x, i) =>
      group(
        "when-on",
        sparkle(
          x + ((i * 17) % 40) - 20,
          300 + ((i * 53) % 130),
          22,
          ` class="mi-glint" style="--d:${(i % 7) * 0.35}s"`,
        ),
      ),
    )
    .join("");
  return (
    // soffitto, parete di tessere, fascia di archetti sfalsati
    rect(-1300, -2000, 3900, 2000 + CEILING, "#3a2352") +
    rect(-1300, CEILING, 3900, FLOOR - CEILING, "url(#mi-tile)") +
    rect(-1300, CEILING, 3900, FLOOR - CEILING, "#4a2a68", ' opacity="0.22"') +
    rect(-1300, CEILING, 3900, 56, "url(#mi-muq)") +
    rect(-1300, CEILING - 6, 3900, 8, BRASS, ` ${stroked(3.5)}`) +
    rect(-1300, CEILING + 52, 3900, 8, BRASS, ` ${stroked(3.5)}`) +
    sunDefs() +
    // ripiano sotto le nicchie
    rect(-1300, NICHE_BASE, 3900, 14, BRASS, ` ${stroked(3.5)}`) +
    niches.map(niche).join("") +
    pilasters.map(pilaster).join("") +
    lanterns.map(lantern).join("") +
    stars +
    // zoccolo di marmo prugna
    rect(-1300, DADO_TOP, 3900, FLOOR - DADO_TOP, "#6b4585", ` ${stroked(4)}`) +
    range(-1300, 2600, 120)
      .map((x) =>
        rect(x + 10, DADO_TOP + 12, 100, FLOOR - DADO_TOP - 24, "#7d5599", ` ${stroked(3)}`),
      )
      .join("") +
    rect(-1300, DADO_TOP - 2, 3900, 10, BRASS, ` ${stroked(3.5)}`)
  );
}

/** Rosone: unica apertura sul cielo del tramonto, centrato sul sole. */
function rosette_(): string {
  const { x, y, r } = ROSETTE;
  const scale = 0.4;
  return (
    `<defs><clipPath id="mi-rosette-clip"><circle cx="${x}" cy="${y}" r="${r - 2}"/></clipPath></defs>` +
    `<circle cx="${x}" cy="${y}" r="${r + 14}" fill="${PLUM}" ${stroked(4)}/>` +
    `<g clip-path="url(#mi-rosette-clip)"><g transform="translate(${x} ${y}) scale(${scale}) translate(${-AXIS} -430)">${sky("tramonto")}</g></g>` +
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff9a52" opacity="0.18"/>` +
    image(rosette, x - r - 6, y - r - 6, (r + 6) * 2) +
    `<circle cx="${x}" cy="${y}" r="${r + 8}" fill="none" stroke="${BRASS}" stroke-width="7"/>` +
    `<circle cx="${x}" cy="${y}" r="${r + 12}" fill="none" stroke="${INK}" stroke-width="3.5"/>` +
    `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="none" stroke="${INK}" stroke-width="3"/>`
  );
}

/** Pavimento di marmo: opaco da spento, lucido (con il riflesso) da acceso. */
function floor(): string {
  const lines = [556, 608, 676, 760, 860, 980, 1120]
    .map((y) => `<path d="M -1300 ${y} H 2600" stroke="#c4a0a8" stroke-width="3"/>`)
    .join("");
  const rays = range(-2560, 3840, 160)
    .map(
      (x) =>
        `<path d="M ${AXIS + (x - AXIS) * 0.45} ${FLOOR} L ${AXIS + (x - AXIS) * 2.4} 1500" stroke="#c4a0a8" stroke-width="3"/>`,
    )
    .join("");
  const gloss = [-300, 20, 380, 760, 1100]
    .map(
      (x) =>
        `<polygon points="${x},${FLOOR} ${x + 90},${FLOOR} ${x + 330},1300 ${x + 90},1300" fill="#fff" opacity="0.13"/>`,
    )
    .join("");
  return (
    rect(-1300, FLOOR, 3900, 1100, "#e2c9c8") +
    lines +
    rays +
    group(
      "when-on",
      `<g mask="url(#mi-fade)" opacity="0.6"><use href="#mi-hall" transform="translate(0 ${FLOOR * 2}) scale(1 -1)"/></g>${gloss}`,
    ) +
    rect(-1300, FLOOR, 3900, 5, INK) +
    rect(-1300, FLOOR - 2, 3900, 3, BRASS_LIGHT)
  );
}

function background(): string {
  const tile = 52;
  const muqW = 44;
  const row = (cx: number, bottom: number, fill: string): string =>
    `<path d="${arch(muqW, 34)}" transform="translate(${cx} ${bottom})" fill="${fill}" ${stroked(3)}/>`;
  const defs =
    `<defs>` +
    `<pattern id="mi-tile" x="0" y="0" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse">${image(tessera, 0, 0, tile + 0.6)}</pattern>` +
    `<pattern id="mi-muq" x="0" y="${CEILING}" width="${muqW}" height="56" patternUnits="userSpaceOnUse">` +
    rect(0, 0, muqW, 56, "#3a2352") +
    row(0, 56, "#b7a8d0") +
    row(muqW, 56, "#b7a8d0") +
    row(muqW / 2, 36, "#e4def0") +
    `</pattern>` +
    `<clipPath id="mi-niche-clip"><path d="${arch(NICHE_W + 2, NICHE_H)}"/></clipPath>` +
    `<clipPath id="mi-glass-clip"><path d="${arch(MIRROR_W, MIRROR_H)}"/></clipPath>` +
    `<radialGradient id="mi-halo"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.75"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="mi-fade-grad" gradientUnits="userSpaceOnUse" x1="0" y1="${FLOOR}" x2="0" y2="${FLOOR + 420}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>` +
    `<mask id="mi-fade" maskUnits="userSpaceOnUse" x="-1300" y="${FLOOR}" width="3900" height="420"><rect x="-1300" y="${FLOOR}" width="3900" height="420" fill="url(#mi-fade-grad)"/></mask>` +
    `</defs>`;
  return defs + `<g id="mi-hall">${hall()}</g>` + rosette_() + floor();
}

/* --- Fasci di luce --------------------------------------------------------- */

interface Place {
  x: number;
  y: number;
  scale: number;
}
type Places = Record<string, Place>;

const LANDSCAPE_PLACES: Places = {
  echoes: { x: AXIS, y: 0, scale: 1 },
  facets: { x: 250, y: 640, scale: 1.2 },
  shattered: { x: 1040, y: 640, scale: 1.2 },
  twin: { x: AXIS, y: 650, scale: 1.12 },
};
const PORTRAIT_PLACES: Places = {
  echoes: { x: AXIS, y: 0, scale: 1 },
  facets: { x: 482, y: 790, scale: 0.52 },
  shattered: { x: 842, y: 790, scale: 0.68 },
  twin: { x: 662, y: 806, scale: 0.55 },
};

/** Fascio dallo specchio (coordinate del meccanismo) al sigillo, per un layout. */
function beamPolygon(place: Place, from: { x: number; y: number }): string {
  const tx = (SEAL.x - place.x) / place.scale;
  const ty = (SEAL.y - place.y) / place.scale;
  const dx = tx - from.x;
  const dy = ty - from.y;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const wide = 15 / place.scale;
  const thin = 6 / place.scale;
  const core = (a: number, b: number): string =>
    [
      [from.x + nx * a, from.y + ny * a],
      [tx + nx * b, ty + ny * b],
      [tx - nx * b, ty - ny * b],
      [from.x - nx * a, from.y - ny * a],
    ]
      .map(([x, y]) => `${(x ?? 0).toFixed(1)},${(y ?? 0).toFixed(1)}`)
      .join(" ");
  return (
    `<polygon points="${core(wide, thin)}" fill="#ffe08a" opacity="0.42"/>` +
    `<polygon points="${core(wide * 0.42, thin * 0.4)}" fill="#fff6d0" opacity="0.7"/>` +
    `<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${(15 / place.scale).toFixed(1)}" fill="#fff1b8" opacity="0.3"/>`
  );
}

/** Il fascio del meccanismo `kind`: due versioni, una per layout, mostrata da `data-layout`. */
function beam(kind: string, from: { x: number; y: number }, delay = 0): string {
  const land = LANDSCAPE_PLACES[kind];
  const port = PORTRAIT_PLACES[kind];
  if (!land || !port) return "";
  return group(
    "when-on",
    group(
      "mi-beam",
      group("mi-bl", beamPolygon(land, from)) + group("mi-bp", beamPolygon(port, from)),
      ` style="--d:${delay}s"`,
    ),
  );
}

/* --- Meccanismi ------------------------------------------------------------ */

const shadow = (rx: number): string =>
  `<ellipse cx="0" cy="-1" rx="${rx}" ry="9" fill="${INK}" opacity="0.25"/>`;

/** Altezza interpolata del bordo fra due vertici di un paravento. */
function quad(xl: number, hl: number, xr: number, hr: number, inset = 0): string {
  const h = (x: number): number => hl + ((hr - hl) * (x - xl)) / (xr - xl);
  const a = xl + inset;
  const b = xr - inset;
  return `${a},${-inset} ${a},${-h(a) + inset} ${b},${-h(b) + inset} ${b},${-inset}`;
}

/**
 * Il paravento a cinque ante. Origine al centro del piede. Chiuso: ante strette
 * a zig-zag, vetri scuri. Aperto: ante larghe, il sole di anta in anta, e
 * nell'anta centrale un riflesso più piccolo dentro il riflesso.
 */
function facets(): string {
  const step = 56;
  const closed = (): string => {
    const xs = range(0, 5, 1).map((i) => (i - 2.5) * 26);
    const hs = range(0, 5, 1).map((i) => (i % 2 === 0 ? 172 : 152));
    return range(0, 4, 1)
      .map((i) => {
        const [xl = 0, xr = 0] = [xs[i], xs[i + 1]];
        const [hl = 0, hr = 0] = [hs[i], hs[i + 1]];
        return (
          `<polygon points="${quad(xl, hl, xr, hr)}" fill="${WOOD}" ${stroked(5)}/>` +
          `<polygon points="${quad(xl, hl, xr, hr, 6)}" fill="${i % 2 === 0 ? "#4a3468" : "#3a2658"}"/>`
        );
      })
      .join("");
  };
  const open = (): string => {
    const xs = range(0, 5, 1).map((i) => (i - 2.5) * step);
    const hs = range(0, 5, 1).map((i) => (i % 2 === 0 ? 190 : 182));
    const order = [0, 4, 1, 3, 2];
    const rank = [0, 2, 3, 4, 1];
    const pane = (i: number): string => {
      const [xl = 0, xr = 0] = [xs[i], xs[i + 1]];
      const [hl = 0, hr = 0] = [hs[i], hs[i + 1]];
      const delay = (rank[i] ?? 0) * 0.28;
      const mid = (xl + xr) / 2;
      const top = -Math.max(hl, hr);
      let reflection = reflectedSun(mid, -54, 44);
      if (i === 2) {
        // Riflesso nel riflesso: una lastrina con il suo sole, dentro il sole.
        reflection =
          reflectedSun(mid, -148, 44) +
          rect(mid - 14, -112, 28, 52, "#e0668a", ` ${stroked(3)}`) +
          image(sunOrange, mid - 9, -86, 18) +
          rect(mid - 6, -130, 12, 22, "#ff9a52", ` ${stroked(2.5)}`) +
          image(sunOrange, mid - 4, -125, 8);
      }
      return group(
        "mi-pane bounce",
        `<polygon points="${quad(xl, hl, xr, hr)}" fill="${WOOD}" ${stroked(5)}/>` +
          `<clipPath id="mi-fclip-${i}"><polygon points="${quad(xl, hl, xr, hr, 6)}"/></clipPath>` +
          `<g clip-path="url(#mi-fclip-${i})">${glowBands(xl, top, xr - xl, -top)}${group("mi-sun", reflection, ` style="--d:${delay + 0.35}s"`)}</g>` +
          `<polygon points="${quad(xl, hl, xr, hr, 6)}" fill="none" stroke="#f6f1e8" stroke-width="2.5" opacity="0.8"/>`,
        ` style="animation-delay:${delay}s"`,
      );
    };
    return order.map(pane).join("");
  };
  return (
    shadow(160) +
    group("when-off", closed()) +
    group("when-on", open()) +
    group(
      "when-on",
      sparkle(-130, -200, 30, ' class="sparkles"') + sparkle(138, -150, 24, ' class="sparkles"'),
    ) +
    beam("facets", { x: 0, y: -105 }, 0.2)
  );
}

/**
 * Lo specchio ovale su cavalletto girevole. Origine al centro del piede; il
 * perno è a metà dei montanti. Spento è incrinato, con le schegge a terra;
 * acceso le schegge risalgono, la lastra è intera e l'ovale ruota verso il
 * raggio.
 */
function shattered(): string {
  const cy = -132;
  const rx = 38;
  const ry = 64;
  const sunX = -rx + 6;
  const shards: [string, number, number, number, number][] = [
    [shardA, -86, -4, 38, -240],
    [shardB, -48, 2, 42, 200],
    [shardC, 80, -3, 38, 280],
  ];
  const shardMarkup = shards
    .map(([href, sx, sy, size, rot], i) =>
      at(
        sx,
        sy,
        `<g class="mi-shard" style="--tx:${-sx}px;--ty:${cy - sy}px;--r:${rot}deg;--d:${i * 0.12}s">${image(href, -size / 2, -size * 0.85, size, size * 0.9)}</g>`,
      ),
    )
    .join("");
  const stand =
    // piedi, montanti, traversa e perni
    [-1, 1]
      .map(
        (s) =>
          `<rect x="${s * 44 - 5}" y="${cy}" width="10" height="${-cy - 8}" fill="${WOOD}" ${stroked(4.5)}/>` +
          `<rect x="${s * 44 - 30}" y="-14" width="60" height="14" rx="5" fill="${BRASS}" ${stroked(4.5)}/>`,
      )
      .join("") +
    `<rect x="-44" y="-52" width="88" height="9" fill="${WOOD}" ${stroked(4)}/>` +
    [-1, 1]
      .map((s) => `<circle cx="${s * 44}" cy="${cy}" r="7" fill="${BRASS}" ${stroked(4)}/>`)
      .join("");
  const glassClip = `<defs><clipPath id="mi-oval-clip"><ellipse cx="0" cy="0" rx="${rx}" ry="${ry}"/></clipPath></defs>`;
  const crack = (href: string): string => image(href, -52, -82, 104, 164);
  const oval = group(
    "mi-oval",
    `<ellipse cx="0" cy="${cy}" rx="${rx + 9}" ry="${ry + 9}" fill="${BRASS}" ${stroked(5)}/>` +
      at(
        0,
        cy,
        glassClip +
          `<g clip-path="url(#mi-oval-clip)">` +
          rect(-rx, -ry, rx * 2, ry * 2, DEEP) +
          group(
            "when-off",
            `<g clip-path="url(#mi-half-clip)">${image(sunOrange, sunX, 8, 64)}</g>` +
              `<defs><clipPath id="mi-half-clip"><rect x="${-rx}" y="${-ry}" width="${rx}" height="${ry * 2}"/></clipPath></defs>` +
              crack(paneCracked),
          ) +
          group(
            "when-on mi-whole",
            glowBands(-rx, -ry, rx * 2, ry * 2) +
              reflectedSun(sunX + 32, 40, 64) +
              crack(paneWhole),
          ) +
          `</g>` +
          `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="none" ${stroked(3.5)}/>`,
      ) +
      group("when-on mi-glint", sparkle(22, cy - 40, 24)),
  );
  return shadow(96) + stand + oval + shardMarkup + beam("shattered", { x: 0, y: cy }, 0.5);
}

/**
 * Il dittico di specchi tondi sul leggio. Origine al centro del piede. Chiuso:
 * i due tondi sovrapposti e la catena floscia. Aperto: i due riflessi (ognuno
 * con un riflesso più piccolo dentro) oscillano insieme, la catena pulsa.
 */
function twin(): string {
  const cy = -118;
  const r = 44;
  const stand =
    `<rect x="-78" y="-12" width="156" height="12" rx="5" fill="${BRASS}" ${stroked(4.5)}/>` +
    [-1, 1]
      .map(
        (s) =>
          `<polygon points="${s * 62 - 7},-12 ${s * 62 + 7},-12 ${-s * 62 + 7},-76 ${-s * 62 - 7},-76" fill="${WOOD}" ${stroked(4.5)}/>`,
      )
      .join("") +
    `<rect x="-104" y="-86" width="208" height="12" rx="5" fill="${WOOD}" ${stroked(4.5)}/>`;
  const reflection = (): string =>
    group(
      "mi-sway",
      reflectedSun(0, 18, 40) +
        `<circle cx="0" cy="-16" r="15" fill="#e0668a" ${stroked(3)}/>` +
        image(sunOrange, -8, -22, 16),
    );
  const mirror = (side: -1 | 1): string =>
    at(
      side * 54,
      cy,
      `<g transform="rotate(${side * 9})">` +
        `<circle r="${r + 6}" fill="${BRASS}" ${stroked(5)}/>` +
        `<g clip-path="url(#mi-twin-clip)">${glowBands(-r, -r, r * 2, r * 2)}${reflection()}</g>` +
        `<circle r="${r - 3}" fill="none" stroke="#f6f1e8" stroke-width="2.5" opacity="0.8"/>` +
        `</g>`,
    );
  const clip = `<defs><clipPath id="mi-twin-clip"><circle r="${r - 3}"/></clipPath></defs>`;
  const closedMirror = (dx: number, fill: string): string =>
    at(
      dx,
      cy,
      `<circle r="${r + 6}" fill="${BRASS}" ${stroked(5)}/><circle r="${r - 3}" fill="${fill}" ${stroked(3.5)}/>`,
    );
  const closed =
    closedMirror(8, "#3a2658") +
    closedMirror(-6, "#4a3468") +
    `<path d="M -56 -80 Q 0 -44 56 -80" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 9"/>` +
    `<path d="M -56 -80 Q 0 -44 56 -80" fill="none" stroke="${BRASS_DARK}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/>`;
  const chain = at(
    0,
    cy,
    group("mi-link", `<g transform="rotate(90)">${image(twinChain, -9, -22, 18, 44)}</g>`),
  );
  return (
    shadow(124) +
    stand +
    clip +
    group("when-off", closed) +
    group("when-on bounce", mirror(-1) + mirror(1) + chain) +
    group(
      "when-on",
      sparkle(-110, -190, 28, ' class="sparkles"') + sparkle(112, -170, 22, ' class="sparkles"'),
    ) +
    beam("twin", { x: 0, y: cy }, 0.1)
  );
}

/**
 * L'uscita: il portale con le ante, sotto il rosone. Spenta ha un solo specchio
 * buio sulle ante chiuse; accesa compaiono cornici sempre più piccole (il
 * corridoio infinito fra due specchi affacciati) e le ante si aprono sul blu
 * notte. Origine in alto al centro (x = 640 nella scena); qui sta anche il
 * sigillo dove convergono i fasci e il raggio arancio del rosone.
 */
function echoes(): string {
  const width = 616 * K;
  const door = { half: 104 * K, y: PORTAL_TOP + 440 * K, height: 408 * K };
  const dw = door.half * 2;
  const dusk =
    `<defs><filter id="mi-dusk-x" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.92 0 0 0 0  0 0.72 0 0 0  0 0 0.9 0 0  0 0 0 1 0"/></filter>` +
    `<linearGradient id="mi-ray" gradientUnits="userSpaceOnUse" x1="0" y1="${ROSETTE.y}" x2="0" y2="${FLOOR + 130}"><stop offset="0" stop-color="#ffb066" stop-opacity="0.6"/><stop offset="1" stop-color="#ff8a4a" stop-opacity="0.12"/></linearGradient></defs>`;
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
          ' filter="url(#mi-dusk-x)"',
        ),
      ),
    );
  const frames = [
    { w: 86, h: 135, cy: 92, back: "#0e1840" },
    { w: 60, h: 94, cy: 85, back: "#14235a" },
    { w: 42, h: 66, cy: 80, back: "#1b2f74" },
    { w: 29, h: 46, cy: 76, back: "#244089" },
    { w: 20, h: 32, cy: 73, back: "#2f52a0" },
  ];
  const tunnel = frames
    .map((f, i) => {
      const x = dw / 2 - f.w / 2;
      const y = f.cy - f.h / 2;
      const b = Math.max(3, f.w * 0.055);
      return group(
        "mi-echo",
        rect(x + b, y + b, f.w - 2 * b, f.h - 2 * b, f.back) + image(echoFrame, x, y, f.w, f.h),
        ` style="--d:${0.25 + i * 0.32}s;opacity:${1 - i * 0.08}"`,
      );
    })
    .join("");
  const tunnelView =
    `<svg x="${-door.half}" y="${door.y}" width="${dw}" height="${door.height}" viewBox="0 0 ${dw} ${door.height}">` +
    rect(0, 0, dw, door.height, "#0a1030") +
    group("when-on", tunnel) +
    `</svg>`;
  const darkMirror = group(
    "when-off",
    at(0, door.y + 92, rect(-38, -62, 76, 124, "#1a1640") + image(echoFrame, -43, -69, 86, 135)),
  );
  const seal =
    group(
      "when-on",
      `<circle cx="0" cy="${SEAL.y}" r="34" fill="url(#mi-halo)" class="mi-seal-glow"/>`,
    ) +
    image(crest, -22, SEAL.y - 22, 44) +
    `<path d="M -22 ${SEAL.y} h 44" stroke="${INK}" stroke-width="0"/>`;
  // Le colonnine binate del portale (coordinate di `portale/portal.svg`).
  const columns = [148, 172, 428, 452]
    .map((x) => shaftShade((x + 1.5 - 308) * K, PORTAL_TOP + 425 * K, 13 * K, 425 * K))
    .join("");
  const rw = 30;
  const ray = `<polygon points="${-rw},${ROSETTE.y + ROSETTE.r - 6} ${rw},${ROSETTE.y + ROSETTE.r - 6} 175,${FLOOR + 130} -175,${FLOOR + 130}" fill="url(#mi-ray)" class="mi-ray"/>`;
  return (
    dusk +
    image(portal, -width / 2, PORTAL_TOP, width, PORTAL_H, ' filter="url(#mi-dusk-x)"') +
    columns +
    tunnelView +
    leaf(-1) +
    leaf(1) +
    darkMirror +
    seal +
    ray +
    group("when-on sparkles", sparkle(-70, 218, 22) + sparkle(76, 290, 20))
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const MIRRORS: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: LANDSCAPE_PLACES,
    },
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: PORTRAIT_PLACES,
    },
  },
  background,
  artwork: { echoes, facets, shattered, twin },
  layers: ["echoes", "facets", "shattered", "twin"],
  icons: {
    facets: icon(iconFacets),
    shattered: icon(paneCracked),
    twin: icon(iconTwin),
    echoes: icon(iconEchoes),
  },
};
