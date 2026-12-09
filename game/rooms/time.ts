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
 * 1. crepa: una vena di lapislazzuli nel pavimento, le braci ricominciano a cadere;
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
const AMBER = "#ffb347";

/** L'arco a ferro di cavallo che regge i sigilli: centro, raggio, estremi. */
const ARCH = { cx: 640, cy: 330, r: 229, from: 15, to: 165 };
const polar = (deg: number): { x: number; y: number } => ({
  x: Math.round(ARCH.cx + ARCH.r * Math.cos((deg * Math.PI) / 180)),
  y: Math.round(ARCH.cy + ARCH.r * Math.sin((deg * Math.PI) / 180)),
});

/** I sei sigilli lungo l'arco, da sinistra a destra (angoli con la y in giù). */
const SEALS = ["seal-gear", "seal-sand", "seal-orbit", "seal-flame", "seal-mirror", "seal-water"];
const SEAL_ANGLES = [165, 213, 251, 289, 327, 15];
const SEAL_PLACES = Object.fromEntries(
  SEALS.map((kind, i) => [kind, { ...polar(SEAL_ANGLES[i]), scale: 1 }]),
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
 * muri di lapislazzuli con arabeschi d'oro, cornice a muqarnas, fascia
 * d'iscrizione, arcate cieche e finestre a sesto acuto, zoccolo di marmo e
 * pavimento a scacchi in prospettiva. Al centro il mihrab della Mezquita di
 * Cordova: alfiz, arco a ferro di cavallo con conci a raggiera, pennacchi d'oro
 * e il registro alto di archetti lobati. La velatura `tm-corrupt` (moltiplica)
 * vira l'oro in carminio e il blu in nero finché la sala non è risolta.
 */

const IVORY = "#f1e6cc";
const MARBLE = "#e6d6b4";
const DEEP = "#142f73";
const WALL_BLUE = "#1f418f";
const CEILING = "#102257";

/** Quote orizzontali della parete: soffitto, muqarnas, iscrizione, arcate, zoccolo. */
const CORNICE = 96;
const KUFIC = 140;
const ARCADE = 166;
const DADO = FLOOR - 64;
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

/** Il mihrab: alfiz, arco a ferro di cavallo, colonne. */
const MIHRAB = { left: 350, right: 930, top: 40, band: 28, inner: 200, outer: 258 };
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
  const stars =
    `<pattern id="tm-stars" width="60" height="60" patternUnits="userSpaceOnUse">` +
    `<rect width="60" height="60" fill="${CEILING}"/>` +
    `<g transform="translate(30 30)" fill="none" stroke="${GOLD}" stroke-width="2" opacity="0.7"><rect x="-12" y="-12" width="24" height="24"/><rect x="-12" y="-12" width="24" height="24" transform="rotate(45)"/></g>` +
    `<path d="M0 30 H18 M42 30 H60 M30 0 V18 M30 42 V60" stroke="${GOLD}" stroke-width="1.5" opacity="0.45"/>` +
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
    `<path d="M5 20 V6 M5 20 H15 M15 20 V11 M21 20 V4 M21 20 H34 M30 20 V12 M34 12 h-4" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="square"/>` +
    `</pattern>`;
  const kuficTall =
    `<pattern id="tm-kufic-v" width="26" height="40" patternUnits="userSpaceOnUse">` +
    `<rect width="26" height="40" fill="#183a85"/>` +
    `<path d="M6 5 H20 M6 5 V15 M6 15 H15 M6 21 H22 M6 21 V34 M14 30 V34 M6 34 H14" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="square"/>` +
    `</pattern>`;
  const dadoPanel =
    `<pattern id="tm-dado" x="0" y="${DADO}" width="80" height="64" patternUnits="userSpaceOnUse">` +
    `<rect width="80" height="64" fill="${MARBLE}"/>` +
    `<rect x="5" y="8" width="70" height="48" rx="4" fill="${IVORY}" stroke="${GOLD}" stroke-width="3"/>` +
    `<path d="M40 14 L64 32 L40 50 L16 32 Z" fill="none" stroke="#b89a5a" stroke-width="2"/>` +
    `<circle cx="40" cy="32" r="5" fill="${GOLD}"/>` +
    `</pattern>`;
  return `<defs>${kundal}${stars}${muqarnas}${kufic}${kuficTall}${dadoPanel}</defs>`;
}

/** Maschera delle finestre: muro e velatura non le coprono. */
function windowMask(): string {
  return (
    `<defs><mask id="tm-windows" maskUnits="userSpaceOnUse" x="-1300" y="${TOP}" width="3900" height="${FLOOR + 1600 - TOP}">` +
    `<rect x="-1300" y="${TOP}" width="3900" height="${FLOOR + 1600 - TOP}" fill="#fff"/>` +
    WINDOWS.map((c) => `<path d="${pointed(c, SILL)} Z" fill="#000"/>`).join("") +
    `</mask></defs>`
  );
}

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = ""): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
const hline = (y: number, color = GOLD, width = 4): string =>
  line(`M -1300 ${y} H 2600`, color, width);

/** Soffitto stellato, muqarnas, iscrizione, parete ad arabeschi. */
function walls(): string {
  return (
    `<g mask="url(#tm-windows)">` +
    rect(-1300, TOP, 3900, CORNICE - TOP, "url(#tm-stars)") +
    rect(-1300, CORNICE, 3900, KUFIC - CORNICE, "url(#tm-muqarnas)") +
    rect(-1300, KUFIC, 3900, ARCADE - KUFIC, "url(#tm-kufic)") +
    rect(-1300, ARCADE, 3900, DADO - ARCADE, "url(#tm-kundal)") +
    `</g>` +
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
      // Una lampada appesa nella nicchia.
      line(`M ${cx} ${SPRING - 60} V ${SPRING + 70}`, GOLD, 2) +
      `<path d="M ${cx - 12} ${SPRING + 70} h 24 l -6 20 h -12 Z" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`;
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

/** Pavimento a scacchi di marmo e lapislazzuli, in prospettiva verso il mihrab. */
function floor(): string {
  const VY = 180;
  const K = (FLOOR - VY) * 10;
  const rows: number[] = [];
  for (let z = 10; z > 1.2; z -= 0.55) rows.push(VY + K / z);
  const TILE = 44;
  const xAt = (i: number, y: number): number => 640 + i * TILE * ((y - VY) / (FLOOR - VY));
  let tiles = "";
  for (let j = 0; j < rows.length - 1; j += 1) {
    const [y0, y1] = [rows[j], rows[j + 1]];
    const reach = Math.ceil(1500 / (TILE * ((y0 - VY) / (FLOOR - VY))));
    for (let i = -reach; i < reach; i += 1) {
      const points = [
        [xAt(i, y0), y0],
        [xAt(i + 1, y0), y0],
        [xAt(i + 1, y1), y1],
        [xAt(i, y1), y1],
      ]
        .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
        .join(" ");
      const fill = (i + j) % 2 === 0 ? IVORY : (i + j) % 4 === 1 ? LAPIS : TURQUOISE;
      tiles += `<polygon points="${points}" fill="${fill}" stroke="#b8923e" stroke-width="2"/>`;
    }
  }
  // Un tappeto davanti al mihrab, rosso scuro con bordo d'oro.
  const carpet = `<polygon points="${xAt(-3, FLOOR + 6)},${FLOOR + 6} ${xAt(3, FLOOR + 6)},${FLOOR + 6} ${xAt(3.6, rows[4])},${rows[4]} ${xAt(-3.6, rows[4])},${rows[4]}" fill="#9c2a2a" stroke="${GOLD}" stroke-width="5"/>`;
  return `<g>${rect(-1300, FLOOR, 3900, 2000, IVORY)}${tiles}${carpet}</g>`;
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

/** Il mihrab della Mezquita di Cordova, che incornicia la clessidra. */
function mihrab(): string {
  const { left, right, top, band: B, inner, outer } = MIHRAB;
  const width = right - left;
  // Registro alto: sette archetti lobati con un albero d'oro.
  const lobes = Array.from({ length: 7 }, (_, k) => {
    const w = (width - 16) / 7;
    const x = left + 8 + k * w + w / 2;
    const half = w / 2 - 6;
    return (
      `<path d="M ${x - half} ${top - 4} V ${top - 70} a ${half / 2} ${half / 2} 0 0 1 ${half} -6 a ${half / 2} ${half / 2} 0 0 1 ${half} 6 V ${top - 4} Z" fill="${LAPIS}" stroke="${INK}" stroke-width="3"/>` +
      line(`M ${x} ${top - 10} V ${top - 66}`, GOLD, 3) +
      [-50, -36, -22]
        .map(
          (dy) =>
            `<ellipse cx="${x - 7}" cy="${top + dy}" rx="7" ry="3.5" fill="${GOLD}"/><ellipse cx="${x + 7}" cy="${top + dy}" rx="7" ry="3.5" fill="${GOLD}"/>`,
        )
        .join("")
    );
  }).join("");
  const register =
    rect(left, top - 90, width, 90, IVORY, ` stroke="${INK}" stroke-width="4"`) + lobes;
  // Alfiz: fondo di marmo, fascia d'iscrizione, pennacchi d'oro con rosoni.
  const alfiz =
    rect(left, top, width, FLOOR - top, MARBLE, ` stroke="${INK}" stroke-width="6"`) +
    band(left, top, width, B) +
    band(left, top, B, FLOOR - top) +
    band(right - B, top, B, FLOOR - top) +
    rect(
      left + B + 8,
      top + B + 8,
      width - 2 * B - 16,
      ARCH.cy - top - B - 8,
      "#d9a441",
      ` stroke="${INK}" stroke-width="3"`,
    ) +
    [left + B + 52, right - B - 52]
      .map(
        (x) =>
          `<circle cx="${x}" cy="${top + B + 52}" r="30" fill="${LAPIS}" stroke="${INK}" stroke-width="3"/>` +
          rosette(x, top + B + 52, 30, GOLD),
      )
      .join("");
  // La nicchia: blu profondo, con la grande ruota del Meccanismo del Tempo.
  const a = (deg: number): string => at2(inner, deg);
  const niche =
    `<path d="M ${a(165).split(" ")[0]} ${FLOOR} L ${a(165)} A ${inner} ${inner} 0 1 1 ${a(15)} L ${a(15).split(" ")[0]} ${FLOOR} Z" fill="${DEEP}" stroke="${INK}" stroke-width="5"/>` +
    image(glow, ARCH.cx - 220, ARCH.cy - 240, 440) +
    wheel(gearBrass, ARCH.cx, ARCH.cy - 10, 330, "tm-cw") +
    wheel(gearCopper, ARCH.cx - 150, FLOOR - 70, 120, "tm-ccw") +
    wheel(gearCopper, ARCH.cx + 150, FLOOR - 70, 120, "tm-ccw");
  // Conci a raggiera: oro, lapislazzuli, turchese, terracotta.
  const colors = ["#e2b54a", LAPIS, "#e2b54a", TURQUOISE, "#e2b54a", "#b8452f"];
  const wedges = Array.from({ length: 21 }, (_, k) => {
    const a0 = 165 + k * 10;
    const a1 = a0 + 10;
    const d = `M ${at2(outer, a0)} A ${outer} ${outer} 0 0 1 ${at2(outer, a1)} L ${at2(inner, a1)} A ${inner} ${inner} 0 0 0 ${at2(inner, a0)} Z`;
    const mid = at2((inner + outer) / 2, a0 + 5).split(" ");
    return (
      `<path d="${d}" fill="${colors[k % colors.length]}" stroke="${INK}" stroke-width="3"/>` +
      `<circle cx="${mid[0]}" cy="${mid[1]}" r="5" fill="${IVORY}" stroke="${INK}" stroke-width="1.5"/>`
    );
  }).join("");
  const moulding =
    `<path d="M ${at2(outer + 8, 165)} A ${outer + 8} ${outer + 8} 0 1 1 ${at2(outer + 8, 15)}" fill="none" stroke="${INK}" stroke-width="12"/>` +
    `<path d="M ${at2(outer + 8, 165)} A ${outer + 8} ${outer + 8} 0 1 1 ${at2(outer + 8, 15)}" fill="none" stroke="${IVORY}" stroke-width="7"/>`;
  const imposts = [165, 15]
    .map((deg) => {
      const x = Number(at2((inner + outer) / 2, deg).split(" ")[0]);
      const y = Number(at2((inner + outer) / 2, deg).split(" ")[1]);
      return pillar(x, y + 10, FLOOR, 24, "#2e5249");
    })
    .join("");
  return register + alfiz + niche + moulding + wedges + imposts;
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

/** Fase 4: lampade accese nelle nicchie e stelle sopra le finestre. */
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
 * Il viraggio infernale: una velatura cremisi in moltiplica, più un velo nero.
 * Sull'oro dà carminio, sul blu quasi nero, sull'avorio rosso. Si dirada poco
 * di fase in fase e sparisce solo a sala risolta (`time.css`).
 */
function corruption(): string {
  return group(
    "tm-corrupt",
    `<g mask="url(#tm-windows)">` +
      rect(-1300, TOP, 3900, FLOOR + 1600 - TOP, "#a3121f", ' style="mix-blend-mode:multiply"') +
      rect(-1300, TOP, 3900, FLOOR + 1600 - TOP, "#0c0306", ' opacity="0.48"') +
      `</g>`,
  );
}

/**
 * Fenditure che bruciano lungo i giunti dell'architettura: i bordi dell'alfiz,
 * i giunti dei conci, l'intradosso, le cornici delle campate, le fughe del
 * pavimento. Rosse, poi ambra (fase 2), poi spente (fase 4).
 */
function cracks(): string {
  const { left, right, top, band: B, inner, outer } = MIHRAB;
  const joint = (deg: number): string => `M ${at2(inner - 4, deg)} L ${at2(outer + 12, deg)}`;
  const arc = (r: number, a0: number, a1: number): string =>
    `M ${at2(r, a0)} A ${r} ${r} 0 0 1 ${at2(r, a1)}`;
  const frame = (cx: number): string =>
    `M ${cx - 64} ${DADO} V ${ARCADE + 18} H ${cx + 10} M ${cx + 64} ${ARCADE + 60} V ${DADO - 40}`;
  const paths = [
    // Alfiz: i due bordi interni della fascia e un tratto in alto.
    `M ${left + B} ${FLOOR} V ${top + B} H ${left + 190}`,
    `M ${right - B} ${FLOOR - 30} V ${top + B} H ${right - 150}`,
    // Giunti dei conci e un tratto d'intradosso.
    joint(185),
    joint(225),
    joint(255),
    joint(295),
    joint(335),
    joint(5),
    arc(inner - 2, 195, 245),
    arc(outer + 8, 300, 350),
    // Le campate accanto al mihrab e la linea dell'iscrizione.
    frame(250),
    frame(1030),
    frame(90),
    `M -200 ${ARCADE} H ${left}`,
    `M ${right} ${ARCADE} H 1500`,
    `M -200 ${CORNICE} H 260`,
    `M 1020 ${CORNICE} H 1500`,
    // Le fughe del pavimento, dal mihrab verso chi guarda.
    `M 220 ${FLOOR + 2} H 1060`,
    `M 570 ${FLOOR} L 430 ${FLOOR + 140}`,
    `M 710 ${FLOOR} L 850 ${FLOOR + 140}`,
  ];
  const draw = (color: string, hot: string): string =>
    paths
      .map((d) => line(d, color, 26, ' opacity="0.3"') + line(d, color, 9) + line(d, hot, 2.5))
      .join("");
  return group(
    "tm-until-4",
    group("tm-until-2", draw(CRIMSON, "#ffd2a0")) + group("tm-from-2", draw(AMBER, "#fff3c4")),
  );
}

/** La vena di lapislazzuli che corre nelle fughe del pavimento (fase 1). */
function vein(): string {
  const d = `M -1300 ${FLOOR + 30} H 2600`;
  return group(
    "tm-from-1 tm-vein",
    line(d, "#7fb2ff", 18, ' opacity="0.35"') + line(d, LAPIS, 7) + line(d, "#cfe2ff", 2),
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

/** Lo zoccolo con le maioliche non passa davanti al mihrab. */
function noMihrabMask(): string {
  return (
    `<defs><mask id="tm-no-mihrab" maskUnits="userSpaceOnUse" x="-1300" y="${DADO - 10}" width="3900" height="100">` +
    rect(-1300, DADO - 10, 3900, 100, "#fff") +
    rect(MIHRAB.left, DADO - 10, MIHRAB.right - MIHRAB.left, 100, "#000") +
    `</mask></defs>`
  );
}

function background(): string {
  return (
    patterns() +
    windowMask() +
    noMihrabMask() +
    skies() +
    walls() +
    arcade() +
    floor() +
    zellige() +
    mihrab() +
    archDecor() +
    vines() +
    lectern(1170) +
    corruption() +
    cracks() +
    vein() +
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
const CLOCK = 320;
const PLINTH = 28;

/** Origine al centro del basamento, sul pavimento. */
function hourglass(): string {
  const W = (CLOCK * 930) / 1430;
  const middle = -PLINTH - CLOCK / 2;
  const [glass = "", top = "", bottom = "", baseBottom = "", baseTop = "", shine = ""] =
    SANDCLOCK_PARTS;
  const asClass = (part: string, className: string): string =>
    part.replace(/^<(\w+)/, `<$1 class="${className}"`);
  // Il collo sta a x = 1455 e y tra 1500 e 1770 nelle coordinate dell'SVG.
  const grains = [1, 2, 3]
    .map(
      (i) =>
        `<g class="tm-grain${i > 1 ? ` t${i}` : ""}"><circle cx="1456" cy="1500" r="15" class="tm-sand" stroke="${INK}" stroke-width="7"/></g>`,
    )
    .join("");
  // Fumo cremisi dentro il vetro, che si dirada alla fase 3.
  const smoke =
    `<g class="tm-until-3"><ellipse cx="1455" cy="1080" rx="380" ry="260" fill="#2a0509" opacity="0.6"/>` +
    `<ellipse cx="1455" cy="1760" rx="380" ry="260" fill="#2a0509" opacity="0.6"/></g>`;
  const clock =
    `<svg x="${-W / 2}" y="${-PLINTH - CLOCK}" width="${W}" height="${CLOCK}" viewBox="990 700 930 1430" overflow="visible" style="--tm-fall:260px">` +
    glass +
    asClass(top, "tm-sand tm-sand-top") +
    asClass(bottom, "tm-sand tm-sand-bottom") +
    grains +
    smoke +
    baseBottom +
    baseTop +
    shine +
    `</svg>`;
  const aura =
    `<defs><radialGradient id="tm-aura-red"><stop offset="0" stop-color="#ff2a1f" stop-opacity="0.75"/><stop offset="1" stop-color="#ff2a1f" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="tm-aura-gold"><stop offset="0" stop-color="#fff4c2" stop-opacity="0.95"/><stop offset="0.5" stop-color="#ffd35c" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd35c" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="tm-wave"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="0.6" stop-color="#ffe680" stop-opacity="0.7"/><stop offset="0.85" stop-color="#7fb2ff" stop-opacity="0.9"/><stop offset="1" stop-color="#2456b8" stop-opacity="0"/></radialGradient></defs>`;
  return (
    aura +
    at(0, middle, `<circle r="230" fill="url(#tm-aura-red)" class="tm-hg-red"/>`) +
    group(
      "when-on",
      at(0, middle, `<circle r="260" fill="url(#tm-aura-gold)" class="tm-hg-gold"/>`),
    ) +
    shadow(0, 2, 150) +
    `<rect x="-150" y="${-PLINTH}" width="300" height="${PLINTH}" rx="8" fill="#5a3a22" stroke="${INK}" stroke-width="5"/>` +
    `<rect x="-160" y="${-PLINTH - 10}" width="320" height="16" rx="8" fill="#d9a441" stroke="${INK}" stroke-width="5"/>` +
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
    landscape: { focus: { x: 150, y: 50, width: 980, height: 610 }, places: PLACES },
    portrait: { focus: { x: 352, y: 60, width: 576, height: 600 }, places: PLACES },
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
