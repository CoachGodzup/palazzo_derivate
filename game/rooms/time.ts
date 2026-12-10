/**
 * La Camera del Tempo (capitolo 8, fuori dal tempo): lo scontro finale.
 * Progetto in `docs/design/camera-del-tempo-finale.md`.
 *
 * Il Visir ha fermato il tempo e la sala è una brace congelata: velature
 * cremisi e nere, crepe rosse nel muro, braci sospese a mezz'aria, fiamme
 * immobili e un cielo rosso dietro le finestre. Al centro c'è la grande
 * clessidra, incorniciata da un arco a ferro di cavallo di bronzo con sei
 * sigilli. Le prove sono sette: i sei sigilli, in qualunque ordine, e la
 * clessidra, che si apre per ultima.
 *
 * La sala è disegnata nei suoi colori veri e la corruzione sta sopra, a
 * livelli. Ogni sigillo acceso porta una fase (`data-phase` sullo stage, da
 * 0 a 6), e ogni fase spegne qualcosa e ne accende un'altra (`time.css`):
 *
 * 1. crepa: le braci ricominciano a cadere;
 * 2. ingranaggi: l'arco torna d'oro, le ruote girano, le crepe diventano ambra;
 * 3. vetro: le ampolle si schiariscono, la sabbia si fa d'oro e scorre, compaiono le maioliche;
 * 4. fiamme: i bracieri passano all'azzurro, gli archi delle finestre si decorano;
 * 5. cielo: il cielo rosso si apre sulla notte stellata, compaiono i verdi;
 * 6. soglia: il rosso resta solo attorno alla clessidra.
 *
 * Risolta la clessidra (`is-complete`) parte la liberazione: un attimo di
 * silenzio, la clessidra si capovolge, un'onda di luce attraversa la sala,
 * l'ultimo rosso sparisce e dalle finestre si vede la città all'alba; entra il
 * brano della vittoria (`finale`).
 *
 * La clessidra è Sand Clock di sonild (CC0), incorporata come SVG per animare
 * e ricolorare le sabbie; muro, colonne, pavimento, ruote e cieli vengono dalle
 * altre sale (Kenney). Si disegnano in codice l'arco, i sigilli e i loro
 * emblemi, crepe, braci, bracieri, maioliche, decori, foglie, il leggio e
 * l'onda. Crediti in `CREDITS.md`.
 */
import "./time.css";
import { musicFile } from "../audio";
import type { SceneDefinition } from "../scene";
import { sky, skyline } from "./sky";
import book from "../assets/time/book.png";
import quill from "../assets/time/quill.png";
import sandclockRaw from "../assets/time/sandclock.svg?raw";
import sealRing from "../assets/time/seal-ring.png";
import glow from "../assets/sky/glow.png";
import { sandSurface } from "../sand";
import skylineDay from "../assets/sky/skyline-day.png";
import skylineNight from "../assets/sky/skyline-night.png";
import gearBrass from "../assets/tower/kenney/gear_brass.svg";
import gearCopper from "../assets/tower/kenney/gear_copper.svg";
import star from "../assets/tower/kenney/star.svg";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
/** Davanzale delle finestre. */
const SILL = 410;
const INK = "#3a2418";
const WOOD = "#b97a43";
const GOLD = "#ffd35c";
const LAPIS = "#2456b8";
const TURQUOISE = "#21a3a8";
const EMERALD = "#2f9e63";
const CRIMSON = "#d3202a";

/** L'arco a ferro di cavallo del portale della clessidra: centro e raggio medio. */
const ARCH = { cx: 640, cy: 205 };

/** I sei sigilli negli stipiti del portale: tre a sinistra, tre a destra, dall'alto. */
const SEALS = ["seal-gear", "seal-sand", "seal-orbit", "seal-flame", "seal-mirror", "seal-water"];
const SEAL_ROWS = [300, 386, 472];
const SEAL_PLACES = Object.fromEntries(
  SEALS.map((kind, i) => [kind, { x: i < 3 ? 488 : 792, y: SEAL_ROWS[i % 3], scale: 0.86 }]),
);

const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;
const group = (className: string, content: string): string =>
  `<g class="${className}">${content}</g>`;
const at = (x: number, y: number, content: string): string =>
  `<g transform="translate(${x} ${y})">${content}</g>`;
const shadow = (cx: number, cy: number, rx: number): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="9" fill="${INK}" opacity="0.22"/>`;
const line = (d: string, color: string, width: number, extra = ""): string =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const sparkle = (x: number, y: number, size = 40): string =>
  image(star, x - size / 2, y - size / 2, size);

/** Numeri pseudo-casuali ripetibili, per braci e foglie sempre negli stessi posti. */
function random(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* --- Il cielo dietro le finestre ------------------------------------------- */

/** Rosso fermo del Visir, poi la notte stellata (fase 5), poi l'alba sulla città. */
function skies(): string {
  const HORIZON = 540;
  const red =
    `<defs><linearGradient id="tm-sky-red" gradientUnits="userSpaceOnUse" x1="0" y1="-260" x2="0" y2="${HORIZON}">` +
    `<stop offset="0" stop-color="#14030a"/><stop offset="0.55" stop-color="#4c0a16"/><stop offset="1" stop-color="#a3231e"/></linearGradient></defs>` +
    `<rect x="-1300" y="-2000" width="3900" height="${HORIZON + 2400}" fill="url(#tm-sky-red)"/>` +
    image(glow, 460, 120, 360) +
    `<circle cx="640" cy="230" r="58" fill="#c8302a" opacity="0.85"/>` +
    skyline(skylineNight, HORIZON - 10, 0.9) +
    `<rect x="-1300" y="200" width="3900" height="400" fill="#8a1018" style="mix-blend-mode:multiply" opacity="0.8"/>`;
  return (
    sky("notte-fonda") +
    group("tm-dawn", sky("alba") + skyline(skylineDay, HORIZON - 10)) +
    group("tm-until-5 tm-sky-red", red)
  );
}

/* --- La sala: Tilya-Kori, lapislazzuli e oro -------------------------------- */

/*
 * La sala è disegnata nei colori veri della madrasa Tilya-Kori di Samarcanda:
 * in alto un registro di nicchie lobate come quello del registro lobato di Cordova, poi
 * cornice a muqarnas, fascia a motivi geometrici, muri di lapislazzuli con arabeschi
 * d'oro, finestre a sesto acuto e nicchie, zoccolo di marmo e pavimento a
 * scacchi in prospettiva. Al centro il portale della clessidra, sul modello
 * della Puerta de San Esteban (`portal`). Finché la sala non è risolta, il
 * viraggio `tm-corrupt` manda il blu in arancio e il verde in bruno.
 */

const IVORY = "#f1e6cc";
const MARBLE = "#e6d6b4";
const DEEP = "#142f73";
const WALL_BLUE = "#1f418f";

/** Quote orizzontali della parete: soffitto, muqarnas, iscrizione, arcate, zoccolo. */
const CORNICE = 96;
const KUFIC = 140;
const ARCADE = 166;
const DADO = FLOOR - 64;
/** Due soli ordini di nicchie lobate; sopra, il soffitto a cassettoni. */
const NICHES_TOP = CORNICE - 2 * 128;
const TOP = FLOOR - 336 * 6;

/** Le campate ai lati del mihrab: finestre e nicchie alternate. */
const STEP = 160;
const PIERS: number[] = [];
for (let k = 0; k < 9; k += 1) PIERS.push(330 - STEP * k, 950 + STEP * k);
const BAYS = PIERS.filter((p) => p !== 330 - STEP * 8 && p !== 950 + STEP * 8).map((p) =>
  p <= 330 ? p - STEP / 2 : p + STEP / 2,
);
/** Finestra o nicchia: si alternano partendo da una finestra accanto al mihrab. */
const isWindow = (cx: number): boolean => Math.round(Math.abs(cx - 640) / STEP) % 2 === 0;
const WINDOWS = BAYS.filter(isWindow);
const NICHES = BAYS.filter((c) => !isWindow(c));

const SPRING = 262;
const HALF = 46;
const ARC_R = 76;
/** Arco a sesto acuto, dal davanzale (o dal fondo) in su. */
function pointed(cx: number, bottom: number, half = HALF, r = ARC_R, spring = SPRING): string {
  const h = Math.sqrt(r * r - (r - half) * (r - half));
  return `M ${cx - half} ${bottom} L ${cx - half} ${spring} A ${r} ${r} 0 0 1 ${cx} ${(spring - h).toFixed(1)} A ${r} ${r} 0 0 1 ${cx + half} ${spring} L ${cx + half} ${bottom}`;
}

/** Il portale: alfiz, arco, architrave, vano della clessidra, stipiti. */
const PORTAL = {
  alfizLeft: 400,
  alfizRight: 880,
  alfizTop: -24,
  band: 20,
  inner: 150,
  outer: 198,
  impost: 262,
  lintel: 244,
  doorLeft: 528,
  doorRight: 752,
  jambLeft: 448,
  jambRight: 832,
};
const at2 = (r: number, deg: number): string => {
  const a = (deg * Math.PI) / 180;
  return `${(ARCH.cx + r * Math.cos(a)).toFixed(1)} ${(ARCH.cy + r * Math.sin(a)).toFixed(1)}`;
};

/** Pattern ripetuti: arabeschi, stelle del soffitto, muqarnas, iscrizione, zoccolo. */
function patterns(): string {
  const kundal =
    `<pattern id="tm-kundal" width="48" height="48" patternUnits="userSpaceOnUse">` +
    `<rect width="48" height="48" fill="${WALL_BLUE}"/>` +
    `<g fill="none" stroke="${GOLD}" stroke-width="2" opacity="0.6"><circle cx="14" cy="24" r="9"/><circle cx="34" cy="24" r="9"/><circle cx="24" cy="14" r="9"/><circle cx="24" cy="34" r="9"/></g>` +
    `<circle cx="24" cy="24" r="3" fill="${GOLD}"/><circle cx="0" cy="0" r="2.5" fill="${GOLD}"/><circle cx="48" cy="48" r="2.5" fill="${GOLD}"/><circle cx="0" cy="48" r="2.5" fill="${GOLD}"/><circle cx="48" cy="0" r="2.5" fill="${GOLD}"/>` +
    `</pattern>`;
  // Il registro alto del mihrab di Cordova: archetti lobati con un albero d'oro.
  const leaves = [52, 70, 88]
    .map(
      (y) =>
        `<ellipse cx="29" cy="${y}" rx="7" ry="3.5" fill="${GOLD}"/><ellipse cx="43" cy="${y}" rx="7" ry="3.5" fill="${GOLD}"/>`,
    )
    .join("");
  const coffers =
    `<pattern id="tm-coffers" width="80" height="80" patternUnits="userSpaceOnUse">` +
    `<rect width="80" height="80" fill="#5a3a22"/>` +
    `<rect x="8" y="8" width="64" height="64" fill="#132a66" stroke="${INK}" stroke-width="3"/>` +
    `<rect x="18" y="18" width="44" height="44" fill="#1f418f" stroke="${GOLD}" stroke-width="2"/>` +
    `<circle cx="40" cy="40" r="6" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>` +
    `</pattern>`;
  const niches =
    `<pattern id="tm-niches" x="0" y="${CORNICE - 128}" width="72" height="128" patternUnits="userSpaceOnUse">` +
    `<rect width="72" height="128" fill="${MARBLE}"/>` +
    `<path d="M10 120 V44 a10 10 0 0 1 8 -12 a12 12 0 0 1 18 -14 a12 12 0 0 1 18 14 a10 10 0 0 1 8 12 V120 Z" fill="${LAPIS}" stroke="${INK}" stroke-width="2.5"/>` +
    `<path d="M36 116 V34" stroke="${GOLD}" stroke-width="3"/><circle cx="36" cy="32" r="5" fill="${GOLD}"/>` +
    leaves +
    `<rect x="0" y="120" width="72" height="8" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>` +
    `<rect x="-2" y="40" width="6" height="80" fill="${IVORY}" stroke="${INK}" stroke-width="1.5"/>` +
    `<rect x="68" y="40" width="6" height="80" fill="${IVORY}" stroke="${INK}" stroke-width="1.5"/>` +
    `</pattern>`;
  const cell = (x: number, y: number): string =>
    `<path d="M${x} ${y + 22} L${x} ${y + 10} Q${x + 16} ${y - 4} ${x + 32} ${y + 10} L${x + 32} ${y + 22} Z" fill="${TURQUOISE}" stroke="${INK}" stroke-width="2"/>` +
    `<path d="M${x + 6} ${y + 22} L${x + 6} ${y + 13} Q${x + 16} ${y + 4} ${x + 26} ${y + 13} L${x + 26} ${y + 22}" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`;
  const muqarnas =
    `<pattern id="tm-muqarnas" x="0" y="${CORNICE}" width="32" height="44" patternUnits="userSpaceOnUse">` +
    `<rect width="32" height="44" fill="${DEEP}"/>` +
    cell(0, 0) +
    cell(-16, 22) +
    cell(16, 22) +
    `</pattern>`;
  const kufic =
    `<pattern id="tm-kufic" x="0" y="${KUFIC}" width="40" height="26" patternUnits="userSpaceOnUse">` +
    `<rect width="40" height="26" fill="#183a85"/>` +
    `<path d="M20 3 L31 13 L20 23 L9 13 Z M0 13 H5 M35 13 H40" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<circle cx="20" cy="13" r="2.5" fill="${GOLD}"/>` +
    `</pattern>`;
  const kuficTall =
    `<pattern id="tm-kufic-v" width="26" height="40" patternUnits="userSpaceOnUse">` +
    `<rect width="26" height="40" fill="#183a85"/>` +
    `<path d="M13 8 L22 20 L13 32 L4 20 Z M13 0 V3 M13 37 V40" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<circle cx="13" cy="20" r="2.5" fill="${GOLD}"/>` +
    `</pattern>`;
  const dadoPanel =
    `<pattern id="tm-dado" x="0" y="${DADO}" width="80" height="64" patternUnits="userSpaceOnUse">` +
    `<rect width="80" height="64" fill="${MARBLE}"/>` +
    `<rect x="5" y="8" width="70" height="48" rx="4" fill="${IVORY}" stroke="${GOLD}" stroke-width="3"/>` +
    `<path d="M40 14 L64 32 L40 50 L16 32 Z" fill="none" stroke="#b89a5a" stroke-width="2"/>` +
    `<circle cx="40" cy="32" r="5" fill="${GOLD}"/>` +
    `</pattern>`;
  return `<defs>${kundal}${coffers}${niches}${muqarnas}${kufic}${kuficTall}${dadoPanel}</defs>`;
}

/** Maschera delle finestre: muro e velatura non le coprono. */
function windowMask(): string {
  return (
    `<defs><mask id="tm-windows" maskUnits="userSpaceOnUse" x="-1300" y="${TOP}" width="3900" height="${FLOOR + 1600 - TOP}">` +
    `<rect x="-1300" y="${TOP}" width="3900" height="${FLOOR + 1600 - TOP}" fill="#fff"/>` +
    WINDOWS.map((c) => `<path d="${pointed(c, SILL)} Z" fill="#000"/>`).join("") +
    `</mask>` +
    // La velatura lascia fuori solo il cielo: i fori sono più stretti della
    // cornice d'oro, così anche la cornice vira nel carminio.
    `<mask id="tm-corrupt-mask" maskUnits="userSpaceOnUse" x="-1300" y="${TOP}" width="3900" height="${FLOOR + 1600 - TOP}">` +
    `<rect x="-1300" y="${TOP}" width="3900" height="${FLOOR + 1600 - TOP}" fill="#fff"/>` +
    WINDOWS.map(
      (c) => `<path d="${pointed(c, SILL - 6, HALF - 7, ARC_R - 7, SPRING)} Z" fill="#000"/>`,
    ).join("") +
    `</mask></defs>`
  );
}

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = ""): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
const hline = (y: number, color = GOLD, width = 4): string =>
  line(`M -1300 ${y} H 2600`, color, width);

/** Soffitto a cassettoni, due ordini di nicchie lobate, muqarnas, iscrizione, parete. */
function walls(): string {
  return (
    `<g mask="url(#tm-windows)">` +
    rect(-1300, TOP, 3900, NICHES_TOP - TOP, "url(#tm-coffers)") +
    rect(-1300, NICHES_TOP, 3900, CORNICE - NICHES_TOP, "url(#tm-niches)") +
    rect(-1300, CORNICE, 3900, KUFIC - CORNICE, "url(#tm-muqarnas)") +
    rect(-1300, KUFIC, 3900, ARCADE - KUFIC, "url(#tm-kufic)") +
    rect(-1300, ARCADE, 3900, DADO - ARCADE, "url(#tm-kundal)") +
    `</g>` +
    rect(-1300, NICHES_TOP - 14, 3900, 14, GOLD, ` stroke="${INK}" stroke-width="4"`) +
    hline(CORNICE, INK, 6) +
    hline(CORNICE + 3) +
    hline(KUFIC, INK, 5) +
    hline(ARCADE, INK, 5) +
    hline(ARCADE - 3)
  );
}

/** Una campata: cornice rettangolare d'oro, arco acuto, rosette nei pennacchi. */
function bay(cx: number): string {
  const frame =
    `<rect x="${cx - 64}" y="${ARCADE + 18}" width="128" height="${DADO - ARCADE - 18}" fill="none" stroke="${INK}" stroke-width="9"/>` +
    `<rect x="${cx - 64}" y="${ARCADE + 18}" width="128" height="${DADO - ARCADE - 18}" fill="none" stroke="${GOLD}" stroke-width="5"/>` +
    `<rect x="${cx - 56}" y="${ARCADE + 26}" width="112" height="${DADO - ARCADE - 26}" fill="none" stroke="${TURQUOISE}" stroke-width="3"/>`;
  const roundel = (x: number): string =>
    `<circle cx="${x}" cy="${ARCADE + 42}" r="11" fill="${DEEP}" stroke="${GOLD}" stroke-width="3"/><circle cx="${x}" cy="${ARCADE + 42}" r="4" fill="${GOLD}"/>`;
  const window = isWindow(cx);
  const body = window
    ? line(pointed(cx, SILL), INK, 9) +
      line(pointed(cx, SILL), GOLD, 5) +
      `<rect x="${cx - HALF - 10}" y="${SILL - 4}" width="${2 * HALF + 20}" height="14" rx="6" fill="${IVORY}" stroke="${INK}" stroke-width="4"/>` +
      // Sotto il davanzale, un pannello di arabeschi più fitto.
      `<rect x="${cx - HALF}" y="${SILL + 18}" width="${2 * HALF}" height="${DADO - SILL - 26}" fill="${DEEP}" stroke="${GOLD}" stroke-width="3"/>` +
      rosette(cx, (SILL + 18 + DADO - 8) / 2, 16, GOLD)
    : `<path d="${pointed(cx, DADO - 8)} Z" fill="${DEEP}" stroke="${INK}" stroke-width="7"/>` +
      line(pointed(cx, DADO - 8), GOLD, 4) +
      line(
        pointed(cx, DADO - 8, HALF - 10, ARC_R - 12, SPRING + 10),
        GOLD,
        2,
        ' stroke-dasharray="3 7"',
      ) +
      rosette(cx, 312, 34, GOLD) +
      `<circle cx="${cx}" cy="312" r="7" fill="${LAPIS}" stroke="${INK}" stroke-width="2"/>` +
      // Una stella d'oro nella nicchia (si illumina alla fase 4).
      rosette(cx, SPRING + 70, 16, GOLD);
  return frame + roundel(cx - 42) + roundel(cx + 42) + body;
}

/** Colonnina di marmo con capitello e base d'oro. */
function pillar(x: number, top: number, bottom: number, width = 18, shaft = IVORY): string {
  return (
    `<rect x="${x - width / 2}" y="${top + 14}" width="${width}" height="${bottom - top - 26}" fill="${shaft}" stroke="${INK}" stroke-width="3"/>` +
    `<path d="M ${x - width / 2 - 7} ${top} h ${width + 14} l -6 15 h ${-width - 2} Z" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>` +
    `<rect x="${x - width / 2 - 5}" y="${bottom - 13}" width="${width + 10}" height="13" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`
  );
}

function arcade(): string {
  return (
    BAYS.map(bay).join("") +
    PIERS.map((p) => pillar(p, ARCADE + 12, DADO)).join("") +
    rect(-1300, DADO, 3900, 64, "url(#tm-dado)") +
    hline(DADO, INK, 5) +
    hline(FLOOR, INK, 5) +
    hline(FLOOR - 3)
  );
}

/** Geometria del pavimento in prospettiva: righe, colonne e piastrelle. */
const FLOOR_VY = 180;
const FLOOR_TILE = 44;
const floorX = (i: number, y: number): number =>
  640 + i * FLOOR_TILE * ((y - FLOOR_VY) / (FLOOR - FLOOR_VY));
const FLOOR_ROWS: number[] = [];
for (let z = 10; z > 1.2; z -= 0.55) FLOOR_ROWS.push(FLOOR_VY + ((FLOOR - FLOOR_VY) * 10) / z);
interface Tile {
  i: number;
  j: number;
  points: string;
  cx: number;
}
const TILES: Tile[] = [];
for (let j = 0; j < FLOOR_ROWS.length - 1; j += 1) {
  const [y0, y1] = [FLOOR_ROWS[j], FLOOR_ROWS[j + 1]];
  const reach = Math.ceil(1500 / (FLOOR_TILE * ((y0 - FLOOR_VY) / (FLOOR - FLOOR_VY))));
  for (let i = -reach; i < reach; i += 1) {
    const corners = [
      [floorX(i, y0), y0],
      [floorX(i + 1, y0), y0],
      [floorX(i + 1, y1), y1],
      [floorX(i, y1), y1],
    ];
    TILES.push({
      i,
      j,
      points: corners.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" "),
      cx: (corners[0][0] + corners[2][0]) / 2,
    });
  }
}

/**
 * Il tappeto davanti al portale: i lati seguono due fughe del pavimento (±3
 * piastrelle), così puntano al punto di fuga come le piastrelle. Le fenditure
 * della sala corrotta corrono sugli stessi lati (`cracks`).
 */
const CARPET_HALF = 3;
const CARPET_TOP = FLOOR + 6;
const CARPET_NEAR = FLOOR_ROWS[4];
const carpetSide = (side: -1 | 1, from: number, to: number): string =>
  `M ${floorX(side * CARPET_HALF, from).toFixed(1)} ${from} L ${floorX(side * CARPET_HALF, to).toFixed(1)} ${to.toFixed(1)}`;

/** Pavimento a scacchi di marmo e lapislazzuli, in prospettiva verso il portale. */
function floor(): string {
  const tiles = TILES.map(({ i, j, points }) => {
    const fill = (i + j) % 2 === 0 ? IVORY : (((i + j) % 4) + 4) % 4 === 1 ? LAPIS : TURQUOISE;
    return `<polygon points="${points}" fill="${fill}" stroke="#b8923e" stroke-width="2"/>`;
  }).join("");
  // Un tappeto davanti al portale, rosso scuro con bordo d'oro.
  const corners = [
    [-CARPET_HALF, CARPET_TOP],
    [CARPET_HALF, CARPET_TOP],
    [CARPET_HALF, CARPET_NEAR],
    [-CARPET_HALF, CARPET_NEAR],
  ]
    .map(([i, y]) => `${floorX(i, y).toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const carpet = `<polygon points="${corners}" fill="#9c2a2a" stroke="${GOLD}" stroke-width="5"/>`;
  return `<g>${rect(-1300, FLOOR, 3900, 2000, IVORY)}${tiles}${carpet}</g>`;
}

/*
 * Easter egg: finché la sala è corrotta, sul pavimento passa la
 * deframmentazione di Windows 98. Le piastrelle visibili sono i blocchi del
 * disco, letti in ordine come righe di testo: frammentati, contigui e liberi;
 * il cursore li legge e li riscrive ottimizzati. Finito il disco, dopo una
 * pausa ricomincia. I colori non sono quelli di Windows ma quelli della sala
 * corrotta (`time.css`); il disco sta sotto la velatura e si spegne con la
 * liberazione. Ispirato a https://defrag98.com/.
 */
const DEFRAG_STEP_MS = 45;
const DEFRAG_PAUSE_MS = 2600;
const DEFRAG_STATES = ["df-frag", "df-frag", "df-cont", "df-free"];

function defrag(): string {
  const visible = TILES.filter((t) => t.cx > -200 && t.cx < 1480);
  // Una volta inserita la scena nella pagina, parte il cursore.
  queueMicrotask(startDefrag);
  return group("tm-defrag", visible.map(({ points }) => `<polygon points="${points}"/>`).join(""));
}

let defragTimer = 0;

function startDefrag(): void {
  window.clearTimeout(defragTimer);
  const layer = document.querySelector<SVGGElement>(".tm-defrag");
  if (!layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const blocks = [...layer.querySelectorAll<SVGPolygonElement>("polygon")];
  const next = random(98);
  const scramble = (): void => {
    for (const block of blocks) {
      block.setAttribute("class", DEFRAG_STATES[Math.floor(next() * DEFRAG_STATES.length)]);
    }
  };
  let cursor = 0;
  scramble();
  const tick = (): void => {
    if (!layer.isConnected) return;
    // A sala liberata, o con la scheda nascosta, il disco resta fermo.
    const done = layer.closest(".room-stage")?.classList.contains("is-complete");
    if (done || document.hidden) {
      defragTimer = window.setTimeout(tick, 1000);
      return;
    }
    if (cursor >= blocks.length) {
      cursor = 0;
      scramble();
      defragTimer = window.setTimeout(tick, DEFRAG_PAUSE_MS);
      return;
    }
    blocks[cursor - 1]?.setAttribute("class", "df-opt");
    blocks[cursor].setAttribute("class", "df-read");
    cursor += 1;
    defragTimer = window.setTimeout(tick, DEFRAG_STEP_MS);
  };
  tick();
}

/** Fascia d'iscrizione verticale o orizzontale dell'alfiz. */
const band = (x: number, y: number, w: number, h: number): string =>
  rect(
    x,
    y,
    w,
    h,
    w > h ? "url(#tm-kufic)" : "url(#tm-kufic-v)",
    ` stroke="${INK}" stroke-width="3"`,
  );

/**
 * Il portale della clessidra, sul modello della Puerta de San Esteban della
 * Mezquita di Cordova: alfiz con fascia a motivi geometrici, arco a ferro di cavallo
 * con conci alternati di mattone e di marmo scolpito, lunetta cieca sopra un
 * architrave e, al posto della porta, il vano dove è incastonata la clessidra.
 * Negli stipiti, tre per lato, i sei sigilli; nella lunetta sorge la grande
 * ruota del Meccanismo del Tempo.
 */
function portal(): string {
  const { alfizLeft, alfizRight, alfizTop, impost, band: B, inner, outer, lintel } = PORTAL;
  const width = alfizRight - alfizLeft;
  const { doorLeft, doorRight, jambLeft, jambRight } = PORTAL;
  // Alfiz: fondo d'oro nei pennacchi, fascia a motivi geometrici, rosoni agli angoli.
  const alfiz =
    rect(
      alfizLeft,
      alfizTop,
      width,
      impost - alfizTop,
      "#d9a441",
      ` stroke="${INK}" stroke-width="6"`,
    ) +
    band(alfizLeft, alfizTop, width, B) +
    band(alfizLeft, alfizTop, B, impost - alfizTop) +
    band(alfizRight - B, alfizTop, B, impost - alfizTop) +
    [alfizLeft + B + 30, alfizRight - B - 30]
      .map((x) => rosette(x, alfizTop + B + 30, 26, GOLD))
      .join("");
  // Lunetta: lapislazzuli ad arabeschi, con la ruota che sorge dall'architrave.
  const left = at2(inner, 165).split(" ");
  const right = at2(inner, 15).split(" ");
  const tympanumPath = `M ${left[0]} ${lintel} L ${left[0]} ${left[1]} A ${inner} ${inner} 0 1 1 ${right[0]} ${right[1]} L ${right[0]} ${lintel} Z`;
  const tympanum =
    `<defs><clipPath id="tm-tympanum"><path d="${tympanumPath}"/></clipPath></defs>` +
    `<path d="${tympanumPath}" fill="url(#tm-kundal)" stroke="${INK}" stroke-width="5"/>` +
    `<g clip-path="url(#tm-tympanum)">` +
    image(glow, ARCH.cx - 170, lintel - 190, 340) +
    wheel(gearBrass, ARCH.cx, lintel + 10, 250, "tm-cw") +
    `</g>` +
    `<path d="M ${at2(inner - 16, 170)} A ${inner - 16} ${inner - 16} 0 1 1 ${at2(inner - 16, 10)}" fill="none" stroke="${GOLD}" stroke-width="3" stroke-dasharray="4 8"/>`;
  // Conci a raggiera: mattone rosso e marmo scolpito, alternati.
  const wedges = Array.from({ length: 15 }, (_, k) => {
    const a0 = 165 + k * 14;
    const a1 = a0 + 14;
    const d = `M ${at2(outer, a0)} A ${outer} ${outer} 0 0 1 ${at2(outer, a1)} L ${at2(inner, a1)} A ${inner} ${inner} 0 0 0 ${at2(inner, a0)} Z`;
    const carved = k % 2 === 1;
    const mid = at2((inner + outer) / 2, a0 + 7).split(" ");
    return (
      `<path d="${d}" fill="${carved ? IVORY : "#b8452f"}" stroke="${INK}" stroke-width="3"/>` +
      (carved
        ? `<g transform="translate(${mid[0]} ${mid[1]}) rotate(${a0 + 7 + 90})"><path d="M0 -16 L7 0 L0 16 L-7 0 Z" fill="none" stroke="${GOLD}" stroke-width="2.5"/><circle r="3" fill="${GOLD}"/></g>`
        : `<path d="M ${at2(inner + 8, a0 + 7)} L ${at2(outer - 8, a0 + 7)}" stroke="#7a2a1c" stroke-width="2"/>`)
    );
  }).join("");
  const moulding =
    `<path d="M ${at2(outer + 7, 165)} A ${outer + 7} ${outer + 7} 0 1 1 ${at2(outer + 7, 15)}" fill="none" stroke="${INK}" stroke-width="12"/>` +
    `<path d="M ${at2(outer + 7, 165)} A ${outer + 7} ${outer + 7} 0 1 1 ${at2(outer + 7, 15)}" fill="none" stroke="${IVORY}" stroke-width="7"/>`;
  // Architrave scolpito sopra il vano.
  const beam = band(Number(left[0]) - 4, lintel - 22, Number(right[0]) - Number(left[0]) + 8, 22);
  // Il vano: profondo, con gli sguanci in ombra e due piccole ruote sul fondo.
  const door =
    rect(
      doorLeft,
      lintel,
      doorRight - doorLeft,
      FLOOR - lintel,
      DEEP,
      ` stroke="${INK}" stroke-width="5"`,
    ) +
    `<path d="M ${doorLeft} ${lintel} L ${doorLeft + 16} ${lintel + 16} V ${FLOOR} H ${doorLeft} Z" fill="#0b1b45"/>` +
    `<path d="M ${doorRight} ${lintel} L ${doorRight - 16} ${lintel + 16} V ${FLOOR} H ${doorRight} Z" fill="#0b1b45"/>` +
    `<path d="M ${doorLeft} ${lintel} H ${doorRight} L ${doorRight - 16} ${lintel + 16} H ${doorLeft + 16} Z" fill="#0e2154"/>` +
    image(glow, ARCH.cx - 150, lintel + 40, 300) +
    wheel(gearCopper, doorLeft + 46, FLOOR - 64, 84, "tm-ccw") +
    wheel(gearCopper, doorRight - 46, FLOOR - 64, 84, "tm-ccw");
  // Stipiti di marmo con le sedi dei sigilli, e le imposte dell'arco.
  const jamb = (x0: number, x1: number): string =>
    rect(x0, impost, x1 - x0, FLOOR - impost, MARBLE, ` stroke="${INK}" stroke-width="5"`) +
    rect(
      x0 + 8,
      impost + 22,
      x1 - x0 - 16,
      FLOOR - impost - 30,
      "none",
      ` stroke="${GOLD}" stroke-width="3"`,
    ) +
    [300, 386, 472]
      .map(
        (y) =>
          `<circle cx="${(x0 + x1) / 2}" cy="${y}" r="44" fill="#6b5634" stroke="${INK}" stroke-width="4"/>`,
      )
      .join("");
  const imposts = [
    [jambLeft - 14, doorLeft + 6],
    [doorRight - 6, jambRight + 14],
  ]
    .map(
      ([x0, x1]) =>
        rect(x0, impost - 14, x1 - x0, 16, IVORY, ` stroke="${INK}" stroke-width="4"`) +
        line(`M ${x0 + 4} ${impost - 6} H ${x1 - 4}`, GOLD, 3),
    )
    .join("");
  return (
    alfiz +
    tympanum +
    moulding +
    wedges +
    beam +
    door +
    jamb(jambLeft, doorLeft) +
    jamb(doorRight, jambRight) +
    imposts
  );
}

/** Fase 3: maioliche turchesi sullo zoccolo. */
function zellige(): string {
  const tile =
    `<rect width="32" height="32" fill="${TURQUOISE}"/>` +
    `<path d="M16 2 L30 16 L16 30 L2 16 Z" fill="${IVORY}" stroke="${INK}" stroke-width="1.5"/>` +
    `<path d="M16 9 L23 16 L16 23 L9 16 Z" fill="${LAPIS}"/>`;
  return group(
    "tm-from-3",
    `<defs><pattern id="tm-zellige" x="0" y="${DADO + 10}" width="32" height="32" patternUnits="userSpaceOnUse">${tile}</pattern></defs>` +
      `<g mask="url(#tm-no-mihrab)">${rect(-1300, DADO + 10, 3900, 40, "url(#tm-zellige)", ' opacity="0.95"')}</g>`,
  );
}

/** Stella a otto punte: due quadrati ruotati. */
const rosette = (x: number, y: number, size: number, fill: string): string =>
  at(
    x,
    y,
    `<rect x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>` +
      `<rect x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" fill="${fill}" stroke="${INK}" stroke-width="2.5" transform="rotate(45)"/>` +
      `<circle r="${size / 5}" fill="${LAPIS}" stroke="${INK}" stroke-width="2"/>`,
  );

/** Fase 4: luce nelle nicchie e stelle sopra le finestre. */
function archDecor(): string {
  return group(
    "tm-from-4",
    NICHES.map((c) => image(glow, c - 40, SPRING + 50, 80)).join("") +
      WINDOWS.map((c) => rosette(c, SPRING - 92, 20, GOLD)).join(""),
  );
}

/** Fase 5: rampicanti e fiori sui davanzali. */
function vines(): string {
  const next = random(7);
  const leaves = WINDOWS.map((c) => {
    let out = "";
    for (let k = 0; k < 8; k += 1) {
      const x = c - HALF - 4 + k * ((2 * HALF + 8) / 7);
      const y = SILL + 6 + next() * 10;
      const turn = Math.round(next() * 120 - 60);
      out += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="4.5" fill="${EMERALD}" stroke="${INK}" stroke-width="2" transform="rotate(${turn} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
    out += `<circle cx="${c - 24}" cy="${SILL + 8}" r="5" fill="#fff4f4" stroke="${INK}" stroke-width="2"/>`;
    out += `<circle cx="${c + 20}" cy="${SILL + 12}" r="5" fill="#ffd0e0" stroke="${INK}" stroke-width="2"/>`;
    return out;
  }).join("");
  return group("tm-from-5", leaves);
}

/**
 * Il viraggio infernale. Una matrice di colore, ricavata ai minimi quadrati
 * dai colori della sala, manda il lapislazzuli in arancio, il turchese e lo
 * smeraldo in bruno e lascia l'oro all'oro; sopra, una velatura cremisi e
 * nera (`tm-veil`) che si dirada a ogni sigillo. La sala virata è una copia (`<use>`) dell'architettura
 * stesa sopra l'originale: si dirada poco di fase in fase e sparisce a sala
 * risolta (`time.css`), scoprendo i colori veri.
 */
const SHIFT_MATRIX =
  "0.737 -0.412 0.623 0 0.297 " +
  "0.516 0.117 0.427 0 -0.056 " +
  "0.305 0.105 0.411 0 -0.209 " +
  "0 0 0 1 0";

function corruption(): string {
  return (
    `<defs><filter id="tm-shift" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">` +
    `<feColorMatrix type="matrix" values="${SHIFT_MATRIX}"/></filter></defs>` +
    group(
      "tm-corrupt",
      `<use href="#tm-arch" filter="url(#tm-shift)" mask="url(#tm-corrupt-mask)"/>`,
    ) +
    // Sopra il viraggio, la velatura cremisi e nera che si dirada a ogni
    // sigillo acceso.
    group(
      "tm-veil",
      `<g mask="url(#tm-corrupt-mask)">` +
        rect(
          -1300,
          TOP,
          3900,
          FLOOR + 1600 - TOP,
          "#a3121f",
          ' style="mix-blend-mode:multiply" opacity="0.6"',
        ) +
        rect(-1300, TOP, 3900, FLOOR + 1600 - TOP, "#0c0306", ' opacity="0.34"') +
        `</g>`,
    )
  );
}

/**
 * Fenditure che bruciano lungo i giunti dell'architettura: i bordi dell'alfiz,
 * i giunti dei conci, l'intradosso, le cornici delle campate, le fughe del
 * pavimento. Gialle, poi più pallide (fase 2), poi spente (fase 4).
 */
function cracks(): string {
  const { alfizLeft, alfizRight, alfizTop, band: B, inner, outer, impost, lintel } = PORTAL;
  const { doorLeft, doorRight, jambLeft, jambRight } = PORTAL;
  const joint = (deg: number): string => `M ${at2(inner - 4, deg)} L ${at2(outer + 10, deg)}`;
  const arc = (r: number, a0: number, a1: number): string =>
    `M ${at2(r, a0)} A ${r} ${r} 0 0 1 ${at2(r, a1)}`;
  const frame = (cx: number): string =>
    `M ${cx - 64} ${DADO} V ${ARCADE + 18} H ${cx + 10} M ${cx + 64} ${ARCADE + 60} V ${DADO - 40}`;
  const paths = [
    // Alfiz: i bordi interni della fascia.
    `M ${alfizLeft + B} ${impost - 14} V ${alfizTop + B} H ${alfizLeft + 170}`,
    `M ${alfizRight - B} ${impost - 40} V ${alfizTop + B} H ${alfizRight - 130}`,
    // Giunti dei conci e un tratto d'intradosso.
    joint(179),
    joint(221),
    joint(249),
    joint(291),
    joint(319),
    joint(361),
    arc(inner - 2, 190, 240),
    arc(outer + 7, 300, 350),
    // Architrave, imposte e sguanci del vano.
    `M ${doorLeft - 30} ${lintel} H ${doorRight + 30}`,
    `M ${jambLeft - 14} ${impost + 2} H ${doorLeft}`,
    `M ${doorRight} ${impost + 2} H ${jambRight + 14}`,
    `M ${doorLeft} ${lintel} V ${FLOOR}`,
    `M ${doorRight} ${lintel + 60} V ${FLOOR}`,
    // Le campate vicine e le linee della cornice e dell'iscrizione.
    frame(250),
    frame(1030),
    frame(90),
    `M -200 ${ARCADE} H ${alfizLeft}`,
    `M ${alfizRight} ${ARCADE} H 1500`,
    `M -200 ${CORNICE} H 260`,
    `M 1020 ${CORNICE} H 1500`,
    // Le fughe del pavimento, dal portale verso chi guarda, lungo i lati del tappeto.
    `M 220 ${FLOOR + 2} H 1060`,
    carpetSide(-1, FLOOR, CARPET_NEAR),
    carpetSide(1, FLOOR, CARPET_NEAR),
  ];
  const draw = (color: string, hot: string): string =>
    paths
      .map((d) => line(d, color, 26, ' opacity="0.3"') + line(d, color, 9) + line(d, hot, 2.5))
      .join("");
  return group(
    "tm-until-4",
    group("tm-until-2", draw("#ffc21a", "#fff6c8")) +
      group("tm-from-2", draw("#ffe27a", "#fffbe6")),
  );
}

/** Braci sospese a mezz'aria: ferme, poi cadono (fase 1), poi spariscono (fase 5). */
function embers(): string {
  const next = random(41);
  let out = "";
  for (let k = 0; k < 34; k += 1) {
    const x = 60 + next() * 1160;
    const y = 90 + next() * 380;
    const r = 2 + next() * 3;
    const t = k % 3;
    out += `<g class="tm-ember${t ? ` t${t + 1}` : ""}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 2.4).toFixed(1)}" fill="#ff4a1c" opacity="0.25"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#ff8a3a"/></g>`;
  }
  return group("tm-until-5", out);
}

/** Un braciere su tre piedi: fiamma rossa e ferma, poi azzurra e viva (fase 4). */
function brazier(x: number): string {
  const flame = (outer: string, inner: string): string =>
    `<path d="M0 -92 C 20 -60, 30 -40, 16 -18 C 9 -8, -9 -8, -16 -18 C -30 -40, -20 -60, 0 -92 Z" fill="${outer}" stroke="${INK}" stroke-width="4"/>` +
    `<path d="M0 -60 C 10 -44, 14 -32, 7 -20 C 3 -15, -3 -15, -7 -20 C -14 -32, -10 -44, 0 -60 Z" fill="${inner}"/>`;
  return at(
    x,
    FLOOR + 20,
    shadow(0, 0, 46) +
      line("M -30 0 L -10 -70 M 30 0 L 10 -70 M 0 0 L 0 -70", "#5a3a22", 7) +
      `<path d="M -46 -84 Q 0 -48 46 -84 Z" fill="#8a5a2c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
      at(
        0,
        -80,
        image(glow, -70, -130, 140) +
          group("tm-until-4", flame(CRIMSON, "#ff7a3a")) +
          group("tm-from-4", group("tm-flicker", flame("#58b8ff", "#e8f6ff"))),
      ),
  );
}

/** Il quaderno del Visir aperto sulla pagina bianca, su un leggio, con la penna. */
function lectern(x: number): string {
  const y = FLOOR + 40;
  return at(
    x,
    0,
    shadow(0, y, 38) +
      `<rect x="-9" y="${y - 74}" width="18" height="74" rx="6" fill="${WOOD}" stroke="${INK}" stroke-width="4"/>` +
      `<rect x="-34" y="${y - 14}" width="68" height="16" rx="8" fill="${WOOD}" stroke="${INK}" stroke-width="4"/>` +
      image(book, -44, y - 78 - 82, 88, 85) +
      `<rect x="-52" y="${y - 82}" width="104" height="14" rx="7" fill="#d79a5c" stroke="${INK}" stroke-width="4"/>` +
      `<g transform="translate(34 ${y - 96}) rotate(24)">${image(quill, -12, -46, 25, 55)}</g>`,
  );
}

/** Ruota dentata centrata in (x, y), che gira dalla fase 2. */
function wheel(href: string, x: number, y: number, size: number, className: string): string {
  return at(x, y, group(`tm-gear ${className}`, image(href, -size / 2, -size / 2, size)));
}

/** Lo zoccolo con le maioliche non passa davanti al portale. */
function noMihrabMask(): string {
  return (
    `<defs><mask id="tm-no-mihrab" maskUnits="userSpaceOnUse" x="-1300" y="${DADO - 10}" width="3900" height="100">` +
    rect(-1300, DADO - 10, 3900, 100, "#fff") +
    rect(PORTAL.jambLeft, DADO - 10, PORTAL.jambRight - PORTAL.jambLeft, 100, "#000") +
    `</mask></defs>`
  );
}

function background(): string {
  return (
    patterns() +
    windowMask() +
    noMihrabMask() +
    skies() +
    `<g id="tm-arch">` +
    walls() +
    arcade() +
    floor() +
    defrag() +
    zellige() +
    portal() +
    archDecor() +
    vines() +
    lectern(1170) +
    `</g>` +
    corruption() +
    cracks() +
    brazier(292) +
    brazier(988) +
    embers()
  );
}

/* --- I sei sigilli ------------------------------------------------------------- */

/** Emblemi in un quadrato di 32: ingranaggio, sabbia, orbita, fiamma, specchio, acqua. */
const EMBLEMS: Record<string, string> = {
  "seal-gear":
    '<circle cx="16" cy="16" r="6.5"/><path d="M16 3v5M16 24v5M3 16h5M24 16h5M6.8 6.8l3.5 3.5M21.7 21.7l3.5 3.5M25.2 6.8l-3.5 3.5M10.3 21.7l-3.5 3.5"/>',
  "seal-sand":
    '<path d="M8 4h16M8 28h16M10 4c0 8 12 8 12 12s-12 4-12 12M22 4c0 8-12 8-12 12s12 4 12 12"/>',
  "seal-orbit":
    '<ellipse cx="16" cy="16" rx="13" ry="5.5"/><circle cx="16" cy="16" r="4.5"/><circle cx="27" cy="13" r="2.2"/>',
  "seal-flame":
    '<path d="M16 29c-6 0-9-4-9-9 0-6 6-9 6-15 3 3 4 6 4 9 1-2 2-3 2-5 4 3 6 7 6 11 0 5-3 9-9 9z"/>',
  "seal-mirror": '<circle cx="16" cy="13" r="9"/><path d="M16 22v7M11 29h10M12 10l3-3M12 15l7-7"/>',
  "seal-water":
    '<path d="M16 3c5 8 9 12 9 17a9 9 0 0 1-18 0c0-5 4-9 9-17z"/><path d="M11 21c2 2 4 2 5 0s3-2 5 0"/>',
};

const emblem = (kind: string, color: string): string =>
  `<g transform="translate(-26 -26) scale(1.625)" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${EMBLEMS[kind]}</g>`;

/** Un sigillo: spento è un disco carminio con l'emblema che arde, acceso è lapislazzuli e oro. */
function seal(kind: string): () => string {
  return () =>
    group(
      "when-off",
      image(glow, -70, -70, 140) +
        `<circle r="46" fill="#2a070c" stroke="${INK}" stroke-width="6"/>` +
        `<circle r="38" fill="none" stroke="#6b2a1a" stroke-width="5"/>` +
        emblem(kind, CRIMSON),
    ) +
    group(
      "when-on",
      image(glow, -90, -90, 180) +
        group(
          "bounce",
          `<circle r="46" fill="${LAPIS}" stroke="${INK}" stroke-width="6"/>` +
            `<g class="tm-seal-ring">${image(sealRing, -50, -50, 100)}</g>` +
            `<circle r="30" fill="#163d8a" stroke="${GOLD}" stroke-width="4"/>` +
            emblem(kind, "#fff1b8"),
        ) +
        group("sparkles", sparkle(-48, -46, 26) + sparkle(50, 30, 22)),
    );
}

/* --- La clessidra ------------------------------------------------------------ */

/** I sei pezzi dell'SVG di Sand Clock: vetro, due sabbie, due basi, riflesso. */
const SANDCLOCK_PARTS = (sandclockRaw.match(/<(?:path|polygon)\b[^>]*>/g) ?? []).map((part) =>
  part.replace(/\sid="[^"]*"/, ""),
);

/** Altezza della clessidra e del suo basamento. */
const CLOCK = 392;
const PLINTH = 20;

/** Origine al centro del basamento, sul pavimento. */
function hourglass(): string {
  const W = (CLOCK * 930) / 1430;
  const middle = -PLINTH - CLOCK / 2;
  const [glass = "", top = "", bottom = "", baseBottom = "", baseTop = "", shine = ""] =
    SANDCLOCK_PARTS;
  const asClass = (part: string, className: string): string =>
    part.replace(/^<(\w+)/, `<$1 class="${className}"`);
  // Il vetro, senza riempimento, ritaglia la sabbia dello shader e ne ridisegna il bordo.
  const glassPath = /\sd="([^"]*)"/.exec(glass)?.[1] ?? "";
  const clipDefs = `<defs><clipPath id="tm-glass-clip"><path d="${glassPath}"/></clipPath></defs>`;
  const glassEdge = glass
    .replace(/\sfill="[^"]*"/, ' fill="none"')
    .replace(/\sfill-opacity="[^"]*"/, "");
  const clock =
    `<svg x="${-W / 2}" y="${-PLINTH - CLOCK}" width="${W}" height="${CLOCK}" viewBox="990 700 930 1430" overflow="visible">` +
    clipDefs +
    glass +
    asClass(top, "tm-sand tm-sand-top") +
    asClass(bottom, "tm-sand tm-sand-bottom") +
    sandSurface("tm-glass-clip") +
    glassEdge +
    baseBottom +
    baseTop +
    shine +
    `</svg>`;
  const aura =
    `<defs><radialGradient id="tm-aura-red"><stop offset="0" stop-color="#ff2a1f" stop-opacity="0.75"/><stop offset="1" stop-color="#ff2a1f" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="tm-aura-gold"><stop offset="0" stop-color="#fff4c2" stop-opacity="0.95"/><stop offset="0.5" stop-color="#ffd35c" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd35c" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="tm-wave"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="0.6" stop-color="#ffe680" stop-opacity="0.7"/><stop offset="0.85" stop-color="#ffd35c" stop-opacity="0.8"/><stop offset="1" stop-color="#ffd35c" stop-opacity="0"/></radialGradient></defs>`;
  return (
    aura +
    at(0, middle, `<circle r="230" fill="url(#tm-aura-red)" class="tm-hg-red"/>`) +
    group(
      "when-on",
      at(0, middle, `<circle r="260" fill="url(#tm-aura-gold)" class="tm-hg-gold"/>`),
    ) +
    shadow(0, 2, 128) +
    `<rect x="-128" y="${-PLINTH}" width="256" height="${PLINTH}" rx="8" fill="#5a3a22" stroke="${INK}" stroke-width="5"/>` +
    `<rect x="-136" y="${-PLINTH - 10}" width="272" height="16" rx="8" fill="#d9a441" stroke="${INK}" stroke-width="5"/>` +
    group("tm-flip", clock) +
    group("when-on", at(0, middle, `<circle r="120" fill="url(#tm-wave)" class="tm-wave"/>`)) +
    group(
      "when-on sparkles",
      sparkle(-170, middle - 120, 40) +
        sparkle(176, middle - 20, 32) +
        sparkle(-150, middle + 120, 28),
    )
  );
}

const icon = (kind: string): string => `<svg viewBox="0 0 32 32">${EMBLEMS[kind]}</svg>`;

/** Il brano della vittoria: entra con l'onda di luce, dopo il capovolgimento. */
const VICTORY = musicFile("vittoria");

const PLACES = { hourglass: { x: 640, y: FLOOR, scale: 1 }, ...SEAL_PLACES };

export const TIME: SceneDefinition = {
  layouts: {
    landscape: { focus: { x: 150, y: -34, width: 980, height: 700 }, places: PLACES },
    portrait: { focus: { x: 384, y: -34, width: 512, height: 640 }, places: PLACES },
  },
  background,
  artwork: {
    hourglass,
    ...Object.fromEntries(SEALS.map((kind) => [kind, seal(kind)])),
  },
  layers: ["hourglass", ...SEALS],
  icons: {
    hourglass:
      '<svg viewBox="0 0 32 32"><path d="M8 4h16M8 28h16M10 4c0 8 12 8 12 12s-12 4-12 12M22 4c0 8-12 8-12 12s12 4 12 12M12 25h8"/></svg>',
    ...Object.fromEntries(SEALS.map((kind) => [kind, icon(kind)])),
  },
  finale: { music: VICTORY, musicAt: 2000, passageAt: 7000 },
};
