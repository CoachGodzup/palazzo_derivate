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
 * - `still`: un alambicco (caldaia di rame a zucca, cappello col becco) sul braciere; spento
 *   il braciere è freddo, acceso il fuoco scalda la caldaia e le gocce scendono nel recipiente
 *   (il prodotto con la radice);
 * - `essence`: un'ampolla tappata e piena; accesa il tappo salta, il liquido
 *   scende e il fumo sale, si allarga e svanisce (il quoziente);
 * - `compound` (l'uscita): il mortaio del composto proibito; acceso, ne sale
 *   un fumo di tre colori, le ante si aprono e dietro gira la
 *   prima ruota dentata.
 *
 * Scenario e immagini di riserva delle fiamme vengono da `assets/bazaar/` e
 * `assets/tower/`; le fiamme accese sono disegnate a mano (`flame`), con il guizzo in CSS. Le ampolle usano i tracciati di
 * `bazaar-paths.ts` (Potion Icons, CC0); calderoni e scaffali vengono da
 * Openclipart (pubblico dominio). Si disegnano in codice liquidi, bolle, raggio
 * di luce, tubo e carboni. Crediti in `CREDITS.md`.
 */
import "./bazaar.css";
import type { SceneDefinition } from "../scene";
import { SCALES_ICON, scales } from "./balance-art";
import { steamSurface } from "../steam";
import { FLASK_CORK, FLASK_OUTER } from "./bazaar-paths";
import booksRed from "../assets/bazaar/books_red.svg";
import booksTeal from "../assets/bazaar/books_teal.svg";
import cabinet from "../assets/bazaar/cabinet.svg";
import cauldron from "../assets/bazaar/cauldron.svg";
import cauldronCopper from "../assets/bazaar/cauldron_copper.svg";
import floorTile from "../assets/bazaar/floor_tile.svg";
import drop from "../assets/bazaar/drop.svg";
import sailRed from "../assets/bazaar/sail_red.png";
import sailSaffron from "../assets/bazaar/sail_saffron.png";
import sailTeal from "../assets/bazaar/sail_teal.png";
import pestleSvg from "../assets/kitchen/pestello-legno.svg";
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

/**
 * Fiamma a goccia disegnata a mano, come i bracieri della Camera del Tempo:
 * sagoma con contorno d'inchiostro, cuore chiaro e un lieve guizzo (`bz-flicker`).
 * Alta `h`, con la base appoggiata alla quota `base`; `seed` sfasa il guizzo.
 */
const flame = (
  x: number,
  base: number,
  h: number,
  outer: string,
  inner: string,
  seed: number,
): string => {
  const k = h / 84;
  return (
    `<g transform="translate(${x} ${base + 10 * k}) scale(${k.toFixed(3)})">` +
    `<g class="bz-flicker" style="--d:${(-seed * 0.37).toFixed(2)}s">` +
    `<path d="M0 -92 C 20 -60, 30 -40, 16 -18 C 9 -8, -9 -8, -16 -18 C -30 -40, -20 -60, 0 -92 Z" fill="${outer}" stroke="${INK}" stroke-width="${(3.5 / k).toFixed(1)}" stroke-linejoin="round"/>` +
    `<path d="M0 -60 C 10 -44, 14 -32, 7 -20 C 3 -15, -3 -15, -7 -20 C -14 -32, -10 -44, 0 -60 Z" fill="${inner}"/>` +
    `</g></g>`
  );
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

/** Mescola una tinta `#rrggbb` verso il bianco (255) o il nero (0). */
function mixHex(color: string, target: number, t: number): string {
  const c = color.replace("#", "");
  return (
    "#" +
    [0, 2, 4]
      .map((i) => {
        const v = parseInt(c.slice(i, i + 2), 16);
        return Math.round(v + (target - v) * t)
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}

/** Fasce delle ampolle sugli scaffali, nelle coordinate del tracciato: distacco e larghezza. */
const JAR_GAP = 16;
const JAR_BAND = 20;

/**
 * Maschere condivise per ombreggiare a fasce le ampolle degli scaffali, come il
 * forno della cucina: fascia chiara a sinistra, scura a destra, staccate dal
 * bordo. Stanno nelle coordinate del tracciato, quindi servono a ogni ampolla.
 */
function jarDefs(): string {
  const big = 'maskUnits="userSpaceOnUse" x="0" y="0" width="5000" height="2000"';
  const strip = (id: string, sign: number): string =>
    `<mask id="${id}" ${big}><path d="${FLASK_OUTER}" fill="#fff" transform="translate(${sign * JAR_GAP} 0)"/>` +
    `<path d="${FLASK_OUTER}" fill="#000" transform="translate(${sign * (JAR_GAP + JAR_BAND)} 0)"/></mask>`;
  return (
    `<clipPath id="bz-jar-clip"><path d="${FLASK_OUTER}"/></clipPath>` +
    strip("bz-jar-light", 1) +
    strip("bz-jar-shade", -1)
  );
}

/** Ampolla piccola sullo scaffale: vuota e opaca finché la stanza non è completa. */
function jar(x: number, y: number, s: number, color: string): string {
  const body = (fill: string, cork: string): string =>
    `<g transform="translate(${x} ${y}) scale(${s}) translate(${-CX} ${-BASE})">` +
    `<path d="${FLASK_OUTER}" fill="${fill}"/>` +
    `<g clip-path="url(#bz-jar-clip)">` +
    `<path d="${FLASK_OUTER}" fill="${mixHex(fill, 255, 0.3)}" mask="url(#bz-jar-light)"/>` +
    `<path d="${FLASK_OUTER}" fill="${mixHex(fill, 0, 0.22)}" mask="url(#bz-jar-shade)"/></g>` +
    `<path d="${FLASK_OUTER}" fill="none" stroke="${INK}" stroke-width="${3 / s}" stroke-linejoin="round"/>` +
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

/** Di quanto sono alzate le tende, per scoprire i capitelli e far posto agli archi. */
const AWNING_LIFT = 0;

/**
 * Arcata sotto le tende: archi ribassati fra una colonna e la successiva, che
 * partono dai capitelli (la linea d'imposta è appena sotto la loro cima) e
 * finiscono dietro i fusti, sul loro asse. Fra le colonne e il portale non c'è
 * un arco proprio: un arco grande lo scavalca da una colonna all'altra.
 * Disegnata davanti agli scaffali e dietro alle colonne, che ne coprono gli
 * innesti.
 */
function arcade(): string {
  const SPRING = 198;
  const BAND = 13;
  // Contorno d'inchiostro spesso come quello di colonne e portale.
  const INK_WIDTH = BAND + 8;
  // Centri delle colonne che reggono un arco, a due a due.
  // Ognuno reca la sua altezza: gli archi piccoli sono ribassati in proporzione;
  // l'arco grande sopra il portale ha la chiave appena sopra la sua cornice.
  const pairs: [number, number, number][] = [
    [-314, -55, 0.46],
    [-55, 221, 0.46],
    [1058, 1324, 0.46],
    [1324, 1575, 0.46],
    [221, 1058, 0.24],
  ];
  return pairs
    .map(([a, b, ratio]) => {
      const rx = (b - a) / 2;
      const ry = rx * ratio;
      const cx = (a + b) / 2;
      const crown = SPRING - ry;
      const d = `M ${a} ${SPRING} A ${rx} ${ry} 0 0 1 ${b} ${SPRING}`;
      // Conci: raggi leggeri sul dorso dell'arco.
      const ticks = Array.from({ length: 13 }, (_, j) => {
        const angle = Math.PI + (Math.PI * (j + 0.5)) / 13;
        const point = (t: number): [number, number] => [
          cx + (rx + t) * Math.cos(angle),
          SPRING + (ry + t) * Math.sin(angle),
        ];
        const [x1, y1] = point(-BAND / 2);
        const [x2, y2] = point(BAND / 2);
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#c9a06a" stroke-width="1.5" opacity="0.75"/>`;
      }).join("");
      return (
        // Ombra di contatto del dorso sugli scaffali.
        `<path d="${d}" fill="none" stroke="${INK}" stroke-opacity="0.14" stroke-width="${BAND + 12}" stroke-linecap="butt" transform="translate(0 5)"/>` +
        `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${INK_WIDTH}" stroke-linecap="butt"/>` +
        `<path d="${d}" fill="none" stroke="#e9cfa5" stroke-width="${BAND}" stroke-linecap="butt"/>` +
        ticks +
        // Chiave di volta.
        `<rect x="${cx - 10}" y="${crown - INK_WIDTH / 2}" width="20" height="${INK_WIDTH}" rx="2" fill="#f6e2bd" stroke="${INK}" stroke-width="3"/>`
      );
    })
    .join("");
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
      awnings.push(image(sail, Math.min(a, b) - 6, -22 - AWNING_LIFT, Math.abs(b - a) + 12, 209));
    }
  };
  hang(leftSeams, 0);
  hang(rightSeams, 1);
  // Ogni colonna (112 di larghezza) è centrata sul giunto fra due scaffali.
  const columns = [-314, -55, 221, 1058, 1324, 1575]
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
      jarDefs() +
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
    ) +
    // Un filo di vapore viola sopra la miscela che ribolle (shader di `steam.ts`).
    group(
      "when-on",
      at(
        -130,
        -250,
        steamSurface(260, 250, {
          seed: 1.1,
          density: 0.4,
          color: "#ecdcf8",
          shade: "#9a5bd0",
          speed: 0.7,
        }),
      ),
    ) +
    group("when-on sparkles", sparkle(-150, -70) + sparkle(160, -40, 30))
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

/** Tinte delle fasce: piena, chiara dal lato della luce, scura dall'altro. */
interface Tones {
  base: string;
  light: string;
  shade: string;
}

let bandId = 0;

/**
 * Forma ombreggiata a fasce, come il forno della cucina e la bilancia
 * (`scripts/ombreggia-fasce.py`): tinta piena, una fascia chiara dal lato della
 * luce (a sinistra con `x`, in alto con `y`) e una scura dall'altro, staccate
 * dal bordo di `gap` e larghe `band`, con il contorno solo all'esterno.
 */
function banded(
  d: string,
  { base, light, shade }: Tones,
  axis: "x" | "y" = "x",
  gap = 8,
  band = 12,
  stroke = 7,
): string {
  const id = `bz-band-${bandId++}`;
  const move = (v: number): string => (axis === "x" ? `translate(${v} 0)` : `translate(0 ${v})`);
  const big = 'maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="4000" height="4000"';
  const strip = (name: string, sign: number): string =>
    `<mask id="${id}-${name}" ${big}><use href="#${id}" fill="#fff" transform="${move(sign * gap)}"/>` +
    `<use href="#${id}" fill="#000" transform="${move(sign * (gap + band))}"/></mask>`;
  return (
    `<defs><path id="${id}" d="${d}"/><clipPath id="${id}-c"><use href="#${id}"/></clipPath>` +
    strip("l", 1) +
    strip("s", -1) +
    `</defs>` +
    `<use href="#${id}" fill="${base}"/>` +
    `<g clip-path="url(#${id}-c)"><use href="#${id}" fill="${light}" mask="url(#${id}-l)"/>` +
    `<use href="#${id}" fill="${shade}" mask="url(#${id}-s)"/></g>` +
    `<use href="#${id}" fill="none" stroke="${INK}" stroke-width="${stroke}" stroke-linejoin="round" stroke-linecap="round"/>`
  );
}

const COPPER: Tones = { base: "#d27a44", light: "#f4b27a", shade: "#a0522a" };
const COPPER_DARK: Tones = { base: "#b8632f", light: "#d98a52", shade: "#8c4a24" };
const BRONZE: Tones = { base: "#8a6a4a", light: "#b39168", shade: "#5e4530" };
const WOOD: Tones = { base: "#b06a35", light: "#cf8a50", shade: "#8a5028" };

/**
 * Il distillatore: un alambicco disegnato in codice e ombreggiato a fasce.
 * Caldaia di rame a zucca sul braciere di bronzo, cappello a cupola con il
 * becco che scende nel recipiente, appoggiato su una cassetta a destra.
 */
function alembicArt(still = false): string {
  // Braciere: una coppa bassa su tre gambe arcuate, i piedi sul tavolo (y = 146).
  const legs =
    banded("M -96 44 C -112 80 -116 118 -124 140 L -104 146 C -98 120 -90 84 -78 48 Z", BRONZE) +
    banded("M 0 48 C 12 84 20 120 26 146 L 46 140 C 38 118 34 80 18 44 Z", BRONZE) +
    banded("M -50 50 L -48 146 L -32 146 L -30 50 Z", BRONZE, "x", 3, 5);
  const dish = banded(
    "M -118 22 L 38 22 Q 40 22 38 26 C 30 48 4 58 -40 58 C -84 58 -110 48 -118 26 Q -120 22 -118 22 Z",
    BRONZE,
    "y",
  );
  // Caldaia a zucca: pancia larga, collo stretto con un anello.
  const boiler =
    banded(
      "M -64 -102 C -64 -80 -112 -74 -112 -34 C -112 2 -82 20 -40 20 C 2 20 32 2 32 -34 C 32 -74 -16 -80 -16 -102 Z",
      COPPER,
    ) + banded("M -70 -114 L -10 -114 L -10 -98 L -70 -98 Z", COPPER_DARK, "y", 3, 4, 6);
  // Cappello: cupola con pomolo e becco affusolato fino al collo del recipiente.
  const head =
    banded("M 2 -156 L 110 -80 Q 118 -72 110 -64 L 10 -124 Z", COPPER, "y", 3, 5, 6) +
    banded("M -96 -114 C -96 -186 16 -186 16 -114 Z", COPPER) +
    banded(
      "M -104 -122 L 24 -122 Q 30 -116 24 -110 L -104 -110 Q -110 -116 -104 -122 Z",
      COPPER_DARK,
      "y",
      3,
      3,
      6,
    ) +
    `<circle cx="-40" cy="-176" r="9" fill="${COPPER_DARK.base}" stroke="${INK}" stroke-width="6"/>`;
  const coals =
    `<circle cx="-104" cy="20" r="9" fill="#5b4a42" stroke="${INK}" stroke-width="5"/>` +
    `<circle cx="-86" cy="22" r="8" fill="#6b5a50" stroke="${INK}" stroke-width="5"/>` +
    `<circle cx="8" cy="22" r="8" fill="#6b5a50" stroke="${INK}" stroke-width="5"/>` +
    `<circle cx="26" cy="20" r="9" fill="#5b4a42" stroke="${INK}" stroke-width="5"/>`;
  const fire = group(
    "bz-flame",
    flame(-98, 24, 54, "#ff9900", "#ffd21f", 0.2) +
      flame(18, 24, 50, "#ff9900", "#ffd21f", 1.3) +
      flame(-40, 26, 40, "#f2792b", "#ffb340", 0.7),
  );
  const drips = [0, 0.5, 1].map(
    (d) =>
      `<g class="bz-drip bz-center" style="--d:${d}s;--fall:90px">${image(drop, 104, -66, 16, 22)}</g>`,
  );
  const crate =
    banded("M 70 58 L 154 58 L 154 146 L 70 146 Z", WOOD) +
    `<path d="M 70 102 L 154 102" stroke="${INK}" stroke-width="5"/>`;
  const receiver = flask({
    x: 112,
    y: 58,
    s: 0.5,
    id: "still-rec",
    liquid: "#f2a63a",
    surface: "#ffd36a",
    level: 0.3,
  });
  // Per l'icona: l'alambicco fermo, senza fuoco né gocce.
  if (still) return legs + dish + boiler + coals + head + crate + receiver;
  return (
    legs +
    dish +
    boiler +
    group("when-off", coals) +
    group("when-on", fire) +
    head +
    crate +
    receiver +
    group(
      "when-on",
      drips.join("") + group("sparkles", sparkle(-150, -160) + sparkle(150, -20, 30)),
    )
  );
}

/*
 * Il bilancino: la bilancia a giogo di ottone (`balance-art.ts`, «scale» di
 * cactus_cowboy) appoggiata sul tavolo; origine al centro del fulcro, base del
 * fusto a y = 0.
 */
const SC = scales(0.42);
const TILT = 8;

/** Piatto con il suo mucchietto di polvere. */
const powderHeap = (side: "l" | "r", fill: string): string =>
  SC.heap(side, 0, 74, 20, fill, INK, 3.5);

/**
 * Il bilancino: su un piatto il numeratore, sull'altro il denominatore. Spento
 * il giogo è inclinato e fermo; acceso oscilla, e i piatti salgono e scendono
 * con lui: il quoziente si confronta, non si divide pezzo per pezzo.
 */
function balanceArt(): string {
  const drop = SC.drop(TILT);
  return (
    SC.stand +
    group(
      "when-off",
      SC.pan("l", powderHeap("l", "#a35a52"), "", drop) +
        SC.pan("r", powderHeap("r", "#5a8a84"), "", -drop) +
        SC.beam(`transform="rotate(${-TILT} ${SC.ax(412.5)} ${SC.ay(98)})"`),
    ) +
    group(
      "when-on",
      SC.pan("l", powderHeap("l", "#d94f4f"), "bz-pan bz-pan-l", 0) +
        SC.pan("r", powderHeap("r", "#3fb6a8"), "bz-pan bz-pan-r", 0) +
        SC.beam(`class="bz-beam"`),
    ) +
    SC.knob +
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
  // Pestello (riquadro 43,34 × 45,61, scala 1,6): la testa tonda in basso a
  // sinistra entra nella bocca. Il clip sta su un gruppo esterno all'animazione:
  // giù la testa non sporge dalla parete, su si vede intero.
  const ps = 1.6;
  const pestle = (className: string): string =>
    `<g class="${className}">${image(pestleSvg, -17, MORTAR_RIM.cy + 12 - 45.61 * ps, 43.34 * ps, 45.61 * ps)}</g>`;
  const base = MORTAR_RIM.cy - 4;
  return (
    table(170, 56) +
    group(
      "bounce",
      group("when-on", smoke(base)) +
        mortarBack() +
        group("when-on", sand()) +
        pestleClip() +
        `<g clip-path="url(#bz-pestle-clip)">` +
        group("when-off", pestle("")) +
        group("when-on", pestle("bz-pestle")) +
        `</g>` +
        mortarFront(),
    ) +
    group("when-on sparkles", sparkle(-80, -146, 34) + sparkle(84, -116, 28))
  );
}

/** Tinte del fumo del composto: nucleo chiaro e ombra, come le tre sostanze. */
const SMOKES = [
  { x: -36, color: "#6fe0a4", shade: "#1f8a56", seed: 0.7 },
  { x: 36, color: "#ffc25a", shade: "#e0621f", seed: 2.3 },
  { x: 0, color: "#c79bf0", shade: "#6a2fa8", seed: 3.9 },
];

/**
 * Il fumo colorato che sale dal mortaio acceso: tre pennacchi dello shader del
 * vapore dell'Hammam (`steam.ts`), uno per colore; sotto, tre sbuffi di
 * riserva per quando WebGL manca.
 */
function smoke(base: number): string {
  const w = 190;
  const h = 160;
  const plumes = SMOKES.map(({ x, color, shade, seed }) =>
    at(
      x - w / 2,
      base + 14 - h,
      steamSurface(w, h, { seed, density: 0.5, color, shade, speed: 0.8 }),
    ),
  ).join("");
  const puffs = SMOKES.map(({ x, shade }, i) =>
    group(
      `bz-puff p${i}`,
      at(x, base - 10, `<circle r="${14 + i * 3}" fill="${shade}" opacity="0.7"/>`),
    ),
  ).join("");
  return puffs + plumes;
}

/**
 * La sabbia del composto nel mortaio acceso: un mucchietto chiaro che il
 * pestello smuove, con granelli (anche dei tre colori del fumo) che saltano
 * fuori dalla bocca e ricadono, sfasati (`bz-grain`).
 */
function sand(): string {
  const { cy, rx, ry } = MORTAR_RIM;
  const ix = rx - 11;
  const iy = ry - 3.5;
  const grains: [number, number, string, number, number][] = [
    [-30, 2.6, "#e8cf96", 0, -5],
    [-18, 2.2, "#1f8a56", 0.3, -3],
    [-6, 2.8, "#e8cf96", 0.55, 2],
    [8, 2.2, "#6a2fa8", 0.15, 4],
    [20, 2.6, "#e8cf96", 0.45, 5],
    [32, 2.2, "#e0621f", 0.7, 6],
  ];
  return (
    `<ellipse cx="0" cy="${cy + 1.5}" rx="${ix}" ry="${iy}" fill="#d9b874" stroke="${INK}" stroke-width="3"/>` +
    `<path class="bz-sand bz-center" d="M ${-ix + 6} ${cy + 2} Q -14 ${cy - 7} 0 ${cy - 5} Q 16 ${cy - 8} ${ix - 6} ${cy + 2} Q 0 ${cy + 5} ${-ix + 6} ${cy + 2} Z" fill="#ecd39c"/>` +
    `<path d="M -22 ${cy} Q -10 ${cy - 4} 2 ${cy - 2}" fill="none" stroke="#c49a5a" stroke-width="2" stroke-linecap="round"/>` +
    grains
      .map(
        ([x, r, fill, d, dx]) =>
          `<circle class="bz-grain" cx="${x}" cy="${cy - 1}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="1.2" style="--d:${d}s;--dx:${dx}px"/>`,
      )
      .join("")
  );
}

/** Clip del pestello: tutto sopra l'orlo, più l'ellisse interna della bocca. */
function pestleClip(): string {
  const { cy, rx, ry } = MORTAR_RIM;
  return (
    `<defs><clipPath id="bz-pestle-clip"><rect x="-200" y="-1000" width="400" height="${1000 + cy + 1}"/>` +
    `<ellipse cx="0" cy="${cy + 1}" rx="${rx - 9}" ry="${ry - 3}"/></clipPath></defs>`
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
const essenceMechanism = (): string => onTable(190, 70, 0.56, 0, 0, balanceArt());

const icon = (href: string): string => `<img src="${href}" alt="" />`;

/** Icona del distillatore: l'alambicco fermo. */
const alembicIcon = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-136 -196 300 352">${alembicArt(true)}</svg>`,
)}`;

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
    still: icon(alembicIcon),
    essence: icon(SCALES_ICON),
    compound: icon(mortarIcon),
  },
};
