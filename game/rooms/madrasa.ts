/**
 * La Madrasa delle Geometrie (stanza segreta, pieno giorno, tema "fiaba solare").
 *
 * Il cortile aperto di una madrasa dell'Asia centrale (Shah-i-Zinda, Bukhara):
 * mattoni cotti ocra e terracotta, maioliche turchesi e verde acqua, avorio,
 * oro solo a tocchi. Sotto il cielo comune `sky("mattina")`: un muro basso con
 * la fascia a girih, due minareti bassi ai lati e al centro il pishtaq, con
 * l'arco acuto e i muqarnas, che incornicia la cupola. Tutto è visto di fronte.
 * I quattro meccanismi (spento = fermo, acceso = in moto):
 *
 * - `mosaic`: il pannello di tessere con la stella; spento ha tre buchi e le
 *   tessere mancanti stanno a terra; acceso le tessere tornano al loro posto e
 *   una retta dal centro mostra la pendenza (tan x);
 * - `starwheel`: l'astrolabio da parete in una nicchia; spento disco e indice
 *   sono fermi storti; acceso il disco a stelle gira e l'indice segna un
 *   angolo che resta sotto i 90 gradi (arctan x);
 * - `portals`: due portali ad arco acuto speculari; spenti sono bui; accesi
 *   si illuminano insieme (arcsin x + arccos x);
 * - `harmonic` (l'uscita): la cupola costolonata turchese su tamburo, al
 *   centro; spenta è opaca e muta; accesa gli spicchi si accendono uno dopo
 *   l'altro, i campanelli oscillano e onde sonore si allargano.
 *
 * A stanza completata una grande stella a otto punte, sospesa al centro,
 * ruota piano e il pavimento si
 * copre di mosaici girih a ondate dal centro verso i bordi. Niente scintille.
 *
 * Peso: quasi tutto è costruito in codice da pochi moduli (reticolo, tessera,
 * rosone, portale); gli unici file sono la calotta, il campanello,
 * l'astrolabio e il pannello girih del pavimento (CC BY-SA, vedi `CREDITS.md`).
 */
import "./madrasa.css";
import type { SceneDefinition } from "../scene";
import { sky } from "./sky";
import alidada from "../assets/madrasa/astrolabio-alidada.svg";
import madre from "../assets/madrasa/astrolabio-madre.svg";
import rete from "../assets/madrasa/astrolabio-rete.svg";
import calottaUrl from "../assets/madrasa/calotta.svg";
import calottaRaw from "../assets/madrasa/calotta.svg?raw";
import campanello from "../assets/madrasa/campanello.svg";
import girihRaw from "../assets/madrasa/girih-pannello.svg?raw";
import dado from "../assets/tower/arch/dado.png";
import wall from "../assets/tower/arch/wall.png";

const FLOOR = 522;
const INK = "#3a2418";
const TURQ = "#2fa3a0";
const AQUA = "#4cc3b8";
const MINT = "#7fd0b5";
const IVORY = "#f3ead8";
const OCHRE = "#c99456";
const TERRA = "#b8693e";
const SHADE = "#8a5634";
const DEEP = "#5a3a28";
const GOLD = "#e0b04a";
const BRASS = "#c9953f";

const image = (href: string, x: number, y: number, w: number, h = w): string =>
  `<image href="${href}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none"/>`;
const group = (cls: string, content: string, style = ""): string =>
  `<g class="${cls}"${style ? ` style="${style}"` : ""}>${content}</g>`;
const at = (x: number, y: number, content: string, extra = ""): string =>
  `<g transform="translate(${x} ${y})${extra}">${content}</g>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 3, sw = 4): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const path = (d: string, fill: string, w = 4): string =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ell = (cx: number, cy: number, rx: number, ry: number, fill: string, w = 4): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const shadow = (x: number, y: number, rx: number, ry: number, o = 0.26): string =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}" opacity="${o}"/>`;

/** Arco acuto (a sesto acuto): due archi di cerchio che si incontrano in chiave. */
function pointed(cx: number, half: number, spring: number, apex: number, bottom: number): string {
  const R = 1.25 * Math.hypot(half, spring - apex);
  return (
    `M ${cx - half} ${bottom} V ${spring} A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${cx} ${apex} ` +
    `A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${cx + half} ${spring} V ${bottom} Z`
  );
}

/* --- Moduli ripetuti ------------------------------------------------------ */

/** Punti di una stella a `n` punte, raggio esterno `R` e interno `r`. */
function starPoints(n: number, R: number, r: number, rot = 0): string {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = ((rot + (i * 180) / n - 90) * Math.PI) / 180;
    const rad = i % 2 ? r : R;
    return `${(rad * Math.cos(a)).toFixed(1)},${(rad * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}
const poly = (points: string, fill: string, w = 3): string =>
  `<polygon points="${points}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;

/**
 * Reticolo girih: un modulo 40 × 40 (stella a otto punte con i raccordi)
 * ripetuto come pattern; `id` e `color` ne fanno le varianti.
 */
const lattice = (id: string, color: string, w = 2.5): string =>
  `<defs><pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse">` +
  `<path d="M20 3 L24.5 12 L33.5 7.5 L29 16.5 L37 20 L29 23.5 L33.5 32.5 L24.5 28 L20 37 L15.5 28 L6.5 32.5 L11 23.5 L3 20 L11 16.5 L6.5 7.5 L15.5 12 Z M0 0 L11 16.5 M40 0 L29 16.5 M0 40 L11 23.5 M40 40 L29 23.5" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>` +
  `</pattern></defs>`;

/** La tessera del mosaico (100 × 100): stella a otto punte su fondo verde acqua. */
/** Tavolozza della tessera del pannello: turchese e verde acqua. */
const TILE_PALETTES = [{ bg: MINT, a: TURQ, b: AQUA, corner: TERRA }];

function tileShapes(pal = TILE_PALETTES[0]): string {
  const {
    bg,
    a: colA,
    b: colB,
    corner: colC,
  } = pal ?? { bg: MINT, a: TURQ, b: AQUA, corner: TERRA };
  const sq = (rad: number, off: number): string =>
    Array.from({ length: 4 }, (_, i) => {
      const a = ((off + i * 90) * Math.PI) / 180;
      return `${(50 + rad * Math.cos(a)).toFixed(1)},${(50 + rad * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
  const corner = (d: string): string => `<path d="${d}" fill="${colC}"/>`;
  return (
    `<rect width="100" height="100" fill="${bg}"/>` +
    corner("M0 0 H22 L0 22 Z") +
    corner("M100 0 H78 L100 22 Z") +
    corner("M0 100 H22 L0 78 Z") +
    corner("M100 100 H78 L100 78 Z") +
    `<polygon points="${sq(47, 45)}" fill="${colA}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<polygon points="${sq(47, 0)}" fill="${colB}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<g transform="translate(50 50)">${poly(starPoints(8, 25, 15), IVORY, 2.5)}${poly(starPoints(8, 13, 7, 22.5), GOLD, 2)}</g>` +
    `<rect x="1.5" y="1.5" width="97" height="97" fill="none" stroke="${INK}" stroke-width="3"/>`
  );
}

/** Rosone a sedici punte: spicchi alterni, stella turchese, stella terracotta e oro al centro. */
function rosette(R: number, mark = true): string {
  const r = R * 0.74;
  const wedges = Array.from({ length: 16 }, (_, i) => {
    const a0 = ((i * 22.5 - 90) * Math.PI) / 180;
    const a1 = (((i + 1) * 22.5 - 90) * Math.PI) / 180;
    return `<path d="M0 0 L${(r * Math.cos(a0)).toFixed(1)} ${(r * Math.sin(a0)).toFixed(1)} L${(r * Math.cos(a1)).toFixed(1)} ${(r * Math.sin(a1)).toFixed(1)} Z" fill="${i % 2 ? MINT : IVORY}" stroke="${INK}" stroke-width="1.5"/>`;
  }).join("");
  return (
    poly(starPoints(16, R, r), TURQ, 3) +
    wedges +
    poly(starPoints(8, R * 0.62, R * 0.36), AQUA, 2.5) +
    poly(starPoints(8, R * 0.4, R * 0.24, 22.5), TERRA, 2.5) +
    `<circle r="${R * 0.12}" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>` +
    (mark
      ? `<circle cy="${-R * 0.55}" r="${R * 0.08}" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>`
      : "")
  );
}

/** Portale ad arco acuto (base a y = 0, centro a x = 0): reticolo avorio su un fondo. */
function portalShape(field: string, w: number, h: number, id: string): string {
  const d = pointed(0, w / 2, -h * 0.62, -h, 0);
  const inner = pointed(0, w * 0.19, -h * 0.36, -h * 0.6, -h * 0.05);
  return (
    lattice(id, IVORY, 2.2) +
    `<path d="${d}" fill="${field}"/>` +
    `<path d="${d}" fill="url(#${id})"/>` +
    `<path d="${inner}" fill="${DEEP}" stroke="${IVORY}" stroke-width="6"/>` +
    `<path d="${inner}" fill="none" stroke="${INK}" stroke-width="2.5"/>` +
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="20" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${IVORY}" stroke-width="12" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${TURQ}" stroke-width="3" stroke-dasharray="4 6" stroke-linecap="round"/>`
  );
}

const dataIcon = (viewBox: string, inner: string): string =>
  `<img src="data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${inner}</svg>`,
  )}" alt="" />`;

/* --- Sala ---------------------------------------------------------------- */

const WALL_TOP = 190;
const PISHTAQ = {
  cx: 640,
  half: 188,
  spring: 210,
  apex: -30,
  bottom: FLOOR - 64,
  outer: 300,
  top: -140,
};

/** Punti dell'intradosso dell'arco acuto: posizione e direzione verso l'interno. */
function archPoints(n: number): { x: number; y: number; dx: number; dy: number }[] {
  const { cx, half, spring, apex } = PISHTAQ;
  const R = 1.25 * Math.hypot(half, spring - apex);
  // Arco sinistro, in coordinate relative alla chiave: da (-half, spring) a (0, apex).
  const px = -half;
  const py = spring;
  const c = Math.hypot(-px, apex - py);
  const h = Math.sqrt(R * R - (c / 2) ** 2);
  const ccx = px / 2 + (-(apex - py) / c) * h;
  const ccy = (py + apex) / 2 + (-px / c) * h;
  const a0 = Math.atan2(py - ccy, px - ccx);
  let da = Math.atan2(apex - ccy, -ccx) - a0;
  while (da > Math.PI) da -= 2 * Math.PI;
  while (da < -Math.PI) da += 2 * Math.PI;
  const out: { x: number; y: number; dx: number; dy: number }[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i += 1) {
      const a = a0 + (da * (i + 0.5)) / n;
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      // Il sinistro sta a sinistra della chiave, il destro è il suo specchio.
      out.push({ x: cx - side * (ccx + R * ux), y: ccy + R * uy, dx: side * ux, dy: -uy });
    }
  }
  return out;
}

/** Muqarnas dell'arco: due file di cellette ad arco acuto appese all'intradosso, turchesi e avorio. */
function archMuqarnas(): string {
  const row = (n: number, len: number, wid: number, off: number, a: string, b: string): string =>
    archPoints(n)
      .map((p, i) => {
        const ang = (Math.atan2(p.dy, p.dx) * 180) / Math.PI - 90;
        const d = `M ${-wid} 0 L ${wid} 0 L ${wid} ${len * 0.45} Q ${wid * 0.8} ${len * 0.85} 0 ${len} Q ${-wid * 0.8} ${len * 0.85} ${-wid} ${len * 0.45} Z`;
        return at(
          p.x + p.dx * off,
          p.y + p.dy * off,
          path(d, i % 2 ? a : b, 2.5),
          ` rotate(${ang.toFixed(1)})`,
        );
      })
      .join("");
  return row(12, 24, 13, 15, TURQ, IVORY) + row(12, 24, 13, -2, IVORY, TURQ);
}

function pishtaq(): string {
  const { cx, half, spring, apex, bottom, outer, top } = PISHTAQ;
  const opening = pointed(cx, half, spring, apex, bottom);
  const outerRect = `M ${cx - outer} ${top} H ${cx + outer} V ${FLOOR} H ${cx - outer} Z`;
  const shape = `${outerRect} ${opening}`;
  return (
    `<defs><clipPath id="md-pish"><path d="${shape}" clip-rule="evenodd"/></clipPath></defs>` +
    `<path d="${shape}" fill="url(#md-brick)" fill-rule="evenodd"/>` +
    // Pennacchi: pannelli di maiolica avorio con il girih turchese.
    `<g clip-path="url(#md-pish)"><rect x="${cx - outer}" y="${top}" width="${outer * 2}" height="${spring - top + 6}" fill="${IVORY}" opacity="0.94"/>` +
    `<rect x="${cx - outer}" y="${top}" width="${outer * 2}" height="${spring - top + 6}" fill="url(#md-girih)"/></g>` +
    `<rect x="${cx - outer}" y="${top}" width="${outer - half}" height="${FLOOR - top}" fill="url(#md-side)"/>` +
    `<rect x="${cx + half}" y="${top}" width="${outer - half}" height="${FLOOR - top}" fill="url(#md-side)"/>` +
    `<path d="${outerRect}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` +
    `<rect x="${cx - outer + 10}" y="${top + 10}" width="${outer * 2 - 20}" height="${FLOOR - top - 10}" fill="none" stroke="${TURQ}" stroke-width="8"/>` +
    `<path d="${opening}" fill="none" stroke="${INK}" stroke-width="26" stroke-linejoin="round"/>` +
    `<path d="${opening}" fill="none" stroke="${TURQ}" stroke-width="18" stroke-linejoin="round"/>` +
    `<path d="${opening}" fill="none" stroke="${IVORY}" stroke-width="3" stroke-dasharray="3 11" stroke-linecap="round"/>` +
    archMuqarnas()
  );
}

/** Minareto basso tipo Chor Minor: fusto di mattoni, fascia di maiolica, cupoletta turchese. */
function minaret(cx: number): string {
  const top = 24;
  const bottom = FLOOR - 64;
  const w = 38;
  const cupola = (w + 10) * 2;
  return (
    rect(cx - w - 12, bottom - 12, (w + 12) * 2, 18, OCHRE, 3, 4) +
    `<rect x="${cx - w}" y="${top}" width="${w * 2}" height="${bottom - top}" fill="url(#md-brick)" stroke="${INK}" stroke-width="5"/>` +
    `<rect x="${cx - w}" y="250" width="${w * 2}" height="50" fill="${IVORY}" stroke="${INK}" stroke-width="4"/>` +
    `<rect x="${cx - w}" y="256" width="${w * 2}" height="38" fill="url(#md-girih)"/>` +
    `<rect x="${cx - w}" y="${top + 40}" width="${w * 2}" height="18" fill="${TURQ}" stroke="${INK}" stroke-width="4"/>` +
    `<rect x="${cx - w}" y="${top}" width="${w * 2}" height="${bottom - top}" fill="url(#md-side)"/>` +
    rect(cx - w - 10, top - 4, (w + 10) * 2, 16, IVORY, 3, 4) +
    image(
      calottaUrl,
      cx - cupola / 2,
      top - 4 - (cupola * 1552.8) / 2626 + 3,
      cupola,
      (cupola * 1552.8) / 2626,
    ) +
    `<line x1="${cx}" y1="${top - 4 - (cupola * 1552.8) / 2626}" x2="${cx}" y2="${top - 4 - (cupola * 1552.8) / 2626 - 16}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` +
    `<line x1="${cx}" y1="${top - 4 - (cupola * 1552.8) / 2626}" x2="${cx}" y2="${top - 4 - (cupola * 1552.8) / 2626 - 16}" stroke="${GOLD}" stroke-width="2.5" stroke-linecap="round"/>`
  );
}

/** Pavimento a maioliche avorio e verde acqua, in prospettiva (punto di fuga al centro). */
const VANISH = 250;
const ROWS = [1, 0.86, 0.74, 0.64, 0.55, 0.48, 0.42, 0.36, 0.31, 0.27];
const rowY = (k: number): number => VANISH + (FLOOR - VANISH) / (ROWS[k] ?? 0.27);

function floor(): string {
  const cx = 640;
  const tiles: string[] = [];
  for (let k = 0; k < ROWS.length - 1; k += 1) {
    const s0 = 1 / (ROWS[k] ?? 1);
    const s1 = 1 / (ROWS[k + 1] ?? 1);
    const y0 = rowY(k);
    const y1 = rowY(k + 1);
    for (let i = -22; i <= 22; i += 1) {
      const x = i * 100;
      const pts = [
        [cx + x * s0, y0],
        [cx + (x + 100) * s0, y0],
        [cx + (x + 100) * s1, y1],
        [cx + x * s1, y1],
      ]
        .map(([px, py]) => `${(px ?? 0).toFixed(1)},${(py ?? 0).toFixed(1)}`)
        .join(" ");
      tiles.push(
        `<polygon points="${pts}" fill="${(i + k) % 2 ? IVORY : MINT}" stroke="${SHADE}" stroke-width="2"/>`,
      );
    }
  }
  const last = rowY(ROWS.length - 1);
  return (
    `<rect x="-1300" y="${FLOOR}" width="3900" height="${last - FLOOR + 400}" fill="${MINT}"/>` +
    tiles.join("") +
    `<defs><linearGradient id="md-floor-shade" gradientUnits="userSpaceOnUse" x1="0" y1="${FLOOR}" x2="0" y2="${FLOOR + 200}"><stop offset="0" stop-color="#2a140c" stop-opacity="0.32"/><stop offset="1" stop-color="#2a140c" stop-opacity="0"/></linearGradient></defs>` +
    `<rect x="-1300" y="${FLOOR}" width="3900" height="200" fill="url(#md-floor-shade)"/>` +
    `<rect x="-1300" y="${FLOOR - 6}" width="3900" height="12" fill="${OCHRE}" stroke="${INK}" stroke-width="4"/>`
  );
}

/* --- Il mosaico del pavimento (a sala completata) ------------------------- */

type Pt = [number, number];
/** Tessere del pannello girih (Cronholm144, CC BY-SA), in un rettangolo 1200 × 1000. */
const GIRIH: { c: string; pts: Pt[] }[] = [...girihRaw.matchAll(/class="(c\d)" d="([^"]+)"/g)].map(
  (m) => ({
    c: m[1] ?? "c0",
    pts: [...(m[2] ?? "").matchAll(/(-?\d+) (-?\d+)/g)].map((q) => [Number(q[1]), Number(q[2])]),
  }),
);
const PANEL = { w: 1200, h: 1000, k: 0.36 };

/** Scala orizzontale `s` della riga di profondità `z` (le righe del pavimento, interpolate). */
function rowScale(z: number): number {
  const i = Math.max(0, Math.min(Math.floor(z), ROWS.length - 2));
  const a = 1 / (ROWS[i] ?? 1);
  const b = 1 / (ROWS[i + 1] ?? 1);
  return a + (b - a) * (z - i);
}
const project = (x: number, z: number): string => {
  const s = rowScale(z);
  return `${(640 + x * s).toFixed(1)},${(VANISH + (FLOOR - VANISH) * s).toFixed(1)}`;
};

/** Ritaglio di un poligono contro il rettangolo del pannello (Sutherland-Hodgman). */
function clipToPanel(pts: Pt[]): Pt[] {
  const edges: { inside: (p: Pt) => boolean; cut: (a: Pt, b: Pt) => Pt }[] = [
    {
      inside: (p) => p[0] >= 0,
      cut: (a, b) => [0, a[1] + ((b[1] - a[1]) * (0 - a[0])) / (b[0] - a[0])],
    },
    {
      inside: (p) => p[0] <= PANEL.w,
      cut: (a, b) => [PANEL.w, a[1] + ((b[1] - a[1]) * (PANEL.w - a[0])) / (b[0] - a[0])],
    },
    {
      inside: (p) => p[1] >= 0,
      cut: (a, b) => [a[0] + ((b[0] - a[0]) * (0 - a[1])) / (b[1] - a[1]), 0],
    },
    {
      inside: (p) => p[1] <= PANEL.h,
      cut: (a, b) => [a[0] + ((b[0] - a[0]) * (PANEL.h - a[1])) / (b[1] - a[1]), PANEL.h],
    },
  ];
  let out = pts;
  for (const e of edges) {
    const input = out;
    out = [];
    input.forEach((cur, i) => {
      const prev = input[(i + input.length - 1) % input.length] ?? cur;
      if (e.inside(cur)) {
        if (!e.inside(prev)) out.push(e.cut(prev, cur));
        out.push(cur);
      } else if (e.inside(prev)) out.push(e.cut(prev, cur));
    });
  }
  return out;
}

/**
 * Il mosaico del pavimento: pannelli girih in fila e in colonna, da bordo a
 * bordo (x da -1300 a 2600), messi in prospettiva con le stesse righe del
 * pavimento; le tessere compaiono a ondate dal centro verso i bordi (ritardo
 * `--d` dalla distanza dal centro). Oltre l'ultima riga, una fascia piena.
 */
function floorMosaic(): string {
  const depth = (PANEL.h * PANEL.k) / 100;
  const pw = PANEL.w * PANEL.k;
  const out: string[] = [];
  const frames: string[] = [];
  for (const row of [0, 1, 2]) {
    for (let col = -6; col <= 6; col += 1) {
      const x0 = col * pw - pw / 2;
      const z0 = row * depth;
      const X = (px: number): number => x0 + px * PANEL.k;
      const Z = (py: number): number => z0 + (py * PANEL.k) / 100;
      const corners = [
        [0, 0],
        [PANEL.w, 0],
        [PANEL.w, PANEL.h],
        [0, PANEL.h],
      ] as Pt[];
      const outline = corners.map(([px, py]) => project(X(px), Z(py))).join(" ");
      const sxMid = 640 + X(PANEL.w / 2) * rowScale(Z(PANEL.h / 2));
      if (sxMid < -1700 || sxMid > 3000) continue;
      out.push(`<polygon points="${outline}" fill="${IVORY}"/>`);
      frames.push(
        `<polygon points="${outline}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
      );
      for (const tile of GIRIH) {
        const pts = clipToPanel(tile.pts);
        if (pts.length < 3) continue;
        const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
        const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
        const dz = (Z(cy) - 2.5) * 100;
        out.push(
          `<polygon class="md-ftile ${tile.c}" style="--d:${((Math.hypot(X(cx), dz) / 1500) * 3.6).toFixed(2)}s" points="${pts.map(([px, py]) => project(X(px), Z(py))).join(" ")}"/>`,
        );
      }
    }
  }
  const last = rowY(ROWS.length - 1);
  out.push(`<rect x="-1300" y="${last.toFixed(1)}" width="3900" height="1800" fill="${MINT}"/>`);
  return group("when-on", out.join("") + frames.join(""));
}

/** Stella a otto punte: due quadrati ruotati di 45 gradi, in turchese, avorio e oro. */
function star(r: number): string {
  const poly4 = (rad: number, off: number): string =>
    Array.from({ length: 4 }, (_, i) => {
      const a = ((off + i * 90) * Math.PI) / 180;
      return `${(rad * Math.cos(a)).toFixed(1)},${(rad * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
  return (
    poly(poly4(r, 0), TURQ, 3.5) +
    poly(poly4(r, 45), AQUA, 3.5) +
    poly(poly4(r * 0.66, 22.5), IVORY, 3) +
    poly(poly4(r * 0.38, 0), GOLD, 2.5) +
    poly(poly4(r * 0.38, 45), GOLD, 2.5) +
    `<circle r="${r * 0.12}" fill="${TURQ}" stroke="${INK}" stroke-width="2"/>`
  );
}

const STAR_Y = 70;

/** A stanza completata: la stella sospesa che ruota e il mosaico del pavimento. */
function completion(): string {
  const chain = [-14, 0, 14]
    .map(
      (dx) =>
        `<line x1="${PISHTAQ.cx + dx * 0.2}" y1="${PISHTAQ.apex + 20}" x2="${PISHTAQ.cx + dx}" y2="${STAR_Y - 22}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
        `<line x1="${PISHTAQ.cx + dx * 0.2}" y1="${PISHTAQ.apex + 20}" x2="${PISHTAQ.cx + dx}" y2="${STAR_Y - 22}" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/>`,
    )
    .join("");
  return (
    floorMosaic() +
    group(
      "when-on sky-fade",
      chain +
        at(PISHTAQ.cx, STAR_Y, `<g class="md-center md-turn" style="--t:30s">${star(26)}</g>`),
    )
  );
}

function background(): string {
  return [
    sky("mattina"),
    `<defs><pattern id="md-brick" x="0" y="0" width="240" height="336" patternUnits="userSpaceOnUse">${image(wall, 0, 0, 240.5, 336.5)}</pattern>` +
      `<pattern id="md-dado" x="0" y="${FLOOR - 64}" width="178" height="64" patternUnits="userSpaceOnUse">${image(dado, 0, 0, 178.5, 64.5)}</pattern></defs>`,
    lattice("md-girih", TURQ, 2.5),
    `<defs><linearGradient id="md-side"><stop offset="0" stop-color="#fff4d8" stop-opacity="0.16"/><stop offset="0.45" stop-color="${INK}" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity="0.36"/></linearGradient></defs>`,
    // Muro basso del cortile, con il coronamento e la fascia a girih.
    `<rect x="-1300" y="${WALL_TOP}" width="3900" height="${FLOOR - WALL_TOP}" fill="url(#md-brick)"/>`,
    `<rect x="-1300" y="${WALL_TOP - 14}" width="3900" height="22" fill="${OCHRE}" stroke="${INK}" stroke-width="5"/>`,
    `<rect x="-1300" y="232" width="3900" height="52" fill="${IVORY}" stroke="${INK}" stroke-width="4"/>`,
    `<rect x="-1300" y="238" width="3900" height="40" fill="url(#md-girih)"/>`,
    minaret(88),
    minaret(1192),
    pishtaq(),
    `<rect x="-1300" y="${FLOOR - 64}" width="3900" height="64" fill="url(#md-dado)"/>`,
    floor(),
    completion(),
  ].join("");
}

/* --- Il mosaico incompleto ------------------------------------------------ */

const T = 70;
const GX = -105;
const GY = -290;
/** Celle mancanti, con il centro della tessera a terra da cui ritornano. */
const MISSING: { c: number; r: number; fx: number; fy: number; rot: number }[] = [
  { c: 0, r: 0, fx: -165, fy: -26, rot: -12 },
  { c: 2, r: 1, fx: 165, fy: -26, rot: 14 },
  { c: 1, r: 2, fx: 40, fy: -30, rot: 8 },
];

function mosaicMechanism(): string {
  const cell = (c: number, r: number): { x: number; y: number } => ({
    x: GX + c * T,
    y: GY + r * T,
  });
  const gone = (c: number, r: number): boolean => MISSING.some((m) => m.c === c && m.r === r);
  const use = (x: number, y: number, size: number): string =>
    `<use href="#md-tile" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
  const present: string[] = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      if (gone(c, r)) continue;
      const p = cell(c, r);
      present.push(use(p.x, p.y, T));
    }
  }
  const holes = MISSING.map((m) => {
    const p = cell(m.c, m.r);
    return `<rect x="${p.x}" y="${p.y}" width="${T}" height="${T}" fill="${DEEP}"/><rect x="${p.x}" y="${p.y}" width="${T}" height="10" fill="${INK}" opacity="0.5"/>`;
  }).join("");
  const flying = MISSING.map((m, i) => {
    const p = cell(m.c, m.r);
    const vx = m.fx - (p.x + T / 2);
    const vy = m.fy - (p.y + T / 2);
    return group(
      "md-tile",
      use(p.x, p.y, T),
      `--fx:${vx.toFixed(0)}px;--fy:${vy.toFixed(0)}px;--fr:${m.rot}deg;--d:${(0.15 + i * 0.5).toFixed(2)}s`,
    );
  }).join("");
  const loose = MISSING.map((m) => at(m.fx, m.fy, use(-26, -26, 52), ` rotate(${m.rot})`)).join("");
  const cy = GY + 1.5 * T;
  const slope =
    `<defs><clipPath id="md-panel"><rect x="${GX}" y="${GY}" width="${3 * T}" height="${3 * T}"/></clipPath></defs>` +
    `<g clip-path="url(#md-panel)"><g transform="translate(0 ${cy})">` +
    `<line x1="-110" y1="0" x2="110" y2="0" stroke="${INK}" stroke-width="3" stroke-dasharray="7 7"/>` +
    `<g class="md-slope"><line x1="0" y1="0" x2="150" y2="0" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><line x1="0" y1="0" x2="150" y2="0" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/></g>` +
    `</g></g>` +
    `<circle cx="0" cy="${cy}" r="9" fill="${GOLD}" stroke="${INK}" stroke-width="3.5"/>`;
  return (
    `<defs><symbol id="md-tile" viewBox="0 0 100 100">${tileShapes()}</symbol></defs>` +
    shadow(0, 3, 164, 12, 0.45) +
    rect(-124, -68, 248, 62, OCHRE, 4, 5) +
    `<path d="M -124 -37 H 124 M -62 -68 V -37 M 40 -68 V -37 M -20 -37 V -6 M 90 -37 V -6" stroke="${SHADE}" stroke-width="3"/>` +
    rect(-117, -302, 234, 234, TURQ, 5, 5) +
    `<rect x="-111" y="-296" width="222" height="222" fill="none" stroke="${IVORY}" stroke-width="2.5"/>` +
    `<rect x="${GX}" y="${GY}" width="${3 * T}" height="${3 * T}" fill="${DEEP}"/>` +
    present.join("") +
    group("when-off", holes) +
    group("when-on", flying) +
    `<rect x="${GX}" y="${GY}" width="${3 * T}" height="${3 * T}" fill="none" stroke="${INK}" stroke-width="4"/>` +
    group("when-on", slope) +
    group("when-off", loose)
  );
}

/* --- La ruota delle stelle ------------------------------------------------ */

/** Scala dei gradi: tacche ogni 5 gradi (72) e più lunghe ogni 30 (12), come cerchi tratteggiati. */
function degreeScale(r: number): string {
  const c = 2 * Math.PI * r;
  const ring = (w: number, tick: number, n: number): string =>
    `<circle r="${r}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-dasharray="${tick} ${(c / n - tick).toFixed(2)}" transform="rotate(${(-(tick / c) * 180).toFixed(2)})"/>`;
  return (
    `<circle r="${r - 4}" fill="none" stroke="${INK}" stroke-width="1.5"/>` +
    ring(6, 1.1, 72) +
    ring(10, 1.8, 12)
  );
}

function starwheelMechanism(): string {
  const k = 0.5;
  const cy = -175;
  const niche = pointed(0, 124, -190, -322, -34);
  const astro =
    `<circle r="86" fill="${IVORY}" stroke="${INK}" stroke-width="3"/>` +
    `<g class="md-center md-wheel" style="transform:rotate(14deg)">${rosette(72)}</g>` +
    degreeScale(81) +
    image(rete, -256 * k, -274 * k, 512 * k) +
    `<line x1="-84" y1="0" x2="84" y2="0" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 5"/>` +
    `<g class="md-alidada" style="transform:rotate(38deg)">${image(alidada, -105.5, -105.5, 211)}</g>` +
    image(madre, -256 * k, -290 * k, 512 * k) +
    `<circle r="7" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`;
  return (
    shadow(0, 3, 164, 12, 0.45) +
    rect(-146, -36, 292, 36, OCHRE, 4, 5) +
    path(niche, "#ecd7aa", 6) +
    `<path d="${niche}" fill="none" stroke="${TURQ}" stroke-width="12" stroke-linejoin="round"/>` +
    `<path d="${niche}" fill="none" stroke="${IVORY}" stroke-width="2.5" stroke-dasharray="3 10" stroke-linecap="round"/>` +
    `<path d="${pointed(0, 130, -190, -328, -34)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    `<line x1="0" y1="-310" x2="0" y2="${cy - 100}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` +
    `<line x1="0" y1="-310" x2="0" y2="${cy - 100}" stroke="${BRASS}" stroke-width="2.5" stroke-linecap="round"/>` +
    at(0, cy, astro)
  );
}

/* --- I portali simmetrici ------------------------------------------------- */

function portalsMechanism(): string {
  const W = 116;
  const H = 196;
  const gx = 66;
  const BASE = 24;
  const halfBase = gx + W / 2 + 16;
  const halo = (cx: number, id: string): string =>
    `<ellipse class="md-glow md-center" cx="${cx}" cy="${-BASE - H / 2}" rx="${W * 0.9}" ry="${H * 0.62}" fill="url(#${id})"/>`;
  const gradient = (id: string, c: string): string =>
    `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="0.85"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>`;
  const portal = (cx: number, field: string, id: string): string =>
    at(cx, -BASE, portalShape(field, W, H, id));
  // Basamento di mattoni che stacca i portali dal pavimento.
  const base =
    shadow(0, 3, halfBase + 24, 12, 0.45) +
    rect(-halfBase, -BASE, halfBase * 2, BASE, OCHRE, 3, 5) +
    `<path d="M ${-halfBase} ${-BASE / 2} H ${halfBase} M -70 ${-BASE} V ${-BASE / 2} M 10 ${-BASE} V ${-BASE / 2} M 86 ${-BASE} V ${-BASE / 2} M -30 ${-BASE / 2} V 0 M 48 ${-BASE / 2} V 0" stroke="${SHADE}" stroke-width="3"/>`;
  return (
    base +
    group("when-off", portal(-gx, DEEP, "md-lat-pa") + portal(gx, DEEP, "md-lat-pb")) +
    group(
      "when-on",
      gradient("md-halo-a", AQUA) +
        gradient("md-halo-b", "#55c9a3") +
        halo(-gx, "md-halo-a") +
        halo(gx, "md-halo-b") +
        portal(-gx, TURQ, "md-lat-pc") +
        portal(gx, "#55c9a3", "md-lat-pd"),
    )
  );
}

/* --- La cupola armonica (uscita) ------------------------------------------ */

const DAIS = 450;
const DRUM_W = 220;
const DRUM_H = 160;
const DRUM_TOP = DAIS - DRUM_H;
const MUQ_TOP = DRUM_TOP - 28;
const DOME_W = 240;
const DOME_H = (DOME_W * 1552.8) / 2626;
const DOME_TOP = MUQ_TOP + 2 - DOME_H;

/**
 * Scalinata frontale dal dais al pavimento: cinque gradini che si allargano
 * verso il basso (prospettiva frontale), alzate a maiolica turchese, con
 * l'ombra di contatto alla base: il portale poggia a terra.
 */
function stairs(): string {
  const top = DAIS + 20;
  const steps = Array.from({ length: 5 }, (_, j) => {
    const hw = 126 + j * 8.5;
    const yt = top + j * 15;
    return (
      rect(-hw - 3, yt, hw * 2 + 6, 7, "#fff7e3", 2, 3.5) +
      rect(-hw, yt + 6, hw * 2, 11, IVORY, 1, 3.5) +
      `<rect x="${-hw + 5}" y="${yt + 9}" width="${hw * 2 - 10}" height="5" fill="${TURQ}"/>` +
      `<line x1="${-hw + 5}" y1="${yt + 11.5}" x2="${hw - 5}" y2="${yt + 11.5}" stroke="${IVORY}" stroke-width="1.5" stroke-dasharray="2 6" stroke-linecap="round"/>`
    );
  }).join("");
  const base = top + 4 * 15 + 17;
  return (
    shadow(0, base + 3, 196, 11, 0.5) +
    rect(-120, DAIS, 240, 20, IVORY, 3, 5) +
    steps +
    `<line x1="-170" y1="${base}" x2="170" y2="${base}" stroke="${INK}" stroke-width="3" opacity="0.6"/>`
  );
}

/** Tamburo in mattoni a girih, con la cornice a denti e le finestre ad arco acuto. */
function drum(): string {
  const w = (cx: number, half: number, h: number): string => {
    const d = pointed(cx, half, DAIS - h * 0.62, DAIS - h, DAIS);
    return `<path d="${d}" fill="#2a140c" stroke="${TURQ}" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  };
  return (
    lattice("md-lat-drum", SHADE, 2.2) +
    rect(-DRUM_W / 2, DRUM_TOP, DRUM_W, DRUM_H, OCHRE, 2, 5) +
    `<rect x="${-DRUM_W / 2 + 2}" y="${DRUM_TOP + 32}" width="${DRUM_W - 4}" height="${DRUM_H - 34}" fill="url(#md-lat-drum)"/>` +
    rect(-DRUM_W / 2, DRUM_TOP, DRUM_W, 12, TERRA, 2, 4) +
    `<line x1="${-DRUM_W / 2 + 4}" y1="${DRUM_TOP + 6}" x2="${DRUM_W / 2 - 4}" y2="${DRUM_TOP + 6}" stroke="${SHADE}" stroke-width="8" stroke-dasharray="6 5"/>` +
    rect(-DRUM_W / 2, DRUM_TOP + 12, DRUM_W, 20, IVORY, 2, 4) +
    `<line x1="${-DRUM_W / 2}" y1="${DRUM_TOP + 22}" x2="${DRUM_W / 2}" y2="${DRUM_TOP + 22}" stroke="${TURQ}" stroke-width="4"/>` +
    w(0, 21, 96) +
    w(-72, 14, 76) +
    w(72, 14, 76)
  );
}

/** Muqarnas sotto la calotta: tre file di nicchiette ad arco acuto, sfalsate. */
function muqarnas(): string {
  const rows = [
    { n: 9, y: DRUM_TOP, w: 244 },
    { n: 8, y: DRUM_TOP - 9, w: 232 },
    { n: 7, y: DRUM_TOP - 18, w: 216 },
  ];
  return (
    rows
      .map(({ n, y, w }, row) => {
        const cw = w / n;
        return Array.from({ length: n }, (_, i) => {
          const x0 = -w / 2 + i * cw;
          const d = `M ${x0} ${y} V ${y - 5} Q ${x0 + cw * 0.1} ${y - 11} ${x0 + cw / 2} ${y - 13} Q ${x0 + cw * 0.9} ${y - 11} ${x0 + cw} ${y - 5} V ${y} Z`;
          return path(d, (i + row) % 2 ? IVORY : TURQ, 2.5);
        }).join("");
      })
      .reverse()
      .join("") +
    `<rect x="-124" y="${DRUM_TOP - 2}" width="248" height="5" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>`
  );
}

function harmonicMechanism(): string {
  const wedgePaths = calottaRaw.match(/<path[^>]*\/>/g) ?? [];
  const k = DOME_W / 2626;
  const wedgeT = `translate(${-DOME_W / 2} ${DOME_TOP}) scale(${k})`;
  const lit = wedgePaths
    .map((p, i) =>
      group(
        "md-wedge",
        p.replace(/fill="[^"]+"/, 'fill="#e4fbf1"').replace(/stroke="[^"]+"/, 'stroke="none"'),
        `--d:${(i * 0.22).toFixed(2)}s`,
      ),
    )
    .join("");
  const bell = (x: number, i: number, swing: boolean): string => {
    const chain = 12 + (i % 3) * 7;
    return group(
      swing ? "md-bell" : "md-bell md-still",
      `<line x1="${x}" y1="${DRUM_TOP + 3}" x2="${x}" y2="${DRUM_TOP + 3 + chain}" stroke="${INK}" stroke-width="3"/>` +
        image(campanello, x - 12, DRUM_TOP + 3 + chain - 2, 24, 23),
      `--p:${(2.2 + i * 0.37).toFixed(2)}s;--a:${i % 2 ? -1 : 1}`,
    );
  };
  const xs = [-100, -72, -42, 42, 72, 100];
  const rings = [0, 1, 2]
    .map((i) =>
      group(
        "md-ring md-center",
        `<ellipse cx="0" cy="${DOME_TOP + 95}" rx="160" ry="150" fill="none" stroke="${MINT}" stroke-width="5"/>`,
        `--d:${(i * 1.2).toFixed(1)}s`,
      ),
    )
    .join("");
  const finial =
    `<line x1="0" y1="${DOME_TOP + 2}" x2="0" y2="${DOME_TOP - 26}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` +
    `<line x1="0" y1="${DOME_TOP + 2}" x2="0" y2="${DOME_TOP - 26}" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>` +
    `<g class="md-tip md-center">${ell(0, DOME_TOP - 8, 7, 7, GOLD, 3)}${ell(0, DOME_TOP - 28, 4, 4, GOLD, 2.5)}</g>`;
  return (
    group(
      "when-on",
      `<defs><radialGradient id="md-dome-glow"><stop offset="0" stop-color="${MINT}" stop-opacity="0.8"/><stop offset="1" stop-color="${MINT}" stop-opacity="0"/></radialGradient></defs>` +
        `<ellipse class="md-glow md-center" cx="0" cy="${DOME_TOP + 150}" rx="230" ry="230" fill="url(#md-dome-glow)"/>` +
        rings,
    ) +
    stairs() +
    drum() +
    muqarnas() +
    `<g transform="${wedgeT}">${wedgePaths.join("")}</g>` +
    group("when-on", `<g transform="${wedgeT}">${lit}</g>`) +
    finial +
    group("when-on", xs.map((x, i) => bell(x, i, true)).join("")) +
    group("when-off", xs.map((x, i) => bell(x, i, false)).join(""))
  );
}

export const MADRASA: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 60, y: 20, width: 1160, height: 650 },
      places: {
        harmonic: { x: 640, y: 0, scale: 1 },
        portals: { x: 235, y: 604, scale: 1 },
        starwheel: { x: 910, y: 622, scale: 0.72 },
        mosaic: { x: 1115, y: 622, scale: 0.78 },
      },
    },
    portrait: {
      focus: { x: 370, y: 20, width: 540, height: 800 },
      places: {
        harmonic: { x: 640, y: -50, scale: 0.92 },
        portals: { x: 470, y: 630, scale: 0.6 },
        starwheel: { x: 815, y: 630, scale: 0.52 },
        mosaic: { x: 640, y: 790, scale: 0.6 },
      },
    },
  },
  background,
  artwork: {
    harmonic: harmonicMechanism,
    mosaic: () => group("bounce", mosaicMechanism()),
    starwheel: () => group("bounce", starwheelMechanism()),
    portals: () => group("bounce", portalsMechanism()),
  },
  layers: ["harmonic", "mosaic", "starwheel", "portals"],
  icons: {
    mosaic: dataIcon("0 0 100 100", tileShapes()),
    starwheel: dataIcon("-60 -60 120 120", rosette(56, false)),
    portals: dataIcon(
      "-60 -180 120 190",
      `<g transform="translate(0 -9)">${portalShape(TURQ, 100, 168, "md-lat-icon")}</g>`,
    ),
    harmonic: `<img src="${calottaUrl}" alt="" />`,
  },
};
