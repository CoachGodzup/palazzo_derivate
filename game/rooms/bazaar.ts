/**
 * Il bazar degli alchimisti (capitolo 2, mezzogiorno, tema "officina").
 *
 * Un ambiente coperto: tende di tela appese al soffitto, un'arcata di archi a
 * tutto sesto fra le colonne (e i lati del portale, che fa da arco centrale)
 * appena sotto le tende, una parete di scaffali (giare, calderoni, libri),
 * colonne del palazzo, pavimento di maioliche e, davanti, quattro tavoli da
 * lavoro. Il cielo non si vede (`sky.ts` non ha
 * il mezzogiorno): c'è solo uno spiraglio di luce piena dall'alto, tra due
 * tende, il cui raggio si scalda a stanza completata mentre le giare degli
 * scaffali si illuminano. I quattro meccanismi:
 *
 * - `flask`: un calderone fra due ampolle su casse, due sostanze e la loro
 *   miscela (il prodotto); spento il liquido è spento e fermo, acceso ribolle;
 * - `still`: un alambicco (caldaia di rame, cappello, tubo) sul braciere; spento
 *   il braciere è freddo, acceso il fuoco scalda la caldaia e le gocce scendono nel recipiente
 *   (il prodotto con la radice);
 * - `essence`: un'ampolla tappata e piena; accesa il tappo salta, il liquido
 *   scende e il fumo sale, si allarga e svanisce (il quoziente);
 * - `compound` (l'uscita): sopra il portale un calderone fra due ampolle del
 *   composto proibito; accesi, ognuno ha la sua fiamma colorata, le ante si aprono e dietro gira la
 *   prima ruota dentata.
 *
 * Scenario e immagini di riserva delle fiamme vengono da `assets/bazaar/` e
 * `assets/tower/`; le fiamme accese sono procedurali in WebGL (`fire.ts`), così
 * non ripetono lo stesso disegno. Le ampolle usano i tracciati di
 * `bazaar-paths.ts` (Potion Icons, CC0); calderoni e scaffali vengono da
 * Openclipart (pubblico dominio). Si disegnano in codice liquidi, bolle, raggio
 * di luce, tubo e carboni. Crediti in `CREDITS.md`.
 */
import "./bazaar.css";
import type { SceneDefinition } from "../scene";
import { fireSurface, type FlameOptions } from "../fire";
import { FLASK_CORK, FLASK_OUTER } from "./bazaar-paths";
import booksRed from "../assets/bazaar/books_red.svg";
import booksTeal from "../assets/bazaar/books_teal.svg";
import balBeam from "../assets/bazaar/bal_beam.svg";
import balHanger from "../assets/bazaar/bal_hanger.svg";
import balPan from "../assets/bazaar/bal_pan.svg";
import cabinet from "../assets/bazaar/cabinet.svg";
import cauldron from "../assets/bazaar/cauldron.svg";
import cauldronCopper from "../assets/bazaar/cauldron_copper.svg";
import cauldronCopperBig from "../assets/bazaar/cauldron_copper_big.svg";
import floorTile from "../assets/bazaar/floor_tile.svg";
import drop from "../assets/bazaar/drop.svg";
import fireA from "../assets/bazaar/fire_a.png";
import fireB from "../assets/bazaar/fire_b.png";
import greenA from "../assets/bazaar/flame_green_a.png";
import greenB from "../assets/bazaar/flame_green_b.png";
import violetA from "../assets/bazaar/flame_violet_a.png";
import violetB from "../assets/bazaar/flame_violet_b.png";
import sailRed from "../assets/bazaar/sail_red.png";
import sailSaffron from "../assets/bazaar/sail_saffron.png";
import sailTeal from "../assets/bazaar/sail_teal.png";
import pestleSvg from "../assets/bazaar/pestle.svg";
import tripod from "../assets/bazaar/tripod.png";
import column from "../assets/tower/arch/column.png";
import dado from "../assets/tower/arch/dado.png";
import doorLeft from "../assets/portale/door-left.svg";
import doorRight from "../assets/portale/door-right.svg";
import mihrab from "../assets/bazaar/mihrab.svg";
import gearBrass from "../assets/tower/kenney/gear_brass.svg";
import star from "../assets/tower/kenney/star.svg";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
const INK = "#3a2418";

/**
 * Misure del portale nello sfondo: altezza, scala, larghezza e bordi esterni.
 * Servono anche all'arcata, che si appoggia ai lati del portale.
 */
const PORTAL = (() => {
  const height = 404;
  const k = height / 856;
  const width = 616 * k;
  return { height, k, width, cx: 640, left: 640 - width / 2, right: 640 + width / 2 };
})();

const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;
const group = (className: string, content: string): string =>
  `<g class="${className}">${content}</g>`;
const at = (x: number, y: number, content: string): string =>
  `<g transform="translate(${x} ${y})">${content}</g>`;
const sparkle = (x: number, y: number, size = 40): string =>
  image(star, x - size / 2, y - size / 2, size);

/** Fiamma procedurale alta `h`, con la base appoggiata alla quota `base`. */
const fireTongue = (x: number, base: number, h: number, options: FlameOptions): string => {
  const w = h * 0.7;
  return `<g transform="translate(${x - w / 2} ${base - h})">${fireSurface(w, h, options)}</g>`;
};

/** Parametri comuni delle fiamme del bazar: fuoco pieno, calmo e continuo. */
const FLAME: Omit<FlameOptions, "primary" | "secondary" | "seed"> = {
  energy: 1,
  speed: 1,
  width: 0.42,
  turbulence: 0.7,
  edge: 0.06,
  amount: 1,
  top: 1,
  fade: 1,
  fps: 30,
};

/** Fascia orizzontale ottenuta ripetendo un'immagine. */
function tiled(id: string, href: string, y: number, w: number, h: number, height = h): string {
  return (
    `<defs><pattern id="${id}" x="0" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${image(href, 0, 0, w + 0.5, h + 0.5)}</pattern></defs>` +
    `<rect x="-1300" y="${y}" width="3900" height="${height}" fill="url(#${id})"/>`
  );
}

/* --- Ampolle ------------------------------------------------------------- */

/** Misure del tracciato originale: centro, fondo, cima del bulbo, larghezza. */
const CX = 2153.6;
const BASE = 798.15;
const BULB = 650;

interface Flask {
  /** Centro del fondo, nelle coordinate del meccanismo. */
  x: number;
  y: number;
  /** Scala: 1 = 171 di larghezza e 239 di altezza. */
  s: number;
  id: string;
  liquid: string;
  surface: string;
  /** Livello del liquido, da 0 a 1 del bulbo. */
  level: number;
  cork?: boolean;
  /** Classe del livello superficiale: l'onda ondeggia solo dove serve. */
  wave?: boolean;
}

/** Ampolla con liquido, riflesso e contorno; gli elementi sono nelle coordinate originali. */
function flask({ x, y, s, id, liquid, surface, level, cork = false, wave = false }: Flask): string {
  const top = BASE - 6 - level * (BASE - BULB);
  const w = 6 / s;
  return (
    `<g transform="translate(${x} ${y}) scale(${s}) translate(${-CX} ${-BASE})">` +
    `<defs><clipPath id="bz-clip-${id}"><path d="${FLASK_OUTER}"/></clipPath></defs>` +
    `<path d="${FLASK_OUTER}" fill="#e9f5ee"/>` +
    `<g clip-path="url(#bz-clip-${id})"><rect x="2040" y="${top}" width="230" height="${BASE - top + 6}" fill="${liquid}"/>` +
    `<ellipse class="${wave ? "bz-surface bz-center" : ""}" cx="${CX}" cy="${top}" rx="80" ry="12" fill="${surface}"/></g>` +
    `<path d="M2093 705 q-9 30 4 58" fill="none" stroke="#ffffff" stroke-width="${10}" stroke-linecap="round" opacity="0.8"/>` +
    `<path d="${FLASK_OUTER}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>` +
    (cork
      ? `<path d="${FLASK_CORK}" fill="#c98a4b" stroke="${INK}" stroke-width="${w * 0.8}" stroke-linejoin="round"/>`
      : "") +
    `</g>`
  );
}

/** Ampolla piccola sullo scaffale: vuota e opaca finché la stanza non è completa. */
function jar(x: number, y: number, s: number, color: string): string {
  const body = (fill: string, cork: string): string =>
    `<g transform="translate(${x} ${y}) scale(${s}) translate(${-CX} ${-BASE})">` +
    `<path d="${FLASK_OUTER}" fill="${fill}" stroke="${INK}" stroke-width="${3 / s}" stroke-linejoin="round"/>` +
    `<path d="${FLASK_CORK}" fill="${cork}" stroke="${INK}" stroke-width="${2.5 / s}" stroke-linejoin="round"/></g>`;
  return (
    group("when-off", body("#dccfb4", "#b98a58")) +
    group(
      "when-on",
      `<ellipse cx="${x}" cy="${y - 34 * s * 2}" rx="${46 * s * 2}" ry="${56 * s * 2}" fill="url(#bz-halo)"/>` +
        body(color, "#c98a4b"),
    )
  );
}

const bubble = (x: number, y: number, r: number, delay: number, dx: number, dy: number): string =>
  `<circle class="bz-bubble bz-center" cx="${x}" cy="${y}" r="${r}" fill="#ffffff" fill-opacity="0.85" stroke="${INK}" stroke-width="3" style="--d:${delay}s;--dx:${dx}px;--dy:${dy}px"/>`;

/* --- Sala ---------------------------------------------------------------- */

/*
 * Scaffali dell'alchimista. `cabinet.svg` e `books_*.svg` hanno il riquadro
 * `76 2 366 496` (scaffale vuoto) e `77 57 332 422` (scaffale di libri): le
 * misure dei vani qui sotto sono in quelle coordinate originali.
 */
const CABINET = { x: 76, y: 2, w: 366, h: 496 };
const BOOKS = { x: 77, y: 57, w: 332, h: 422 };
/** Vani dello scaffale vuoto: margine sinistro e destro, fondo di ogni ripiano. */
const SLOT = { left: 112, right: 405, floors: [91, 181, 269, 357, 447] };
/** Scala comune degli scaffali: 256 × 347 nella sala. */
const SHELF_K = 0.7;

/** Su un ripiano: il colore di una giara, oppure "cauldron" o "copper". */
type ShelfItem = string;

/** Piccolo calderone sul ripiano: `cauldron.svg` ha il riquadro 1208 × 944. */
const pot = (href: string, cx: number, base: number, width: number): string =>
  image(href, cx - width / 2, base - (width * 944) / 1208, width, (width * 944) / 1208);

/**
 * Scaffale pieno: in ogni ripiano giare (un colore), calderoni di ferro o di
 * rame. Le giare restano opache finché la stanza non è completa.
 */
function cabinetWithJars(x0: number, rows: ShelfItem[][]): string {
  const k = SHELF_K;
  const y0 = FLOOR - CABINET.h * k;
  const gx = (sx: number): number => x0 + (sx - CABINET.x) * k;
  const gy = (sy: number): number => y0 + (sy - CABINET.y) * k;
  const items = rows.map((row, r) => {
    const floor = gy(SLOT.floors[r] ?? 0) - 1;
    const step = ((SLOT.right - SLOT.left) * k) / row.length;
    return row
      .map((item, i) => {
        const cx = gx(SLOT.left) + step * (i + 0.5);
        if (item === "cauldron") return pot(cauldron, cx, floor + 2, 52);
        if (item === "copper") return pot(cauldronCopper, cx, floor + 2, 48);
        return jar(cx, floor, 0.165, item);
      })
      .join("");
  });
  return image(cabinet, x0, y0, CABINET.w * k, CABINET.h * k) + items.join("");
}

/** Scaffale di libri, alla stessa scala e con la base sul pavimento. */
function bookcase(x0: number, href: string): string {
  const k = SHELF_K * (CABINET.w / BOOKS.w) * 0.92;
  return image(href, x0, FLOOR - BOOKS.h * k, BOOKS.w * k, BOOKS.h * k);
}

/**
 * Arcata sotto le tende: archi a tutto sesto fra le colonne e i lati del
 * portale. Ogni arco occupa lo spazio libero fra due sostegni (le colonne sono
 * larghe 112) e la chiave resta appena sotto il bordo delle tende, così gli
 * archi si vedono tutti e il portale fa da arco centrale. Disegnata davanti
 * agli scaffali e dietro a portale e colonne, che ne coprono gli innesti.
 */
function arcade(): string {
  const CROWN = 174;
  const BAND = 13;
  // Contorno d'inchiostro spesso come quello di colonne e portale.
  const INK_WIDTH = BAND + 8;
  // Sostegni: centri delle colonne (mezza larghezza 56) e lati del portale,
  // che è già il suo arco e non ne riceve un altro.
  const supports = [
    { x: -55, half: 56 },
    { x: 221, half: 56 },
    { x: PORTAL.left, half: 0 },
    { x: PORTAL.right, half: 0 },
    { x: 1058, half: 56 },
    { x: 1324, half: 56 },
    { x: 1575, half: 56 },
  ];
  const bays: string[] = [];
  for (let i = 0; i + 1 < supports.length; i += 1) {
    const a = supports[i];
    const b = supports[i + 1];
    if (!a || !b) continue;
    // Il vano del portale non porta un arco: ha già il suo.
    if (a.x === PORTAL.left && b.x === PORTAL.right) continue;
    const left = a.x + a.half;
    const right = b.x - b.half;
    const half = (right - left) / 2;
    const cx = (left + right) / 2;
    const spring = CROWN + half;
    const d = `M ${left} ${spring} A ${half} ${half} 0 0 1 ${right} ${spring}`;
    // Conci: raggi leggeri sul dorso dell'arco.
    const ticks = Array.from({ length: 11 }, (_, j) => {
      const angle = Math.PI + (Math.PI * (j + 0.5)) / 11;
      const point = (rad: number): [number, number] => [
        cx + rad * Math.cos(angle),
        spring + rad * Math.sin(angle),
      ];
      const [x1, y1] = point(half - BAND / 2);
      const [x2, y2] = point(half + BAND / 2);
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#c9a06a" stroke-width="1.5" opacity="0.75"/>`;
    }).join("");
    bays.push(
      // Ombra di contatto del dorso sugli scaffali.
      `<path d="${d}" fill="none" stroke="${INK}" stroke-opacity="0.14" stroke-width="${BAND + 12}" stroke-linecap="butt" transform="translate(0 5)"/>` +
        `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${INK_WIDTH}" stroke-linecap="butt"/>` +
        `<path d="${d}" fill="none" stroke="#e9cfa5" stroke-width="${BAND}" stroke-linecap="butt"/>` +
        ticks +
        // Chiave di volta.
        `<rect x="${cx - 10}" y="${CROWN - INK_WIDTH / 2}" width="20" height="${INK_WIDTH}" rx="2" fill="#f6e2bd" stroke="${INK}" stroke-width="3"/>`,
    );
  }
  return bays.join("");
}

function background(): string {
  const [red, teal, violet, saffron, green] = [
    "#d94f4f",
    "#3fb6a8",
    "#9a5bd0",
    "#f2a63a",
    "#6cc36a",
  ];
  const gap = [520, 760];
  const sails = [sailRed, sailSaffron, sailTeal];
  // Le cuciture delle tende cadono sulle colonne: da ogni lato del varco, ogni
  // tenda va da una cucitura alla successiva (oltre l'ultima colonna, 259).
  const seams = (from: number, joints: number[], dir: 1 | -1): number[] => {
    const list = [from, ...joints];
    while (list.length < 8) list.push((list[list.length - 1] ?? from) + dir * 259);
    return list;
  };
  const leftSeams = seams(gap[0], [221, -55], -1);
  const rightSeams = seams(gap[1], [1058, 1324, 1575], 1);
  const awnings: string[] = [];
  const hang = (seam: number[], first: number): void => {
    for (let i = 0; i + 1 < seam.length; i += 1) {
      const a = seam[i] ?? 0;
      const b = seam[i + 1] ?? 0;
      const sail = sails[(first + i) % 3] ?? sailRed;
      awnings.push(image(sail, Math.min(a, b) - 6, -22, Math.abs(b - a) + 12, 209));
    }
  };
  hang(leftSeams, 0);
  hang(rightSeams, 1);
  // Ogni colonna (112 di larghezza) è centrata sul giunto fra due scaffali.
  const columns = [-55, 221, 1058, 1324, 1575]
    .map((joint) => joint - 56)
    .map((x) => image(column, x, FLOOR - 372, 56 * 2, 374))
    .join("");
  return [
    // Muro intonacato dietro gli scaffali: quasi tutto coperto.
    `<rect x="-1300" y="-2000" width="3900" height="${FLOOR + 2000}" fill="#c98f5a"/>`,
    `<defs>` +
      `<linearGradient id="bz-shade" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="360"><stop offset="0" stop-color="#2a140c" stop-opacity="0.62"/><stop offset="1" stop-color="#2a140c" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="bz-light" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${FLOOR}"><stop offset="0" stop-color="#fff6c2" stop-opacity="0.5"/><stop offset="1" stop-color="#fff6c2" stop-opacity="0.04"/></linearGradient>` +
      `<linearGradient id="bz-floor-shade" gradientUnits="userSpaceOnUse" x1="0" y1="${FLOOR}" x2="0" y2="${FLOOR + 400}"><stop offset="0" stop-color="#2a140c" stop-opacity="0.55"/><stop offset="0.35" stop-color="#2a140c" stop-opacity="0.3"/><stop offset="1" stop-color="#2a140c" stop-opacity="0.4"/></linearGradient>` +
      `<radialGradient id="bz-halo"><stop offset="0" stop-color="#fff2a8" stop-opacity="0.85"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient>` +
      `</defs>`,
    tiled("bz-dado", dado, FLOOR - 64, 178, 64),
    // Scaffali contro il muro: libri ai lati, giare e calderoni vicino al centro.
    bookcase(-560, booksTeal),
    bookcase(-300, booksRed),
    bookcase(1324, booksRed),
    bookcase(1590, booksTeal),
    cabinetWithJars(-46, [
      [teal, saffron, violet, red],
      ["copper", green, "cauldron"],
      [red, violet, teal, saffron],
      ["cauldron", saffron, "copper"],
      [green, red, violet, teal],
    ]),
    cabinetWithJars(232, [
      [red, teal, saffron, violet, green],
      ["cauldron", violet, "copper"],
      [saffron, green, red, teal],
      [violet, "copper", teal, red],
      ["cauldron", green, "cauldron"],
    ]),
    cabinetWithJars(792, [
      [violet, green, red, saffron, teal],
      ["copper", red, "cauldron"],
      [teal, violet, saffron, green],
      [red, "cauldron", violet, saffron],
      ["copper", teal, "copper"],
    ]),
    cabinetWithJars(1068, [
      [saffron, red, green, violet],
      ["cauldron", teal, "copper"],
      [violet, saffron, red, green],
      ["copper", violet, "cauldron"],
      [teal, green, saffron, red],
    ]),
    `<rect x="-1300" y="${FLOOR - 96 * 25}" width="3900" height="${96 * 25}" fill="url(#bz-shade)"/>`,
    arcade(),
    portalBackground(),
    // Soffitto della tenda e spiraglio di luce piena fra due tende.
    `<rect x="-1300" y="-2000" width="3900" height="2000" fill="#4a2c1c"/>`,
    `<rect x="${gap[0] + 14}" y="-2000" width="${gap[1] - gap[0] - 28}" height="2018" fill="#fff6c2"/>`,
    columns,
    // Le tende coprono le cime delle colonne.
    awnings.join(""),
    `<rect x="-1300" y="-14" width="3900" height="14" fill="#7a4a2c" stroke="${INK}" stroke-width="4"/>`,
    // Raggio di luce: appena accennato, a stanza completata si scalda.
    group(
      "when-off",
      `<polygon points="${gap[0] + 14},0 ${gap[1] - 14},0 1010,${FLOOR} 270,${FLOOR}" fill="url(#bz-light)" opacity="0.35"/>`,
    ),
    group(
      "when-on",
      `<polygon points="${gap[0] + 14},0 ${gap[1] - 14},0 1010,${FLOOR} 270,${FLOOR}" fill="url(#bz-light)" opacity="0.9"/>`,
    ),
    // Pavimento di piastrelle smaltate, schiacciate in altezza per lo scorcio,
    // con il battiscopa di legno.
    tiled("bz-floor", floorTile, FLOOR, 150, 66, 1100),
    `<rect x="-1300" y="${FLOOR}" width="3900" height="1100" fill="url(#bz-floor-shade)"/>`,
    `<rect x="-1300" y="${FLOOR - 6}" width="3900" height="14" fill="#7a4a2c" stroke="${INK}" stroke-width="4"/>`,
  ].join("");
}

/* --- Meccanismi ---------------------------------------------------------- */

/*
 * Calderone con il suo liquido. In `cauldron.svg` (riquadro 1208 × 944) la
 * bocca è un'ellisse di centro (594, 110) e semiassi 380 × 52.
 */
interface Pot {
  /** Centro e fondo del calderone. */
  x: number;
  y: number;
  width: number;
  href?: string;
  liquid: string;
  surface: string;
  wave?: boolean;
}

function potWithLiquid({
  x,
  y,
  width,
  href = cauldron,
  liquid,
  surface,
  wave = false,
}: Pot): string {
  const k = width / 1208;
  const top = y - 944 * k;
  const cy = top + 110 * k;
  const mx = x + (594 - 604) * k;
  return (
    pot(href, x, y, width) +
    `<ellipse cx="${mx}" cy="${cy}" rx="${380 * k}" ry="${52 * k}" fill="${liquid}"/>` +
    `<ellipse class="${wave ? "bz-surface bz-center" : ""}" cx="${mx}" cy="${cy - 10 * k}" rx="${250 * k}" ry="${26 * k}" fill="${surface}"/>`
  );
}

/** Il calderone che fermenta: due ingredienti ai lati, la miscela (il prodotto) nel calderone. */
function cauldronArt(): string {
  const big = (on: boolean): string =>
    potWithLiquid({
      x: 0,
      y: 146,
      width: 220,
      liquid: on ? "#9a5bd0" : "#6e5a78",
      surface: on ? "#c79bea" : "#857191",
      wave: on,
    });
  return (
    group(
      "bounce",
      group("when-off", big(false)) +
        group(
          "when-on",
          big(true) +
            bubble(-40, -10, 9, 0, 6, -90) +
            bubble(10, -4, 7, 0.7, -4, -110) +
            bubble(44, -12, 10, 1.3, -8, -80) +
            bubble(-8, -16, 6, 1.8, 6, -70),
        ),
    ) + group("when-on sparkles", sparkle(-150, -70) + sparkle(160, -40, 30))
  );
}

/** Cuneo di legno che tiene fermo il calderone sul piano: lato dritto verso il calderone. */
function chock(side: -1 | 1): string {
  const x = side * CHOCK_X;
  const out = x + side * 26;
  return `<path d="M ${x} -6 L ${x} -24 Q ${x} -27 ${x + side * 4} -25 L ${out} -8 Q ${out + side * 2} -6 ${out - side * 2} -6 Z" fill="#b06a35" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
}

/** Distanza dal centro del lato dritto dei fermi: il fondo del calderone. */
const CHOCK_X = 40;

/**
 * Sacco di iuta aperto, a terra: (x, base) è il centro del fondo. Dalla bocca
 * spunta l'ingrediente in polvere, uno dei due fattori del prodotto.
 */
function sack(x: number, base: number, powder: string): string {
  const top = base - 54;
  return (
    `<ellipse cx="${x}" cy="${base}" rx="40" ry="8" fill="#1e0e08" opacity="0.5"/>` +
    `<path d="M ${x - 30} ${base - 2} Q ${x - 38} ${base - 30} ${x - 24} ${top} L ${x + 24} ${top} Q ${x + 38} ${base - 30} ${x + 30} ${base - 2} Q ${x} ${base + 6} ${x - 30} ${base - 2} Z" fill="#c8995a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M ${x - 12} ${base - 8} Q ${x - 16} ${base - 26} ${x - 8} ${top + 12}" fill="none" stroke="#9c7040" stroke-width="4" stroke-linecap="round"/>` +
    `<ellipse cx="${x}" cy="${top}" rx="27" ry="8" fill="#6e4a26" stroke="${INK}" stroke-width="4"/>` +
    `<path d="M ${x - 22} ${top + 2} Q ${x} ${top - 22} ${x + 22} ${top + 2} Z" fill="${powder}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M ${x - 28} ${top + 1} Q ${x} ${top + 12} ${x + 28} ${top + 1}" fill="none" stroke="#d9ac6c" stroke-width="5" stroke-linecap="round"/>`
  );
}

/**
 * Il distillatore: un alambicco. Caldaia di rame sul braciere, cappello a
 * cupola, tubo di ottone che scende nel recipiente a destra.
 */
function alembicArt(): string {
  const path = "M -40 -170 L -40 -222 Q -40 -236 -26 -236 L 98 -236 Q 112 -236 112 -222 L 112 -76";
  const tube =
    `<path d="${path}" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${path}" fill="none" stroke="#d9a441" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M -40 -194 L -40 -224 Q -40 -230 -34 -230 L 20 -230" fill="none" stroke="#fff4c8" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`;
  // Cappello dell'alambicco: cupola di rame con un pomolo, sopra la bocca della caldaia.
  const head =
    `<path d="M -98 -112 C -98 -186 18 -186 18 -112 Z" fill="#e0954f" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` +
    `<path d="M -78 -124 C -76 -160 -50 -170 -30 -170" fill="none" stroke="#ffd9a8" stroke-width="5" stroke-linecap="round" opacity="0.8"/>` +
    `<rect x="-108" y="-118" width="136" height="14" rx="7" fill="#c4733a" stroke="${INK}" stroke-width="7"/>`;
  const boiler = pot(cauldronCopperBig, -40, 20, 156);
  const coals =
    `<circle cx="-74" cy="18" r="9" fill="#5b4a42" stroke="${INK}" stroke-width="5"/>` +
    `<circle cx="-52" cy="22" r="8" fill="#6b5a50" stroke="${INK}" stroke-width="5"/>` +
    `<circle cx="-30" cy="20" r="9" fill="#5b4a42" stroke="${INK}" stroke-width="5"/>` +
    `<circle cx="-8" cy="18" r="8" fill="#6b5a50" stroke="${INK}" stroke-width="5"/>`;
  const fire = group(
    "bz-flame",
    // Ombra morbida sulle punte del tricorno, sotto le fiamme.
    `<ellipse cx="-102" cy="27" rx="17" ry="5" fill="${INK}" opacity="0.3"/>` +
      `<ellipse cx="-43" cy="17" rx="13" ry="4" fill="${INK}" opacity="0.3"/>` +
      `<ellipse cx="17" cy="27" rx="17" ry="5" fill="${INK}" opacity="0.3"/>` +
      group(
        "bz-fire-fallback",
        image(fireA, -122, -30, 40, 56) +
          image(fireA, -3, -30, 40, 56) +
          image(fireB, -65, -48, 44, 64),
      ) +
      fireTongue(-102, 26, 58, {
        ...FLAME,
        primary: "#ffd21f",
        secondary: "#ff9900",
        seed: 0.2,
      }) +
      fireTongue(17, 26, 54, {
        ...FLAME,
        primary: "#ffd21f",
        secondary: "#ff9900",
        seed: 1.3,
      }) +
      fireTongue(-43, 16, 46, {
        ...FLAME,
        primary: "#ffb340",
        secondary: "#f2792b",
        seed: 0.7,
      }),
  );
  const drips = [0, 0.5, 1].map(
    (d) =>
      `<g class="bz-drip bz-center" style="--d:${d}s;--fall:90px">${image(drop, 104, -66, 16, 22)}</g>`,
  );
  return (
    `<rect x="70" y="58" width="84" height="88" rx="8" fill="#b06a35" stroke="${INK}" stroke-width="7"/>` +
    `<path d="M 84 74 L 140 74" stroke="#e0a066" stroke-width="5" stroke-linecap="round"/>` +
    image(tripod, -134, -27, 187) +
    boiler +
    group("when-off", coals) +
    group("when-on", fire) +
    head +
    tube +
    flask({
      x: 112,
      y: 58,
      s: 0.5,
      id: "still-rec",
      liquid: "#f2a63a",
      surface: "#ffd36a",
      level: 0.3,
    }) +
    group(
      "when-on",
      drips.join("") + group("sparkles", sparkle(-150, -160) + sparkle(150, -20, 30)),
    )
  );
}

/*
 * Il bilancino: un bilancino d'ottone appeso a un sostegno di legno. I pezzi
 * vengono da un unico disegno (riquadro 389 × 400) e qui si rimettono insieme
 * con la scala `BAL_K`; `bx`/`by` portano le coordinate originali nella sala.
 */
const BAL_K = 0.62;
const bx = (sx: number): number => (sx - 192.5) * BAL_K;
const by = (sy: number): number => -250 + sy * BAL_K;
/** Perno del giogo, nelle coordinate della sala. */
const PIVOT = { x: bx(193.5), y: by(150) };

/** Piatto con il suo mucchietto di polvere; `dx` sposta il piatto destro. */
function pan(dx: number, powder: string, className: string, dy: number): string {
  const heap =
    `<path d="M ${bx(30 + dx)} ${by(345)} Q ${bx(69 + dx)} ${by(270)} ${bx(108 + dx)} ${by(345)} Z" ` +
    `fill="${powder}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
  return (
    `<g transform="translate(0 ${dy})"><g class="${className}">` +
    heap +
    image(balPan, bx(-10 + dx), by(151), 154 * BAL_K, 254 * BAL_K) +
    `</g></g>`
  );
}

/**
 * Il bilancino: su un piatto il numeratore, sull'altro il denominatore. Spento
 * il giogo è inclinato e fermo; acceso oscilla, e i piatti salgono e scendono
 * con lui: il quoziente si confronta, non si divide pezzo per pezzo.
 */
function balanceArt(): string {
  const beam = (attrs: string): string =>
    `<g ${attrs}>${image(balBeam, bx(38), by(126), 310 * BAL_K, 44 * BAL_K)}</g>`;
  const tilt = 9;
  const drop = Math.sin((tilt * Math.PI) / 180) * (PIVOT.x - bx(69));
  const top = by(-40);
  const post =
    `<rect x="-168" y="${top}" width="22" height="${74 - top}" rx="4" fill="#a0602e" stroke="${INK}" stroke-width="7"/>` +
    `<rect x="-168" y="${top}" width="${PIVOT.x + 180}" height="18" rx="4" fill="#a0602e" stroke="${INK}" stroke-width="7"/>` +
    `<rect x="-196" y="58" width="78" height="22" rx="5" fill="#8a4f26" stroke="${INK}" stroke-width="7"/>` +
    `<path d="M ${PIVOT.x} ${top + 18} L ${PIVOT.x} ${by(-6)}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
  return (
    post +
    group(
      "when-off",
      pan(0, "#a35a52", "", drop) +
        pan(251, "#5a8a84", "", -drop) +
        beam(`transform="rotate(${-tilt} ${PIVOT.x} ${PIVOT.y})"`),
    ) +
    group(
      "when-on",
      pan(0, "#d94f4f", "bz-pan bz-pan-l", 0) +
        pan(251, "#3fb6a8", "bz-pan bz-pan-r", 0) +
        beam(`class="bz-beam"`),
    ) +
    image(balHanger, bx(163), by(-10), 60 * BAL_K, 272 * BAL_K) +
    group("when-on sparkles", sparkle(-150, -150, 34) + sparkle(150, -170))
  );
}

/*
 * Tavolo da lavoro, disegnato in codice (nessun pack ha un tavolo visto di
 * fronte con il contorno): origine al centro del piano, gambe fino a `h`.
 */
function table(w: number, shadow: number, h = TABLE_H): string {
  const leg = (x: number, fill: string, bottom: number): string =>
    `<rect x="${x}" y="10" width="20" height="${bottom - 10}" rx="3" fill="${fill}" stroke="${INK}" stroke-width="4"/>`;
  // Ombre di contatto: del tavolo sul pavimento e dell'oggetto sul piano.
  return (
    `<ellipse cx="0" cy="${h - 2}" rx="${w / 2 + 16}" ry="14" fill="#1e0e08" opacity="0.55"/>` +
    leg(-w / 2 + 34, "#6e3c1c", h - 12) +
    leg(w / 2 - 54, "#6e3c1c", h - 12) +
    leg(-w / 2 + 10, "#8a4f26", h) +
    leg(w / 2 - 30, "#8a4f26", h) +
    `<rect x="${-w / 2 + 8}" y="10" width="${w - 16}" height="22" fill="#8a4f26" stroke="${INK}" stroke-width="4"/>` +
    `<rect x="${-w / 2}" y="-6" width="${w}" height="18" rx="5" fill="#b06a35" stroke="${INK}" stroke-width="4"/>` +
    `<path d="M ${-w / 2 + 12} -1 L ${w / 2 - 40} -1" stroke="#e0a066" stroke-width="3" stroke-linecap="round"/>` +
    `<ellipse cx="0" cy="-5" rx="${shadow}" ry="6" fill="#2a140c" opacity="0.38"/>`
  );
}

/** Altezza dei tavoli: la base delle gambe è il pavimento davanti alla parete. */
const TABLE_H = 92;

/**
 * Un disegno appoggiato sul tavolo: il punto (cx, bottom) del disegno va al
 * centro del piano, con la scala `s`.
 */
const onTable = (
  w: number,
  shadow: number,
  s: number,
  cx: number,
  bottom: number,
  art: string,
): string =>
  table(w, shadow) +
  `<g transform="translate(${-cx * s} ${-6 - bottom * s}) scale(${s})">${art}</g>`;

/**
 * Il portale della sala, nello sfondo al centro: le ante si aprono a stanza
 * completa, cioè quando il mortaio (l'uscita) ha preparato il composto.
 */
function portalBackground(): string {
  const { height, k, width, cx } = PORTAL;
  const top = FLOOR - height;
  const door = { x: cx - 104 * k, y: top + 440 * k, half: 104 * k, height: 408 * k };
  const leaf = (side: -1 | 1): string =>
    at(
      cx + side * door.half,
      0,
      group(
        "bz-door",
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
    image(mihrab, cx - width / 2, top, width, height) +
    `<svg x="${door.x}" y="${door.y}" width="${door.half * 2}" height="${door.height}" viewBox="0 0 160 256" preserveAspectRatio="xMidYMid slice">` +
    `<rect width="160" height="256" fill="#3a2418"/><circle cx="80" cy="128" r="84" fill="#ffc83d" opacity="0.5"/>` +
    group("bz-wheel bz-center", image(gearBrass, 16, 64, 128)) +
    `</svg>` +
    leaf(-1) +
    leaf(1)
  );
}

/**
 * Il composto proibito (l'uscita): un mortaio sull'ultimo tavolo a destra.
 * Riquadri 765 × 535 (ciotola) e 505 × 426 (pestello), stessa scala `mk`.
 */
function compoundMechanism(): string {
  // Pestello (riquadro 505 × 426, scala 0.15): la testa entra nella bocca.
  const pestle = (className: string): string =>
    `<g class="${className}">${image(pestleSvg, 8.6, -141, 75.75, 63.9)}</g>`;
  const base = MORTAR_RIM.cy - 4;
  const fallback = (big: string, small: string, x: number, h: number): string =>
    image(big, x - h * 0.31, base - h, h * 0.63, h) +
    image(small, x - h * 0.22, base - h * 0.7, h * 0.44, h * 0.7);
  const { cy, rx, ry } = MORTAR_RIM;
  return (
    table(170, 56) +
    group(
      "bounce",
      group(
        "when-on",
        group(
          "bz-fire-fallback",
          fallback(greenA, greenB, -30, 58) +
            fallback(fireA, fireB, 30, 54) +
            fallback(violetA, violetB, 0, 76),
        ) +
          fireTongue(-30, base, 58, {
            ...FLAME,
            primary: "#5fdf9e",
            secondary: "#2fa56c",
            seed: 0.4,
          }) +
          fireTongue(30, base, 54, {
            ...FLAME,
            primary: "#ffcc00",
            secondary: "#f2792b",
            seed: 1.1,
          }) +
          fireTongue(0, base, 76, {
            ...FLAME,
            primary: "#b07ee8",
            secondary: "#7a3fb0",
            seed: 2,
          }),
      ) +
        mortarBack() +
        group(
          "when-on",
          `<ellipse cx="0" cy="${cy + 1.5}" rx="${rx - 11}" ry="${ry - 3.5}" fill="#c79bea" stroke="${INK}" stroke-width="3"/>`,
        ) +
        group("when-off", pestle("")) +
        group("when-on", pestle("bz-pestle")) +
        mortarFront(),
    ) +
    group("when-on sparkles", sparkle(-80, -146, 34) + sparkle(84, -116, 28))
  );
}

/** Bocca del mortaio: ellisse dell'orlo, vista dall'alto come i calderoni. */
const MORTAR_RIM = { cy: -74, rx: 56, ry: 10 };

/**
 * Mortaio di pietra, disegnato in codice: piede e coppa arrotondati, orlo
 * ellittico e fondo in ombra. Il pestello va fra `mortarBack` e
 * `mortarFront`, così l'orlo davanti lo copre.
 */
function mortarBack(): string {
  const { cy, rx, ry } = MORTAR_RIM;
  return (
    `<path d="M -40 -11 Q -40 -6 -35 -6 L 35 -6 Q 40 -6 40 -11 C 40 -21 22 -28 0 -28 C -22 -28 -40 -21 -40 -11 Z" fill="#c9b48f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M ${-rx} ${cy} C ${-rx} ${cy + 36} -32 ${cy + 50} 0 ${cy + 50} C 32 ${cy + 50} ${rx} ${cy + 36} ${rx} ${cy} Z" fill="#d9c5a3" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M -44 ${cy + 12} C -42 ${cy + 28} -30 ${cy + 38} -16 ${cy + 42}" fill="none" stroke="#f3e8d2" stroke-width="4" stroke-linecap="round"/>` +
    `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" fill="#e8d9bc" stroke="${INK}" stroke-width="4"/>` +
    `<ellipse cx="0" cy="${cy + 1}" rx="${rx - 9}" ry="${ry - 3}" fill="#7a6650" stroke="${INK}" stroke-width="3"/>`
  );
}

function mortarFront(): string {
  const { cy, rx, ry } = MORTAR_RIM;
  const ix = rx - 9;
  const iy = ry - 3;
  return `<path d="M ${-rx} ${cy} A ${rx} ${ry} 0 0 0 ${rx} ${cy} L ${ix} ${cy + 1} A ${ix} ${iy} 0 0 1 ${-ix} ${cy + 1} Z" fill="#e8d9bc" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
}

/** Icona del composto: il mortaio senza pestello. */
const mortarIcon = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-62 -88 124 86">${mortarBack()}${mortarFront()}</svg>`,
)}`;

/*
 * I primi tre strumenti sui loro tavoli. Le scale tengono le proporzioni fra
 * loro e con la porta (alta circa 190): calderone largo 130, alambicco alto
 * 235, bilancino alto 205, mortaio largo 112.
 */
// I due sacchi stanno a terra, davanti alle gambe del tavolo.
const flaskMechanism = (): string =>
  onTable(206, 92, 0.6, 0, 146, cauldronArt()) +
  chock(-1) +
  chock(1) +
  group("when-off", sack(-96, TABLE_H + 22, "#a35a52") + sack(96, TABLE_H + 22, "#5a8a84")) +
  group("when-on", sack(-96, TABLE_H + 22, "#d94f4f") + sack(96, TABLE_H + 22, "#3fb6a8"));
const stillMechanism = (): string => onTable(190, 74, 0.56, 10, 146, alembicArt());
const essenceMechanism = (): string => onTable(190, 70, 0.58, -38, 80, balanceArt());

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const BAZAAR: SceneDefinition = {
  layouts: {
    // Da sinistra a destra, come si lavora: l'ultimo tavolo è l'uscita.
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: {
        flask: { x: 262, y: 552, scale: 1 },
        still: { x: 506, y: 552, scale: 1 },
        essence: { x: 776, y: 552, scale: 1 },
        compound: { x: 1022, y: 552, scale: 1 },
      },
    },
    // In verticale due file: calderone e alambicco, poi bilancino e mortaio.
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: {
        flask: { x: 510, y: 546, scale: 0.72 },
        still: { x: 770, y: 546, scale: 0.72 },
        essence: { x: 510, y: 796, scale: 0.72 },
        compound: { x: 770, y: 796, scale: 0.72 },
      },
    },
  },
  background,
  artwork: {
    compound: compoundMechanism,
    flask: flaskMechanism,
    essence: essenceMechanism,
    still: stillMechanism,
  },
  layers: ["flask", "still", "essence", "compound"],
  icons: {
    flask: icon(cauldron),
    still: icon(cauldronCopper),
    essence: icon(balPan),
    compound: icon(mortarIcon),
  },
};
