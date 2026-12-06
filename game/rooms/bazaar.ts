/**
 * Il bazar degli alchimisti (capitolo 2, mezzogiorno, tema "officina").
 *
 * Un ambiente coperto: tende di tela appese al soffitto, muro di mattoni caldi,
 * scaffali di giare, colonne del palazzo. Il cielo non si vede (`sky.ts` non ha
 * il mezzogiorno): c'è solo uno spiraglio di luce piena dall'alto, tra due
 * tende, il cui raggio si scalda a stanza completata mentre le giare degli
 * scaffali si illuminano. I quattro meccanismi:
 *
 * - `flask`: tre ampolle su casse, due sostanze e la loro miscela (il prodotto);
 *   spente il liquido è basso e fermo, accese ribolle, con bolle che salgono;
 * - `still`: un alambicco su treppiede; spento il braciere è freddo (carboni),
 *   acceso il fuoco scalda la caldaia e le gocce scendono nel recipiente
 *   (il prodotto con la radice);
 * - `essence`: un'ampolla tappata e piena; accesa il tappo salta, il liquido
 *   scende e il fumo sale, si allarga e svanisce (il quoziente);
 * - `compound` (l'uscita): sopra il portale tre ampolle del composto proibito;
 *   accese, ognuna ha la sua fiamma colorata, le ante si aprono e dietro gira la
 *   prima ruota dentata.
 *
 * Scenario e fiamme sono immagini pronte (`assets/bazaar/`, `assets/tower/`);
 * le ampolle usano i tracciati di `bazaar-paths.ts` (Potion Icons, CC0). Si
 * disegnano in codice solo liquidi, bolle, raggio di luce, tubo e carboni.
 * Crediti in `CREDITS.md`.
 */
import "./bazaar.css";
import type { SceneDefinition } from "../scene";
import { FLASK_CORK, FLASK_OUTER } from "./bazaar-paths";
import bricks from "../assets/treasure/bricks.svg";
import crate from "../assets/tower/kenney/block_planks.svg";
import drop from "../assets/bazaar/drop.svg";
import fireA from "../assets/bazaar/fire_a.png";
import fireB from "../assets/bazaar/fire_b.png";
import greenA from "../assets/bazaar/flame_green_a.png";
import greenB from "../assets/bazaar/flame_green_b.png";
import iconFlask from "../assets/bazaar/icon_flask.svg";
import violetA from "../assets/bazaar/flame_violet_a.png";
import violetB from "../assets/bazaar/flame_violet_b.png";
import sailRed from "../assets/bazaar/sail_red.png";
import sailSaffron from "../assets/bazaar/sail_saffron.png";
import sailTeal from "../assets/bazaar/sail_teal.png";
import shelf from "../assets/bazaar/shelf.svg";
import smokeA from "../assets/bazaar/smoke_a.png";
import smokeB from "../assets/bazaar/smoke_b.png";
import tripod from "../assets/bazaar/tripod.png";
import column from "../assets/tower/arch/column.png";
import dado from "../assets/tower/arch/dado.png";
import doorLeft from "../assets/tower/arch/door-left.png";
import doorRight from "../assets/tower/arch/door-right.png";
import portal from "../assets/tower/arch/portal.png";
import floorCenter from "../assets/tower/kenney/terrain_sand_block_center.svg";
import floorTop from "../assets/tower/kenney/terrain_sand_block_top.svg";
import gearBrass from "../assets/tower/kenney/gear_brass.svg";
import star from "../assets/tower/kenney/star.svg";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
const INK = "#3a2418";

const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;
const group = (className: string, content: string): string =>
  `<g class="${className}">${content}</g>`;
const at = (x: number, y: number, content: string): string =>
  `<g transform="translate(${x} ${y})">${content}</g>`;
const sparkle = (x: number, y: number, size = 40): string =>
  image(star, x - size / 2, y - size / 2, size);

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
    `<path d="${FLASK_OUTER}" fill="${fill}" stroke="${INK}" stroke-width="${7 / s}" stroke-linejoin="round"/>` +
    `<path d="${FLASK_CORK}" fill="${cork}" stroke="${INK}" stroke-width="${6 / s}" stroke-linejoin="round"/></g>`;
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

const cratePair = (x: number, y: number, size: number, count: number): string =>
  Array.from({ length: count }, (_, i) => image(crate, x + i * size, y, size)).join("");

/* --- Sala ---------------------------------------------------------------- */

/** Palchetto di legno con le giare sopra. */
function shelfWithJars(x0: number, x1: number, y: number, colors: string[]): string {
  const id = `bz-shelf-${x0}-${y}`.replace(/-/g, "m");
  const count = Math.floor((x1 - x0) / 62);
  const jars = Array.from({ length: count }, (_, i) =>
    jar(x0 + 31 + i * 62, y + 4, 0.26, colors[(i + Math.abs(x0)) % colors.length] ?? "#d94f4f"),
  ).join("");
  return (
    `<defs><pattern id="${id}" x="${x0}" y="${y}" width="64" height="64" patternUnits="userSpaceOnUse">${image(shelf, 0, 0, 64.5, 64.5)}</pattern></defs>` +
    `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="34" fill="url(#${id})"/>` +
    jars
  );
}

function background(): string {
  const colors = ["#d94f4f", "#3fb6a8", "#9a5bd0", "#f2a63a", "#6cc36a"];
  const gap = [520, 760];
  const sails = [sailRed, sailSaffron, sailTeal];
  const awnings: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    const l = sails[i % 3] ?? sailRed;
    const r = sails[(i + 1) % 3] ?? sailRed;
    awnings.push(image(l, gap[0] - 259 * (i + 1) + 6, -22, 259, 209));
    awnings.push(image(r, gap[1] + 259 * i - 6, -22, 259, 209));
  }
  const columns = [-176, 114, 1166, 1456]
    .map((x) => image(column, x, FLOOR - 372, 56 * 2, 374))
    .join("");
  return [
    tiled("bz-wall", bricks, FLOOR - 96 * 25, 96, 96, 96 * 25),
    `<defs>` +
      `<linearGradient id="bz-shade" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="360"><stop offset="0" stop-color="#2a140c" stop-opacity="0.62"/><stop offset="1" stop-color="#2a140c" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="bz-light" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${FLOOR}"><stop offset="0" stop-color="#fff6c2" stop-opacity="0.5"/><stop offset="1" stop-color="#fff6c2" stop-opacity="0.04"/></linearGradient>` +
      `<radialGradient id="bz-halo"><stop offset="0" stop-color="#fff2a8" stop-opacity="0.85"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient>` +
      `</defs>`,
    `<rect x="-1300" y="${FLOOR - 96 * 25}" width="3900" height="${96 * 25}" fill="url(#bz-shade)"/>`,
    // Soffitto della tenda e spiraglio di luce piena fra due tende.
    `<rect x="-1300" y="-2000" width="3900" height="2000" fill="#4a2c1c"/>`,
    `<rect x="${gap[0] + 14}" y="-2000" width="${gap[1] - gap[0] - 28}" height="2018" fill="#fff6c2"/>`,
    awnings.join(""),
    `<rect x="-1300" y="-14" width="3900" height="14" fill="#7a4a2c" stroke="${INK}" stroke-width="4"/>`,
    shelfWithJars(-300, -60, 170, colors),
    shelfWithJars(240, 480, 170, colors.slice(2)),
    shelfWithJars(800, 1040, 170, colors.slice(1)),
    shelfWithJars(1340, 1580, 170, colors),
    shelfWithJars(-300, -60, 292, colors.slice(3)),
    shelfWithJars(240, 480, 292, colors),
    shelfWithJars(800, 1040, 292, colors.slice(4)),
    shelfWithJars(1340, 1580, 292, colors.slice(2)),
    tiled("bz-dado", dado, FLOOR - 64, 178, 64),
    columns,
    // Raggio di luce: appena accennato, a stanza completata si scalda.
    group(
      "when-off",
      `<polygon points="${gap[0] + 14},0 ${gap[1] - 14},0 1010,${FLOOR} 270,${FLOOR}" fill="url(#bz-light)" opacity="0.35"/>`,
    ),
    group(
      "when-on",
      `<polygon points="${gap[0] + 14},0 ${gap[1] - 14},0 1010,${FLOOR} 270,${FLOOR}" fill="url(#bz-light)" opacity="0.9"/>`,
    ),
    tiled("bz-floor", floorCenter, FLOOR + 63, 64, 64, 1100),
    tiled("bz-ledge", floorTop, FLOOR, 64, 64),
  ].join("");
}

/* --- Meccanismi ---------------------------------------------------------- */

/** L'ampolla che fermenta: due sostanze e la loro miscela, su tre casse. */
function flaskMechanism(): string {
  const small = (x: number, id: string, liquid: string, level: number): string =>
    flask({ x, y: 60, s: 0.45, id, liquid, surface: "#ffffff", level });
  const big = (level: number, wave: boolean): string =>
    flask({
      x: 0,
      y: 60,
      s: 0.85,
      id: wave ? "flask-on" : "flask-off",
      liquid: "#9a5bd0",
      surface: "#c79bea",
      level,
      wave,
    });
  return (
    cratePair(-138, 52, 92, 3) +
    group("when-off", small(-98, "fa", "#d94f4f", 0.35) + small(98, "fb", "#3fb6a8", 0.35)) +
    group("when-on", small(-98, "fa2", "#d94f4f", 0.6) + small(98, "fb2", "#3fb6a8", 0.6)) +
    group(
      "bounce",
      group("when-off", big(0.3, false)) +
        group(
          "when-on",
          big(0.72, true) +
            bubble(-30, 10, 8, 0, 6, -90) +
            bubble(12, 22, 6, 0.7, -4, -110) +
            bubble(34, 0, 9, 1.3, -8, -80) +
            bubble(-6, -14, 5, 1.8, 6, -70),
        ),
    ) +
    group("when-on sparkles", sparkle(-136, -90) + sparkle(138, -50, 30))
  );
}

/** Il distillatore: caldaia su un treppiede, tubo di ottone, recipiente a destra. */
function stillMechanism(): string {
  const boiler = (id: string, level: number, wave: boolean): string =>
    flask({ x: -40, y: 10, s: 0.8, id, liquid: "#f2a63a", surface: "#ffd36a", level, wave });
  const tube =
    `<path d="M -40 -178 L -40 -222 Q -40 -236 -26 -236 L 98 -236 Q 112 -236 112 -222 L 112 -76" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M -40 -178 L -40 -222 Q -40 -236 -26 -236 L 98 -236 Q 112 -236 112 -222 L 112 -76" fill="none" stroke="#d9a441" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M -40 -200 L -40 -224 Q -40 -230 -34 -230 L 20 -230" fill="none" stroke="#fff4c8" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`;
  const coals =
    `<ellipse cx="-40" cy="16" rx="36" ry="8" fill="#2b1810"/>` +
    `<circle cx="-56" cy="12" r="8" fill="#5b4a42" stroke="${INK}" stroke-width="3"/>` +
    `<circle cx="-34" cy="8" r="9" fill="#6b5a50" stroke="${INK}" stroke-width="3"/>` +
    `<circle cx="-18" cy="14" r="7" fill="#5b4a42" stroke="${INK}" stroke-width="3"/>`;
  const fire =
    group("bz-fire bz-grow", image(fireA, -78, -100, 76, 121)) +
    group("flame", group("bz-fire bz-fire-b bz-grow", image(fireB, -64, -76, 60, 95)));
  const drips = [0, 0.5, 1].map(
    (d) =>
      `<g class="bz-drip bz-center" style="--d:${d}s;--fall:90px">${image(drop, 104, -66, 16, 22)}</g>`,
  );
  return (
    image(crate, 66, 52, 92) +
    image(tripod, -134, -27, 187) +
    group("when-off", coals + boiler("still-off", 0.35, false)) +
    group("when-on", boiler("still-on", 0.7, true)) +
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
      fire + drips.join("") + group("sparkles", sparkle(-130, -150) + sparkle(150, -20, 30)),
    )
  );
}

/** L'essenza che svanisce: l'ampolla perde il tappo e il fumo si dissolve. */
function essenceMechanism(): string {
  const vial = (id: string, level: number, cork: boolean): string =>
    flask({ x: 0, y: 26, s: 0.85, id, liquid: "#e8508a", surface: "#ff9fc4", level, cork });
  const smoke = (href: string, x: number, delay: number, dx: number): string =>
    `<g class="bz-smoke bz-center" style="--d:${delay}s;--dx:${dx}px">${image(href, x - 70, -235, 140, href === smokeA ? 111 : 82)}</g>`;
  return (
    cratePair(-100, 22, 100, 2).replace(/height="100"/g, 'height="52"') +
    group(
      "bounce",
      group("when-off", vial("ess-off", 0.82, true)) +
        group("when-on", vial("ess-on", 0.28, false)),
    ) +
    group(
      "when-on",
      `<g transform="translate(76 16) rotate(80) scale(0.5) translate(${-CX} -582)"><g class="bz-cork bz-center"><path d="${FLASK_CORK}" fill="#c98a4b" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/></g></g>` +
        smoke(smokeA, 0, 0, -10) +
        smoke(smokeB, 8, 1.4, 14) +
        smoke(smokeA, -6, 2.8, 4) +
        group("sparkles", sparkle(-128, -80, 34) + sparkle(132, -90)),
    )
  );
}

/**
 * Il composto proibito: origine in alto al centro (x = 640); le misure
 * seguono `portal.png` come in `great()` della torre. Sopra la porta tre
 * ampolle, dietro le ante una ruota dentata.
 */
function compoundMechanism(): string {
  const height = 404;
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
  const lit = (
    id: string,
    x: number,
    base: number,
    s: number,
    liquid: string,
    surface: string,
    big: string,
    small: string,
  ): string => {
    const mouth = base - 239 * s;
    const w = 150 * s * 0.5;
    return (
      group(
        "when-off",
        flask({ x, y: base, s, id: `${id}-off`, liquid, surface, level: 0.3, cork: true }),
      ) +
      group(
        "when-on",
        flask({ x, y: base, s, id: `${id}-on`, liquid, surface, level: 0.75, wave: true }) +
          group(
            "bz-fire bz-grow",
            image(big, x - w, mouth - 242 * s * 0.52 + 12, 152 * s * 0.52, 242 * s * 0.52),
          ) +
          group(
            "flame",
            group(
              "bz-fire bz-fire-b bz-grow",
              image(
                small,
                x - w * 0.8,
                mouth - 190 * s * 0.52 + 12,
                120 * s * 0.52,
                190 * s * 0.52,
              ),
            ),
          ),
      )
    );
  };
  return (
    image(portal, -width / 2, top, width, height) +
    `<svg x="${door.x}" y="${door.y}" width="${door.half * 2}" height="${door.height}" viewBox="0 0 160 256" preserveAspectRatio="xMidYMid slice">` +
    `<rect width="160" height="256" fill="#3a2418"/><circle cx="80" cy="128" r="84" fill="#ffc83d" opacity="0.5"/>` +
    group("bz-wheel bz-center", image(gearBrass, 16, 64, 128)) +
    `</svg>` +
    leaf(-1) +
    leaf(1) +
    group(
      "bounce",
      lit("cp-a", -78, 306, 0.3, "#3fb6a8", "#8fe3d8", greenA, greenB) +
        lit("cp-b", 78, 306, 0.3, "#f2a63a", "#ffd36a", fireA, fireB) +
        lit("cp-c", 0, 318, 0.56, "#9a5bd0", "#c79bea", violetA, violetB),
    ) +
    group("when-on sparkles", sparkle(-166, 200, 46) + sparkle(168, 330, 36))
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const BAZAAR: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: {
        compound: { x: 640, y: 0, scale: 1 },
        flask: { x: 308, y: 482, scale: 0.98 },
        essence: { x: 640, y: 586, scale: 0.9 },
        still: { x: 964, y: 478, scale: 0.98 },
      },
    },
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: {
        compound: { x: 640, y: 0, scale: 1 },
        flask: { x: 478, y: 704, scale: 0.7 },
        essence: { x: 640, y: 584, scale: 0.7 },
        still: { x: 806, y: 700, scale: 0.7 },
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
  layers: ["compound", "flask", "still", "essence"],
  icons: {
    flask: icon(iconFlask),
    still: icon(fireA),
    essence: icon(smokeB),
    compound: icon(violetA),
  },
};
