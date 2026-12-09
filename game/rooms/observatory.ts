/**
 * L'Osservatorio delle Stelle (capitolo 7, notte fonda).
 *
 * Direzione artistica: `docs/design/fonti/osservatorio-2026-12-08-direzione-artistica.md`.
 * Un osservatorio persiano immaginario, alla maniera di Samarcanda e Maragha:
 * una loggia ad archi acuti aperta sul cielo (`sky("notte-fonda")`), con oltre
 * il parapetto le cupole turchesi del palazzo. Intonaco indaco sobrio, fregio e
 * zoccolo di piastrelle turchesi, ottone per gli strumenti, lanterne calde che
 * guidano lo sguardo nella luce fredda della luna. Sul pavimento di pietra
 * corre la linea del meridiano, intarsiata d'ottone.
 *
 * Gli strumenti sono quelli dell'epoca (niente cannocchiali né planetari):
 *
 * - `astrolabe`: un astrolabio appeso sotto un arco. Spento la rete è ferma e
 *   le punte delle stelle sono spente; acceso la rete oscilla avanti e
 *   indietro, ogni volta più lontano, e le stelle brillano (x² sin x);
 * - `armillary`: la sfera armillare su colonna. Spenta gli anelli sono fermi;
 *   accesa l'anello coluro gira, prima piano, poi svelto, poi sempre più
 *   lento (ln x / x);
 * - `globe`: il globo celeste su cavalletto di legno. Spento è buio; acceso
 *   le costellazioni dondolano sul globo con oscillazioni sempre più ampie e
 *   la luce cresce (eˣ cos x);
 * - `quadrant` (l'uscita): il grande quadrante murale a destra del portale.
 *   Spento la linea di mira è bassa; acceso sale con un rimbalzo a circa 68°,
 *   in cima compare una stella, e le ante del portale si aprono sulla notte.
 *
 * Disposizione: a sinistra il globo a terra e l'astrolabio appeso, a destra
 * il quadrante e la sfera armillare; gli strumenti a terra stanno avanti nella
 * sala, sotto la linea del parapetto.
 *
 * A stanza completata si accende la stella polare, dove punta il quadrante.
 *
 * Asset: tessera (Openclipart, ricolorata turchese e cobalto) e lanterne
 * (Openclipart, le stesse della galleria degli specchi), portale e ante comuni,
 * stelle e bagliori di Kenney. Disegnati in codice: archi, cupole, pavimento e
 * i quattro strumenti, perché nessun pack li ha nello stile del gioco.
 * Crediti in `CREDITS.md`.
 */
import "./observatory.css";
import type { SceneDefinition } from "../scene";
import { sky } from "./sky";
import iconArmillary from "../assets/observatory/icon_armillary.svg";
import iconAstrolabe from "../assets/observatory/icon_astrolabe.svg";
import iconGlobe from "../assets/observatory/icon_globe.svg";
import iconQuadrant from "../assets/observatory/icon_quadrant.svg";
import glintStar05 from "../assets/observatory/glint_star05.png";
import glintStar06 from "../assets/observatory/glint_star06.png";
import polestar from "../assets/observatory/polestar.png";
import star from "../assets/observatory/star.svg";
import tessera from "../assets/observatory/tessera.svg";
import lanternsOn from "../assets/mirrors/lanterne_on.svg";
import glow from "../assets/sky/glow.png";
import doorLeft from "../assets/portale/door-left.svg";
import doorRight from "../assets/portale/door-right.svg";
import portal from "../assets/portale/portal.svg";

/** Quota del pavimento, uguale a quella delle altre sale. */
const FLOOR = 522;
/** Cima del parapetto: da qui in su la loggia è aperta sul cielo. */
const WALL_TOP = 420;
const AXIS = 640;

/** Raggio e perno del quadrante, in coordinate dell'uscita (origine in x = 640). */
const QUAD = { x: 166, y: FLOOR + 56, r: 136 };
/**
 * La stella polare, dove punta il quadrante acceso (circa 68°).
 *
 * In orizzontale il quadrante sta a destra del portale ed è specchiato: la
 * stella è nell'arco a destra. In verticale il quadrante sta a sinistra e non
 * è specchiato, quindi la stella deve stare nell'arco a sinistra, lungo la
 * linea di mira. Con la sola posizione orizzontale (x = 960) restava fuori
 * dall'inquadratura verticale e il quadrante sembrava mirare al vuoto.
 */
const POLESTAR = { x: 960, y: 206 };
const POLESTAR_PORTRAIT = { x: 424, y: 315 };

const INK = "#3a2418";
const BRASS = "#d6a64f";
const BRASS_LIGHT = "#f2d48a";
const BRASS_DARK = "#a8772f";
const NIGHT = "#141c4a";
const INDIGO = "#2d3170";
const INDIGO_DARK = "#20235a";
const TURQUOISE = "#2f9d9a";
const TURQUOISE_LIGHT = "#7fd3c8";
const IVORY = "#efe4c8";
const WOOD = "#5e3a24";
const STONE = "#a9a5c2";

const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;
/** Immagine centrata nell'origine. */
const centered = (href: string, width: number, height = width): string =>
  image(href, -width / 2, -height / 2, width, height);
const group = (className: string, content: string, style = ""): string =>
  `<g class="${className}"${style ? ` style="${style}"` : ""}>${content}</g>`;
const at = (x: number, y: number, content: string): string =>
  `<g transform="translate(${x} ${y})">${content}</g>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, extra = ""): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
const stroked = (width: number): string =>
  `stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"`;
const range = (from: number, to: number, step: number): number[] =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
const sparkle = (x: number, y: number, size = 40): string =>
  image(star, x - size / 2, y - size / 2, size);
/** Punto sul cerchio di raggio r, angolo in gradi da destra in senso orario. */
const polar = (r: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [Math.cos(a) * r, Math.sin(a) * r];
};
const f1 = (n: number): string => n.toFixed(1);

/** Arco acuto con la base in (0, 0) e la cima in (0, -h): gli archi hanno raggio w. */
function arch(w: number, h: number): string {
  const s = h - 0.866 * w;
  return `M ${-w / 2} 0 V ${-s} A ${w} ${w} 0 0 1 0 ${-h} A ${w} ${w} 0 0 1 ${w / 2} ${-s} V 0 Z`;
}

/** Stella a otto punte centrata nell'origine. */
function star8(r: number, inner = 0.55): string {
  const pts = range(0, 15, 1).map((i) => polar(i % 2 === 0 ? r : r * inner, i * 22.5 - 90));
  return `M ${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join(" L ")} Z`;
}

/* --- Sfondo: cielo, cupole, loggia, pavimento ------------------------------ */

/** Le campate della loggia: centri degli archi e dei pilastri. */
const PITCH = 240;
/** Il portale sta fra i due pilastri centrali; poi un pilastro ogni 240. */
const PIERS = range(0, 7, 1).flatMap((j) => [828 + PITCH * j, 452 - PITCH * j]);
const BAYS = PIERS.filter((x) => x >= 828).flatMap((x) => [
  x + PITCH / 2,
  2 * AXIS - x - PITCH / 2,
]);
const OPENING_W = 176;
const OPENING_H = 266;

/** Una cupola persiana lontana: tamburo, calotta acuta a costoloni, pinnacolo. */
function dome(cx: number, base: number, w: number): string {
  const h = w * 0.92;
  const drumH = w * 0.32;
  const cap = `M ${-w / 2} 0 C ${-w / 2} ${-h * 0.62} ${-w * 0.14} ${-h * 0.84} 0 ${-h} C ${w * 0.14} ${-h * 0.84} ${w / 2} ${-h * 0.62} ${w / 2} 0 Z`;
  const ribs = [-0.62, -0.25, 0.25, 0.62]
    .map(
      (k) =>
        `<path d="M ${f1((k * w) / 2)} 0 Q ${f1(k * w * 0.36)} ${f1(-h * 0.62)} 0 ${f1(-h * 0.98)}" fill="none" stroke="${TURQUOISE_LIGHT}" stroke-width="2.5" opacity="0.7"/>`,
    )
    .join("");
  const windows = [-0.28, 0, 0.28]
    .map(
      (k) =>
        `<path d="${arch(w * 0.1, drumH * 0.6)}" transform="translate(${f1(k * w)} ${f1(-drumH * 0.18)})" fill="#ffcf73" opacity="0.85"/>`,
    )
    .join("");
  return at(
    cx,
    base,
    rect(-w * 0.42, -drumH, w * 0.84, drumH, INDIGO, ` ${stroked(3)}`) +
      rect(-w * 0.42, -drumH, w * 0.84, drumH * 0.16, TURQUOISE, ` ${stroked(2.5)}`) +
      windows +
      at(
        0,
        -drumH + 2,
        `<path d="${cap}" fill="${TURQUOISE}" ${stroked(3.5)}/>` +
          ribs +
          // la luna illumina la calotta da sinistra: ombra a destra
          `<path d="M 0 ${-h} C ${w * 0.14} ${-h * 0.84} ${w / 2} ${-h * 0.62} ${w / 2} 0 L ${w * 0.12} 0 C ${w * 0.2} ${-h * 0.5} ${w * 0.08} ${-h * 0.8} 0 ${-h} Z" fill="${INDIGO_DARK}" opacity="0.35"/>` +
          `<path d="M 0 ${-h} V ${-h - w * 0.16}" stroke="${INK}" stroke-width="3"/>` +
          `<circle cy="${-h - w * 0.18}" r="${w * 0.035 + 2}" fill="${BRASS}" ${stroked(2)}/>`,
      ),
  );
}

/** Oltre il parapetto: i tetti del palazzo e le cupole, visti dagli archi. */
function distance(): string {
  const roofs = `<path d="M -1300 ${WALL_TOP} V 388 H -700 V 372 H -380 V 392 H 120 V 366 H 420 V 384 H 900 V 370 H 1240 V 390 H 1700 V 368 H 2600 V ${WALL_TOP} Z" fill="${INDIGO_DARK}" ${stroked(3)}/>`;
  const domes = [
    dome(80, 404, 78),
    dome(-150, 404, 64),
    dome(950, 406, 56),
    dome(1200, 404, 84),
    dome(1430, 404, 64),
  ].join("");
  return roofs + domes;
}

/** Una lanterna appesa nella chiave dell'arco, con l'alone caldo. */
function lantern(cx: number, top: number): string {
  const w = 46;
  const h = (w * 1440) / 930;
  return (
    `<path d="M ${cx} ${top} V ${top + 18}" stroke="${INK}" stroke-width="3"/>` +
    `<ellipse cx="${cx}" cy="${top + 18 + h * 0.55}" rx="${w * 1.1}" ry="${h * 0.75}" fill="url(#os-halo)" class="os-flicker"/>` +
    image(lanternsOn, cx - w / 2, top + 18, w, h)
  );
}

function loggia(): string {
  const top = WALL_TOP + 2;
  const openings = BAYS.map(
    (c) =>
      `<path d="${arch(OPENING_W, OPENING_H)}" transform="translate(${c} ${top})" fill="#000"/>`,
  ).join("");
  const mask =
    `<defs><mask id="os-arches" maskUnits="userSpaceOnUse" x="-1300" y="40" width="3900" height="${top - 40}">` +
    rect(-1300, 40, 3900, top - 40, "#fff") +
    openings +
    `</mask></defs>`;
  const frames = BAYS.map((c) =>
    at(
      c,
      WALL_TOP,
      `<path d="${arch(OPENING_W + 26, OPENING_H + 14)}" fill="none" stroke="${INK}" stroke-width="20"/>` +
        `<path d="${arch(OPENING_W + 26, OPENING_H + 14)}" fill="none" stroke="url(#os-tile)" stroke-width="13"/>` +
        `<path d="${arch(OPENING_W, OPENING_H)}" fill="none" ${stroked(4)}/>` +
        // stella a otto punte nel pennacchio
        at(
          OPENING_W / 2 + 52,
          -OPENING_H + 34,
          `<path d="${star8(16)}" fill="${BRASS}" ${stroked(3)}/>`,
        ) +
        at(
          -OPENING_W / 2 - 52,
          -OPENING_H + 34,
          `<path d="${star8(16)}" fill="${BRASS}" ${stroked(3)}/>`,
        ),
    ),
  ).join("");
  const wall =
    rect(-1300, 40, 3900, top - 40, INDIGO) +
    // fregio di piastrelle sotto il cornicione
    rect(-1300, 64, 3900, 44, "url(#os-tile)", ` ${stroked(4)}`);
  // cornicione con merli a gradini, in pietra chiara
  const merlons = range(-1300, 2600, 40)
    .map(
      (x) =>
        `<path d="M ${x + 6} 42 V 22 H ${x + 12} V 12 H ${x + 28} V 22 H ${x + 34} V 42 Z" fill="${STONE}" ${stroked(3)}/>`,
    )
    .join("");
  const cornice = merlons + rect(-1300, 38, 3900, 26, STONE, ` ${stroked(4)}`);
  // niente lanterna negli archi dell'astrolabio e della stella polare
  const lanterns = BAYS.filter(
    (c) => Math.abs(c - AXIS) < 700 && c !== 332 && Math.abs(c - POLESTAR.x) > 60,
  )
    .map((c) => lantern(c, WALL_TOP - OPENING_H + 2))
    .join("");
  return mask + `<g mask="url(#os-arches)">${wall}</g>` + frames + cornice + lanterns;
}

/** Il parapetto: zoccolo di piastrelle in riquadri, con la copertina di pietra. */
function parapet(): string {
  const panel = 160;
  const panels = range(-1300, 2600, panel)
    .map((x) =>
      rect(
        x + 10,
        WALL_TOP + 16,
        panel - 20,
        FLOOR - WALL_TOP - 30,
        "url(#os-tile)",
        ` ${stroked(3.5)}`,
      ),
    )
    .join("");
  return (
    rect(-1300, WALL_TOP, 3900, FLOOR - WALL_TOP, INDIGO) +
    panels +
    rect(-1300, WALL_TOP - 4, 3900, 16, STONE, ` ${stroked(4)}`)
  );
}

/** Pavimento di pietra in prospettiva, con la linea del meridiano d'ottone. */
function floor(): string {
  const rows = [548, 584, 634, 700, 784, 890, 1020];
  const lines = rows
    .map((y) => `<path d="M -1300 ${y} H 2600" stroke="#8f8aac" stroke-width="3"/>`)
    .join("");
  const rays = range(-2560, 3840, 160)
    .map(
      (x) =>
        `<path d="M ${AXIS + (x - AXIS) * 0.45} ${FLOOR} L ${AXIS + (x - AXIS) * 2.4} 1500" stroke="#8f8aac" stroke-width="3"/>`,
    )
    .join("");
  // la linea del meridiano si allarga verso chi guarda
  const half = (y: number): number => 7 + ((y - FLOOR) / 980) * 40;
  const meridian =
    `<polygon points="${AXIS - half(FLOOR)},${FLOOR} ${AXIS + half(FLOOR)},${FLOOR} ${AXIS + half(1500)},1500 ${AXIS - half(1500)},1500" fill="${BRASS}" ${stroked(3)}/>` +
    rows
      .map((y) => {
        const s = 0.5 + (y - FLOOR) / 300;
        return `<g transform="translate(${AXIS} ${y}) scale(${f1(s * 1.6)} ${f1(s * 0.55)})"><path d="${star8(12)}" fill="${TURQUOISE}" ${stroked(2.5 / s)}/></g>`;
      })
      .join("");
  return (
    rect(-1300, FLOOR, 3900, 1100, STONE) +
    lines +
    rays +
    meridian +
    rect(-1300, FLOOR, 3900, 5, INK) +
    rect(-1300, FLOOR - 2, 3900, 3, BRASS_LIGHT)
  );
}

/** La stella polare con il suo alone, centrata in `pos`. */
function polestarAt(pos: { x: number; y: number }): string {
  return (
    image(glow, pos.x - 110, pos.y - 110, 220, 220) +
    at(pos.x, pos.y, group("os-polestar", centered(polestar, 96)))
  );
}

function background(): string {
  const tile = 44;
  const defs =
    `<defs>` +
    `<pattern id="os-tile" x="0" y="0" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse">${image(tessera, 0, 0, tile + 0.6)}</pattern>` +
    `<radialGradient id="os-halo"><stop offset="0" stop-color="#ffcf73" stop-opacity="0.7"/><stop offset="1" stop-color="#ffcf73" stop-opacity="0"/></radialGradient>` +
    `</defs>`;
  return [
    defs,
    sky("notte-fonda"),
    distance(),
    group("os-hall", loggia() + parapet()),
    floor(),
    // A stanza completata si accende la stella polare, dove punta il quadrante.
    // La posizione cambia con l'inquadratura (vedi `POLESTAR`).
    group(
      "when-on sky-fade",
      group("os-only-landscape", polestarAt(POLESTAR)) +
        group("os-only-portrait", polestarAt(POLESTAR_PORTRAIT)),
    ),
  ].join("");
}

/* --- Pezzi comuni ----------------------------------------------------------- */

/** Anello di ottone con contorno e tacche, centrato nell'origine. */
function graduatedRing(radius: number, ticks: number, width = 12): string {
  const marks = range(0, ticks - 1, 1)
    .map((i) => {
      const deg = (i / ticks) * 360;
      const long = i % 6 === 0;
      const [x0, y0] = polar(radius - (long ? width * 0.6 : width * 0.3), deg);
      const [x1, y1] = polar(radius + width * 0.35, deg);
      return `M ${f1(x0)} ${f1(y0)} L ${f1(x1)} ${f1(y1)}`;
    })
    .join(" ");
  return (
    `<circle r="${radius}" fill="none" stroke="${INK}" stroke-width="${width + 10}"/>` +
    `<circle r="${radius}" fill="none" stroke="${BRASS}" stroke-width="${width}"/>` +
    `<path d="${marks}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" fill="none"/>`
  );
}

/** Un anello d'ottone (cerchio o ellisse) con il contorno scuro. */
const ring = (rx: number, ry: number, width: number, color = BRASS, extra = ""): string =>
  `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${INK}" stroke-width="${width + 8}"${extra}/>` +
  `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${color}" stroke-width="${width}"${extra}/>`;

/* --- L'astrolabio ------------------------------------------------------------- */

/**
 * L'astrolabio: madre d'ottone con il lembo graduato, timpano blu inciso, rete
 * traforata con le punte delle stelle. Origine al centro del disco.
 */
function astrolabe(): string {
  const R = 96;
  const plate = R - 18;
  // timpano: tropici e almucantarat incisi
  const engraving =
    [0.38, 0.7]
      .map(
        (k) =>
          `<circle r="${f1(plate * k)}" fill="none" stroke="${IVORY}" stroke-width="2" opacity="0.45"/>`,
      )
      .join("") +
    range(0, 4, 1)
      .map(
        (i) =>
          `<circle cy="${-8 - i * 9}" r="${20 + i * 13}" fill="none" stroke="${IVORY}" stroke-width="1.6" opacity="0.35"/>`,
      )
      .join("") +
    `<path d="M ${-plate} 0 H ${plate} M 0 ${-plate} V ${plate}" stroke="${IVORY}" stroke-width="1.6" opacity="0.35"/>`;
  // rete: eclittica eccentrica, traverse e punte delle stelle
  const pointers: [number, number, number][] = [
    [-60, 58, 0],
    [10, 46, 1],
    [80, 60, 2],
    [150, 52, 3],
    [215, 62, 1],
    [280, 40, 2],
  ];
  const tips = pointers
    .map(([deg, r, phase]) => {
      const [x, y] = polar(r, deg);
      const [bx, by] = polar(r - 22, deg - 9);
      const [cx, cy] = polar(r - 22, deg + 9);
      return (
        `<path d="M ${f1(bx)} ${f1(by)} Q ${f1((bx + x) / 2)} ${f1((by + y) / 2)} ${f1(x)} ${f1(y)} Q ${f1((cx + x) / 2)} ${f1((cy + y) / 2)} ${f1(cx)} ${f1(cy)} Z" fill="${BRASS}" ${stroked(2.5)}/>` +
        group(
          "os-tip when-off",
          `<circle cx="${f1(x)}" cy="${f1(y)}" r="4" fill="${BRASS_DARK}" ${stroked(2)}/>`,
        ) +
        group(
          `os-star p${phase} when-on`,
          image(glintStar05, x - 22, y - 22, 44) + image(star, x - 9, y - 9, 18),
        )
      );
    })
    .join("");
  const rete =
    ring(46, 46, 6, BRASS, ' cy="-20"') +
    `<path d="M ${-plate + 6} 0 H ${plate - 6} M 0 ${-plate + 6} V ${plate - 6}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M ${-plate + 6} 0 H ${plate - 6} M 0 ${-plate + 6} V ${plate - 6}" stroke="${BRASS}" stroke-width="5" stroke-linecap="round"/>` +
    ring(plate * 0.38, plate * 0.38, 4) +
    tips;
  // trono e anello di sospensione
  const throne =
    `<path d="M -30 ${-R + 6} C -30 ${-R - 22} -12 ${-R - 30} 0 ${-R - 40} C 12 ${-R - 30} 30 ${-R - 22} 30 ${-R + 6} Z" fill="${BRASS}" ${stroked(4)}/>` +
    at(0, -R - 14, `<path d="${star8(9)}" fill="${TURQUOISE}" ${stroked(2)}/>`) +
    `<circle cy="${-R - 52}" r="12" fill="none" stroke="${INK}" stroke-width="11"/>` +
    `<circle cy="${-R - 52}" r="12" fill="none" stroke="${BRASS}" stroke-width="5"/>`;
  return (
    throne +
    `<circle r="${R + 6}" fill="${BRASS}" ${stroked(6)}/>` +
    `<circle r="${plate}" fill="${NIGHT}" ${stroked(4)}/>` +
    `<defs><clipPath id="os-plate-clip"><circle r="${plate - 2}"/></clipPath></defs>` +
    `<g clip-path="url(#os-plate-clip)">${engraving}</g>` +
    graduatedRing(R - 6, 36, 12) +
    group("os-rete", rete) +
    `<circle r="7" fill="${BRASS_LIGHT}" ${stroked(3)}/>`
  );
}

/** L'astrolabio appeso con una corda alla chiave dell'arco. */
function hangingAstrolabe(): string {
  return (
    `<path d="M 0 -172 V -160" stroke="${INK}" stroke-width="4"/>` +
    // in verticale pende dal fregio, con una corda più lunga
    group("os-only-portrait", `<path d="M 0 -560 V -172" stroke="${INK}" stroke-width="4"/>`) +
    group("bounce", astrolabe())
  );
}

/* --- La sfera armillare --------------------------------------------------------- */

/**
 * La sfera armillare su colonna: orizzonte e meridiano fissi, l'anello coluro
 * che gira attorno all'asse del mondo, l'eclittica turchese e la Terra al
 * centro. Origine al centro della base, sul pavimento.
 */
function armillary(): string {
  const CY = -236;
  const R = 92;
  const tilt = -23;
  const base =
    `<ellipse cy="4" rx="96" ry="10" fill="${INK}" opacity="0.28"/>` +
    rect(-70, -26, 140, 26, STONE, ` ${stroked(4)}`) +
    rect(-50, -48, 100, 24, STONE, ` ${stroked(4)}`) +
    `<path d="M -16 -48 L -10 ${CY + R - 4} H 10 L 16 -48 Z" fill="${BRASS}" ${stroked(4)}/>` +
    rect(-24, -64, 48, 18, BRASS, ` ${stroked(3.5)} rx="5"`) +
    rect(-20, -150, 40, 14, BRASS, ` ${stroked(3.5)} rx="5"`);
  // orizzonte: metà dietro e metà davanti alla sfera
  const horizonBack = `<path d="M ${-R - 16} 0 A ${R + 16} 22 0 0 1 ${R + 16} 0" fill="none" stroke="${INK}" stroke-width="18"/><path d="M ${-R - 16} 0 A ${R + 16} 22 0 0 1 ${R + 16} 0" fill="none" stroke="${BRASS_DARK}" stroke-width="10"/>`;
  const horizonFront = `<path d="M ${-R - 16} 0 A ${R + 16} 22 0 0 0 ${R + 16} 0" fill="none" stroke="${INK}" stroke-width="18"/><path d="M ${-R - 16} 0 A ${R + 16} 22 0 0 0 ${R + 16} 0" fill="none" stroke="${BRASS}" stroke-width="10"/>`;
  const axisLen = R + 26;
  const inner =
    `<g transform="rotate(${tilt})">` +
    // l'asse del mondo
    `<path d="M 0 ${-axisLen} V ${axisLen}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M 0 ${-axisLen} V ${axisLen}" stroke="${BRASS_LIGHT}" stroke-width="3" stroke-linecap="round"/>` +
    `<circle cy="${-axisLen}" r="6" fill="${BRASS}" ${stroked(3)}/><circle cy="${axisLen}" r="6" fill="${BRASS}" ${stroked(3)}/>` +
    // equatore e tropici
    ring(R - 8, 16, 5) +
    `<g transform="translate(0 -38)">${ring((R - 8) * 0.92, 14, 3)}</g>` +
    `<g transform="translate(0 38)">${ring((R - 8) * 0.92, 14, 3)}</g>` +
    // il coluro che gira
    group("os-colure", ring(16, R - 8, 6) + ring(R - 8, R - 8, 0.01)) +
    // l'eclittica smaltata, inclinata rispetto all'equatore
    `<g transform="rotate(${-tilt * 2 + 0})">${ring(R - 4, 24, 9, TURQUOISE)}</g>` +
    `</g>`;
  const earth =
    `<circle r="20" fill="${TURQUOISE_LIGHT}" ${stroked(4)}/>` +
    `<path d="M -12 -6 q 6 -8 12 -2 q 4 6 10 2 M -10 10 q 8 -4 14 4" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`;
  return (
    base +
    at(
      0,
      CY,
      horizonBack +
        group("when-on", centered(glow, 260)) +
        ring(R, R, 10) +
        inner +
        earth +
        horizonFront +
        group("when-on sparkles", sparkle(R + 10, -R + 6, 32) + sparkle(-R - 12, -24, 26)),
    )
  );
}

/* --- Il globo celeste ----------------------------------------------------------- */

/**
 * Il globo celeste su un cavalletto di legno, con il cerchio dell'orizzonte e
 * il mezzo meridiano d'ottone. Le costellazioni stanno su una fascia che
 * scorre dentro il globo. Origine al centro della base, sul pavimento.
 */
function globe(): string {
  const CY = -206;
  const R = 78;
  const legs =
    `<ellipse cy="4" rx="100" ry="10" fill="${INK}" opacity="0.28"/>` +
    `<path d="M -70 0 L -40 ${CY + 40} M 70 0 L 40 ${CY + 40} M -14 0 L -8 ${CY + 50} M 14 0 L 8 ${CY + 50}" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>` +
    `<path d="M -70 0 L -40 ${CY + 40} M 70 0 L 40 ${CY + 40}" stroke="${WOOD}" stroke-width="11" stroke-linecap="round"/>` +
    `<path d="M -52 -60 H 52" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>` +
    `<path d="M -52 -60 H 52" stroke="${WOOD}" stroke-width="6" stroke-linecap="round"/>`;
  // costellazioni: tre giri di cielo affiancati, così lo scorrimento non lascia buchi
  const constellation = (dx: number): string => {
    const figures: [number, number][][] = [
      [
        [-60, -30],
        [-40, -44],
        [-18, -36],
        [-8, -12],
        [-30, 4],
      ],
      [
        [20, 20],
        [38, 6],
        [58, 18],
        [52, 44],
      ],
      [
        [-50, 40],
        [-28, 52],
        [-4, 46],
      ],
      [
        [10, -56],
        [30, -40],
        [62, -46],
      ],
    ];
    return figures
      .map(
        (pts) =>
          `<path d="M ${pts.map(([x, y]) => `${x + dx} ${y}`).join(" L ")}" fill="none" stroke="${IVORY}" stroke-width="2" opacity="0.55"/>` +
          pts.map(([x, y]) => `<circle cx="${x + dx}" cy="${y}" r="3.4" fill="#fff4cc"/>`).join(""),
      )
      .join("");
  };
  const W = 2 * R;
  const band = (dx: number): string =>
    `<path d="M ${-R + dx} 6 C ${-R / 2 + dx} -26 ${R / 2 + dx} 38 ${R + dx} 6" fill="none" stroke="${TURQUOISE}" stroke-width="12" opacity="0.65"/>` +
    constellation(dx);
  const sky_ = range(-1, 1, 1)
    .map((k) => band(k * W))
    .join("");
  return (
    legs +
    at(
      0,
      CY,
      group("when-on", centered(glow, 250)) +
        `<circle r="${R}" fill="${NIGHT}" ${stroked(5)}/>` +
        `<defs><clipPath id="os-globe-clip"><circle r="${R - 2}"/></clipPath>` +
        `<radialGradient id="os-globe-shade" cx="0.35" cy="0.3" r="0.75"><stop offset="0" stop-color="#6f7cd0" stop-opacity="0.45"/><stop offset="0.6" stop-color="${NIGHT}" stop-opacity="0"/><stop offset="1" stop-color="#05061a" stop-opacity="0.6"/></radialGradient></defs>` +
        `<g clip-path="url(#os-globe-clip)">` +
        group("os-sky-off when-off", sky_) +
        group("os-sky when-on", group("os-sky-glow", sky_)) +
        `<circle r="${R}" fill="url(#os-globe-shade)"/>` +
        `</g>` +
        // il mezzo meridiano d'ottone con i perni dell'asse
        `<path d="M ${-R * 0.5} ${-R - 12} A ${R + 14} ${R + 14} 0 0 1 ${R * 0.5} ${R + 12}" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round" transform="rotate(-20)"/>` +
        `<path d="M ${-R * 0.5} ${-R - 12} A ${R + 14} ${R + 14} 0 0 1 ${R * 0.5} ${R + 12}" fill="none" stroke="${BRASS}" stroke-width="8" stroke-linecap="round" transform="rotate(-20)"/>` +
        // l'orizzonte di legno, davanti al globo
        `<path d="M ${-R - 22} 30 A ${R + 22} 20 0 0 0 ${R + 22} 30" fill="none" stroke="${INK}" stroke-width="20"/>` +
        `<path d="M ${-R - 22} 30 A ${R + 22} 20 0 0 0 ${R + 22} 30" fill="none" stroke="${WOOD}" stroke-width="11"/>` +
        `<path d="M ${-R - 22} 30 A ${R + 22} 20 0 0 0 ${R + 22} 30" fill="none" stroke="${BRASS}" stroke-width="2" stroke-dasharray="3 9"/>` +
        group("when-on sparkles", sparkle(R + 8, -R + 4, 30) + sparkle(-R - 6, -R + 30, 24)),
    )
  );
}

/* --- Il quadrante murale (uscita) ---------------------------------------------- */

/**
 * Il quadrante: due bracci di pietra e ottone ad angolo retto e l'arco graduato
 * fra di loro, sul suo zoccolo. L'alidada con i due mirini gira attorno al
 * perno. Disegnato con il perno in basso a destra e l'arco da sinistra (0°,
 * orizzonte) all'alto (90°, zenit); nella scena orizzontale è specchiato.
 */
function quadrant(): string {
  const { r } = QUAD;
  const arcPath = `M ${-r} 0 A ${r} ${r} 0 0 1 0 ${-r}`;
  const ticks = range(0, 18, 1)
    .map((i) => {
      const deg = 180 + i * 5;
      const long = i % 3 === 0;
      const [x0, y0] = polar(r - (long ? 16 : 9), deg);
      const [x1, y1] = polar(r + 5, deg);
      return `M ${f1(x0)} ${f1(y0)} L ${f1(x1)} ${f1(y1)}`;
    })
    .join(" ");
  const frame =
    // traversa diagonale di rinforzo
    `<path d="M ${-r * 0.72} ${-r * 0.1} L ${-r * 0.1} ${-r * 0.72}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>` +
    `<path d="M ${-r * 0.72} ${-r * 0.1} L ${-r * 0.1} ${-r * 0.72}" stroke="${BRASS_DARK}" stroke-width="8" stroke-linecap="round"/>` +
    // bracci
    `<path d="M ${-r - 6} 0 H 8 M 0 8 V ${-r - 6}" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>` +
    `<path d="M ${-r - 6} 0 H 8 M 0 8 V ${-r - 6}" stroke="${STONE}" stroke-width="13" stroke-linecap="round"/>` +
    // arco graduato
    `<path d="${arcPath}" fill="none" stroke="${INK}" stroke-width="30"/>` +
    `<path d="${arcPath}" fill="none" stroke="${BRASS}" stroke-width="20"/>` +
    `<path d="${ticks}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>` +
    at(-r * 0.36, -r * 0.36, `<path d="${star8(14)}" fill="${TURQUOISE}" ${stroked(3)}/>`);
  // L'alidada punta verso sinistra e ruota in senso orario verso l'alto.
  const L = r + 30;
  const vane = (x: number): string => rect(x - 4, -16, 8, 32, BRASS, ` ${stroked(3)} rx="2"`);
  const alidade =
    `<path d="M 8 0 H ${-L}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>` +
    `<path d="M 8 0 H ${-L}" stroke="${BRASS_LIGHT}" stroke-width="8" stroke-linecap="round"/>` +
    vane(-40) +
    vane(-L + 10) +
    group(
      "when-on",
      // la linea di mira prosegue verso la stella
      `<path d="M ${-L - 14} 0 H ${-L - 70}" stroke="${IVORY}" stroke-width="3" stroke-dasharray="6 10" opacity="0.8"/>` +
        `<g class="os-pulse" transform="translate(${-L - 4} 0)">${centered(glintStar06, 96)}</g>`,
    );
  const plinth =
    `<ellipse cx="${-r / 2}" cy="38" rx="${r / 2 + 60}" ry="10" fill="${INK}" opacity="0.28"/>` +
    rect(-r - 30, 12, r + 60, 24, STONE, ` ${stroked(4)}`);
  return (
    plinth + frame + group("os-alidade", alidade) + `<circle r="11" fill="${BRASS}" ${stroked(4)}/>`
  );
}

/**
 * L'uscita: il portale comune, aperto sulla notte, e davanti a destra il
 * quadrante murale. Origine in alto al centro (x = 640 nella scena).
 */
function quadrantExit(): string {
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
    rect(door.x, door.y, door.half * 2, door.height, NIGHT) +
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
  return (
    group("os-portal", image(portal, -width / 2, top, width, height)) +
    nightView +
    leaf(-1) +
    leaf(1) +
    // In verticale il quadrante sta a sinistra del portale, più piccolo e non specchiato,
    // perché a destra c'è la sfera armillare.
    group(
      "os-only-landscape",
      `<g transform="translate(${QUAD.x} ${QUAD.y}) scale(-1 1)">${quadrant()}</g>`,
    ) +
    group(
      "os-only-portrait",
      `<g transform="translate(${-QUAD.x + 36} ${QUAD.y - 50}) scale(0.7)">${quadrant()}</g>`,
    )
  );
}

export const OBSERVATORY: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: {
        astrolabe: { x: 332, y: 246, scale: 0.55 },
        quadrant: { x: 640, y: 0, scale: 1 },
        globe: { x: 236, y: FLOOR + 92, scale: 0.88 },
        armillary: { x: 1110, y: FLOOR + 92, scale: 0.96 },
      },
    },
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: {
        astrolabe: { x: 866, y: 300, scale: 0.42 },
        quadrant: { x: 640, y: 0, scale: 1 },
        globe: { x: 470, y: 800, scale: 0.72 },
        armillary: { x: 800, y: 800, scale: 0.68 },
      },
    },
  },
  background,
  artwork: {
    astrolabe: hangingAstrolabe,
    quadrant: quadrantExit,
    globe: () => group("bounce", globe()),
    armillary: () => group("bounce", armillary()),
  },
  layers: ["quadrant", "astrolabe", "globe", "armillary"],
  icons: {
    astrolabe: `<img src="${iconAstrolabe}" alt="" />`,
    armillary: `<img src="${iconArmillary}" alt="" />`,
    globe: `<img src="${iconGlobe}" alt="" />`,
    quadrant: `<img src="${iconQuadrant}" alt="" />`,
  },
};
