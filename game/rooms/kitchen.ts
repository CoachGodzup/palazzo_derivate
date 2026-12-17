/**
 * La Cucina delle Spezie (capitolo II, prima mattina, tema "fiaba solare").
 *
 * Una cucina da palazzo, alla Topkapı e alla Dulac: muro d'intonaco chiaro con
 * zoccolo di maiolica, pavimento a scacchi crema e terracotta, una grande
 * nicchia ad arco acuto dietro il forno (con le trecce d'aglio come nella
 * tavola di Dulac), finestre ad arco con la grata sul cielo del mattino, da cui
 * si vedono cupolette e camini; mensole con giare, melograni e pentoloni di
 * rame appesi. Il tema è una quantità che si divide fra più commensali. I
 * quattro meccanismi (spento = fermo, acceso = in moto):
 *
 * - `pot`: il fornello tondo di terracotta con la pentola; spento la fiamma è
 *   ferma, la zuppa immobile e le ciotole vuote; acceso la fiamma guizza, la
 *   zuppa fa bolle e vapore e le ciotole si riempiono una dopo l'altra, ognuna
 *   con meno zuppa della precedente (1/x);
 * - `balance`: la bilancia a giogo su un piedistallo di legno; spenta è bloccata
 *   storta (la farina pesa); accesa oscilla e si equilibra, mentre il sale cade
 *   a pizzichi e la farina si divide in porzioni (4/x contro 3x);
 * - `mortar`: il mortaio su un ceppo; spento il pestello è fermo e i grani
 *   interi; acceso pesta, a ogni colpo una nuvoletta di spezie, e i grani
 *   diventano polvere;
 * - `oven` (l'uscita): il grande forno a cupola al centro, sulla scena; spento
 *   la bocca è buia e i pani sulla pala sono pallidi; acceso il fuoco brucia
 *   nella bocca, i pani si dorano uno dopo l'altro e il camino fuma.
 *
 * A stanza completata i camini delle cupolette oltre le finestre cominciano a
 * fumare. Asset in `assets/kitchen/` (forno, pani, mortaio, aglio,
 * peperoncino, melograno, legna, e i pezzi di pentola, bilancia e pestello già
 * del bazar) e `assets/tower/arch/` (maiolica). Fiamme a goccia disegnate in
 * codice, senza shader; pavimento, nicchia, fornello, mensole, giare, ciotole,
 * ceppo, piedistallo e cupolette sono raccordi SVG. Crediti in `CREDITS.md`.
 */
import "./kitchen.css";
import type { SceneDefinition } from "../scene";
import { sky } from "./sky";
import { steamSurface } from "../steam";
import aglio from "../assets/kitchen/aglio.svg";
import balBeam from "../assets/kitchen/bilancia-giogo.svg";
import balHanger from "../assets/kitchen/bilancia-gancio.svg";
import balPan from "../assets/kitchen/bilancia-piatto.svg";
import oven from "../assets/kitchen/forno.svg";
import legna from "../assets/kitchen/legna.svg";
import melograno from "../assets/kitchen/melograno.svg";
import mortaio from "../assets/kitchen/mortaio.svg";
import paneCotto from "../assets/kitchen/pane-cotto.svg";
import paneCrudo from "../assets/kitchen/pane-crudo.svg";
import peperoncino from "../assets/kitchen/peperoncino.svg";
import pentola from "../assets/kitchen/pentola.svg";
import pestello from "../assets/kitchen/pestello.svg";
import cloud from "../assets/sky/cloud2.png";
import dado from "../assets/tower/arch/dado.png";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
const INK = "#3a2418";
const PLASTER = "#f1e0bb";
const PLASTER_DEEP = "#e3c993";
const CREAM = "#f6ecd2";
const TERRA = "#c4703e";
const TERRA_DEEP = "#a8552e";
const WOOD = "#b06a35";
const WOOD_DEEP = "#8a4f26";
const TEAL = "#2d7b81";
const BRASS = "#e0b04a";
const STONE = "#cdb994";

const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${width.toFixed(1)}" height="${height.toFixed(1)}" preserveAspectRatio="none"/>`;
const group = (className: string, content: string, style = ""): string =>
  `<g class="${className}"${style ? ` style="${style}"` : ""}>${content}</g>`;
const at = (x: number, y: number, content: string, extra = ""): string =>
  `<g transform="translate(${x} ${y})${extra}">${content}</g>`;
const ell = (cx: number, cy: number, rx: number, ry: number, fill: string, w = 4): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 4, sw = 4): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const path = (d: string, fill: string, w = 4): string =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const shadow = (x: number, y: number, rx: number, ry: number, o = 0.26): string =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}" opacity="${o}"/>`;

/**
 * Fiamma a goccia disegnata a mano, come quelle del bazar: base appoggiata
 * alla quota `base`, alta `h`, con contorno `sw` nelle unità del contenitore.
 */
function flame(
  x: number,
  base: number,
  h: number,
  outer: string,
  inner: string,
  seed: number,
  sw = 3.5,
): string {
  const k = h / 84;
  return (
    `<g transform="translate(${x} ${base + 10 * k}) scale(${k.toFixed(3)})">` +
    `<g class="kt-flicker" style="--d:${(-seed * 0.37).toFixed(2)}s">` +
    `<path d="M0 -92 C 20 -60, 30 -40, 16 -18 C 9 -8, -9 -8, -16 -18 C -30 -40, -20 -60, 0 -92 Z" fill="${outer}" stroke="${INK}" stroke-width="${(sw / k).toFixed(1)}" stroke-linejoin="round"/>` +
    `<path d="M0 -60 C 10 -44, 14 -32, 7 -20 C 3 -15, -3 -15, -7 -20 C -14 -32, -10 -44, 0 -60 Z" fill="${inner}"/>` +
    `</g></g>`
  );
}

/** Arco ogivale (a sesto acuto): due archi di cerchio che si incontrano in chiave. */
function pointed(cx: number, half: number, spring: number, apex: number, bottom: number): string {
  const R = 1.25 * Math.hypot(half, spring - apex);
  return (
    `M ${cx - half} ${bottom} V ${spring} A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${cx} ${apex} ` +
    `A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${cx + half} ${spring} V ${bottom} Z`
  );
}

/** Fascia orizzontale ottenuta ripetendo un'immagine. */
function tiled(id: string, href: string, y: number, w: number, h: number): string {
  return (
    `<defs><pattern id="${id}" x="0" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${image(href, 0, 0, w + 0.5, h + 0.5)}</pattern></defs>` +
    `<rect x="-1300" y="${y}" width="3900" height="${h}" fill="url(#${id})"/>`
  );
}

/* --- Sala ---------------------------------------------------------------- */

/** Le tre finestre: centro, semiluce, imposta, chiave, davanzale. */
const WINDOWS = [
  { cx: 150, half: 66, spring: 150, apex: 46, bottom: 300, chimneys: [-34, 30] },
  { cx: 1130, half: 66, spring: 150, apex: 46, bottom: 300, chimneys: [-30, 34] },
  { cx: 640, half: 56, spring: 98, apex: 30, bottom: 162, chimneys: [-14] },
];
/** Nicchia ad arco acuto dietro il forno. */
const NICHE = { cx: 640, half: 222, spring: 200, apex: -20, bottom: FLOOR - 64 };

/** Fumo di legna: lo stesso vapore dell'hammam, più grigio e più lento. */
const SMOKE = { color: "#e6dfd4", shade: "#857b70", speed: 0.7, res: 1.4 } as const;

/** Cupoletta con il suo camino, vista di fronte; `base` è la quota del davanzale. */
function skyline(cx: number, base: number, chimneyAt: number[], small: boolean): string {
  const s = small ? 0.62 : 1;
  const dome = (x: number, r: number, h: number): string =>
    path(`M ${x - r} ${base} A ${r} ${h} 0 0 1 ${x + r} ${base} Z`, CREAM, 4) +
    `<path d="M ${x - r * 0.55} ${base - h * 0.45} Q ${x - r * 0.4} ${base - h * 0.85} ${x - r * 0.05} ${base - h * 0.95}" fill="none" stroke="#e3c993" stroke-width="5" stroke-linecap="round"/>` +
    rect(x - 2.5, base - h - 12, 5, 12, BRASS, 1, 3) +
    ell(x, base - h - 14, 5, 5, BRASS, 3);
  const stack = (x: number, h: number, i: number): string => {
    const top = base - h;
    return (
      rect(x - 15 * s, top, 30 * s, h, PLASTER_DEEP, 3) +
      rect(x - 11 * s, top - 26 * s, 22 * s, 28 * s, TERRA, 3) +
      path(
        `M ${x - 17 * s} ${top - 26 * s} L ${x + 17 * s} ${top - 26 * s} L ${x + 9 * s} ${top - 38 * s} L ${x - 9 * s} ${top - 38 * s} Z`,
        TERRA_DEEP,
        3,
      ) +
      group(
        "when-on sky-fade",
        // Fumo dello shader del vapore; le nuvolette sono la riserva senza WebGL.
        `<g transform="translate(${x - 32 * s} ${top - 152 * s})">${steamSurface(64 * s, 118 * s, { ...SMOKE, seed: 0.7 + i * 1.3, density: 1 })}</g>` +
          [0, 1, 2]
            .map((p) =>
              group(
                "kt-smoke kt-center",
                image(cloud, x - 15 * s, top - 62 * s, 30 * s, 24 * s),
                `--d:${(p * 1.3 + i * 0.4).toFixed(1)}s`,
              ),
            )
            .join(""),
      )
    );
  };
  const domeX = chimneyAt.map((o) => cx - Math.sign(o) * 30 * s);
  return (
    domeX.map((x) => dome(x, 30 * s, 36 * s)).join("") +
    chimneyAt.map((o, i) => stack(cx + o + Math.sign(o) * 14 * s, 54 * s, i)).join("")
  );
}

/** Finestra ad arco acuto con grata, sul cielo: telaio di maiolica turchese. */
function windowFrame(w: (typeof WINDOWS)[number], id: string, small: boolean): string {
  const d = pointed(w.cx, w.half, w.spring, w.apex, w.bottom);
  const bars = [-0.5, 0, 0.5]
    .map(
      (f) =>
        `<line x1="${w.cx + f * w.half * 2}" y1="${w.apex + 20}" x2="${w.cx + f * w.half * 2}" y2="${w.bottom}" stroke="${INK}" stroke-width="5"/>`,
    )
    .join("");
  return (
    `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>` +
    `<g clip-path="url(#${id})">${skyline(w.cx, w.bottom, w.chimneys, small)}${bars}` +
    `<line x1="${w.cx - w.half}" y1="${w.spring - 14}" x2="${w.cx + w.half}" y2="${w.spring - 14}" stroke="${INK}" stroke-width="5"/></g>` +
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${TEAL}" stroke-width="14" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="#e8f3ea" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>` +
    rect(w.cx - w.half - 18, w.bottom + 6, w.half * 2 + 36, 14, STONE, 3, 4)
  );
}

/** Muro con le aperture delle finestre (il cielo sta dietro, nelle aperture). */
function wall(): string {
  const holes = WINDOWS.map((w) => pointed(w.cx, w.half, w.spring, w.apex, w.bottom)).join(" ");
  const top = -2000;
  const wallPath = `M -1300 ${top} H 2600 V ${FLOOR} H -1300 Z ${holes}`;
  const stripes = Array.from({ length: 40 }, (_, i) => -1300 + i * 100)
    .map(
      (x) =>
        `<rect x="${x}" y="-400" width="50" height="${FLOOR + 400}" fill="#fff4d8" opacity="0.28"/>`,
    )
    .join("");
  return (
    `<defs><clipPath id="kt-wallclip"><path d="${wallPath}" clip-rule="evenodd"/></clipPath></defs>` +
    `<path d="${wallPath}" fill="${PLASTER}" fill-rule="evenodd"/>` +
    `<g clip-path="url(#kt-wallclip)">${stripes}</g>`
  );
}

/** Nicchia ad arco acuto: profondità, trecce d'aglio e peperoncini come in Dulac. */
function niche(): string {
  const { cx, half, spring, apex, bottom } = NICHE;
  const braid = (x: number, top: number, n: number, flip: number): string => {
    const heads = Array.from({ length: n }, (_, i) => {
      const y = top + 30 + i * 34;
      const side = i % 2 ? 1 : -1;
      return at(x + side * 11, y, image(aglio, -17, -17, 34, 38), ` rotate(${side * 14 * flip})`);
    }).join("");
    return (
      `<line x1="${x}" y1="${top}" x2="${x}" y2="${top + 30 + n * 34}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` +
      `<line x1="${x}" y1="${top}" x2="${x}" y2="${top + 30 + n * 34}" stroke="#d9b878" stroke-width="3" stroke-linecap="round"/>` +
      ell(x, top, 6, 6, BRASS, 3) +
      heads
    );
  };
  const chilis = (x: number, top: number): string =>
    `<line x1="${x}" y1="${top}" x2="${x}" y2="${top + 20}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` +
    ell(x, top, 6, 6, BRASS, 3) +
    [-34, -17, 0, 17, 34]
      .map((a) => at(x, top + 14, image(peperoncino, -20, 0, 40, 40), ` rotate(${a * 0.9})`))
      .join("");
  return (
    `<path d="${pointed(cx, half + 26, spring, apex - 16, bottom)}" fill="${INK}" opacity="0.18" transform="translate(0 6)"/>` +
    `<path d="${pointed(cx, half, spring, apex, bottom)}" fill="${PLASTER_DEEP}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` +
    `<path d="${pointed(cx, half - 18, spring, apex + 22, bottom)}" fill="#ecd3a0" opacity="0.9"/>` +
    braid(cx - 150, 90, 5, 1) +
    braid(cx + 150, 90, 5, -1) +
    chilis(cx - 92, 70) +
    chilis(cx + 92, 70)
  );
}

/** Mensola con giare, melograni e pentoloni di rame. */
function shelf(x: number, y: number, w: number, items: string): string {
  return (
    items +
    rect(x, y, w, 14, WOOD, 3, 4) +
    path(`M ${x + 16} ${y + 14} L ${x + 16} ${y + 36} L ${x + 38} ${y + 14} Z`, WOOD_DEEP, 3) +
    path(
      `M ${x + w - 16} ${y + 14} L ${x + w - 16} ${y + 36} L ${x + w - 38} ${y + 14} Z`,
      WOOD_DEEP,
      3,
    )
  );
}

/** Giara panciuta di terracotta con collo e due anse (come quelle di Dulac). */
function jar(x: number, base: number, w: number, h: number, fill = TERRA): string {
  const r = w / 2;
  const neck = r * 0.42;
  const shoulder = base - h * 0.72;
  return (
    path(
      `M ${x - neck} ${base - h} L ${x - neck} ${shoulder} C ${x - r * 1.15} ${shoulder + h * 0.05} ${x - r * 1.1} ${base - 2} ${x - r * 0.45} ${base} L ${x + r * 0.45} ${base} C ${x + r * 1.1} ${base - 2} ${x + r * 1.15} ${shoulder + h * 0.05} ${x + neck} ${shoulder} L ${x + neck} ${base - h} Z`,
      fill,
      4,
    ) +
    ell(x, base - h, neck + 5, 5, TERRA_DEEP, 4) +
    `<path d="M ${x - r * 0.7} ${shoulder + h * 0.14} Q ${x - r * 0.9} ${base - h * 0.3} ${x - r * 0.55} ${base - h * 0.12}" fill="none" stroke="#e8a06a" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M ${x - r * 0.98} ${base - h * 0.5} h ${r * 1.96}" fill="none" stroke="${TEAL}" stroke-width="6"/>`
  );
}

/** Pentolone appeso a un gancio sulla sbarra. */
const hung = (x: number, y: number, w: number): string =>
  `<line x1="${x}" y1="${y - 14}" x2="${x}" y2="${y + 4}" stroke="${INK}" stroke-width="4"/>` +
  image(pentola, x - w / 2, y, w, (w * 944) / 1208);

/** Scaffali, sbarre con i pentoloni e giare sui lati del muro. */
function furnishings(): string {
  const leftShelf = shelf(
    238,
    302,
    190,
    jar(272, 302, 40, 62) +
      image(melograno, 318, 270, 32, 32) +
      image(melograno, 350, 272, 30, 30) +
      jar(402, 302, 28, 44, TERRA_DEEP),
  );
  const rightShelf = shelf(
    852,
    302,
    190,
    jar(888, 302, 28, 44, TERRA_DEEP) +
      image(melograno, 912, 272, 32, 32) +
      image(melograno, 944, 270, 30, 30) +
      jar(1010, 302, 40, 62),
  );
  const rail = (x: number, w: number): string =>
    rect(x, 118, w, 10, WOOD_DEEP, 3, 4) +
    ell(x + 4, 123, 5, 5, BRASS, 3) +
    ell(x + w - 4, 123, 5, 5, BRASS, 3);
  return (
    rail(240, 188) +
    hung(278, 142, 66) +
    hung(350, 148, 52) +
    hung(402, 140, 40) +
    rail(852, 188) +
    hung(886, 140, 40) +
    hung(934, 148, 52) +
    hung(1004, 142, 66) +
    leftShelf +
    rightShelf
  );
}

/** Pavimento a scacchi crema e terracotta, in prospettiva (punto di fuga al centro). */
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
        `<polygon points="${pts}" fill="${(i + k) % 2 ? "#f3e6c8" : "#bd6a3a"}" stroke="#7a3f20" stroke-width="2"/>`,
      );
    }
  }
  const last = rowY(ROWS.length - 1);
  return (
    `<rect x="-1300" y="${FLOOR}" width="3900" height="${last - FLOOR + 400}" fill="#bd6a3a"/>` +
    tiles.join("") +
    `<defs><linearGradient id="kt-floor-shade" gradientUnits="userSpaceOnUse" x1="0" y1="${FLOOR}" x2="0" y2="${FLOOR + 200}"><stop offset="0" stop-color="#2a140c" stop-opacity="0.4"/><stop offset="1" stop-color="#2a140c" stop-opacity="0"/></linearGradient></defs>` +
    `<rect x="-1300" y="${FLOOR}" width="3900" height="200" fill="url(#kt-floor-shade)"/>` +
    `<rect x="-1300" y="${FLOOR - 6}" width="3900" height="12" fill="${WOOD}" stroke="${INK}" stroke-width="4"/>`
  );
}

function background(): string {
  return [
    sky("mattina"),
    wall(),
    ...WINDOWS.map((w, i) => windowFrame(w, `kt-win-${i}`, i === 2)),
    // Soffitto: una trave scura in alto, sopra tutto.
    `<rect x="-1300" y="-2000" width="3900" height="2000" fill="#6e4a2c"/>`,
    `<rect x="-1300" y="-14" width="3900" height="16" fill="${WOOD_DEEP}" stroke="${INK}" stroke-width="4"/>`,
    niche(),
    furnishings(),
    tiled("kt-dado", dado, FLOOR - 64, 178, 64),
    floor(),
  ].join("");
}

/* --- La pentola della zuppa ---------------------------------------------- */

const bubble = (x: number, y: number, r: number, d: number): string =>
  `<circle class="kt-bubble kt-center" cx="${x}" cy="${y}" r="${r}" fill="#ffe9a8" stroke="${INK}" stroke-width="2.5" style="--d:${d}s"/>`;

/** Ciotola di maiolica sul pavimento; `level` è la zuppa (raggio relativo), `d` il ritardo. */
function bowl(x: number, level: number, d: number): string {
  const body = `M -26 -26 Q -25 2 0 2 Q 25 2 26 -26 Z`;
  const soup = (fill: string, rx: number): string =>
    `<ellipse cx="0" cy="-26" rx="${rx}" ry="${(rx * 0.22).toFixed(1)}" fill="${fill}"/>`;
  return at(
    x,
    0,
    shadow(0, 4, 32, 6) +
      path(body, TEAL, 4) +
      `<path d="M -24 -16 Q 0 -9 24 -16" fill="none" stroke="${CREAM}" stroke-width="4"/>` +
      ell(0, -26, 26, 6.5, CREAM, 4) +
      `<ellipse cx="0" cy="-26" rx="21" ry="4.5" fill="#6b3d22"/>` +
      group(
        "when-on",
        `<g class="kt-fill kt-center" style="--d:${d}s">${soup("#f0a93f", 21 * level)}${soup("#ffd36a", 12 * level)}</g>`,
      ),
  );
}

/** Fornello tondo di terracotta con la pentola; origine al centro della base. */
function potMechanism(): string {
  const slab =
    ell(0, 14, 138, 30, "#d9c2a0", 5) + `<ellipse cx="0" cy="8" rx="124" ry="24" fill="#e8d6b4"/>`;
  const stove =
    path("M -78 10 L -66 -94 Q 0 -108 66 -94 L 78 10 Q 0 26 -78 10 Z", TERRA, 5) +
    `<path d="M -60 -6 L -52 -78" fill="none" stroke="#e08a52" stroke-width="6" stroke-linecap="round"/>` +
    ell(0, -94, 68, 15, TERRA_DEEP, 5) +
    ell(0, -92, 56, 10, "#2a1810", 3) +
    path("M -27 8 L -27 -26 A 27 27 0 0 1 27 -26 L 27 8 Z", "#2a1810", 4);
  const fireOuter = "#f2792b";
  const fire =
    flame(-12, -8, 38, "#ff9900", "#ffd21f", 0.2, 2.5) +
    flame(12, -8, 44, fireOuter, "#ffb340", 1.1, 2.5) +
    flame(0, -6, 50, "#ff9900", "#ffe680", 0.6, 2.5);
  // Pentola di rame: bocca ellittica come nei calderoni del bazar.
  const width = 250;
  const k = width / 1208;
  const base = -90;
  const topY = base - 944 * k;
  const mx = (594 - 604) * k;
  const my = topY + 110 * k;
  const soupAt = (on: boolean): string =>
    `<ellipse cx="${mx}" cy="${my}" rx="${380 * k}" ry="${52 * k}" fill="${on ? "#e8932f" : "#7d5a3a"}"/>` +
    `<ellipse class="${on ? "kt-surface kt-center" : ""}" cx="${mx}" cy="${my - 3}" rx="${300 * k}" ry="${34 * k}" fill="${on ? "#ffc861" : "#947050"}"/>`;
  const pot =
    image(pentola, -width / 2, topY, width, 944 * k) +
    group("when-off", soupAt(false)) +
    group(
      "when-on",
      soupAt(true) +
        bubble(-26, my - 4, 7, 0) +
        bubble(14, my - 2, 6, 0.6) +
        bubble(40, my - 5, 8, 1.1) +
        bubble(-4, my - 6, 5, 1.6),
    );
  // Vapore dello shader dell'hammam; le nuvolette sono la riserva senza WebGL.
  const steam = group(
    "when-on",
    `<g transform="translate(-80 ${my - 176})">${steamSurface(160, 180, { seed: 4.1, density: 1, shade: "#b8a283", res: 1.4 })}</g>` +
      [-30, 4, 36]
        .map((x, i) =>
          group(
            "kt-steam kt-center",
            image(cloud, x - 22, my - 36, 44, 35),
            `--d:${(i * 0.9).toFixed(1)}s`,
          ),
        )
        .join(""),
  );
  const bowls = [-84, -28, 28, 84]
    .map((x, i) => at(x, 36, bowl(0, [0.95, 0.78, 0.62, 0.5][i] ?? 0.5, 0.5 + i * 0.9)))
    .join("");
  return slab + image(legna, -128, -30, 70, 42) + stove + fire + pot + steam + bowls;
}

/* --- La bilancia delle dosi ---------------------------------------------- */

/*
 * La bilancia: pezzi dal bazar (riquadro 389 × 400, scala `BAL_K`); `bx`/`by`
 * portano le coordinate originali nel meccanismo. Il piedistallo è di legno.
 */
const BAL_K = 0.62;
const BAL_S = 1.05;
const bx = (sx: number): number => (sx - 192.5) * BAL_K;
const by = (sy: number): number => -250 + sy * BAL_K;
const PIVOT = { x: bx(193.5), y: by(150) };
const PED = 58;

/** Mucchietto di polvere con contorno, per i piatti. */
const heap = (x0: number, y: number, w: number, h: number, fill: string): string =>
  path(`M ${x0} ${y} Q ${x0 + w / 2} ${y - h * 2} ${x0 + w} ${y} Z`, fill, 4);

/** Piatto: `dx` lo sposta a destra, `heaps` sono i mucchietti di polvere. */
function pan(dx: number, heaps: string, className: string, dy: number): string {
  return (
    `<g transform="translate(0 ${dy})"><g class="${className}">` +
    heaps +
    image(balPan, bx(-10 + dx), by(151), 154 * BAL_K, 254 * BAL_K) +
    `</g></g>`
  );
}

function balanceMechanism(): string {
  const beam = (attrs: string): string =>
    `<g ${attrs}>${image(balBeam, bx(38), by(126), 310 * BAL_K, 44 * BAL_K)}</g>`;
  const tilt = 9;
  const drop = Math.sin((tilt * Math.PI) / 180) * (PIVOT.x - bx(69));
  const top = by(-40);
  const post =
    rect(-168, top, 22, 74 - top, "#a0602e", 4, 6) +
    rect(-168, top, PIVOT.x + 180, 18, "#a0602e", 4, 6) +
    `<path d="M ${PIVOT.x} ${top + 18} L ${PIVOT.x} ${by(-6)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  // Farina a sinistra (un mucchio grande, poi tre porzioni), sale a destra.
  const flourBig = heap(bx(36), by(345), 66, 30, "#f6efdc");
  const flourParts =
    heap(bx(24), by(345), 38, 15, "#f6efdc") +
    heap(bx(60), by(345), 38, 15, "#f6efdc") +
    heap(bx(96), by(345), 38, 15, "#f6efdc");
  const saltBig = (dx: number): string => heap(bx(40 + dx), by(345), 56, 22, "#dcecf4");
  const grains = [0, 1, 2]
    .map(
      (i) =>
        `<circle class="kt-grain" cx="${bx(251 + 68) + (i - 1) * 12}" cy="${by(190)}" r="4.5" fill="#dcecf4" stroke="${INK}" stroke-width="2" style="--d:${(i * 0.55).toFixed(2)}s"/>`,
    )
    .join("");
  const pedestal =
    shadow(-30, 4, 170, 11, 0.3) +
    rect(-120, -PED, 176, PED, WOOD_DEEP, 5, 5) +
    rect(-132, -PED - 12, 200, 16, WOOD, 4, 5) +
    `<path d="M -90 ${-PED + 10} V -8 M -30 ${-PED + 10} V -8 M 30 ${-PED + 10} V -8" stroke="${INK}" stroke-width="3" opacity="0.45"/>`;
  const art =
    rect(-196, 58, 78, 22, "#8a4f26", 5, 6) +
    post +
    group(
      "when-off",
      pan(0, flourBig, "", drop) +
        pan(251, saltBig(0), "", -drop) +
        beam(`transform="rotate(${-tilt} ${PIVOT.x} ${PIVOT.y})"`),
    ) +
    group(
      "when-on",
      pan(0, flourParts, "kt-pan kt-pan-l", 0) +
        pan(251, saltBig(0), "kt-pan kt-pan-r", 0) +
        beam(`class="kt-beam"`) +
        grains,
    ) +
    image(balHanger, bx(163), by(-10), 60 * BAL_K, 272 * BAL_K);
  // Il sacco di farina a terra, accanto al piedistallo.
  const sack =
    shadow(110, 6, 44, 8, 0.3) +
    path("M 76 0 Q 68 -30 82 -52 L 140 -52 Q 154 -30 146 0 Q 111 8 76 0 Z", "#e2cfa0", 4) +
    path("M 82 -52 Q 111 -68 140 -52 Q 111 -46 82 -52 Z", "#f6efdc", 4) +
    `<path d="M 90 -8 Q 86 -26 92 -42" fill="none" stroke="#f6efdc" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M 96 -30 Q 111 -24 126 -30" fill="none" stroke="#a87d44" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`;
  const s = BAL_S;
  return (
    pedestal +
    `<g transform="translate(${(38 * s).toFixed(1)} ${(-PED - 12 - 80 * s).toFixed(1)}) scale(${s})">${art}</g>` +
    `<g transform="translate(40 0)">${sack}</g>`
  );
}

/* --- Il mortaio delle spezie --------------------------------------------- */

/** Mucchietto di spezia sul pavimento. */
const spiceHeap = (x: number, w: number, fill: string): string =>
  shadow(x + w / 2, 3, w * 0.62, 5, 0.3) +
  path(`M ${x} 0 Q ${x + w / 2} ${-w * 0.9} ${x + w} 0 Z`, fill, 4);

function mortarMechanism(): string {
  const W = 156;
  const k = W / 740;
  const STOOL = 44;
  const imgY = -STOOL - 520 * k;
  const rimY = imgY + (393 - 375) * k;
  const rx = 364 * k;
  const ry = 11;
  const stool =
    shadow(0, 4, 82, 9, 0.3) +
    `<path d="M -54 0 L -48 ${-STOOL} L 48 ${-STOOL} L 54 0 Z" fill="${WOOD}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    ell(0, -STOOL, 50, 9, "#c98a4b", 5) +
    `<path d="M -30 -6 L -26 ${-STOOL + 6} M 8 -6 L 10 ${-STOOL + 6}" stroke="${WOOD_DEEP}" stroke-width="3" opacity="0.6"/>`;
  const back =
    image(mortaio, -W / 2, imgY, W, 520 * k) +
    ell(0, rimY, rx, ry, "#e0cfa8", 4) +
    `<ellipse cx="0" cy="${rimY + 1}" rx="${rx - 9}" ry="${ry - 3.5}" fill="#6d5640" stroke="${INK}" stroke-width="3"/>`;
  const front = `<path d="M ${-rx} ${rimY} A ${rx} ${ry} 0 0 0 ${rx} ${rimY} L ${rx - 9} ${rimY + 1} A ${rx - 9} ${ry - 3.5} 0 0 1 ${-rx + 9} ${rimY + 1} Z" fill="#e0cfa8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  const grain = (x: number, y: number, r: number, fill: string): string =>
    `<circle cx="${x}" cy="${rimY + y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="1.5"/>`;
  // Spento: grani interi grossi; acceso: polvere fine.
  const coarse = [
    [-34, 1, 5.5, "#8a5a35"],
    [-20, -1, 5, "#a06a3c"],
    [-6, 2, 5.5, "#7a4a2c"],
    [10, 0, 5, "#a06a3c"],
    [24, 1, 5.5, "#8a5a35"],
    [34, -1, 4.5, "#7a4a2c"],
    [-26, -5, 4.5, "#7a4a2c"],
    [0, -6, 5, "#8a5a35"],
    [18, -5, 4.5, "#a06a3c"],
  ] as [number, number, number, string][];
  const offGrains = coarse.map(([x, y, r, f]) => grain(x, y, r, f)).join("");
  const onPowder =
    `<path d="M -42 ${rimY + 3} Q -20 ${rimY - 14} 0 ${rimY - 15} Q 24 ${rimY - 14} 42 ${rimY + 3} Z" fill="#d9622b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<path d="M -26 ${rimY - 1} Q -6 ${rimY - 10} 16 ${rimY - 5}" fill="none" stroke="#f0904a" stroke-width="3" stroke-linecap="round"/>`;
  // Pestello (riquadro 505 × 426): la testa va in alto a destra, la punta nel mortaio.
  const ps = 0.3;
  const pestle = (className: string): string =>
    `<g class="${className}">${image(pestello, -34, rimY + 6 - 426 * ps, 505 * ps, 426 * ps)}</g>`;
  const dust = [0, 1, 2]
    .map(
      (i) =>
        `<g class="kt-dust kt-center" style="--d:${(i * 0.08).toFixed(2)}s;--dx:${(i - 1) * 26}px">${image(cloud, -6 + (i - 1) * 16, rimY - 22, 34, 27)}</g>`,
    )
    .join("");
  const flecks = [0, 1, 2, 3]
    .map(
      (i) =>
        `<circle class="kt-fleck" cx="${-30 + i * 18}" cy="${rimY - 4}" r="3.5" fill="#d9622b" stroke="${INK}" stroke-width="1.5" style="--d:${(i * 0.12).toFixed(2)}s;--dx:${(i - 1.5) * 18}px"/>`,
    )
    .join("");
  return (
    spiceHeap(-120, 44, "#f0b323") +
    spiceHeap(-82, 34, "#d9462b") +
    spiceHeap(-52, 26, "#a8662f") +
    stool +
    back +
    group("when-off", offGrains) +
    group("when-on", onPowder) +
    group("when-off", pestle("")) +
    group("when-on", pestle("kt-pestle")) +
    front +
    group("when-on", dust + flecks)
  );
}

/* --- Il grande forno (uscita) -------------------------------------------- */

/**
 * Origine: x = 0 al centro del forno, y in coordinate della scena (il forno
 * sta sul pavimento, alto circa 350). Riquadro del disegno 400 × 420, visto di
 * fronte come la bocca e i pani: la bocca (arco di mattoni) sta sull'asse,
 * appoggiata al basamento.
 */
function ovenMechanism(): string {
  const W = 340;
  const k = W / 400;
  const top = FLOOR + 16 - 420 * k;
  // La bocca, in coordinate del riquadro: un arco a tutto sesto sull'asse.
  const cx = 200;
  const spring = 268;
  const bottom = 340;
  const outer = 92;
  const inner = 66;
  const arc = (r: number, y0: number): string =>
    `M ${cx - r} ${bottom} L ${cx - r} ${y0} A ${r} ${r} 0 0 1 ${cx + r} ${y0} L ${cx + r} ${bottom} Z`;
  const ring =
    `<path d="${arc(outer, spring)}" fill="#a02c2c" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>` +
    `<path d="M ${cx - (outer + inner) / 2} ${bottom} L ${cx - (outer + inner) / 2} ${spring} A ${(outer + inner) / 2} ${(outer + inner) / 2} 0 0 1 ${cx + (outer + inner) / 2} ${spring} L ${cx + (outer + inner) / 2} ${bottom}" fill="none" stroke="#d98a7a" stroke-width="${outer - inner - 6}" stroke-dasharray="14 5" opacity="0.55"/>`;
  const dark = `<path d="${arc(inner, spring)}" fill="#1d0f08" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
  const glow =
    `<defs><radialGradient id="kt-oven-glow" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${bottom - 20}" r="${inner + 20}"><stop offset="0" stop-color="#ffe680"/><stop offset="0.55" stop-color="#f2792b"/><stop offset="1" stop-color="#7a2a10"/></radialGradient>` +
    `<clipPath id="kt-oven-mouth"><path d="${arc(inner, spring)}"/></clipPath></defs>`;
  const fire = (clip: boolean): string =>
    `<g${clip ? ' clip-path="url(#kt-oven-mouth)"' : ""}>` +
    `<rect x="${cx - inner}" y="${spring - inner - 4}" width="${inner * 2}" height="${inner + bottom - spring + 8}" fill="url(#kt-oven-glow)" class="kt-glow"/>` +
    flame(cx - 40, bottom - 4, 104, "#ff9900", "#ffd21f", 0.3, 5) +
    flame(cx + 38, bottom - 4, 96, "#ff9900", "#ffd21f", 1.4, 5) +
    flame(cx, bottom - 2, 132, "#f2792b", "#ffe680", 0.8, 5) +
    `</g>`;
  const mouth = ring + dark + glow + group("when-on", fire(true));
  const body =
    `<g transform="translate(${-W / 2} ${top}) scale(${k.toFixed(4)})">` +
    image(oven, 0, 0, 400, 420) +
    mouth +
    `</g>`;
  // Alone caldo che si allarga sul pavimento davanti alla bocca.
  const halo =
    `<defs><radialGradient id="kt-oven-halo" gradientUnits="userSpaceOnUse" cx="${(cx - 200) * k}" cy="${top + bottom * k + 20}" r="150"><stop offset="0" stop-color="#ffb340" stop-opacity="0.6"/><stop offset="1" stop-color="#ffb340" stop-opacity="0"/></radialGradient></defs>` +
    `<ellipse cx="${(cx - 200) * k}" cy="${top + 412 * k + 10}" rx="150" ry="48" fill="url(#kt-oven-halo)" class="kt-glow"/>`;
  // Pala di legno con tre pani, sul piano del forno davanti alla bocca.
  // Pala simmetrica, di fronte alla bocca, sul piano del basamento.
  const bx0 = (cx - 200) * k;
  const baseY = top + 352 * k;
  const peel = `<path d="M ${bx0 - 86} ${baseY} L ${bx0 + 86} ${baseY} Q ${bx0 + 94} ${baseY + 7} ${bx0 + 86} ${baseY + 14} L ${bx0 - 86} ${baseY + 14} Q ${bx0 - 94} ${baseY + 7} ${bx0 - 86} ${baseY} Z" fill="#c98a4b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  const loaves = [-48, 0, 48].map((dx, i) => {
    const x = bx0 + dx - 24;
    const y = baseY - 26;
    return (
      image(paneCrudo, x, y, 48, 22) +
      group(
        "when-on",
        `<g class="kt-bake" style="--d:${(0.4 + i * 0.9).toFixed(1)}s">${image(paneCotto, x, y, 48, 22)}</g>`,
      )
    );
  });
  // Fumo dello shader del vapore; le nuvolette sono la riserva senza WebGL.
  const smoke = group(
    "when-on",
    `<g transform="translate(-75 ${top - 163})">${steamSurface(150, 180, { ...SMOKE, seed: 2.4, density: 1 })}</g>` +
      [0, 1, 2]
        .map((i) =>
          group(
            "kt-smoke kt-center",
            image(cloud, -22, top - 30, 44, 35),
            `--d:${(i * 1.3).toFixed(1)}s`,
          ),
        )
        .join(""),
  );
  return (
    shadow(0, FLOOR + 30, 190, 12, 0.28) +
    body +
    group("when-on", halo) +
    peel +
    loaves.join("") +
    smoke
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const KITCHEN: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 60, y: 20, width: 1160, height: 640 },
      places: {
        oven: { x: 640, y: 0, scale: 1 },
        pot: { x: 250, y: 556, scale: 0.76 },
        mortar: { x: 846, y: 566, scale: 0.9 },
        balance: { x: 1104, y: 566, scale: 0.78 },
      },
    },
    portrait: {
      focus: { x: 370, y: 20, width: 540, height: 800 },
      places: {
        oven: { x: 640, y: -50, scale: 0.92 },
        pot: { x: 490, y: 640, scale: 0.66 },
        mortar: { x: 810, y: 640, scale: 0.72 },
        balance: { x: 720, y: 880, scale: 0.6 },
      },
    },
  },
  background,
  artwork: {
    oven: ovenMechanism,
    pot: () => group("bounce", potMechanism()),
    mortar: () => group("bounce", mortarMechanism()),
    balance: () => group("bounce", balanceMechanism()),
  },
  layers: ["oven", "pot", "balance", "mortar"],
  icons: {
    pot: icon(pentola),
    balance: icon(balPan),
    mortar: icon(mortaio),
    oven: icon(oven),
  },
};
