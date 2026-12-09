/**
 * L'Hammam delle Soglie (capitolo 5, sotterraneo).
 *
 * Una sala termale sotto il palazzo, ispirata ai Baños de Comares dell'Alhambra
 * e al Bañuelo di Granada: intonaco caldo, zoccolo di piastrelle verde
 * petrolio, lastre di pietra con un medaglione a stella e una volta ogivale a
 * anelli concentrici con aperture stellate. Non c'è cielo: la luce viene solo
 * dall'alto, a spiragli, e il vapore si raccoglie senza disperdersi.
 *
 * - `dome`: le aperture stellate nella volta; spente sono chiuse da imposte di
 *   bronzo, accese lasciano passare fasci di luce che attraversano il vapore;
 * - `pipes`: la condotta di bronzo con il volante e la vasca di pietra; spenta
 *   è ostruita da un tappo e la vasca è asciutta, accesa il volante gira, il
 *   getto riempie la vasca e il vapore sale;
 * - `inscription`: la nicchia ogivale con la tavola incisa (le formule dei
 *   logaritmi); spenta è buia, accesa la lampada brucia e le incisioni si
 *   illuminano;
 * - `hotdoor` (l'uscita): la porta monumentale della camera calda; spenta è
 *   chiusa, accesa le ante si aprono su una luce ambrata.
 *
 * Asset ripresi dalla torre (`assets/tower/`): il portale. Il resto è
 * disegnato in SVG semplice nello stile; le quattro icone sono in
 * `assets/hammam/`. Il dettaglio che si accende a stanza completata: il
 * calore dorato che riempie la sala. Crediti in `CREDITS.md`.
 */
import "./hammam.css";
import type { SceneDefinition } from "../scene";
import domeIcon from "../assets/hammam/dome_star.svg";
import doorIcon from "../assets/hammam/door.svg";
import pipeIcon from "../assets/hammam/pipe.svg";
import tabletIcon from "../assets/hammam/tablet.svg";
import doorLeft from "../assets/portale/door-left.svg";
import doorRight from "../assets/portale/door-right.svg";
import portal from "../assets/portale/portal.svg";
import { steamSurface } from "../steam";
import { waterSurface } from "../water";

/** Quota del pavimento, uguale a quella della torre. */
const FLOOR = 522;
const INK = "#3a2418";
const BRONZE = "#b9772f";
const BRONZE_LIGHT = "#e3ad62";
const IVORY = "#f3e3bf";
const STONE = "#c9a574";
const PETROL = "#1f5f66";
const PETROL_DEEP = "#12383e";
const GOLD = "#ffd77a";
const AMBER = "#f2a948";

const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;
const group = (className: string, content: string, style = ""): string =>
  `<g class="${className}"${style ? ` style="${style}"` : ""}>${content}</g>`;
const at = (x: number, y: number, content: string): string =>
  `<g transform="translate(${x} ${y})">${content}</g>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 4): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${INK}" stroke-width="4"/>`;
const circle = (x: number, y: number, r: number, fill: string, width = 4): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;

/** Stella a otto punte (`khatam`) con raggio esterno `big` e interno `small`. */
function starPoints(cx: number, cy: number, big: number, small: number, points = 8): string {
  return Array.from({ length: points * 2 }, (_, i) => {
    const a = (Math.PI * i) / points - Math.PI / 2;
    const r = i % 2 ? small : big;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

/* --- Sfondo: sala termale con volta ogivale, zoccolo di piastrelle, lastre ---- */

/** Arco ogivale (a sesto acuto): due archi di cerchio che si incontrano in chiave. */
function pointed(cx: number, half: number, spring: number, apex: number, bottom: number): string {
  const R = 1.25 * Math.hypot(half, spring - apex);
  return (
    `M ${cx - half} ${bottom} V ${spring} A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${cx} ${apex} ` +
    `A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${cx + half} ${spring} V ${bottom} Z`
  );
}

/**
 * Modulo della volta: mezza larghezza, imposta e chiave dell'arco più grande.
 * Le campate si ripetono a sinistra e a destra con passo `2 * half`.
 */
const BAY = { half: 300, spring: 330, apex: -90 };
const CENTER = 640;
const bayCenter = (k: number): number => CENTER + k * BAY.half * 2;

/** Una campata: anelli concentrici dell'imbotte ogivale, dal più esterno al più interno. */
function bay(cx: number): string {
  const { half, spring, apex } = BAY;
  const rings: [number, string][] = [
    [1, IVORY],
    [0.93, BRONZE_LIGHT],
    [0.86, STONE],
    [0.79, BRONZE],
  ];
  const place = (k: number): string =>
    `translate(${cx} ${spring}) scale(${k}) translate(${-cx} ${-spring})`;
  const outer = rings
    .map(
      ([k, fill]) =>
        `<g transform="${place(k)}"><path d="${pointed(cx, half, spring, apex, FLOOR)}" fill="${fill}" stroke="${INK}" stroke-width="${(5 / k).toFixed(1)}" stroke-linejoin="round"/></g>`,
    )
    .join("");
  // Il fondo della volta: scuro in alto, caldo verso il basso, dove arriva la luce.
  const inner = `<g transform="${place(0.72)}"><path d="${pointed(cx, half, spring, apex, FLOOR)}" fill="url(#hm-vault)" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/></g>`;
  return outer + inner;
}

function vault(): string {
  const defs =
    `<defs><linearGradient id="hm-vault" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#1b0f0a"/><stop offset="0.5" stop-color="#3c2616"/><stop offset="1" stop-color="#6b4a2c"/></linearGradient></defs>`;
  return defs + [-2, -1, 1, 2, 0].map((k) => bay(bayCenter(k))).join("");
}

/** Zoccolo di piastrelle verde petrolio a rombi, con cornice di bronzo. */
function dado(): string {
  const top = FLOOR - 118;
  return (
    `<defs><pattern id="hm-tile" x="0" y="${top}" width="44" height="44" patternUnits="userSpaceOnUse">` +
    `<rect width="44" height="44" fill="${PETROL}"/>` +
    `<polygon points="22,4 40,22 22,40 4,22" fill="#2d7b81" stroke="${PETROL_DEEP}" stroke-width="2"/>` +
    `<circle cx="22" cy="22" r="4" fill="${IVORY}"/></pattern></defs>` +
    `<rect x="-1300" y="${top}" width="3900" height="${FLOOR - top}" fill="url(#hm-tile)"/>` +
    `<rect x="-1300" y="${top - 12}" width="3900" height="14" fill="${BRONZE_LIGHT}" stroke="${INK}" stroke-width="3"/>` +
    `<rect x="-1300" y="${FLOOR - 8}" width="3900" height="10" fill="${STONE}" stroke="${INK}" stroke-width="3"/>`
  );
}

/** Pareti di intonaco caldo, con qualche macchia di umidità. */
function walls(): string {
  const stains = [
    [60, 300, 90, 160],
    [1210, 340, 80, 140],
    [-200, 280, 120, 180],
    [1500, 300, 120, 160],
  ]
    .map(
      ([x, y, rx, ry]) =>
        `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#8a5d34" opacity="0.14"/>`,
    )
    .join("");
  return (
    `<defs><linearGradient id="hm-plaster" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#b78f5d"/><stop offset="1" stop-color="#dcbb86"/></linearGradient></defs>` +
    `<rect x="-1300" y="-400" width="3900" height="${FLOOR + 400}" fill="url(#hm-plaster)"/>` +
    stains
  );
}

/** Scala orizzontale del pavimento alla quota `y` (1 sul filo del muro). */
const floorScale = (y: number): number => (y - VANISH_Y) / (FLOOR - VANISH_Y);

/**
 * Il bacino ottagonale (la vasca fredda della sala di riposo): una vasca bassa incassata nel pavimento davanti alla porta, con
 * un bordo rialzato e due gradini che scendono verso l'acqua. È disegnata con
 * la stessa prospettiva del pavimento: un punto più in basso (o più in alto) di
 * `d` unità sta alla stessa x e `d · scala(y)` pixel sotto (o sopra). Ogni
 * livello è un'apertura: prima la sua parete (alla quota di sopra), poi il suo
 * piano, più in basso, ritagliato dall'apertura. Asciutta mostra il fondo con
 * la stella a otto punte; a sala completata si riempie di acqua (Voronoi in
 * prospettiva, `water.ts`), con l'ombra della parete sul pelo.
 */
function poolMarkup(): string {
  const cx = 640;
  const CURB = 10; // altezza del bordo sul pavimento
  const TREAD2 = 12; // il secondo gradino, sotto il pavimento
  const WATER_DROP = 32; // il pelo dell'acqua
  const BOTTOM = 40; // il fondo asciutto
  type Plan = { back: number; front: number; half: number };
  const outer: Plan = { back: rowY(1) - 16, front: rowY(3) + 34, half: 270 };
  const stepA: Plan = { back: rowY(1) - 6, front: rowY(3) + 24, half: 244 };
  const stepB: Plan = { back: rowY(1) + 4, front: rowY(3) + 14, half: 216 };
  const inner: Plan = { back: rowY(1) + 14, front: rowY(3) + 6, half: 188 };
  /**
   * Ottagono del piano alla quota `d` (positiva verso il basso): un rettangolo
   * con gli angoli smussati, come i bacini d'acqua dei bagni arabi.
   */
  const poly = (r: Plan, d = 0): string => {
    const c = r.half * 0.3; // smusso in larghezza
    const k = (r.front - r.back) * 0.3; // smusso in profondità
    return [
      [-r.half + c, r.back],
      [r.half - c, r.back],
      [r.half, r.back + k],
      [r.half, r.front - k],
      [r.half - c, r.front],
      [-r.half + c, r.front],
      [-r.half, r.front - k],
      [-r.half, r.back + k],
    ]
      .map(([x, y]) => {
        const yy = y ?? 0;
        return `${(cx + (x ?? 0) * floorScale(yy)).toFixed(1)},${(yy + d * floorScale(yy)).toFixed(1)}`;
      })
      .join(" ");
  };
  const stroke = (w = 5): string => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;

  /** Un livello: la parete (dalla quota `top`) e il piano (alla quota `floor`) dentro l'apertura. */
  const level = (
    id: string,
    plan: Plan,
    top: number,
    floor: number,
    wall: string,
    tread: string,
  ): string =>
    `<defs><clipPath id="${id}"><polygon points="${poly(plan, top)}"/></clipPath></defs>` +
    `<polygon points="${poly(plan, top)}" fill="${wall}" ${stroke(4)}/>` +
    `<g clip-path="url(#${id})"><polygon points="${poly(plan, floor)}" fill="${tread}"/>` +
    `<polygon points="${poly(plan, top)}" fill="url(#hm-riser-shade)" opacity="0.55"/></g>`;

  const defs =
    `<defs><linearGradient id="hm-riser-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1008" stop-opacity="0.6"/><stop offset="1" stop-color="#1c1008" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="hm-water-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2a30" stop-opacity="0.55"/><stop offset="0.35" stop-color="#0d2a30" stop-opacity="0"/></linearGradient></defs>`;

  // Ombra morbida del bordo sul pavimento.
  const contact = `<polygon points="${poly({ ...outer, half: outer.half + 14, front: outer.front + 10 }, 4)}" fill="#1c1008" opacity="0.26"/>`;
  // Il bordo rialzato: la fronte (scura) sotto, la faccia superiore (avorio) alzata.
  const curb =
    `<polygon points="${poly(outer)}" fill="#a98d5f" ${stroke(5)}/>` +
    `<polygon points="${poly(outer, -CURB)}" fill="${IVORY}" ${stroke(5)}/>`;
  // Primo gradino (al livello del pavimento) e secondo, più in basso.
  const treads =
    level("hm-lv-a", stepA, -CURB, 0, "#8f7248", STONE) +
    level("hm-lv-b", stepB, 0, TREAD2, "#9a7d52", "#bfa274");

  // Stella a otto punte sul fondo asciutto.
  const midY = (inner.back + BOTTOM * floorScale(inner.back) + inner.front) / 2;
  const star8 =
    `<g transform="translate(640 ${midY.toFixed(1)}) scale(0.85 0.3)">` +
    `<circle r="150" fill="${PETROL}" stroke="${INK}" stroke-width="7"/>` +
    `<polygon points="${starPoints(0, 0, 124, 66)}" fill="${BRONZE_LIGHT}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` +
    `<polygon points="${starPoints(0, 0, 70, 38)}" fill="${PETROL_DEEP}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    `</g>`;
  // La vasca: parete piastrellata dal secondo gradino in giù; poi fondo o acqua.
  const hole = poly(inner, TREAD2);
  const pit =
    `<defs><clipPath id="hm-pool-hole"><polygon points="${hole}"/></clipPath></defs>` +
    `<polygon points="${hole}" fill="url(#hm-tile)" ${stroke(5)}/>` +
    `<polygon points="${hole}" fill="${PETROL_DEEP}" opacity="0.38"/>`;
  const dry = group(
    "when-off",
    `<g clip-path="url(#hm-pool-hole)"><polygon points="${poly(inner, BOTTOM)}" fill="#4a3322"/>${star8}` +
      `<polygon points="${poly(inner, BOTTOM)}" fill="url(#hm-riser-shade)" opacity="0.7"/></g>`,
  );
  const waterW = inner.half * 2 * floorScale(inner.front + WATER_DROP) + 8;
  const waterX = cx - waterW / 2;
  const waterTop = inner.back + WATER_DROP * floorScale(inner.back);
  const waterBottom = inner.front + WATER_DROP * floorScale(inner.front);
  const water = group(
    "when-on",
    `<g clip-path="url(#hm-pool-hole)"><polygon points="${poly(inner, WATER_DROP)}" fill="#7ccbff"/>` +
      `<g transform="translate(${waterX.toFixed(1)} ${waterTop.toFixed(1)})">` +
      waterSurface(waterW, waterBottom - waterTop, {
        ground: {
          x: waterX,
          y: waterTop,
          cx,
          k0: 0.45,
          y0: FLOOR,
          slope: 0.45 / (FLOOR - VANISH_Y),
          depth: 1020,
        },
        seed: 1,
        res: 1,
      }) +
      `</g>` +
      // Ombra della parete lontana e dei fianchi sull'acqua.
      `<polygon points="${poly(inner, WATER_DROP)}" fill="url(#hm-water-shade)"/>` +
      `<polygon points="${poly(inner, WATER_DROP)}" fill="none" stroke="#fff" stroke-width="2.5" opacity="0.55"/></g>`,
  );
  const lip = `<polygon points="${hole}" fill="none" ${stroke(5)}/>`;
  return defs + contact + curb + treads + pit + dry + water + lip;
}

/**
 * Pavimento di lastre in prospettiva: punto di fuga al centro, righe che si
 * allargano verso chi guarda e giunti che convergono; con il medaglione a
 * stella davanti alla porta e il canale.
 */
const VANISH_Y = 250;
const ROW_Z = [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4];
const rowY = (k: number): number => VANISH_Y + (FLOOR - VANISH_Y) / (ROW_Z[k] ?? 0.4);

function floor(): string {
  const tones = ["#c9ae82", "#bfa274", "#d3b98d", "#b89b6e"];
  const cx = 640;
  const slabs: string[] = [];
  for (let k = 0; k < ROW_Z.length - 1; k += 1) {
    const s0 = 1 / (ROW_Z[k] ?? 1);
    const s1 = 1 / (ROW_Z[k + 1] ?? 1);
    const y0 = rowY(k);
    const y1 = rowY(k + 1);
    for (let i = -18; i <= 18; i += 1) {
      const x = i * 120 + (k % 2 ? 60 : 0);
      const pts = [
        [cx + x * s0, y0],
        [cx + (x + 120) * s0, y0],
        [cx + (x + 120) * s1, y1],
        [cx + x * s1, y1],
      ]
        .map(([px, py]) => `${(px ?? 0).toFixed(1)},${(py ?? 0).toFixed(1)}`)
        .join(" ");
      slabs.push(
        `<polygon points="${pts}" fill="${tones[(i + k + 40) % 4]}" stroke="#7b5a3a" stroke-width="3" stroke-linejoin="round"/>`,
      );
    }
  }
  const shade =
    `<defs><linearGradient id="hm-floor-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1008" stop-opacity="0"/><stop offset="1" stop-color="#1c1008" stop-opacity="0.4"/></linearGradient></defs>` +
    `<rect x="-1300" y="${FLOOR}" width="3900" height="600" fill="url(#hm-floor-shade)"/>`;
  const pool = poolMarkup();
  const cy = rowY(4);
  const channel =
    `<rect x="-1300" y="${cy - 3}" width="3900" height="30" fill="${PETROL_DEEP}" stroke="${INK}" stroke-width="4"/>` +
    `<rect x="-1300" y="${cy + 6}" width="3900" height="7" fill="#4aa0a6" opacity="0.7"/>`;
  return (
    `<rect x="-1300" y="${FLOOR}" width="3900" height="700" fill="${tones[3]}"/>` +
    slabs.join("") +
    shade +
    pool +
    channel
  );
}

/** Foschia ferma e bassa, che si raccoglie lungo il pavimento senza coprire nulla. */
function haze(): string {
  const banks: [number, number, number, number, number][] = [
    // x, y, rx, ry, durata
    [120, FLOOR - 40, 260, 46, 22],
    [560, FLOOR - 10, 300, 40, 26],
    [980, FLOOR - 50, 280, 50, 24],
    [1280, FLOOR - 20, 240, 40, 28],
  ];
  // Le ellissi sono la riserva senza WebGL; con lo shader sta la foschia in tempo reale.
  const fallback = banks
    .map(
      ([x, y, rx, ry, dur], i) =>
        `<g class="hm-haze p${i % 2}" style="--dur:${dur}s"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff6e2" opacity="0.2"/></g>`,
    )
    .join("");
  const live = `<g class="hm-haze-live" transform="translate(-200 ${FLOOR - 230})">${steamSurface(1680, 250, { shape: "haze", seed: 3, speed: 0.8, density: 0.7 })}</g>`;
  // Un velo leggero su tutta la sala: il vapore c'è sempre, anche a sala spenta.
  const veil = `<g class="hm-haze-live" transform="translate(-200 ${FLOOR - 560})">${steamSurface(1680, 600, { shape: "haze", seed: 4.2, speed: 0.5, density: 0.4 })}</g>`;
  return fallback + veil + live;
}

/** Calore dorato che riempie la sala a stanza completata. */
function warmth(): string {
  return (
    `<defs><radialGradient id="hm-warm" cx="640" cy="330" r="620" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0" stop-color="${GOLD}" stop-opacity="0.45"/><stop offset="1" stop-color="${AMBER}" stop-opacity="0"/></radialGradient></defs>` +
    `<rect x="-1300" y="-200" width="3900" height="1000" fill="url(#hm-warm)"/>`
  );
}

function background(): string {
  const vignette =
    `<defs><radialGradient id="hm-vignette" cx="640" cy="300" r="780" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0.5" stop-color="#1c1008" stop-opacity="0"/><stop offset="1" stop-color="#1c1008" stop-opacity="0.55"/></radialGradient></defs>` +
    `<rect x="-1300" y="-200" width="3900" height="1200" fill="url(#hm-vignette)"/>`;
  return [
    `<rect x="-1300" y="-400" width="3900" height="1600" fill="${PETROL_DEEP}"/>`,
    walls(),
    vault(),
    dado(),
    floor(),
    vignette,
    group("hm-haze-bank", haze()),
    group("when-on sky-fade", warmth()),
  ].join("");
}

/* --- Le aperture della cupola -------------------------------------------- */

/**
 * Origine: (640, 62) nella scena. Le aperture stellate sono incastonate nella
 * volta ogivale, lungo la curva; ognuna manda un fascio verso il pavimento.
 */
function domeMechanism(): string {
  // Tre aperture per campata, ripetute in modo identico nelle campate vicine.
  const module_: [number, number, number][] = [
    // x, y (rispetto al centro della campata), raggio
    [0, -2, 22],
    [-80, 40, 17],
    [80, 40, 17],
  ];
  const spots: [number, number, number][] = [-1, 0, 1].flatMap((k) =>
    module_.map(([x, y, r]): [number, number, number] => [x + k * BAY.half * 2, y, r]),
  );
  const apertures = spots
    .map(
      ([x, y, r], i) =>
        `<polygon points="${starPoints(x, y, r + 8, r * 0.56)}" fill="${INK}"/>` +
        group(
          "when-off hm-shutter",
          `<polygon points="${starPoints(x, y, r + 2, r * 0.5)}" fill="${BRONZE}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
            `<line x1="${x - r * 0.6}" y1="${y}" x2="${x + r * 0.6}" y2="${y}" stroke="${INK}" stroke-width="4"/>` +
            `<circle cx="${x}" cy="${y}" r="5" fill="${BRONZE_LIGHT}" stroke="${INK}" stroke-width="3"/>`,
        ) +
        group(
          "when-on",
          `<polygon points="${starPoints(x, y, r + 2, r * 0.5)}" fill="#fff3c4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
            `<polygon class="hm-pulse p${i % 3}" points="${starPoints(x, y, r * 0.62, r * 0.32)}" fill="#ffffff"/>`,
        ),
    )
    .join("");
  const beamDefs =
    `<defs><linearGradient id="hm-beam" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#fff0b8" stop-opacity="0.8"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></linearGradient></defs>`;
  const beams = spots
    .map(
      ([x, y, r], i) =>
        `<polygon class="hm-beam p${i % 3}" points="${x - r * 0.7},${y + r * 0.6} ${x + r * 0.7},${y + r * 0.6} ${x + r * 1.5 + 50},${FLOOR - 62 - 20} ${x - r * 1.5 - 50},${FLOOR - 62 - 20}" fill="url(#hm-beam)"/>`,
    )
    .join("");
  return apertures + beamDefs + group("when-on", beams);
}

/* --- Le condutture ------------------------------------------------------- */

/**
 * Origine: piede della condotta verticale, sul pavimento. Dalla parete la
 * condotta corre in alto fino a un bocchettone sopra una vasca di pietra:
 * spenta la vasca è asciutta e screpolata, accesa si riempie.
 */
function pipesMechanism(): string {
  const PX = -110;
  const TOP = -250;
  const SPOUT = 70;
  const flange = (x: number, y: number, w: number, h: number): string =>
    rect(x, y, w, h, BRONZE_LIGHT, 3);
  const pipes =
    rect(PX - 18, TOP, 36, -TOP, BRONZE, 5) +
    rect(PX - 18, TOP - 18, SPOUT - PX + 36, 36, BRONZE, 5) +
    circle(PX, TOP, 26, BRONZE_LIGHT) +
    flange(PX - 26, -170, 52, 12) +
    flange(PX - 26, -60, 52, 12) +
    flange(PX + 60, TOP - 26, 12, 52) +
    rect(SPOUT - 22, TOP + 6, 44, 48, BRONZE_LIGHT, 5) +
    rect(SPOUT - 10, TOP + 54, 20, 14, BRONZE, 4);
  const wheel = at(
    PX,
    -105,
    group(
      "hm-valve",
      `<circle r="30" fill="none" stroke="${INK}" stroke-width="12"/><circle r="30" fill="none" stroke="${GOLD}" stroke-width="5"/>` +
        `<path d="M -30 0 H 30 M 0 -30 V 30" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M -30 0 H 30 M 0 -30 V 30" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>` +
        circle(0, 0, 8, BRONZE_LIGHT, 3),
    ),
  );
  const basin =
    `<path d="M ${SPOUT - 100} -64 L ${SPOUT - 84} 0 H ${SPOUT + 84} L ${SPOUT + 100} -64 Z" fill="${STONE}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    `<ellipse cx="${SPOUT}" cy="-64" rx="108" ry="22" fill="${IVORY}" stroke="${INK}" stroke-width="5"/>` +
    `<ellipse cx="${SPOUT}" cy="-62" rx="90" ry="15" fill="#2a1d12" stroke="${INK}" stroke-width="3"/>` +
    group(
      "when-on",
      `<defs><clipPath id="hm-basin-clip"><ellipse cx="${SPOUT}" cy="-62" rx="90" ry="15"/></clipPath></defs>` +
        `<ellipse cx="${SPOUT}" cy="-62" rx="90" ry="15" fill="#7ccbff"/>` +
        `<g clip-path="url(#hm-basin-clip)"><g transform="translate(${SPOUT - 90} -77)">${waterSurface(180, 30, { cell: 0.45, seed: 2 })}</g></g>` +
        `<ellipse cx="${SPOUT}" cy="-62" rx="90" ry="15" fill="none" stroke="${INK}" stroke-width="3"/>` +
        `<ellipse class="hm-ripple" cx="${SPOUT}" cy="-62" rx="26" ry="5" fill="none" stroke="#fff" stroke-width="3"/>`,
    );
  // Tappo di pietra e fessura quando è spenta.
  const clog = group(
    "when-off",
    `<path d="M ${PX - 22} -150 l 12 -22 l 22 6 l 8 20 l -10 26 l -26 -2 Z" fill="#9b9484" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M ${SPOUT - 60} -40 l 20 -14 l 14 12 l 22 -16" fill="none" stroke="${INK}" stroke-width="3"/>`,
  );
  // Il getto in pressione: shader della cascata (stretto, senza schiuma).
  const streamTop = TOP + 66;
  const stream = group(
    "when-on",
    `<g transform="translate(${SPOUT - 5} ${streamTop})">${waterSurface(10, -62 - streamTop, { fall: { top: 5, bottom: 5, foam: false } })}</g>`,
  );
  const puffs = [0, 1, 2]
    .map((p) =>
      group(
        `hm-puff p${p}`,
        at(SPOUT + (p - 1) * 36, -80, `<circle r="${12 + p * 4}" fill="#fff6e2" opacity="0.85"/>`),
      ),
    )
    .join("");
  // Vapore che sale dalla vasca; le nuvolette sono la riserva senza WebGL.
  const plume = group(
    "when-on hm-plume",
    `<g transform="translate(${SPOUT - 200} -400)">${steamSurface(400, 340, { seed: 1.5, density: 1 })}</g>`,
  );
  return (
    `<ellipse cx="${(PX + SPOUT) / 2}" cy="2" rx="170" ry="9" fill="${INK}" opacity="0.28"/>` +
    rect(PX - 34, -14, 68, 14, STONE, 3) +
    pipes +
    wheel +
    basin +
    clog +
    stream +
    group("when-on", puffs) +
    plume
  );
}

/* --- Le nicchie delle iscrizioni ----------------------------------------- */

/** Origine: centro della base della nicchia, sul pavimento. */
function inscriptionMechanism(): string {
  const W = 78;
  const SP = -190;
  const arch = (w: number, bottom: number, spring: number): string =>
    `M ${-w} ${bottom} L ${-w} ${spring} A ${w * 1.16} ${w * 1.16} 0 1 1 ${w} ${spring} L ${w} ${bottom} Z`;
  const rows: [number, number][] = [
    [-150, 74],
    [-122, 92],
    [-94, 60],
    [-66, 86],
    [-38, 70],
  ];
  const glyphs = rows
    .map(
      ([y, w], i) =>
        `<path d="M ${-w / 2} ${y} H ${w / 2}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${i % 2 ? "14 7" : "22 6 8 6"}"/>`,
    )
    .join("");
  const lamp =
    rect(-26, -64, 52, 10, BRONZE_LIGHT, 3) +
    `<path d="M -22 -64 q 0 -22 22 -22 q 22 0 22 22 Z" fill="${BRONZE}" stroke="${INK}" stroke-width="4"/>` +
    group(
      "when-on",
      `<g class="hm-flame"><path d="M 0 -118 q 14 20 0 32 q -14 -12 0 -32 Z" fill="${GOLD}" stroke="${INK}" stroke-width="3"/><path d="M 0 -108 q 6 10 0 16 q -6 -6 0 -16 Z" fill="#fff6d4"/></g>`,
    );
  // Incassata nel muro: ombra sul muro attorno, zoccolo che sporge e luce che entra da sinistra.
  const plinth =
    `<ellipse cx="0" cy="24" rx="${W + 70}" ry="9" fill="${INK}" opacity="0.26"/>` +
    `<polygon points="${-W - 22},-2 ${W + 22},-2 ${W + 42},10 ${-W - 42},10" fill="${STONE}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<polygon points="${-W - 42},10 ${W + 42},10 ${W + 42},20 ${-W - 42},20" fill="#a98d5f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  const recess =
    `<defs><linearGradient id="hm-recess" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a1c20" stop-opacity="0.75"/><stop offset="0.55" stop-color="#0a1c20" stop-opacity="0"/></linearGradient></defs>` +
    `<path d="${arch(W, 0, SP)}" fill="url(#hm-recess)"/>`;
  return (
    `<path d="${arch(W + 38, 0, SP - 12)}" fill="${INK}" opacity="0.16"/>` +
    `<path d="${arch(W + 26, 0, SP - 6)}" fill="${STONE}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="${arch(W, 0, SP)}" fill="${PETROL_DEEP}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="${arch(W - 8, -2, SP)}" fill="${PETROL}" opacity="0.5"/>` +
    recess +
    `<rect class="hm-tablet" x="${-W + 14}" y="-240" width="${W * 2 - 28}" height="118" rx="6" fill="#6a4a2e" stroke="${INK}" stroke-width="4"/>` +
    `<g class="hm-glyphs" fill="none" transform="translate(0 -10)">${glyphs}</g>` +
    lamp +
    plinth
  );
}

/* --- La porta della camera calda (uscita) -------------------------------- */

/**
 * L'uscita: il portale monumentale; dentro, la luce ambrata della camera
 * calda. Origine in alto al centro (x = 640 nella scena).
 */
function hotDoor(): string {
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
  const warmView =
    `<defs><linearGradient id="hm-room" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#d98a34"/><stop offset="1" stop-color="#ffd77a"/></linearGradient></defs>` +
    `<rect x="${door.x}" y="${door.y}" width="${door.half * 2}" height="${door.height}" fill="url(#hm-room)"/>` +
    [
      [-32, 60, 14],
      [24, 110, 18],
      [-10, 170, 16],
      [36, 220, 12],
    ]
      .map(
        ([x, y, r]) =>
          `<circle class="hm-door-steam" cx="${x}" cy="${door.y + (y ?? 0)}" r="${r}" fill="#fff6e2" opacity="0.7"/>`,
      )
      .join("");
  const rays = [-1, 0, 1]
    .map(
      (n) =>
        `<polygon class="hm-door-ray" points="${n * 30 - 14},${door.y + 40} ${n * 30 + 14},${door.y + 40} ${n * 110 + 30},${FLOOR + 6} ${n * 110 - 30},${FLOOR + 6}" fill="#ffe2a0" opacity="0.22"/>`,
    )
    .join("");
  // Incassata nel muro: ombra sul muro attorno e soglia di pietra che sporge.
  const wallShadow = `<rect x="${-width / 2 - 12}" y="${top - 6}" width="${width + 24}" height="${height + 6}" rx="12" fill="${INK}" opacity="0.16"/>`;
  const sill =
    `<ellipse cx="0" cy="${FLOOR + 22}" rx="${width / 2 + 70}" ry="9" fill="${INK}" opacity="0.26"/>` +
    `<polygon points="${-width / 2 - 8},${FLOOR - 2} ${width / 2 + 8},${FLOOR - 2} ${width / 2 + 30},${FLOOR + 10} ${-width / 2 - 30},${FLOOR + 10}" fill="${STONE}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<polygon points="${-width / 2 - 30},${FLOOR + 10} ${width / 2 + 30},${FLOOR + 10} ${width / 2 + 30},${FLOOR + 20} ${-width / 2 - 30},${FLOOR + 20}" fill="#a98d5f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  return (
    wallShadow +
    image(portal, -width / 2, top, width, height) +
    warmView +
    leaf(-1) +
    leaf(1) +
    sill +
    group("when-on", rays)
  );
}

const icon = (href: string): string => `<img src="${href}" alt="" />`;

export const HAMMAM: SceneDefinition = {
  layouts: {
    landscape: {
      focus: { x: 60, y: 20, width: 1160, height: 640 },
      places: {
        dome: { x: 640, y: 62, scale: 1 },
        pipes: { x: 250, y: 560, scale: 0.95 },
        inscription: { x: 1060, y: FLOOR, scale: 0.95 },
        hotdoor: { x: 640, y: 0, scale: 1 },
      },
    },
    portrait: {
      focus: { x: 370, y: 10, width: 540, height: 800 },
      places: {
        dome: { x: 640, y: 50, scale: 0.62 },
        pipes: { x: 520, y: 800, scale: 0.6 },
        inscription: { x: 838, y: FLOOR, scale: 0.6 },
        hotdoor: { x: 640, y: FLOOR * 0.1, scale: 0.9 },
      },
    },
  },
  background,
  artwork: {
    dome: () => group("bounce", domeMechanism()),
    pipes: () => group("bounce", pipesMechanism()),
    inscription: () => group("bounce", inscriptionMechanism()),
    hotdoor: hotDoor,
  },
  layers: ["dome", "hotdoor", "pipes", "inscription"],
  icons: {
    dome: icon(domeIcon),
    pipes: icon(pipeIcon),
    inscription: icon(tabletIcon),
    hotdoor: icon(doorIcon),
  },
};
