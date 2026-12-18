/**
 * Il cortile delle fontane (capitolo 1, mattina).
 *
 * Un cortile all'aperto sotto il cielo del mattino (`sky("mattina")`), alla
 * maniera dell'Alhambra di Granada (portico in `arcade()`). In fondo
 * il portico ad archi sta in ombra fresca (più scuro, freddo e poco saturo, come
 * la torre); davanti il cortile è in pieno sole: lastricato di pietra chiara a
 * lastre grandi con una fascia di zellige, fontanelle a calice e anfore ai lati
 * perché gli schermi larghi non restino vuoti. I meccanismi sono chiari e
 * colorati e si staccano dal portico anche da spenti.
 *
 * È un solo impianto d'acqua. Una canaletta incassata nel pavimento corre
 * davanti ai meccanismi e sfocia nella vasca del portale (è l'albero di
 * trasmissione della torre): ognuno dei meccanismi ne riempie il proprio tratto
 * quando si accende, in qualunque ordine. Da spenti l'acqua non manca: è
 * **bloccata**, come vetro azzurro opaco, con gocce e getti sospesi. I quattro
 * meccanismi, di sagoma diversa, sono:
 *
 * - `dry`: un salsabil, la lastra di marmo a onde su cui scorre un velo d'acqua;
 *   spento il velo è fermo a metà lastra, acceso scende e riempie la vasca;
 * - `channels`: tre condotte d'ottone che scendono da un collettore, con tre
 *   grandi volantini rossi; spente le gocce restano sospese sotto le bocche,
 *   accese i volantini girano e l'acqua scorre nei tubi e cade nella canaletta;
 * - `well`: una noria, la ruota a secchi, con un piccolo acquedotto a un arco;
 *   spenta è ferma, con un secchio rovesciato e l'acqua sospesa a mezz'aria,
 *   accesa gira lenta e i secchi versano nell'acquedotto;
 * - `grand` (l'uscita): la vasca bassa di marmo davanti al portale; spenta è uno
 *   specchio solido e opaco con poche righe di riflesso (ci si cammina sopra),
 *   accesa si scioglie, scorre, riflette il cielo e le ante si aprono.
 *
 * Il portale e le ante sono quelli comuni a tutte le sale (`assets/portale/`),
 * il muro basso e il cielo della porta immagini già usate dalla torre; l'acqua è
 * fatta di tessere Kenney (CC0). Le fontanelle a calice, le due anfore dei lati
 * e la noria (ruota e mozzo) sono clipart Openclipart
 * CC0, ombreggiate a fasce come il forno della cucina; il cavalletto della noria
 * è un raccordo SVG. Si disegnano in codice (raccordi: nessun pack li ha) il
 * portico e la galleria in ombra, l'acqua nelle coppe, i secchi (cilindri a fasce), la fascia d'acqua che sommerge la noria, il
 * lastricato e lo zellige, le vasche di marmo, la lastra, le condotte e i
 * volantini, l'acquedotto (pilone di conci con arco a ghiera, acequia di pietra,
 * trave e puntone di legno), la canaletta. Il tratto d'acqua della canaletta
 * segue l'inquadratura con `data-layout`, come il gradino della torre. Niente
 * stelline di completamento: a stanza completata si accende il sole nel cielo, i
 * pesci tornano nella vasca e la canaletta luccica. Crediti in `CREDITS.md`.
 */
import "./fountains.css";
import type { SceneDefinition } from "../scene";
import { sky } from "./sky";
import { waterSurface } from "../water";
import anforaTerracotta from "../assets/fountains/anfora-terracotta.svg";
import anforaTurchese from "../assets/fountains/anfora-turchese.svg";
import calice from "../assets/fountains/calice.svg";
import cavalletto from "../assets/fountains/cavalletto.svg";
import bubbleDot from "../assets/fountains/bubble_dot.svg";
import bubbleRing from "../assets/fountains/bubble_ring.svg";
import fishOrange from "../assets/fountains/fish_orange.svg";
import noriaMozzo from "../assets/fountains/noria-mozzo.svg";
import noriaRuota from "../assets/fountains/noria-ruota.svg";
import plank from "../assets/fountains/plank.svg";
import valveHub from "../assets/fountains/valve_hub.png";
import water from "../assets/fountains/water.svg";
import waterTop from "../assets/fountains/water_top.svg";
import dado from "../assets/tower/arch/dado.png";
import doorLeft from "../assets/portale/door-left.svg";
import doorRight from "../assets/portale/door-right.svg";
import portal from "../assets/portale/portal.svg";
import wall from "../assets/tower/arch/wall.png";
import doorSky from "../assets/tower/kenney/sky_clouds.svg";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
/** Cima del muro basso: da qui in su la loggia è aperta sul cielo. */
const WALL_TOP = 412;
const INK = "#3a2418";
const WATER = "#7ccbff";
/** Acqua bloccata: vetro azzurro opaco. */
const GLASS = "#5db4ee";
const MARBLE = "#f3e8d2";
const MARBLE_LIGHT = "#fffaf0";
const MARBLE_SHADE = "#dcc9a4";
const MARBLE_DEEP = "#b9a584";
const BRASS = "#e0a444";
const BRASS_LIGHT = "#f8d98a";
const BRASS_DARK = "#b87a26";
const RED = "#e2573a";

type Place = { x: number; y: number; scale: number };
type Layout = "landscape" | "portrait";

/**
 * Dove stanno i meccanismi. Il canale, le vasche e la canaletta (in coordinate
 * di scena) leggono qui i posti per disegnarsi nel livello giusto.
 */
const PLACES: Record<Layout, Record<string, Place>> = {
  landscape: {
    channels: { x: 0, y: 0, scale: 1 },
    grand: { x: 640, y: 0, scale: 1 },
    dry: { x: 215, y: FLOOR, scale: 1 },
    well: { x: 930, y: FLOOR, scale: 1 },
  },
  portrait: {
    channels: { x: 0, y: 0, scale: 1 },
    grand: { x: 640, y: 0, scale: 1 },
    dry: { x: 490, y: 772, scale: 0.62 },
    well: { x: 792, y: 782, scale: 0.58 },
  },
};

/** La canaletta: cornice, incavo e quota dell'acqua (coordinate di scena). */
const CANAL = { x0: 100, x1: 1200, top: 616, height: 34, waterTop: 626, waterHeight: 16 };

/** Tratti di canaletta, per meccanismo e inquadratura (x0, x1). */
const SEGMENTS: Record<Layout, Record<string, [number, number]>> = {
  landscape: {
    dry: [CANAL.x0 + 8, 340],
    channels: [340, 480],
    grand: [480, 800],
    well: [800, CANAL.x1 - 8],
  },
  // In verticale la prima vasca sta sotto la canaletta: il suo tratto è quello di sinistra.
  portrait: {
    dry: [CANAL.x0 + 8, 480],
    channels: [340, 480],
    grand: [480, 800],
    well: [800, CANAL.x1 - 8],
  },
};

const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;
const group = (className: string, content: string): string =>
  `<g class="${className}">${content}</g>`;
const at = (x: number, y: number, content: string): string =>
  `<g transform="translate(${x} ${y})">${content}</g>`;
/** Finestra che ritaglia il contenuto (le coordinate interne ripartono da 0). */
const clip = (x: number, y: number, w: number, h: number, content: string): string =>
  `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${content}</svg>`;
const range = (from: number, to: number, step: number): number[] =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** Contorno uniforme di tutte le forme (circa 4 a schermo). */
const O = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const O3 = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const rect = (
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  r = 0,
  outline = O,
): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${outline}/>`;
const circle = (x: number, y: number, r: number, fill: string, outline = O): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${outline}/>`;
const path = (d: string, fill: string, outline = O): string =>
  `<path d="${d}" fill="${fill}" ${outline}/>`;
const line = (d: string, color: string, width: number): string =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shadow = (cx: number, cy: number, rx: number, ry = 9): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" opacity="0.24"/>`;

/** Fascia orizzontale ottenuta ripetendo un'immagine. */
function tiled(id: string, href: string, y: number, w: number, h: number, height = h): string {
  return (
    `<defs><pattern id="${id}" x="0" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${image(href, 0, 0, w + 0.5, h + 0.5)}</pattern></defs>` +
    `<rect x="-1300" y="${y}" width="3900" height="${height}" fill="url(#${id})"/>`
  );
}

/** Il disegno di un livello in coordinate di scena, per l'inquadratura data. */
function inScene(layout: Layout, kind: string, content: string): string {
  const { x, y, scale } = PLACES[layout][kind] ?? { x: 0, y: 0, scale: 1 };
  return group(
    `fo-only-${layout}`,
    `<g transform="scale(${1 / scale}) translate(${-x} ${-y})">${content}</g>`,
  );
}

/* --- Acqua ---------------------------------------------------------------- */

/**
 * Acqua a doppia mappa di Voronoi in tempo reale (vedi `water.ts`): fondo
 * piatto e sopra la superficie calcolata dallo shader. `fast` per i canali
 * stretti. Senza WebGL resta il colore di fondo.
 */
function waterRows(width: number, height: number, fast = false): string {
  return (
    `<rect width="${width}" height="${height}" fill="${WATER}"/>` +
    waterSurface(width, height, { fast }) +
    `<rect width="${width}" height="6" fill="${INK}" opacity="0.18"/>`
  );
}

let streamId = 0;

/**
 * Un filo d'acqua verticale (rettangolo arrotondato col contorno) con dentro la
 * cascata dello shader, in scala. `className` porta l'oscillazione in CSS;
 * `foam` mette la schiuma di labbro e base.
 */
function streamWater(x: number, y: number, w: number, h: number): string {
  const id = `fo-stream-${streamId++}`;
  const inset = 1;
  const iw = w - 2 * inset;
  const ih = h - 2 * inset;
  return (
    `<g>` +
    `<defs><clipPath id="${id}"><rect x="${x + inset}" y="${y + inset}" width="${iw}" height="${ih}" rx="${w / 2 - inset}"/></clipPath></defs>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${WATER}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
    `<g clip-path="url(#${id})"><g transform="translate(${x + inset} ${y + inset})">` +
    waterSurface(iw, ih, { fall: { top: iw / 2, bottom: iw / 2 } }) +
    `</g></g></g>`
  );
}

/**
 * Particelle: gocce che partono da (x, y), salgono di `rise`, vanno di lato
 * fino a `spread` e ricadono di `fall` (0 = alla quota di partenza). Poche e
 * piccole; le traiettorie sono in CSS (vedi `.fo-spray`). `period` in secondi.
 */
function spray(
  x: number,
  y: number,
  {
    count,
    spread,
    rise,
    fall = 0,
    period = 1.6,
    r = 2,
  }: {
    count: number;
    spread: number;
    rise: number;
    fall?: number;
    period?: number;
    r?: number;
  },
): string {
  const frac = (i: number, k: number): number => (i * k) % 1;
  return Array.from({ length: count }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const dx = side * spread * (0.35 + 0.65 * frac(i + 1, 0.618));
    const h = rise * (0.6 + 0.4 * frac(i + 1, 0.414));
    const dur = period * (0.85 + 0.3 * frac(i + 1, 0.731));
    const delay = -(i / count) * dur;
    return (
      `<g transform="translate(${x} ${y})"><g class="fo-spray" style="--dx:${dx.toFixed(1)}px;--dur:${dur.toFixed(2)}s;--delay:${delay.toFixed(2)}s">` +
      `<circle class="fo-drop" r="${(r * (0.75 + 0.5 * frac(i + 1, 0.277))).toFixed(1)}" fill="#a8dcff" stroke="#4aa3e0" stroke-width="0.8" style="--rise:${h.toFixed(1)}px;--fall:${fall}px"/></g></g>`
    );
  }).join("");
}

/** Anelli che si allargano sull'acqua attorno a (x, y); `rx` e `ry` sono quelli finali. */
const ripples = (x: number, y: number, rx: number, ry: number): string =>
  [0, -1.1]
    .map(
      (delay) =>
        `<ellipse class="fo-ripple" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="#eaf6ff" stroke-width="1.6" style="animation-delay:${delay}s"/>`,
    )
    .join("");

/** Acqua bloccata: vetro azzurro opaco con poche righe di luce fisse. */
function glass(width: number, height: number, streaks = 2): string {
  const bars = Array.from({ length: streaks }, (_, i) => {
    const w = 18 + ((i * 13) % 22);
    const x = ((i * 0.37 + 0.12) % 0.8) * width + 6;
    const y = 6 + ((i * 0.43) % 0.7) * (height - 14);
    return `<rect x="${x}" y="${y}" width="${w}" height="3.5" rx="1.75" fill="#ffffff" opacity="0.85"/>`;
  }).join("");
  return `<rect width="${width}" height="${height}" fill="${GLASS}"/><rect width="${width}" height="5" fill="${INK}" opacity="0.16"/>${bars}`;
}

/** Linee chiare che scorrono, per il velo d'acqua e i riflessi. */
const glints = (xs: number[], y: number, width: number, className: string): string =>
  xs
    .map(
      (x, i) =>
        `<rect class="${className}${i % 2 ? " t2" : ""}" x="${x}" y="${y + (i % 3) * 7}" width="${width}" height="3.5" rx="1.75" fill="#ffffff" opacity="0.8"/>`,
    )
    .join("");

const bubble = (x: number, y: number, size: number, variant: 1 | 2 | 3 = 1, ring = false): string =>
  `<g class="fo-bubble t${variant}">${image(ring ? bubbleRing : bubbleDot, x, y, size)}</g>`;

/** Goccia sospesa: opaca, con il contorno e un riflesso. */
const drop = (x: number, y: number, s = 1): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M 0 -11 C 7 -2 9 3 9 6 C 9 11 5 14 0 14 C -5 14 -9 11 -9 6 C -9 3 -7 -2 0 -11 Z" fill="${GLASS}" ${O3}/><path d="M -4 4 Q -4 8 -1 9" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>`;

/* --- Marmo: vasche, cornici ----------------------------------------------- */

interface Basin {
  /** Centro e larghezza. */
  cx: number;
  width: number;
  /** Cima del bordo lontano. */
  top: number;
  /** Altezza dell'acqua (o del fondo) che si vede dentro la vasca. */
  inner: number;
  /** Altezza della fronte. */
  face: number;
  /** Contenuto della vasca, nelle coordinate della sua finestra (0, 0, larghezza, altezza). */
  inside: (width: number, height: number) => string;
  /** Disegnato dietro il bordo vicino (la ruota, i getti). */
  between?: string;
  /** Disegnato sulla fronte (bocche, archetti), in coordinate della vasca. */
  onFace?: (faceTop: number, bottom: number) => string;
}

/**
 * Una vasca bassa di marmo vista di fronte e un po' dall'alto: bordo chiaro
 * tutto attorno, incavo con l'acqua, labbro vicino e fronte con un riquadro
 * scolpito. Restituisce anche dove stanno la finestra dell'acqua e il fondo.
 */
function basin({ cx, width, top, inner, face, inside, between = "", onFace }: Basin): {
  svg: string;
  bottom: number;
  window: { x: number; y: number; w: number; h: number };
} {
  const x0 = cx - width / 2;
  const innerTop = top + 16;
  const nearTop = innerTop + inner;
  const lipBottom = nearTop + 20;
  const faceTop = lipBottom - 4;
  const bottom = faceTop + face;
  const win = { x: x0 + 11, y: innerTop, w: width - 22, h: inner + 8 };
  const svg =
    shadow(cx, bottom + 2, width * 0.58) +
    // corpo di marmo con il bordo lontano e le testate
    rect(x0, top, width, lipBottom - top, MARBLE, 11) +
    `<rect x="${x0 + 6}" y="${top + 4}" width="${width - 12}" height="4" rx="2" fill="${MARBLE_LIGHT}"/>` +
    // incavo
    clip(win.x, win.y, win.w, win.h, inside(win.w, win.h)) +
    `<rect x="${win.x}" y="${win.y}" width="${win.w}" height="${inner}" rx="5" fill="none" ${O}/>` +
    between +
    // labbro vicino
    rect(x0, nearTop, width, 22, MARBLE, 10) +
    `<rect x="${x0 + 7}" y="${nearTop + 4}" width="${width - 14}" height="4" rx="2" fill="${MARBLE_LIGHT}"/>` +
    // fronte con riquadro scolpito
    rect(x0 + 5, faceTop, width - 10, face, MARBLE_SHADE, 6) +
    `<rect x="${x0 + 13}" y="${faceTop + 7}" width="${width - 26}" height="${Math.max(8, face - 14)}" rx="4" fill="none" stroke="${MARBLE_DEEP}" stroke-width="3"/>` +
    `<rect x="${x0 + 5}" y="${faceTop}" width="${width - 10}" height="7" rx="3" fill="${INK}" opacity="0.16"/>` +
    (onFace?.(faceTop, bottom) ?? "");
  return { svg, bottom, window: win };
}

/** Fondo asciutto di marmo, per le vasche vuote. */
function stoneBed(width: number, height: number): string {
  return (
    `<rect width="${width}" height="${height}" fill="#d3c3a6"/>` +
    `<rect width="${width}" height="10" fill="${INK}" opacity="0.2"/>` +
    `<rect y="${height * 0.55}" width="${width}" height="3" fill="${MARBLE_DEEP}" opacity="0.7"/>`
  );
}

/**
 * Bocca di bronzo sulla fronte di una vasca (`y` locale, con il pavimento a 0):
 * da spenta resta una goccia sospesa, da accesa un filo cade nella canaletta.
 * Solo nell'inquadratura orizzontale, dove la canaletta sta davanti.
 */
function spout(x: number, y: number): string {
  const fall = CANAL.waterTop - FLOOR - (y + 13);
  return (
    rect(x - 9, y - 5, 18, 12, BRASS, 4, O3) +
    rect(x - 5, y + 5, 10, 8, BRASS_DARK, 3, O3) +
    group(
      "fo-only-landscape",
      group("when-off", drop(x, y + 24, 0.7)) +
        group(
          "when-on",
          streamWater(x - 4, y + 12, 8, fall) +
            spray(x, y + 12 + fall, { count: 3, spread: 9, rise: 7, period: 0.9, r: 1.5 }),
        ),
    )
  );
}

/* --- Sfondo: cielo, portico in ombra, pavimento al sole -------------------- */

/** Cornice di pietra: fascia con luce in alto, ombra in basso e dentelli. */
function cornice(id: string, y: number, h: number): string {
  return (
    `<defs><pattern id="${id}" x="0" y="${y}" width="28" height="${h}" patternUnits="userSpaceOnUse"><rect x="5" y="${h * 0.56}" width="18" height="${h * 0.3}" rx="3" fill="#b9a584" opacity="0.7"/></pattern></defs>` +
    `<rect x="-1300" y="${y}" width="3900" height="${h}" fill="#e4d6ba"/>` +
    `<rect x="-1300" y="${y}" width="3900" height="${h * 0.22}" fill="#f6ecd6"/>` +
    `<rect x="-1300" y="${y}" width="3900" height="${h}" fill="url(#${id})"/>` +
    `<line x1="-1300" y1="${y}" x2="2600" y2="${y}" stroke="${INK}" stroke-width="4"/>` +
    `<line x1="-1300" y1="${y + h}" x2="2600" y2="${y + h}" stroke="${INK}" stroke-width="4"/>`
  );
}

/**
 * Il portico, come nel patio dei Leoni dell'Alhambra: archi a tutto sesto
 * rialzati con l'intradosso a lobi (i mocárabes), su colonne sottili binate;
 * sopra gli archi lo stucco traforato a rombi (la sebka), in cima la gronda di
 * coppi. Dietro gli archi la galleria in ombra: soffitto di legno a cassettoni,
 * stucco, zoccolo di piastrelle (alicatado) e le porte buie delle sale, che
 * riempiono l'apertura a lobi.
 */
function arcade(): { shade: string; garden: string } {
  const SPRING = 262;
  const HALF = 90;
  const LOBES = 9;
  const TOP = 120;
  // Il portale (larghezza 316) è tra le due prime colonne; poi una ogni 240.
  const piers: number[] = [];
  for (let j = 0; j < 12; j += 1) piers.push(828 + 240 * j, 452 - 240 * j);
  const centers = piers.filter((p) => p >= 828).map((p) => p + 120);
  const bays = [...centers, ...centers.map((c) => 1280 - c)];
  /** Apertura: piedritti dritti e arco a lobi (ogni lobo sporge verso il muro). */
  const opening = (cx: number, bottom: number): string => {
    const lobe = HALF * Math.sin(Math.PI / (2 * LOBES)) * 1.18;
    let d = `M ${cx - HALF} ${bottom} L ${cx - HALF} ${SPRING}`;
    for (let k = 1; k <= LOBES; k += 1) {
      const a = Math.PI + (Math.PI * k) / LOBES;
      const x = cx + HALF * Math.cos(a);
      const y = SPRING + HALF * Math.sin(a);
      d += ` A ${lobe.toFixed(1)} ${lobe.toFixed(1)} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return `${d} L ${cx + HALF} ${bottom}`;
  };

  const mask =
    `<defs><mask id="fo-arches" maskUnits="userSpaceOnUse" x="-1300" y="${TOP}" width="3900" height="${WALL_TOP + 10 - TOP}">` +
    `<rect x="-1300" y="${TOP}" width="3900" height="${WALL_TOP + 10 - TOP}" fill="#fff"/>` +
    bays.map((c) => `<path d="${opening(c, WALL_TOP + 10)} Z" fill="#000"/>`).join("") +
    `</mask>` +
    // Sebka: rete di rombi intagliata nello stucco.
    `<pattern id="fo-sebka" x="0" y="${TOP}" width="40" height="48" patternUnits="userSpaceOnUse">` +
    `<rect width="40" height="48" fill="#f1e2c4"/>` +
    `<path d="M 20 2 L 38 24 L 20 46 L 2 24 Z" fill="#e2cda4" stroke="#b9a07a" stroke-width="2"/>` +
    `<path d="M 20 12 L 30 24 L 20 36 L 10 24 Z" fill="#f7ecd4" stroke="#b9a07a" stroke-width="1.5"/>` +
    `</pattern></defs>`;
  const band =
    `<g mask="url(#fo-arches)">` +
    `<rect x="-1300" y="${TOP}" width="3900" height="${WALL_TOP - TOP + 2}" fill="url(#fo-sebka)"/>` +
    // Fascia epigrafica liscia sopra gli archi.
    `<rect x="-1300" y="${TOP + 18}" width="3900" height="16" fill="#e9d6ae"/>` +
    `<line x1="-1300" y1="${TOP + 18}" x2="2600" y2="${TOP + 18}" stroke="${INK}" stroke-width="2.5"/>` +
    `<line x1="-1300" y1="${TOP + 34}" x2="2600" y2="${TOP + 34}" stroke="${INK}" stroke-width="2.5"/>` +
    `<rect x="-1300" y="${TOP}" width="3900" height="${WALL_TOP - TOP + 2}" fill="#3a5486" opacity="0.18"/></g>`;
  // Ghiera liscia che segue i lobi, poi il contorno.
  const outlines = bays
    .map(
      (c) =>
        `<path d="${opening(c, WALL_TOP)}" fill="none" stroke="#f7ecd4" stroke-width="14" stroke-linejoin="round"/>` +
        `<path d="${opening(c, WALL_TOP)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
    )
    .join("");
  // Colonne binate, sottili, con capitello cubico e abaco.
  const shaft = (x: number): string =>
    rect(x - 8, SPRING - 6, 16, WALL_TOP + 4 - SPRING + 6, "#f3e8d2", 3) +
    rect(x - 13, SPRING - 26, 26, 22, "#e4d3b0", 4) +
    rect(x - 15, WALL_TOP - 8, 30, 12, "#e4d3b0", 4);
  const columns = piers
    .map((p) => rect(p - 26, SPRING - 36, 52, 12, "#e4d3b0", 4) + shaft(p - 13) + shaft(p + 13))
    .join("");
  // Gronda: travetti di legno e coppi.
  const eave =
    `<defs><pattern id="fo-tejas" x="0" y="${TOP - 52}" width="22" height="40" patternUnits="userSpaceOnUse">` +
    `<rect width="22" height="40" fill="#a8452c"/>` +
    `<path d="M 2 40 L 2 6 Q 11 -2 20 6 L 20 40 Z" fill="#c9653d" stroke="#7a2f1e" stroke-width="2"/>` +
    `<path d="M 7 34 L 7 10" stroke="#e08a5a" stroke-width="3" stroke-linecap="round"/>` +
    `</pattern></defs>` +
    `<rect x="-1300" y="${TOP - 52}" width="3900" height="40" fill="url(#fo-tejas)"/>` +
    `<line x1="-1300" y1="${TOP - 52}" x2="2600" y2="${TOP - 52}" stroke="${INK}" stroke-width="4"/>` +
    `<rect x="-1300" y="${TOP - 14}" width="3900" height="14" fill="#8a5530"/>` +
    range(-1300, 2600, 34)
      .map((x) => `<rect x="${x}" y="${TOP - 14}" width="14" height="22" rx="3" fill="#6e3f22"/>`)
      .join("") +
    `<line x1="-1300" y1="${TOP - 14}" x2="2600" y2="${TOP - 14}" stroke="${INK}" stroke-width="4"/>`;

  // Dietro gli archi la galleria in ombra: soffitto di legno a cassettoni, stucco
  // con la fascia epigrafica, zoccolo di piastrelle e le porte scure delle sale.
  const CEIL = 214;
  const ZOCALO = 348;
  const coffer =
    `<defs><pattern id="fo-artesonado" x="0" y="${TOP}" width="48" height="${CEIL - TOP}" patternUnits="userSpaceOnUse">` +
    `<rect width="48" height="${CEIL - TOP}" fill="#6b4329"/>` +
    `<rect x="6" y="14" width="36" height="${CEIL - TOP - 34}" rx="3" fill="#4e2f1d"/>` +
    `<path d="M 24 ${(CEIL - TOP) / 2 - 16} L 34 ${(CEIL - TOP) / 2 - 3} L 24 ${(CEIL - TOP) / 2 + 10} L 14 ${(CEIL - TOP) / 2 - 3} Z" fill="#c89a4e"/>` +
    `</pattern>` +
    `<pattern id="fo-ataurique" x="0" y="${CEIL}" width="36" height="36" patternUnits="userSpaceOnUse">` +
    `<rect width="36" height="36" fill="#dcc49a"/>` +
    `<path d="M 0 18 Q 9 4 18 18 T 36 18 M 18 0 Q 4 9 18 18 T 18 36" fill="none" stroke="#b99c6c" stroke-width="2.5"/>` +
    `<circle cx="18" cy="18" r="3" fill="#b99c6c"/>` +
    `</pattern>` +
    `<pattern id="fo-alicatado" x="0" y="${ZOCALO}" width="32" height="32" patternUnits="userSpaceOnUse">` +
    `<rect width="32" height="32" fill="#f0e2c2"/>` +
    `<path d="M 16 2 L 30 16 L 16 30 L 2 16 Z" fill="#2f7fae" stroke="#1e3a52" stroke-width="1.5"/>` +
    `<path d="M 16 10 L 22 16 L 16 22 L 10 16 Z" fill="#e0a444"/>` +
    `<path d="M 0 0 L 6 0 L 0 6 Z M 32 0 L 26 0 L 32 6 Z M 0 32 L 6 32 L 0 26 Z M 32 32 L 26 32 L 32 26 Z" fill="#2f8a5a"/>` +
    `</pattern></defs>`;
  const wallBack =
    coffer +
    `<rect x="-1300" y="${TOP}" width="3900" height="${CEIL - TOP}" fill="url(#fo-artesonado)"/>` +
    `<rect x="-1300" y="${CEIL - 10}" width="3900" height="10" fill="#3e2616"/>` +
    `<rect x="-1300" y="${CEIL}" width="3900" height="${ZOCALO - CEIL}" fill="url(#fo-ataurique)"/>` +
    `<rect x="-1300" y="${CEIL + 10}" width="3900" height="16" fill="#e9d6ae"/>` +
    `<line x1="-1300" y1="${CEIL + 10}" x2="2600" y2="${CEIL + 10}" stroke="${INK}" stroke-width="2"/>` +
    `<line x1="-1300" y1="${CEIL + 26}" x2="2600" y2="${CEIL + 26}" stroke="${INK}" stroke-width="2"/>` +
    `<rect x="-1300" y="${ZOCALO}" width="3900" height="${WALL_TOP - ZOCALO + 10}" fill="url(#fo-alicatado)"/>` +
    `<line x1="-1300" y1="${ZOCALO}" x2="2600" y2="${ZOCALO}" stroke="${INK}" stroke-width="3"/>`;
  /**
   * Porta di una sala che riempie l'apertura a lobi: la cornice di stucco ha la
   * forma esatta dell'arco (la ghiera la ricopre), dentro una guida intagliata
   * e la nicchia buia, ad arco a tutto sesto, appoggiata al muro basso.
   */
  const arch = (cx: number, r: number, spring: number): string =>
    `M ${cx - r} ${WALL_TOP + 10} L ${cx - r} ${spring} A ${r} ${r} 0 0 1 ${cx + r} ${spring} L ${cx + r} ${WALL_TOP + 10} Z`;
  const doorway = (cx: number): string =>
    `<path d="${opening(cx, WALL_TOP + 10)} Z" fill="#e6d2a8"/>` +
    `<path d="${arch(cx, 70, SPRING + 2)}" fill="#f3e4c2" stroke="#b9a07a" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="${arch(cx, 58, SPRING + 2)}" fill="#2a2436" ${O3}/>` +
    `<path d="M ${cx - 48} ${WALL_TOP + 8} L ${cx - 48} ${SPRING + 2} A 48 48 0 0 1 ${cx - 12} ${SPRING - 44}" fill="none" stroke="#4b4260" stroke-width="6" stroke-linecap="round"/>`;
  const rooms = bays.map(doorway).join("");
  const gallery =
    wallBack +
    rooms +
    `<defs><linearGradient id="fo-gallery-dark" gradientUnits="userSpaceOnUse" x1="0" y1="${TOP}" x2="0" y2="${WALL_TOP}"><stop offset="0" stop-color="#1e2a48" stop-opacity="0.55"/><stop offset="1" stop-color="#1e2a48" stop-opacity="0.2"/></linearGradient></defs>` +
    `<rect x="-1300" y="${TOP}" width="3900" height="${WALL_TOP - TOP + 10}" fill="url(#fo-gallery-dark)"/>`;
  return {
    garden: gallery,
    shade: mask + band + outlines + eave + cornice("fo-cornice", TOP - 2, 22) + columns,
  };
}

/** Un'ottagonale di zellige: stella a otto punte su fondo blu con rombo rosso. */
function zelligeBand(y: number, h: number): string {
  const s = h;
  const c = s / 2;
  const pts = Array.from({ length: 16 }, (_, i) => {
    const rad = i % 2 ? s * 0.2 : s * 0.46;
    const a = (Math.PI * i) / 8 - Math.PI / 2;
    return `${(c + rad * Math.cos(a)).toFixed(1)},${(c + rad * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    `<defs><pattern id="fo-zellige" x="0" y="${y}" width="${s}" height="${s}" patternUnits="userSpaceOnUse">` +
    `<rect width="${s}" height="${s}" fill="#2f7fae"/>` +
    `<polygon points="${pts}" fill="#f2cf72" stroke="#1e4f73" stroke-width="1.6"/>` +
    `<rect x="${c - s * 0.1}" y="${c - s * 0.1}" width="${s * 0.2}" height="${s * 0.2}" transform="rotate(45 ${c} ${c})" fill="${RED}"/>` +
    `<path d="M 0 0 L ${s * 0.2} 0 L 0 ${s * 0.2} Z M ${s} 0 L ${s * 0.8} 0 L ${s} ${s * 0.2} Z M 0 ${s} L ${s * 0.2} ${s} L 0 ${s * 0.8} Z M ${s} ${s} L ${s * 0.8} ${s} L ${s} ${s * 0.8} Z" fill="#35b5aa"/>` +
    `</pattern></defs>` +
    `<rect x="-1300" y="${y}" width="3900" height="${h}" fill="url(#fo-zellige)"/>` +
    `<line x1="-1300" y1="${y}" x2="2600" y2="${y}" stroke="${INK}" stroke-width="4"/>` +
    `<line x1="-1300" y1="${y + h}" x2="2600" y2="${y + h}" stroke="${INK}" stroke-width="4"/>`
  );
}

/**
 * Il lastricato: lastre grandi di pietra chiara con giunti sottili, che
 * convergono verso il portale; una fascia di zellige lungo il muro e
 * l'ombra del portico sulle prime lastre.
 */
function pavement(): string {
  const rows = [556, 594, 636, 684, 740, 806, 884, 976, 1084, 1210, 1360, 1540];
  const spread = (y: number): number => 0.45 + ((y - FLOOR) / (1500 - FLOOR)) * (2.4 - 0.45);
  const rays = range(-3600, 4800, 120)
    .map((x) => {
      const y1 = 1700;
      return `<line x1="${640 + (x - 640) * 0.45}" y1="${FLOOR}" x2="${640 + (x - 640) * spread(y1)}" y2="${y1}"/>`;
    })
    .join("");
  const across = rows.map((y) => `<line x1="-1300" y1="${y}" x2="2600" y2="${y}"/>`).join("");
  return (
    `<rect x="-1300" y="${FLOOR}" width="3900" height="1200" fill="#eadfc6"/>` +
    `<defs><linearGradient id="fo-sun" gradientUnits="userSpaceOnUse" x1="0" y1="${FLOOR}" x2="0" y2="${FLOOR + 380}"><stop offset="0" stop-color="#fff6d8" stop-opacity="0"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0.5"/></linearGradient>` +
    `<linearGradient id="fo-portico" gradientUnits="userSpaceOnUse" x1="0" y1="${FLOOR}" x2="0" y2="${FLOOR + 70}"><stop offset="0" stop-color="#2f4670" stop-opacity="0.42"/><stop offset="1" stop-color="#2f4670" stop-opacity="0"/></linearGradient></defs>` +
    `<rect x="-1300" y="${FLOOR}" width="3900" height="1200" fill="url(#fo-sun)"/>` +
    `<g stroke="#b8a584" stroke-width="2.5" opacity="0.85">${rays}${across}</g>` +
    zelligeBand(FLOOR + 4, 30) +
    `<rect x="-1300" y="${FLOOR}" width="3900" height="70" fill="url(#fo-portico)"/>`
  );
}

/**
 * Fontanella a calice (Openclipart «Birdbath»): il marmo è l'asset, l'acqua
 * nella coppa e lo zampillo sono in codice (da spenta vetro azzurro e gocce
 * sospese, come tutta l'acqua della sala; a stanza completata l'acqua si
 * muove con le particelle `spray` e `ripples`).
 */
function chalice(x: number, scale = 1): string {
  // L'asset ha viewBox -8 -8 394 571: la base sta a y = 563, il centro della coppa a (189, 47).
  const k = (130 / 394) * scale;
  const rimY = (47 - 563) * k;
  return (
    shadow(x, FLOOR + 66, 64 * scale, 9) +
    `<g transform="translate(${x} ${FLOOR + 62}) scale(${k}) translate(-189 -563)">` +
    image(calice, -8, -8, 394, 571) +
    `<ellipse class="when-off" cx="189" cy="47" rx="160" ry="38" fill="${GLASS}"/>` +
    `<ellipse class="when-on" cx="189" cy="47" rx="160" ry="38" fill="${WATER}"/>` +
    `</g>` +
    `<g transform="translate(${x} ${FLOOR + 62 + rimY}) scale(${scale})">` +
    // Zampillo centrale: da spenta stelo e gocce sospese, a stanza completa
    // getto, gocce che ricadono e anelli sulla coppa (particelle, niente colonna solida).
    group(
      "when-off",
      line("M 0 -2 L 0 -26", GLASS, 7) +
        circle(0, -32, 6, GLASS, O3) +
        circle(-16, -16, 4, GLASS, O3) +
        circle(16, -16, 4, GLASS, O3),
    ) +
    group(
      "when-on",
      ripples(0, 0, 40, 4) +
        spray(0, -2, { count: 9, spread: 30, rise: 38, fall: 4, period: 1.3, r: 3.2 }) +
        spray(0, -2, { count: 6, spread: 9, rise: 58, fall: 4, period: 1.1, r: 2.8 }),
    ) +
    `</g>`
  );
}

/** Anfora ai lati (Openclipart «Greek Amphora 2 Remix»): oggetto fermo. */
function waterJar(x: number, scale: number, turquoise: boolean): string {
  const w = 75 * scale;
  const h = (w * 319) / 204;
  return (
    shadow(x, FLOOR + 70, 42 * scale, 8) +
    image(turquoise ? anforaTurchese : anforaTerracotta, x - w / 2, FLOOR + 66 - h, w, h)
  );
}

/** Fontanelle a calice e giare ai due lati, dalla soglia dell'inquadratura fin dove serve. */
function sideGarden(): string {
  const parts: string[] = [];
  for (let k = 0; k < 6; k += 1) {
    const d = 600 + k * 300;
    parts.push(chalice(640 - d, k % 2 ? 0.9 : 1), chalice(640 + d, k % 2 ? 1 : 0.9));
    parts.push(
      waterJar(640 - d - 150, 0.95, k % 2 === 0),
      waterJar(640 + d + 150, 0.95, k % 2 === 1),
    );
  }
  return parts.join("");
}

/**
 * Una palma che spunta da dietro il portico: il tronco sale in ombra dietro la
 * gronda (la fascia opaca del portico lo nasconde) e solo la chioma, con il
 * suo ciuffo di datteri, esce sopra il tetto. Origine locale nel centro della
 * chioma; `lean` la inclina di qualche grado, `delay` sfasa il leggero
 * ondeggiare (`.fo-palm-crown` in `fountains.css`).
 */
function palm(x: number, top: number, scale: number, lean: number, delay: number): string {
  const frond = (angle: number, side: 1 | -1, fill: string, length: number): string => {
    const l = length;
    return (
      `<g transform="scale(${side} 1) rotate(${angle})">` +
      `<path d="M 0 0 Q ${l * 0.45} ${-l * 0.42} ${l} ${l * 0.1} Q ${l * 0.5} ${-l * 0.1} 0 ${l * 0.07} Z" fill="${fill}" ${O}/>` +
      `<path d="M 6 0 Q ${l * 0.45} ${-l * 0.24} ${l * 0.86} ${l * 0.07}" fill="none" stroke="#2f6b3a" stroke-width="2.5" stroke-linecap="round"/>` +
      `</g>`
    );
  };
  // Prima le foglie lontane (più scure e più alte), poi quelle vicine.
  const back = [-86, -58, -30].flatMap((a) => [
    frond(a, 1, "#3f8f4a", 104),
    frond(a, -1, "#3f8f4a", 104),
  ]);
  const front = [-72, -44, -16, 14, 44].flatMap((a) => [
    frond(a, 1, "#62b955", 118),
    frond(a, -1, "#62b955", 118),
  ]);
  const rings = range(36, 190, 22)
    .map(
      (y) =>
        `<path d="M ${-8 - y * 0.012} ${y} Q 0 ${y + 6} ${9 + y * 0.012} ${y}" fill="none" stroke="#7a4d2b" stroke-width="3" stroke-linecap="round"/>`,
    )
    .join("");
  return (
    `<g transform="translate(${x} ${top}) rotate(${lean}) scale(${scale})">` +
    `<path d="M -9 230 Q -6 110 -5 10 L 5 10 Q 6 110 10 230 Z" fill="#a9774a" ${O}/>` +
    rings +
    `<g class="fo-palm-crown" style="animation-delay:${delay}s">` +
    back.join("") +
    circle(-7, 12, 7, "#7a4d2b", O3) +
    circle(8, 14, 7, "#7a4d2b", O3) +
    front.join("") +
    `</g></g>`
  );
}

/**
 * Palme dietro il portico, ai due lati dell'inquadratura e fin dove servono
 * sugli schermi larghi: rompono la linea piatta del tetto. Altezze e
 * inclinazioni diverse, e mai due uguali accanto.
 */
function palms(): string {
  const spec: [number, number, number, number][] = [
    // [x, y della chioma, scala, inclinazione]
    [118, 26, 1.1, -4],
    [372, 52, 0.85, 3],
    [905, 40, 0.95, -3],
    [1168, 16, 1.2, 4],
    [-190, 44, 1, 3],
    [1470, 36, 0.9, -5],
    [-520, 18, 1.15, -3],
    [1790, 50, 0.85, 4],
  ];
  return spec.map(([x, y, k, lean], i) => palm(x, y, k, lean, -i * 0.9)).join("");
}

function background(): string {
  const { shade, garden } = arcade();
  return [
    sky("mattina"),
    // Le palme stanno dietro al portico: il tetto ne nasconde i tronchi.
    palms(),
    garden,
    // Il portico è in ombra fresca: più scuro, freddo e poco saturo.
    group(
      "fo-shade",
      shade +
        tiled("fo-low-wall", wall, WALL_TOP, 240, 336, FLOOR - WALL_TOP) +
        `<rect x="-1300" y="${WALL_TOP}" width="3900" height="${FLOOR - WALL_TOP}" fill="#3a5486" opacity="0.28"/>` +
        tiled("fo-dado", dado, FLOOR - 64, 178, 64) +
        cornice("fo-coping", WALL_TOP - 14, 28),
    ),
    pavement(),
    sideGarden(),
    canalBed(),
  ].join("");
}

/** La canaletta incassata nel pavimento: bordo di pietra e incavo asciutto. */
function canalBed(): string {
  const { x0, x1, top, height } = CANAL;
  return (
    shadow((x0 + x1) / 2, top + height + 2, (x1 - x0) / 2 + 6, 6) +
    rect(x0, top, x1 - x0, height, "#f3e8d0", 10) +
    `<rect x="${x0 + 8}" y="${top + 8}" width="${x1 - x0 - 16}" height="${height - 12}" rx="5" fill="#8f7d62" ${O3}/>` +
    `<rect x="${x0 + 10}" y="${top + 10}" width="${x1 - x0 - 20}" height="6" fill="${INK}" opacity="0.3"/>` +
    `<line x1="${x0 + 14}" y1="${top + 4}" x2="${x1 - 14}" y2="${top + 4}" stroke="${MARBLE_LIGHT}" stroke-width="2.5" stroke-linecap="round"/>`
  );
}

/** Il tratto d'acqua della canaletta di un meccanismo (in coordinate di scena). */
function canalWater(kind: string, layout: Layout): string {
  const [a, b] = SEGMENTS[layout][kind] ?? [0, 0];
  const w = b - a;
  const content =
    group("when-off", glass(w, CANAL.waterHeight, Math.round(w / 120))) +
    group(
      "when-on",
      waterRows(w, CANAL.waterHeight, true) +
        `<g class="fo-glints">${glints(range(10, w - 30, 52), 3, 22, "fo-glint")}</g>`,
    );
  return inScene(layout, kind, clip(a, CANAL.waterTop, w, CANAL.waterHeight, content));
}

/**
 * Il tratto di canaletta visto da un meccanismo: da spento è acqua bloccata
 * (vetro opaco a metà del tratto), da acceso scorre.
 */
const canalFor = (kind: string): string =>
  (["landscape", "portrait"] as Layout[]).map((l) => canalWater(kind, l)).join("");

/* --- Dry: il salsabil -------------------------------------------------- */

/**
 * Il salsabil: una lastra di marmo inclinata (appena più larga in basso) con
 * incisioni a onde e sponde, da cui scende un velo d'acqua in una vasca bassa.
 * Misure sul portale (alto 440): la lastra è alta 190, poco meno della porta.
 */
function dry(): string {
  const TOP = -200;
  const BOTTOM = -6;
  const hw = (y: number, inset = 0): number =>
    72 + (90 - 72) * ((y - TOP) / (BOTTOM - TOP)) - inset;
  const poly = (inset: number, pad = 0): string =>
    `${-hw(TOP, inset)},${TOP - pad} ${hw(TOP, inset)},${TOP - pad} ${hw(BOTTOM, inset)},${BOTTOM + pad} ${-hw(BOTTOM, inset)},${BOTTOM + pad}`;
  const surface = poly(14);
  const waves = range(0, 8, 1)
    .map((i) => {
      const y = TOP + 22 + i * 22;
      const w = hw(y, 14);
      const step = w / 3;
      const rest = `q ${step / 2} 9 ${step} 0` + ` t ${step} 0`.repeat(5);
      return (
        line(`M ${-w} ${y} ${rest}`, "#cdb894", 3.5) +
        line(`M ${-w} ${y - 3.5} ${rest}`, "#fff8e8", 2)
      );
    })
    .join("");
  // Velo spento: fermo a metà lastra, bordo inferiore netto a festoni.
  const stopAt = TOP + 96;
  const veilOff =
    `<g clip-path="url(#fo-veil-clip)">` +
    `<rect x="-120" y="${TOP}" width="240" height="${stopAt - TOP}" fill="${GLASS}"/>` +
    [-44, 4, 38]
      .map(
        (x, i) =>
          `<rect x="${x}" y="${TOP + 18 + i * 24}" width="${22 - i * 3}" height="3.5" rx="1.75" fill="#fff" opacity="0.85"/>`,
      )
      .join("") +
    `</g>` +
    `<g clip-path="url(#fo-veil-clip)">${[-62, -22, 22, 62]
      .map((x) => `<path d="M ${x - 20} ${stopAt - 2} q 20 18 40 0" fill="${GLASS}" ${O3}/>`)
      .join("")}</g>` +
    drop(-36, stopAt + 30, 0.9) +
    drop(30, stopAt + 40, 0.75);
  // Velo acceso: la cascata (vedi `water.ts`), con i suoi bordi ondulati dentro
  // il clip della lastra; le incisioni del marmo si vedono appena sotto.
  const veilOn =
    `<g clip-path="url(#fo-veil-clip)"><g opacity="0.92" transform="translate(-120 ${TOP})">` +
    `${waterSurface(240, BOTTOM - TOP, { fall: { top: hw(TOP, 25), bottom: hw(BOTTOM, 25) } })}</g>` +
    `${glints([-44, -4, 32, -22], TOP + 10, 22, "fo-streak")}</g>`;
  const slab =
    `<defs><clipPath id="fo-veil-clip"><polygon points="${poly(22)}"/></clipPath><clipPath id="fo-slab-clip"><polygon points="${surface}"/></clipPath></defs>` +
    // contatto con il muro
    shadow(0, BOTTOM + 4, 110, 8) +
    `<polygon points="${poly(-2, 4)}" fill="${MARBLE}" ${O} stroke-width="4.5"/>` +
    `<polygon points="${surface}" fill="#efe2c8" ${O3} stroke="#b9a584"/>` +
    `<g clip-path="url(#fo-slab-clip)">${waves}<rect x="-120" y="${TOP}" width="240" height="14" fill="${INK}" opacity="0.14"/></g>` +
    group("when-off", veilOff) +
    group("when-on", veilOn) +
    // la bocca in alto
    rect(-62, TOP - 22, 124, 24, MARBLE, 9) +
    rect(-18, TOP - 8, 36, 14, BRASS, 5, O3) +
    group("when-off", drop(0, TOP + 20, 0.62));
  const inside = (w: number, h: number): string =>
    group("when-off", stoneBed(w, h)) +
    group(
      "when-on",
      waterRows(w, h) +
        group("fo-fish", at(w * 0.3, h * 0.2, image(fishOrange, 0, 0, 44))) +
        bubble(w * 0.2, h * 0.5, 10, 1, true) +
        bubble(w * 0.72, h * 0.55, 9, 2),
    );
  const b = basin({
    cx: 0,
    width: 232,
    top: -12,
    inner: 36,
    face: 28,
    inside,
    onFace: (faceTop) => spout(0, faceTop + 10),
  });
  return slab + b.svg;
}

/* --- Channels: le condotte ------------------------------------------------ */

const PIPES = [
  { x: 384, wheel: 410 },
  { x: 420, wheel: 466 },
  { x: 456, wheel: 522 },
];
const HEADER_Y = 326;
const NOZZLE = 574;

/** Volantino: anello rosso con quattro razze, gira di un quarto da acceso. */
function handwheel(x: number, y: number): string {
  const spokes = [0, 90, 180, 270]
    .map(
      (a) =>
        `<g transform="rotate(${a})">${line("M 0 0 L 0 -23", INK, 9)}${line("M 0 0 L 0 -23", RED, 4)}</g>`,
    )
    .join("");
  return at(
    x,
    y,
    `<g class="fo-valve">` +
      circle(0, 0, 25, "none", `stroke="${INK}" stroke-width="12" stroke-linecap="round"`) +
      circle(0, 0, 25, "none", `stroke="${RED}" stroke-width="5"`) +
      spokes +
      circle(0, -25, 7, BRASS_LIGHT) +
      circle(0, 0, 9, BRASS) +
      `</g>`,
  );
}

/**
 * Le condotte: un collettore che esce dal portale e tre tubi che scendono fino
 * a una bocca sulla canaletta, ognuno con il suo volantino rosso. I volantini
 * stanno a quote diverse, così nessuno copre l'altro.
 */
function channels(): string {
  const left = PIPES[0]?.x ?? 384;
  const header =
    rect(left - 14, HEADER_Y - 11, 482 - left + 14, 22, BRASS, 8) +
    `<rect x="${left - 6}" y="${HEADER_Y - 7}" width="${482 - left}" height="5" rx="2.5" fill="${BRASS_LIGHT}"/>` +
    rect(464, HEADER_Y - 15, 12, 30, BRASS_DARK, 4, O3) +
    rect(left + 26, HEADER_Y - 15, 12, 30, BRASS_DARK, 4, O3);
  const pipes = PIPES.map(({ x }, i) => {
    const length = NOZZLE - HEADER_Y;
    const flow =
      `<defs><clipPath id="fo-pipe-${i}"><rect x="${x - 4}" y="${HEADER_Y + 12}" width="8" height="${length - 24}" rx="4"/></clipPath></defs>` +
      group(
        "when-on",
        `<g clip-path="url(#fo-pipe-${i})"><rect x="${x - 4}" y="${HEADER_Y}" width="8" height="${length}" fill="${WATER}"/>` +
          `<g transform="translate(${x - 4} ${HEADER_Y + 12})">${waterSurface(8, length - 24, { fall: { top: 4.5, bottom: 4.5, foam: false } })}</g></g>`,
      );
    return (
      rect(x - 10, HEADER_Y, 20, length, BRASS, 6) +
      `<rect x="${x - 6}" y="${HEADER_Y + 8}" width="4" height="${length - 16}" rx="2" fill="${BRASS_LIGHT}"/>` +
      flow +
      rect(x - 14, HEADER_Y + 14, 28, 11, BRASS_DARK, 4, O3) +
      // bocca
      path(
        `M ${x - 10} ${NOZZLE - 6} L ${x + 10} ${NOZZLE - 6} L ${x + 15} ${NOZZLE + 12} L ${x - 15} ${NOZZLE + 12} Z`,
        BRASS_DARK,
      ) +
      // spento: la goccia resta sospesa; acceso: il filo cade nella canaletta
      group("when-off", drop(x, NOZZLE + 28, 0.95)) +
      group(
        "when-on",
        streamWater(x - 4, NOZZLE + 10, 8, CANAL.waterTop - NOZZLE - 8) +
          spray(x, CANAL.waterTop + 2, { count: 3, spread: 9, rise: 7, period: 0.9, r: 1.5 }),
      )
    );
  }).join("");
  const wheels = PIPES.map(({ x, wheel }) => handwheel(x, wheel)).join("");
  return canalFor("channels") + group("bounce", header + pipes + wheels);
}

/* --- Well: la noria ------------------------------------------------------ */

/**
 * Secchio di legno: un cilindro visto di fronte, con fasce chiara a sinistra e
 * scura a destra (staccate dal bordo, come il forno) e il bordo della bocca
 * pieno: di fronte l'acqua dentro non si vede, né da spento né da acceso.
 */
function bucket(): string {
  return (
    path("M -14 -12 L 14 -12 L 11 11 L -11 11 Z", "#b97a43") +
    `<path d="M -10 -8 L -7 -8 L -6 8 L -8 8 Z" fill="#d9a066"/>` +
    `<path d="M 6 -8 L 10 -8 L 8 8 L 6 8 Z" fill="#8e5a2e"/>` +
    `<line x1="-12" y1="-2" x2="12" y2="-2" stroke="${INK}" stroke-width="3"/>` +
    `<ellipse cx="0" cy="-12" rx="14" ry="4" fill="#d9a066" ${O3}/>`
  );
}

/**
 * La noria, per un quarto immersa in una vasca di marmo, e un acquedotto a un
 * arco. La ruota gira in senso orario: il secchio che dalla cima scende verso
 * destra si rovescia nella canaletta (l'acequia), che gli passa appena sotto e
 * accanto, lato pilone; la canaletta sfocia in una cascata nella vasca. La ruota
 * è disegnata attorno al suo perno, nell'origine del suo gruppo.
 */
function well(): string {
  const R = 90;
  const cy = -51;
  const N = 8;
  const STEP = 26 / N; // secondi fra due secchi successivi, come in CSS
  // Il secchio dell'indice 1 (a 45° dalla cima) è quello che versa.
  const POUR = 1;
  const buckets = range(0, N - 1, 1)
    .map((i) => {
      const a = (i / N) * Math.PI * 2;
      const x = Math.sin(a) * (R - 4);
      const y = -Math.cos(a) * (R - 4);
      // Da accesa ogni secchio, passando a 45°, si rovescia e torna dritto (CSS);
      // da spenta quello a 45° è rovesciato e l'acqua resta in aria.
      const k = (i - POUR + N) % N;
      const pouring =
        `<g class="fo-bucket-pour" style="--fo-delay:${(-k * STEP).toFixed(2)}s;--fo-k:${k * 45}deg">` +
        `<g>${bucket()}</g></g>`;
      const inner =
        i === POUR
          ? group("when-off", `<g transform="rotate(118)">${bucket()}</g>`) +
            group("when-on", pouring)
          : pouring;
      return at(x, y, inner);
    })
    .join("");
  // La ruota (asset) gira dietro ai secchi; il mozzo resta fermo sopra.
  const ws = R / 147;
  const wheelBox = (href: string): string => image(href, -156 * ws, -155 * ws, 312 * ws, 310 * ws);
  const wheel = at(0, cy, group("fo-noria", wheelBox(noriaRuota) + buckets) + wheelBox(noriaMozzo));
  // Il cavalletto ad A (raccordo disegnato per il gioco): il perno sta a (130, 30).
  const kx = 0.5;
  const ky = 0.34;
  const stand = image(cavalletto, -130 * kx, cy - 30 * ky, 260 * kx, 280 * ky);
  // L'acquedotto: un pilone di conci con un arco largo (ghiera di mattoni e pietra
  // alternati) e l'acequia di pietra in cima, sotto al secchio che versa; a
  // sinistra una trave con un puntone la regge. Dietro la ruota. Raccordo disegnato.
  const TROUGH = { x0: 64, x1: 176, top: -90, bottom: -72 };
  const tw = TROUGH.x1 - TROUGH.x0;
  const PIER = { x0: 96, x1: 184, cx: 140, r: 32, spring: -26, top: -72 };
  const pierShape = `M ${PIER.x0} 0 L ${PIER.x0} ${PIER.top} L ${PIER.x1} ${PIER.top} L ${PIER.x1} 0 L ${PIER.cx + PIER.r} 0 L ${PIER.cx + PIER.r} ${PIER.spring} A ${PIER.r} ${PIER.r} 0 0 0 ${PIER.cx - PIER.r} ${PIER.spring} L ${PIER.cx - PIER.r} 0 Z`;
  const courses = range(0, 3, 1)
    .map((i) => {
      const y = PIER.top + i * 18;
      const joints = range(0, 3, 1)
        .map((j) => {
          const x = PIER.x0 + 14 + j * 28 + (i % 2 ? 14 : 0);
          return `M ${x} ${y} L ${x} ${y + 18}`;
        })
        .join(" ");
      return `M ${PIER.x0} ${y} L ${PIER.x1} ${y} ${joints}`;
    })
    .join(" ");
  const ringR = PIER.r + 9;
  const VOUSSOIRS = 11;
  const ring = range(0, VOUSSOIRS - 1, 1)
    .map((i) => {
      const a0 = Math.PI - (i / VOUSSOIRS) * Math.PI;
      const a1 = Math.PI - ((i + 1) / VOUSSOIRS) * Math.PI;
      const pt = (r: number, a: number): string =>
        `${(PIER.cx + Math.cos(a) * r).toFixed(1)} ${(PIER.spring - Math.sin(a) * r).toFixed(1)}`;
      return (
        `<path d="M ${pt(PIER.r, a0)} L ${pt(ringR, a0)} L ${pt(ringR, a1)} L ${pt(PIER.r, a1)} Z" ` +
        `fill="${i % 2 ? MARBLE : "#d0794a"}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
      );
    })
    .join("");
  // Lama d'acqua dallo sbocco: esce dalla bocca di pietra con una curva e si
  // allarga cadendo, con bordi irregolari, un filetto e gocce staccati, e schiuma
  // e anelli dove tocca il pelo dell'acqua. Da spenta è vetro con la stessa sagoma.
  const sheet =
    "M 180 -73 C 192 -75 199 -64 198 -42 C 197 -30 200 -20 199 -10 C 199 -4 201 2 203 8 " +
    "L 188 8 C 190 0 188 -8 189 -18 C 190 -32 188 -44 186 -52 C 184 -58 182 -60 180 -61 Z";
  const lamaId = "fo-lama";
  const lamaGlass =
    `<path d="${sheet}" fill="${GLASS}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<path d="M 184 -66 C 192 -66 194 -56 194 -40" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.6"/>`;
  const lama =
    group(
      "when-off",
      lamaGlass +
        `<path d="M 205 -48 C 206 -36 205 -28 206 -20" fill="none" stroke="${GLASS}" stroke-width="2.5" stroke-linecap="round"/>` +
        drop(207, -12, 0.55) +
        drop(204, -58, 0.5),
    ) +
    group(
      "when-on",
      `<clipPath id="${lamaId}"><path d="${sheet}"/></clipPath>` +
        `<path d="${sheet}" fill="${WATER}"/>` +
        `<g clip-path="url(#${lamaId})"><g transform="translate(178 -76)">${waterSurface(28, 86, { fall: { top: 6, bottom: 6 } })}</g></g>` +
        `<path d="${sheet}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<path d="M 205 -48 C 206 -36 205 -28 206 -20" fill="none" stroke="${WATER}" stroke-width="2.5" stroke-linecap="round"/>` +
        `<ellipse cx="195" cy="8" rx="13" ry="3" fill="#fff" opacity="0.85"/>` +
        ripples(195, 10, 20, 3.5) +
        spray(197, 6, { count: 5, spread: 14, rise: 9, fall: 2, period: 1.1, r: 1.8 }),
    );
  const pierId = "fo-pier";
  const aqueduct =
    // Trave e puntone di legno sotto la parte sinistra dell'acequia.
    rect(TROUGH.x0 + 2, TROUGH.bottom, PIER.x0 - TROUGH.x0 + 4, 8, "#c46a3a", 3) +
    line("M 98 -30 L 70 -62", INK, 12) +
    line("M 98 -30 L 70 -62", "#c46a3a", 6) +
    `<path d="${pierShape}" fill="${MARBLE_SHADE}" ${O}/>` +
    `<clipPath id="${pierId}"><path d="${pierShape}"/></clipPath>` +
    `<g clip-path="url(#${pierId})">` +
    `<path d="${courses}" fill="none" stroke="${MARBLE_DEEP}" stroke-width="1.8" opacity="0.8"/>` +
    `<rect x="${PIER.x0}" y="${PIER.top}" width="7" height="${-PIER.top}" fill="${MARBLE}" opacity="0.7"/>` +
    `<rect x="${PIER.x1 - 9}" y="${PIER.top}" width="9" height="${-PIER.top}" fill="${MARBLE_DEEP}" opacity="0.6"/>` +
    `</g>` +
    ring +
    // L'acequia e il blocco dello sbocco.
    rect(TROUGH.x0, TROUGH.top, tw, TROUGH.bottom - TROUGH.top, MARBLE, 8) +
    rect(TROUGH.x0 + 6, TROUGH.bottom - 5, tw - 12, 3, MARBLE_SHADE, 1) +
    rect(TROUGH.x1 - 14, TROUGH.bottom - 4, 18, 10, MARBLE, 3) +
    clip(
      TROUGH.x0 + 8,
      TROUGH.top + 5,
      tw - 14,
      8,
      group("when-off", `<rect width="${tw}" height="8" fill="${GLASS}"/>`) +
        group(
          "when-on",
          waterSurface(tw, 8, { fall: { top: 4.5, bottom: 4.5, foam: false, turn: true } }),
        ),
    ) +
    lama;
  // Il getto del secchio che versa (sopra la ruota), a 45° dalla cima.
  const pour =
    group(
      "when-off",
      `<path d="M 73 -106 Q 83 -105 83 -93" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` +
        `<path d="M 73 -106 Q 83 -105 83 -93" fill="none" stroke="${GLASS}" stroke-width="5" stroke-linecap="round"/>` +
        drop(84, -84, 0.6),
    ) +
    group(
      "when-on",
      `<rect x="78" y="-108" width="8" height="19" rx="4" fill="${WATER}" stroke="${INK}" stroke-width="2"/>` +
        spray(82, -90, { count: 3, spread: 8, rise: 6, period: 1.2, r: 1.6 }),
    );
  // La parte bassa della noria e del pilone è sommersa: una fascia d'acqua
  // semitrasparente col pelo dell'acqua. Spenta è vetro fermo; accesa ha anelli e
  // spruzzi dove i secchi entrano ed escono.
  const sub = { x: -104, y: 8, w: 308, h: 32 };
  const submerged =
    group(
      "when-off",
      `<rect x="${sub.x}" y="${sub.y}" width="${sub.w}" height="${sub.h}" fill="${GLASS}" opacity="0.5"/>` +
        `<rect x="${sub.x}" y="${sub.y}" width="${sub.w}" height="3" fill="${MARBLE_LIGHT}" opacity="0.7"/>`,
    ) +
    group(
      "when-on",
      `<rect x="${sub.x}" y="${sub.y}" width="${sub.w}" height="${sub.h}" fill="${WATER}" opacity="0.5"/>` +
        `<rect x="${sub.x}" y="${sub.y}" width="${sub.w}" height="3" fill="${MARBLE_LIGHT}" opacity="0.8"/>` +
        ripples(0, sub.y + 8, 50, 4) +
        spray(-62, sub.y + 2, { count: 5, spread: 16, rise: 14, fall: 2, period: 1.3, r: 2.2 }) +
        spray(62, sub.y + 2, { count: 5, spread: 16, rise: 14, fall: 2, period: 1.1, r: 2.2 }) +
        // dal lato che sale i secchi sono pieni: gocce che gocciolano
        spray(-78, cy + 18, { count: 3, spread: 6, rise: 2, fall: 26, period: 1.5, r: 1.8 }),
    );
  const inside = (w: number, h: number): string =>
    group("when-off", stoneBed(w, h)) + group("when-on", waterRows(w, h));
  const b = basin({
    cx: 50,
    width: 330,
    top: -12,
    inner: 36,
    face: 28,
    inside,
    between: stand + aqueduct + wheel + pour + submerged,
    onFace: (faceTop) => spout(50, faceTop + 10),
  });
  return b.svg;
}

/* --- Grand: il portale con la vasca a specchio ---------------------------- */

/**
 * L'uscita: il portale con davanti una vasca bassa di marmo. Spenta è uno
 * specchio solido e opaco (ci si cammina sopra); accesa si scioglie, scorre e
 * riflette il cielo, e le ante si aprono. Origine in alto al centro
 * (x = 640 nella scena); le misure seguono `portale/portal.svg`.
 */
function grand(): string {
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
  const doorSkyView = `<svg x="${door.x}" y="${door.y}" width="${door.half * 2}" height="${door.height}" viewBox="0 0 160 256" preserveAspectRatio="xMidYMid slice">${image(doorSky, -48, 0, 256)}</svg>`;
  // La piscina a quadrilobo (come quella del Partal all'Alhambra), incassata nel
  // lastricato e vista di sbieco: una croce dalle estremità tonde. Piccola: sta fra i
  // tubi e la noria, nei 94 px fra la base del muro (FLOOR) e la canaletta.
  const QA = 135; // semi-lunghezza dei bracci laterali
  const QC = 52; // semi-larghezza di un braccio (raggio delle estremità)
  const QB = 100; // semi-lunghezza dei bracci davanti e dietro
  const QS = 0.34; // schiacciamento verticale
  const QY = 561; // centro, in coordinate di scena
  const win = { y: QY - QB * QS };
  // Il riflesso è il portale rovesciato sulla linea dell'acqua e accorciato:
  // nella finestra stretta si vede la porta e il cielo oltre le ante.
  const mirrorY = FLOOR;
  const mirrored =
    `<g transform="translate(0 ${mirrorY * (1 + QS)}) scale(1 ${-QS})" opacity="0.9">` +
    image(portal, -width / 2, top, width, height) +
    doorSkyView +
    `</g>`;
  const inside = (w: number, h: number): string =>
    group(
      "when-off",
      `<rect width="${w}" height="${h}" fill="#62b5ea"/><rect width="${w}" height="${h * 0.45}" fill="#8fcdf3"/>` +
        `<rect width="${w}" height="6" fill="${INK}" opacity="0.16"/>` +
        [
          [0.14, 0.3, 44],
          [0.3, 0.62, 28],
          [0.56, 0.38, 54],
          [0.72, 0.7, 30],
        ]
          .map(
            ([fx = 0, fy = 0, fw = 20]) =>
              `<rect x="${w * fx}" y="${h * fy}" width="${fw}" height="3.5" rx="1.75" fill="#fff" opacity="0.9"/>`,
          )
          .join(""),
    ) +
    group(
      "when-on",
      waterRows(w, h) +
        `<g transform="translate(${w / 2} ${-win.y})">${mirrored}</g>` +
        `<g opacity="0.16">${waterRows(w + 20, h, true)}</g>` +
        group("fo-fish", at(w * 0.16, h * 0.4, image(fishOrange, 0, 0, 34))) +
        `<g transform="translate(${w / 2} 0)">${glints([-130, -70, 56, 110], 8, 36, "fo-streak")}</g>`,
    );
  const quatrefoil = (): string => {
    const f = (n: number): string => n.toFixed(1);
    const arc = (x: number, y: number): string => `A ${QC} ${f(QC * QS)} 0 0 1 ${f(x)} ${f(y)}`;
    const d =
      `M ${-QC} ${f(-(QB - QC) * QS)} ${arc(QC, -(QB - QC) * QS)} L ${QC} ${f(-QC * QS)} L ${QA - QC} ${f(-QC * QS)} ` +
      `${arc(QA - QC, QC * QS)} L ${QC} ${f(QC * QS)} L ${QC} ${f((QB - QC) * QS)} ${arc(-QC, (QB - QC) * QS)} ` +
      `L ${-QC} ${f(QC * QS)} L ${-(QA - QC)} ${f(QC * QS)} ${arc(-(QA - QC), -QC * QS)} L ${-QC} ${f(-QC * QS)} Z`;
    const ring = (dy: number, outer: string, inner: string): string =>
      `<path d="${d}" transform="translate(0 ${dy})" fill="${inner}" stroke="${INK}" stroke-width="26" stroke-linejoin="round"/>` +
      `<path d="${d}" transform="translate(0 ${dy})" fill="${inner}" stroke="${outer}" stroke-width="20" stroke-linejoin="round"/>`;
    return (
      `<g transform="translate(0 ${QY})">` +
      `<defs><clipPath id="fo-quat-clip"><path d="${d}"/></clipPath></defs>` +
      shadow(0, QB * QS + 14, QA + 14, 11) +
      // il fianco di marmo, poi il bordo
      ring(9, MARBLE_SHADE, MARBLE_SHADE) +
      ring(0, MARBLE, MARBLE) +
      `<g clip-path="url(#fo-quat-clip)"><g transform="translate(${-QA} ${f(-QB * QS)})">${inside(2 * QA, 2 * QB * QS)}</g></g>` +
      `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
      // la fontana: una cupola bassa di ottone; da spenta una goccia sospesa, da
      // accesa solo particelle (nessuna colonna d'acqua): una corona di gocce
      // che ricadono tutt'attorno, un po' di spruzzo più alto e anelli sull'acqua
      path("M -9 3 Q -9 -6 0 -6 Q 9 -6 9 3 Q 0 6 -9 3 Z", BRASS, O3) +
      group("when-off", drop(0, -22, 0.8)) +
      group(
        "when-on",
        spray(0, -6, { count: 14, spread: 38, rise: 46, fall: 12, period: 1.7, r: 2.8 }) +
          spray(0, -6, { count: 8, spread: 12, rise: 62, fall: 12, period: 1.5, r: 2.4 }) +
          ripples(0, 4, 34, 7),
      ) +
      `</g>`
    );
  };
  return (
    image(portal, -width / 2, top, width, height) +
    doorSkyView +
    leaf(-1) +
    leaf(1) +
    quatrefoil() +
    canalFor("grand")
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const FOUNTAINS: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 150, y: 70, width: 980, height: 590 },
      places: PLACES.landscape,
    },
    portrait: {
      focus: { x: 370, y: 60, width: 540, height: 760 },
      places: PLACES.portrait,
    },
  },
  background,
  artwork: {
    grand,
    dry: () => group("bounce", dry()) + canalFor("dry"),
    channels,
    well: () => group("bounce", well()) + canalFor("well"),
  },
  layers: ["channels", "grand", "dry", "well"],
  icons: {
    dry: icon(waterTop),
    channels: icon(valveHub),
    well: icon(plank),
    grand: icon(water),
  },
};
