/**
 * Scene della demo 3: cornice comune e illustrazione cartoon della Corte delle
 * Meridiane (tema "fiaba solare"): il cortile degli aranci della Mezquita di
 * Cordova all'alba, con il cielo comune `sky("alba")`. La torre degli ingranaggi è in `tower.ts`.
 *
 * La scena è divisa in livelli SVG sovrapposti che condividono lo stesso
 * `viewBox`: lo sfondo e un livello per meccanismo. Ogni livello è un elemento
 * HTML, quindi i filtri CSS dello stato "spento" funzionano su tutti i browser.
 * I colori dell'illustrazione sono qui; quelli dell'interfaccia in `theme.css`.
 */
import arancioVespolate from "./assets/meridiane/arancio-vespolate.svg";
import { sky } from "./rooms/sky";
import { waterSurface } from "./water";

/** Tipo di meccanismo: la chiave del suo disegno dentro la scena. */
export type MechanismKind = string;

interface Placement {
  x: number;
  y: number;
  scale: number;
}

interface Layout {
  /** Rettangolo che deve restare sempre visibile tra HUD e pulsanti. */
  focus: { x: number; y: number; width: number; height: number };
  places: Record<MechanismKind, Placement>;
}

export interface SceneDefinition {
  layouts: { landscape: Layout; portrait: Layout };
  background: () => string;
  artwork: Record<MechanismKind, () => string>;
  /** Ordine di sovrapposizione, dal fondo al primo piano. */
  layers: MechanismKind[];
  /** Icone dei pulsanti, come markup. */
  icons: Record<MechanismKind, string>;
  /**
   * Finale della sala, per una scena che ne ha uno lungo (la Camera del
   * Tempo): il brano che entra a sala completa, dopo quanti millisecondi dalla
   * reazione della scena, e quando arriva il passaggio. Senza, il passaggio
   * arriva come nelle altre sale.
   */
  finale?: { music?: string; musicAt: number; passageAt: number };
}

const LANDSCAPE: Layout = {
  // Comincia in alto, sopra i merli del portale (y ~ 0), che in proporzione
  // aurea con l'arco svetta sul muro.
  focus: { x: 150, y: -40, width: 980, height: 700 },
  places: {
    gate: { x: 640, y: 0, scale: 1 },
    sigil: { x: 300, y: 450, scale: 0.95 },
    gnomon: { x: 640, y: 545, scale: 0.74 },
    step: { x: 945, y: 462, scale: 1 },
  },
};

const PORTRAIT: Layout = {
  focus: { x: 370, y: -40, width: 540, height: 860 },
  places: {
    gate: { x: 640, y: 0, scale: 1 },
    sigil: { x: 462, y: 705, scale: 0.7 },
    gnomon: { x: 640, y: 545, scale: 0.7 },
    step: { x: 808, y: 718, scale: 0.7 },
  },
};

const INK = "#3a2418";
const GOLD = "#ffc83d";
const LIGHT = "#ffe680";
const ORANGE = "#f2792b";
const STONE = "#f6d3a0";
const STONE_SHADE = "#dc9f66";
const TERRA = "#b9683d";
const BLUE = "#1f7fb5";
const WHITE = "#ffffff";
const SHADOW = "#4a2c45";

const stroke = (width = 5): string =>
  `stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
const shape = (d: string, fill: string, width = 5): string =>
  `<path d="${d}" fill="${fill}" ${stroke(width)}/>`;
const line = (d: string, color: string, width: number): string =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circle = (x: number, y: number, r: number, fill: string, width = 5): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${stroke(width)}/>`;
const ellipse = (x: number, y: number, rx: number, ry: number, fill: string, width = 5): string =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${stroke(width)}/>`;
const group = (className: string, content: string): string =>
  `<g class="${className}">${content}</g>`;

function sparkle(x: number, y: number, size = 1): string {
  const a = 18 * size;
  const b = 5 * size;
  return shape(
    `M ${x} ${y - a} L ${x + b} ${y - b} L ${x + a} ${y} L ${x + b} ${y + b} L ${x} ${y + a} L ${x - b} ${y + b} L ${x - a} ${y} L ${x - b} ${y - b} Z`,
    LIGHT,
    3,
  );
}

/* --- Architettura -------------------------------------------------------- */

const SANDSTONE = "#efc68c";
const SANDSTONE_SHADE = "#d49a5e";
const BRICK = "#c2412d";
const CREAM = "#fbe9c8";
const LEAF_LIGHT = "#4fb760";
const WATER = "#6cc3dd";

function horseshoe(cx: number, bottom: number, half: number, spring: number, fill: string): string {
  const r = half * 1.16;
  return shape(
    `M ${cx - half} ${bottom} L ${cx - half} ${spring} A ${r} ${r} 0 1 1 ${cx + half} ${spring} L ${cx + half} ${bottom} Z`,
    fill,
  );
}

/**
 * Ghiera a conci alternati rossi (mattone) e bianchi (pietra) attorno a un
 * arco a ferro di cavallo (`horseshoe`) con la stessa semiluce e imposta.
 */
function voussoirs(cx: number, half: number, spring: number, band: number, count: number): string {
  const r = half * 1.16;
  const cy = spring - Math.sqrt(r * r - half * half);
  const R = r + band;
  const start = Math.atan2(spring - cy, -half);
  const end = Math.atan2(spring - cy, half) + 2 * Math.PI;
  const step = (end - start) / count;
  const pt = (rad: number, a: number): string =>
    `${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`;
  return Array.from({ length: count }, (_, i) => {
    const a0 = start + i * step;
    const a1 = a0 + step;
    return shape(
      `M ${pt(r, a0)} L ${pt(R, a0)} A ${R} ${R} 0 0 1 ${pt(R, a1)} L ${pt(r, a1)} A ${r} ${r} 0 0 0 ${pt(r, a0)} Z`,
      i % 2 ? CREAM : BRICK,
      3,
    );
  }).join("");
}

/**
 * Arco della Mezquita di Cordova: ferro di cavallo con i conci alternati
 * rossi e bianchi, su due colonnine; dentro, in ombra, archi uguali sempre
 * più piccoli, come la foresta di colonne della sala di preghiera.
 */
function cordobaArch(cx: number, bottom: number, half: number, spring: number): string {
  const inner = (k: number, fill: string): string => {
    const h = half * k;
    const rr = h * 1.16;
    const s = spring + (1 - k) * 40;
    return (
      shape(
        `M ${cx - h} ${bottom} L ${cx - h} ${s} A ${rr} ${rr} 0 1 1 ${cx + h} ${s} L ${cx + h} ${bottom} Z`,
        fill,
        3,
      ) +
      // Una ghiera lontana, solo accennata: le strisce rosse dei conci.
      line(`M ${cx - h * 0.5} ${s - rr * 0.62} L ${cx - h * 0.62} ${s - rr * 0.92}`, "#a8473a", 3) +
      line(`M ${cx + h * 0.5} ${s - rr * 0.62} L ${cx + h * 0.62} ${s - rr * 0.92}`, "#a8473a", 3)
    );
  };
  const column = (x: number): string =>
    `<rect x="${x - 6}" y="${spring}" width="12" height="${bottom - spring}" fill="#d9a3a0" ${stroke(3)}/>` +
    `<rect x="${x - 11}" y="${spring - 9}" width="22" height="11" rx="2" fill="${GOLD}" ${stroke(3)}/>` +
    `<rect x="${x - 9}" y="${bottom - 8}" width="18" height="8" fill="${SANDSTONE_SHADE}" ${stroke(3)}/>`;
  return (
    horseshoe(cx, bottom, half, spring, "#6b3324") +
    `<g opacity="0.8">${inner(0.66, "#7e3f2e")}</g>` +
    `<g opacity="0.6">${inner(0.4, "#4a2219")}</g>` +
    voussoirs(cx, half, spring, 18, 13) +
    column(cx - half) +
    column(cx + half)
  );
}

/** Merli a gradini, come quelli che coronano i muri della Mezquita. */
function steppedMerlons(from: number, to: number, top: number, size = 1): string {
  const w = 30 * size;
  const h = 10 * size;
  return range(from, to, w * 1.6)
    .map((x) =>
      shape(
        `M ${x} ${top} L ${x} ${top - h} L ${x + w * 0.2} ${top - h} L ${x + w * 0.2} ${top - 2 * h} L ${x + w * 0.4} ${top - 2 * h} L ${x + w * 0.4} ${top - 3 * h} L ${x + w * 0.6} ${top - 3 * h} L ${x + w * 0.6} ${top - 2 * h} L ${x + w * 0.8} ${top - 2 * h} L ${x + w * 0.8} ${top - h} L ${x + w} ${top - h} L ${x + w} ${top} Z`,
        SANDSTONE,
        3,
      ),
    )
    .join("");
}

/**
 * Il minareto: torre quadrata con bifore a ferro di cavallo, merli a gradini
 * e in cima la cupoletta con tre sfere d'oro.
 */
function minaret(x: number, top: number, bottom: number, wall: number): string {
  // Una bifora ogni piano, finché il muro della corte non le copre.
  const windows = range(top + 26, wall - 60, 110)
    .map(
      (y) =>
        horseshoe(x - 16, y + 44, 11, y + 16, "#5a2c20") +
        horseshoe(x + 16, y + 44, 11, y + 16, "#5a2c20") +
        voussoirs(x - 16, 11, y + 16, 6, 7) +
        voussoirs(x + 16, 11, y + 16, 6, 7),
    )
    .join("");
  const lantern = top - 62;
  return (
    `<rect x="${x - 52}" y="${top}" width="104" height="${bottom - top}" fill="${SANDSTONE}" ${stroke()}/>` +
    `<rect x="${x + 26}" y="${top + 3}" width="23" height="${bottom - top - 6}" fill="${SANDSTONE_SHADE}"/>` +
    `<rect x="${x - 52}" y="${top + 8}" width="104" height="10" fill="${BRICK}" ${stroke(3)}/>` +
    windows +
    steppedMerlons(x - 52, x + 40, top, 0.9) +
    `<rect x="${x - 26}" y="${lantern}" width="52" height="62" fill="${SANDSTONE}" ${stroke(4)}/>` +
    horseshoe(x, top - 8, 11, lantern + 22, "#5a2c20") +
    shape(
      `M ${x - 32} ${lantern} Q ${x - 30} ${lantern - 40} ${x} ${lantern - 46} Q ${x + 30} ${lantern - 40} ${x + 32} ${lantern} Z`,
      "#e2a15c",
      4,
    ) +
    line(`M ${x} ${lantern - 46} L ${x} ${lantern - 104}`, INK, 4) +
    [lantern - 58, lantern - 76, lantern - 94]
      .map((y, i) => circle(x, y, 9 - i * 2, GOLD, 3))
      .join("")
  );
}

/** I tetti a capanna della sala di preghiera, uno accanto all'altro. */
function prayerHallRoofs(base: number): string {
  return range(-1300, 2600, 74)
    .map(
      (x) =>
        shape(`M ${x} ${base} L ${x + 37} ${base - 30} L ${x + 74} ${base} Z`, "#c9683f", 3) +
        line(`M ${x + 37} ${base - 30} L ${x + 37} ${base}`, "#a0502f", 3),
    )
    .join("");
}

/**
 * Un arancio: l'albero dello stemma di Vespolate, disegnato da Matteo Garza
 * (Wikimedia Commons, CC BY 4.0) e ritagliato sopra le radici. La chioma ha la
 * forma piena e un po' irregolare dell'arancio araldico, con le arance piccole
 * fra le foglie. Base del tronco in (0, 0).
 */
const ORANGE_ART_WIDTH = 200.03;
const ORANGE_ART_HEIGHT = 256;
const ORANGE_ART_SCALE = 0.85;
/** Altezza (nel disegno) delle radici in basso, che si tagliano via. */
const ORANGE_ART_ROOTS = 16;

/**
 * Scala di un arancio con le radici a quota `y`: segue la stessa prospettiva
 * del pavimento (le canalette: 0,45 a y = 522, 2,4 a y = 1500), così gli alberi
 * lontani sono piccoli e quelli vicini grandi, senza misure scelte a occhio.
 */
function treeSize(y: number): number {
  return 1.5 * (0.45 + (1.95 / 978) * (y - 522));
}

function orangeTree(x: number, y: number, seed = 0, size = treeSize(y)): string {
  const scale = size * ORANGE_ART_SCALE;
  // Le piante non sono tutte uguali: le dispari guardano dall'altra parte.
  const flip = seed % 2 === 0 ? 1 : -1;
  return (
    `<g transform="translate(${x} ${y}) scale(${flip * scale} ${scale})">` +
    // L'aiuola: un bordo di pietra ellittico con la terra dentro.
    ellipse(0, 2, 54, 12, STONE, 4) +
    ellipse(0, 2, 44, 8, "#8a5a34", 3) +
    // Un <svg> annidato ritaglia il disegno: il tronco finisce netto, sopra le radici.
    `<svg x="${-ORANGE_ART_WIDTH / 2}" y="${-(ORANGE_ART_HEIGHT - ORANGE_ART_ROOTS)}" width="${ORANGE_ART_WIDTH}" height="${ORANGE_ART_HEIGHT - ORANGE_ART_ROOTS}" viewBox="0 0 ${ORANGE_ART_WIDTH} ${ORANGE_ART_HEIGHT - ORANGE_ART_ROOTS}">` +
    `<image href="${arancioVespolate}" width="${ORANGE_ART_WIDTH}" height="${ORANGE_ART_HEIGHT}"/></svg>` +
    `</g>`
  );
}

const PHI = (1 + Math.sqrt(5)) / 2;

const range = (from: number, to: number, step: number): number[] =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** Dove il pavimento della corte (y = 522) incontra una retta verso il fondo. */
const toward = (x: number, y: number): number =>
  640 + (x - 640) * (0.45 + ((y - 522) / 978) * 1.95);

/**
 * Sfondo: il Patio de los Naranjos davanti alla Mezquita, all'alba. Si estende
 * ben oltre l'area di gioco per coprire ogni proporzione.
 */
function background(): string {
  const WALL = 242;
  // Il minareto sta in proporzione aurea con il portico: la parte che spunta
  // sopra il muro è φ volte il muro degli archi (dal pavimento del portico,
  // y = 470), e l'intera torre è φ² volte il muro.
  const TOWER_TOP = Math.round(470 - (470 - WALL) * PHI * PHI);
  const arches = [
    -695, -540, -385, -230, -75, 80, 235, 390, 890, 1045, 1200, 1355, 1510, 1665, 1820,
  ]
    .map((x) => cordobaArch(x, 470, 50, 364))
    .join("");
  // Le acequie: un solo canale madre corre lungo il portico e da lì si
  // diramano le canalette verso il cortile. I tratti si innestano sul bordo
  // inferiore del canale madre, così i contorni non si sovrappongono in croce:
  // l'acqua è un impianto unico, non tante strisce appoggiate una sull'altra.
  const ACEQUIA = { top: 540, bottom: 556 };
  const channel = (x: number): string => {
    const w = 15;
    const top = ACEQUIA.bottom;
    const leftTop = toward(x - w, top);
    const rightTop = toward(x + w, top);
    const leftBottom = toward(x - w, 1500);
    const rightBottom = toward(x + w, 1500);
    return (
      `<path d="M ${leftTop} ${top} L ${rightTop} ${top} L ${rightBottom} 1500 L ${leftBottom} 1500 Z" fill="${WATER}"/>` +
      line(`M ${leftTop} ${top} L ${leftBottom} 1500`, INK, 4) +
      line(`M ${rightTop} ${top} L ${rightBottom} 1500`, INK, 4)
    );
  };
  const CANALS = range(-2240, 3520, 480);
  const channels = CANALS.map(channel).join("");
  // L'acqua a Voronoi (vedi `water.ts`) dei canali: una sola superficie sul suolo,
  // in prospettiva come il disegno, ritagliata sulle canalette. Copre il tratto
  // che si vede; più in là resta il colore piatto.
  const FLOOR_WATER = { x: -300, y: ACEQUIA.bottom, width: 1880, bottom: 1000 };
  const canalPolygons = CANALS.filter((x) => x > -700 && x < 1980)
    .map((x) => {
      const w = 12.5; // un filo meno dei 15 del canale: il contorno resta visibile
      const top = ACEQUIA.bottom;
      return `<polygon points="${toward(x - w, top)},${top} ${toward(x + w, top)},${top} ${toward(x + w, FLOOR_WATER.bottom)},${FLOOR_WATER.bottom} ${toward(x - w, FLOOR_WATER.bottom)},${FLOOR_WATER.bottom}"/>`;
    })
    .join("");
  const canalWater =
    `<defs><clipPath id="co-canals">${canalPolygons}</clipPath></defs>` +
    `<g clip-path="url(#co-canals)"><g transform="translate(${FLOOR_WATER.x} ${FLOOR_WATER.y})">` +
    waterSurface(FLOOR_WATER.width, FLOOR_WATER.bottom - FLOOR_WATER.y, {
      ground: {
        x: FLOOR_WATER.x,
        y: FLOOR_WATER.y,
        cx: 640,
        k0: 0.45,
        y0: 522,
        slope: 1.95 / 978,
        depth: 850,
      },
      seed: 0,
      res: 1,
    }) +
    `</g></g>`;

  // Il canale madre: tratti di 400 che combaciano (stesso seme, spostamento in x).
  const madre = range(-1300, 2200, 400)
    .map(
      (x0) =>
        `<g transform="translate(${x0} ${ACEQUIA.top + 2})">${waterSurface(400, ACEQUIA.bottom - ACEQUIA.top - 4, { fast: true, shift: x0 + 200 - 640, seed: 0, cell: 0.4, squash: 0.9 })}</g>`,
    )
    .join("");
  const paving = [600, 676, 780, 920, 1100, 1320]
    .map((y) => line(`M -1300 ${y} L 2580 ${y}`, "#cf9a5c", 4))
    .join("");
  const cobbles = range(-2560, 3840, 160)
    .map((x) => line(`M ${toward(x, 560)} 560 L ${toward(x, 1500)} 1500`, "#d8a66a", 3))
    .join("");
  // Un solo disegno, ripetuto: qui stanno solo le posizioni (x, y delle radici).
  // La scala viene dalla prospettiva (`treeSize`), il verso si alterna da solo.
  const grove = (spots: [number, number][]): string =>
    spots.map(([x, y], i) => orangeTree(x, y, i)).join("");
  // Gli aranci lontani, in fila lungo l'acequia del portico, tra i meccanismi.
  const farTrees = grove(
    [-1180, -1020, -860, -700, -540, -380, -220, -60, 100, 1185, 1345, 1505, 1665, 1825, 1985].map(
      (x) => [x, 536],
    ),
  );
  // Davanti, ai margini: restano fuori dalla zona dei meccanismi.
  const nearTrees = grove([
    [-10, 618],
    [1290, 618],
    [-230, 690],
    [1510, 690],
  ]);
  // In verticale si vede solo il centro della corte: altri aranci lì, ai lati
  // e dietro i meccanismi (che stanno fra y = 560 e y = 780).
  const portraitTrees = grove([
    [418, 586],
    [862, 586],
    [335, 650],
    [945, 650],
  ]);

  return [
    sky("alba"),
    prayerHallRoofs(WALL - 4),
    minaret(150, TOWER_TOP, 480, WALL),
    minaret(1130, TOWER_TOP, 480, WALL),
    `<rect x="-1300" y="${WALL}" width="3900" height="260" fill="${SANDSTONE}" ${stroke()}/>`,
    steppedMerlons(-1300, 2600, WALL),
    line(`M -1300 ${WALL + 22} L 2600 ${WALL + 22}`, BRICK, 6),
    arches,
    `<rect x="-1300" y="470" width="3900" height="52" fill="${SANDSTONE_SHADE}" ${stroke()}/>`,
    line("M -1300 496 L 2600 496", "#b97a45", 4),
    `<rect x="-1300" y="520" width="3900" height="1100" fill="#ebbd80" ${stroke()}/>`,
    cobbles,
    paving,
    shape(
      `M -1300 ${ACEQUIA.top} L 2600 ${ACEQUIA.top} L 2600 ${ACEQUIA.bottom} L -1300 ${ACEQUIA.bottom} Z`,
      WATER,
      4,
    ),
    madre,
    channels,
    canalWater,
    farTrees,
    nearTrees,
    group("co-only-portrait", portraitTrees),
  ].join("");
}

/* --- Meccanismi ---------------------------------------------------------- */

function pedestal(top: number, bottom: number): string {
  return (
    shape(`M -42 ${top} L 42 ${top} L 30 ${bottom - 26} L -30 ${bottom - 26} Z`, STONE) +
    `<path d="M 16 ${top + 4} L 36 ${top + 4} L 27 ${bottom - 29} L 14 ${bottom - 29} Z" fill="${STONE_SHADE}"/>` +
    `<rect x="-66" y="${bottom - 28}" width="132" height="28" rx="9" fill="${TERRA}" ${stroke()}/>`
  );
}

/** Sigillo solare: un sole che dorme e si sveglia. Centro in (0, 0). */
function sigil(): string {
  const flames = range(0, 324, 36)
    .map(
      (angle, i) =>
        `<g transform="rotate(${angle})">${shape(
          "M -20 -76 Q -26 -108 6 -128 Q -2 -104 20 -76 Z",
          i % 2 ? ORANGE : "#ffa42e",
          4,
        )}</g>`,
    )
    .join("");
  const cheeks = [-44, 44]
    .map((x) => `<ellipse cx="${x}" cy="14" rx="11" ry="7" fill="#f58a5c" opacity="0.75"/>`)
    .join("");
  const asleep =
    [-25, 25].map((x) => line(`M ${x - 13} -12 Q ${x} 2 ${x + 13} -12`, INK, 5)).join("") +
    line("M -16 28 Q 0 22 16 28", INK, 5) +
    `<g class="snore" fill="${INK}" font-weight="700"><text x="72" y="-98" font-size="38">z</text><text x="102" y="-128" font-size="27">z</text></g>`;
  const awake =
    [-25, 25]
      .map((x) => ellipse(x, -12, 10, 15, INK, 1) + circle(x + 3, -18, 4, WHITE, 0))
      .join("") +
    shape("M -32 16 Q 0 62 32 16 Q 0 28 -32 16 Z", "#a8392b", 4) +
    group("sparkles", sparkle(-132, -66) + sparkle(130, 52, 0.8) + sparkle(112, -108, 0.6));

  return (
    pedestal(70, 150) +
    group(
      "bounce",
      group("sun-flames", flames) +
        circle(0, 0, 82, GOLD) +
        circle(0, 0, 66, LIGHT, 4) +
        cheeks +
        group("when-off", asleep) +
        group("when-on", awake),
    )
  );
}

/**
 * Il passo dell'ombra: una colonna e una pietra graduata. Accesa, l'ombra
 * avanza di tratti uguali, perché lungo una retta la pendenza non cambia.
 */
function shadowStep(): string {
  const marks = [-14, 33, 80, 127];
  const notches = marks.map((x) => line(`M ${x - 5} 66 L ${x + 3} 96`, STONE_SHADE, 5)).join("");
  const studs = marks
    .map(
      (x) =>
        group("when-off", circle(x, 108, 6, STONE_SHADE, 3)) +
        group("when-on", circle(x, 108, 7, LIGHT, 3)),
    )
    .join("");
  // L'origine del gruppo dell'ombra è il piede dell'obelisco: da lì si allunga.
  const shade = `<g transform="translate(-66 80)"><g class="shadow-step"><path d="M 0 -11 L 179 -8 L 193 0 L 183 11 L 0 11 Z" fill="${SHADOW}" opacity="0.62"/></g></g>`;
  // Un fusto di colonna romana di riuso, di marmo rosa, come quelli della
  // sala di preghiera, con il capitello dorato.
  const obelisk =
    shape("M -96 80 L -92 64 L -40 64 L -36 80 Z", STONE, 4) +
    shape("M -84 64 L -81 -70 L -51 -70 L -48 64 Z", "#e7a59b") +
    `<path d="M -60 -66 L -54 -66 L -52 60 L -59 60 Z" fill="#c98078"/>` +
    line("M -76 -40 Q -68 -20 -74 6 Q -78 26 -68 44", "#c98078", 3) +
    shape("M -88 -70 L -44 -70 L -38 -96 L -94 -96 Z", GOLD, 4) +
    line(
      "M -80 -74 Q -84 -86 -90 -90 M -52 -74 Q -48 -86 -42 -90 M -66 -74 L -66 -92",
      "#b9772a",
      3,
    ) +
    shape("M -100 -96 L -32 -96 L -32 -108 L -100 -108 Z", STONE, 4);

  return (
    shape("M -92 140 L -76 112 L 112 112 L 130 140 Z", TERRA) +
    shape("M -112 98 L 150 98 L 150 118 L -112 118 Z", TERRA) +
    shape("M -96 62 L 134 62 L 150 98 L -112 98 Z", STONE) +
    notches +
    shade +
    studs +
    group("bounce", obelisk) +
    group("when-on sparkles", sparkle(-130, -84, 0.8) + sparkle(112, -20, 0.6))
  );
}

function star8(x: number, y: number, size: number, fill = GOLD): string {
  const points = range(0, 15, 1)
    .map((i) => {
      const r = i % 2 === 0 ? 76 : 46;
      const angle = (Math.PI * i) / 8;
      return `${(r * Math.cos(angle)).toFixed(1)},${(r * Math.sin(angle)).toFixed(1)}`;
    })
    .join(" ");
  return `<g transform="translate(${x} ${y}) scale(${size})"><polygon points="${points}" fill="${fill}" ${stroke(18)}/></g>`;
}

/**
 * Lo gnomone: una meridiana in mezzo a una vasca di marmo. Accesa, l'ombra percorre
 * il quadrante sempre più in fretta. La base del tamburo è a y = 154.
 */
function gnomon(): string {
  // Il quadrante è disegnato come un cerchio e poi schiacciato: così l'ombra,
  // ruotando, segue l'ellisse in prospettiva.
  const flat = (content: string): string =>
    `<g transform="translate(0 34) scale(1 0.4)">${content}</g>`;
  const hours = range(0, 330, 30)
    .map(
      (angle) =>
        `<g transform="rotate(${angle})">${line("M 0 -108 L 0 -88", angle % 90 ? BLUE : INK, 8)}</g>`,
    )
    .join("");
  const ray = (opacity: number): string =>
    `<path d="M -7 0 L -30 100 Q 0 112 30 100 L 7 0 Z" fill="${SHADOW}" opacity="${opacity}"/>`;
  // La meridiana sta in mezzo a una vasca di marmo: attorno al quadrante
  // corre un anello d'acqua.
  const drum =
    shape("M -140 34 L -112 128 L 112 128 L 140 34 Z", "#f4ead8") +
    line("M -128 60 L 128 60", BRICK, 6) +
    [-76, -26, 26, 76].map((x) => star8(x, 96, 0.2, BRICK)).join("") +
    `<rect x="-136" y="126" width="272" height="28" rx="9" fill="${TERRA}" ${stroke()}/>`;
  const dial =
    ellipse(0, 40, 146, 60, "#f4ead8") +
    ellipse(0, 36, 138, 54, WATER, 4) +
    ellipse(0, 34, 122, 48, STONE) +
    flat(circle(0, 0, 118, LIGHT, 5) + hours) +
    flat(
      group("when-off", `<g transform="rotate(-48)">${ray(0.3)}</g>`) +
        group("when-on", group("shadow-sweep", ray(0.72))),
    );
  const blade =
    shape("M -8 40 L 54 24 L -8 -92 Z", "#f0a93b") +
    shape("M -18 36 L -8 40 L -8 -92 Z", "#b9772a", 4) +
    circle(-9, -96, 9, GOLD, 4);

  return (
    drum +
    dial +
    group("bounce", blade) +
    group("when-on sparkles", sparkle(-128, -58, 0.8) + sparkle(112, -76))
  );
}

/**
 * Porta delle meridiane. Origine in alto al centro (x = 640 nella scena).
 *
 * Il vano è quello del portale della clessidra nella Camera del Tempo, sul
 * modello della Puerta de San Esteban della Mezquita: arco a ferro di cavallo
 * con conci alternati di mattone e di pietra scolpita, lunetta cieca,
 * architrave e, sotto, la porta rettangolare fra due stipiti. Qui è nei colori
 * della pietra arenaria, come la vera porta.
 */
function gate(): string {
  // L'arco: la cima della ghiera resta a y = 192, per la proporzione aurea.
  const CY = 304;
  const INNER = 86;
  const OUTER = 112;
  const IMPOST = 340;
  const LINTEL = 356;
  const DOOR = 56;
  const JAMB = 104;
  const p = (r: number, deg: number): string => {
    const a = (deg * Math.PI) / 180;
    return `${(r * Math.cos(a)).toFixed(1)} ${(CY + r * Math.sin(a)).toFixed(1)}`;
  };
  const doorway = `M ${-DOOR} 522 L ${-DOOR} ${LINTEL} L ${DOOR} ${LINTEL} L ${DOOR} 522 Z`;
  // Ogni anta si restringe verso il proprio cardine, dentro il vano della porta.
  const leaf = (side: -1 | 1): string => {
    const bars = [18, 38]
      .map((x) => line(`M ${side * x} ${LINTEL + 10} L ${side * x} 516`, "#6e3715", 4))
      .join("");
    const studs = range(LINTEL + 24, 500, 26)
      .map((y) =>
        [10, 28, 46]
          .map((x) => `<circle cx="${side * x}" cy="${y}" r="2.4" fill="#6e3715"/>`)
          .join(""),
      )
      .join("");
    const panel = `<rect x="${side < 0 ? -DOOR - 2 : 0}" y="${LINTEL}" width="${DOOR + 2}" height="${522 - LINTEL}" fill="#9a5428" ${stroke()}/>${bars}${studs}<circle cx="${side * 12}" cy="440" r="8" fill="none" stroke="${GOLD}" stroke-width="5"/>`;
    return `<g clip-path="url(#doorway)"><g transform="translate(${side * DOOR} 0)"><g class="door-panel"><g transform="translate(${-side * DOOR} 0)">${panel}</g></g></g></g>`;
  };
  const garden =
    `<g clip-path="url(#doorway)"><rect x="${-DOOR - 2}" y="${LINTEL}" width="${2 * DOOR + 4}" height="${522 - LINTEL}" fill="#ffe2b8"/>` +
    `<circle cx="0" cy="410" r="26" fill="${LIGHT}" ${stroke(4)}/>` +
    shape("M -60 462 Q -30 424 4 458 Q 34 430 60 452 L 60 530 L -60 530 Z", LEAF_LIGHT, 4) +
    shape("M -22 530 Q -4 492 0 466 Q 10 494 30 530 Z", STONE, 4) +
    `</g>`;
  // Lunetta cieca di pietra, con un anello scolpito.
  const tympanumPath = `M ${p(INNER, 165).split(" ")[0]} ${IMPOST} L ${p(INNER, 165)} A ${INNER} ${INNER} 0 1 1 ${p(INNER, 15)} L ${p(INNER, 15).split(" ")[0]} ${IMPOST} Z`;
  const tympanum =
    `<path d="${tympanumPath}" fill="${SANDSTONE_SHADE}" ${stroke(4)}/>` +
    `<path d="M ${p(INNER - 12, 172)} A ${INNER - 12} ${INNER - 12} 0 1 1 ${p(INNER - 12, 8)}" fill="none" stroke="${CREAM}" stroke-width="4" stroke-dasharray="3 6"/>`;
  // Conci alternati: mattone rosso e pietra chiara scolpita.
  const wedges = range(0, 14, 1)
    .map((k) => {
      const a0 = 165 + k * 14;
      const a1 = a0 + 14;
      const d = `M ${p(OUTER, a0)} A ${OUTER} ${OUTER} 0 0 1 ${p(OUTER, a1)} L ${p(INNER, a1)} A ${INNER} ${INNER} 0 0 0 ${p(INNER, a0)} Z`;
      const carved = k % 2 === 1;
      const mid = p((INNER + OUTER) / 2, a0 + 7).split(" ");
      return (
        `<path d="${d}" fill="${carved ? CREAM : BRICK}" ${stroke(3)}/>` +
        (carved
          ? `<g transform="translate(${mid[0]} ${mid[1]}) rotate(${a0 + 97})"><path d="M0 -8 L4 0 L0 8 L-4 0 Z" fill="none" stroke="${TERRA}" stroke-width="2"/></g>`
          : "")
      );
    })
    .join("");
  const moulding = `<path d="M ${p(OUTER + 5, 165)} A ${OUTER + 5} ${OUTER + 5} 0 1 1 ${p(OUTER + 5, 15)}" fill="none" stroke="${CREAM}" stroke-width="5"/>`;
  // Architrave scolpito, imposte e stipiti ai lati della porta.
  const lintel =
    `<rect x="${-INNER - 4}" y="${IMPOST}" width="${2 * INNER + 8}" height="${LINTEL - IMPOST}" fill="${CREAM}" ${stroke(3)}/>` +
    range(-INNER + 10, INNER - 10, 16)
      .map((x) => `<circle cx="${x}" cy="${(IMPOST + LINTEL) / 2}" r="2.5" fill="${BRICK}"/>`)
      .join("");
  const jambs = [-1, 1]
    .map((side) => {
      const x0 = side < 0 ? -JAMB : DOOR;
      return (
        `<rect x="${x0}" y="${IMPOST}" width="${JAMB - DOOR}" height="${522 - IMPOST}" fill="${SANDSTONE}" ${stroke(4)}/>` +
        `<rect x="${side < 0 ? -JAMB - 8 : DOOR - 4}" y="${IMPOST - 10}" width="${JAMB - DOOR + 12}" height="12" fill="${CREAM}" ${stroke(3)}/>`
      );
    })
    .join("");
  // Il portale sta in proporzione aurea con il suo arco: dal pavimento alla
  // cima della ghiera (y = 192) c'è l'arco; dal pavimento ai merli, φ volte
  // tanto. Sopra l'alfiz salgono due registri, come nei portali della Mezquita.
  const top = Math.round(522 - (522 - 192) * PHI);
  // Registro alto: fascia di archetti ciechi sotto i merli.
  const blindArches =
    `<rect x="-130" y="${top + 14}" width="260" height="38" fill="${SANDSTONE_SHADE}" ${stroke(4)}/>` +
    [-96, -48, 0, 48, 96]
      .map(
        (x) => horseshoe(x, top + 48, 13, top + 32, "#a4562f") + voussoirs(x, 13, top + 32, 5, 7),
      )
      .join("");
  // Registro medio: tre archi ciechi più grandi; in quello centrale una
  // finestra a grata (celosía) da cui filtra la luce.
  const middle = top + 66;
  const lattice = range(-18, 18, 9)
    .map((d) => line(`M ${d - 18} ${middle + 92} L ${d + 18} ${middle + 40}`, "#c98a4a", 3))
    .join("");
  const register = [-82, 0, 82]
    .map(
      (x) =>
        horseshoe(x, middle + 96, 26, middle + 50, x ? "#a4562f" : "#4a2219") +
        voussoirs(x, 26, middle + 50, 10, 11),
    )
    .join("");
  const window = `<g clip-path="url(#celosia)">${lattice}</g>`;

  return (
    `<defs><clipPath id="doorway"><path d="${doorway}"/></clipPath>` +
    `<clipPath id="celosia"><rect x="-26" y="${middle + 20}" width="52" height="76"/></clipPath></defs>` +
    steppedMerlons(-150, 150, top, 1.1) +
    `<rect x="-154" y="${top}" width="308" height="${522 - top}" fill="${SANDSTONE}" ${stroke(6)}/>` +
    `<rect x="-154" y="${top + 58}" width="308" height="8" fill="${BRICK}" ${stroke(3)}/>` +
    blindArches +
    register +
    window +
    // L'alfiz: la cornice rettangolare attorno all'arco, fino alle imposte.
    `<rect x="-128" y="182" width="256" height="${IMPOST - 182}" fill="${CREAM}" ${stroke(4)}/>` +
    `<rect x="-120" y="190" width="240" height="${IMPOST - 196}" fill="none" stroke="${BRICK}" stroke-width="5"/>` +
    tympanum +
    moulding +
    wedges +
    lintel +
    jambs +
    garden +
    leaf(-1) +
    leaf(1) +
    line(doorway, INK, 5) +
    group("when-on sparkles", sparkle(-170, 240, 0.9) + sparkle(172, 300, 0.7))
  );
}

/** Piccole icone disegnate, una per tipo di meccanismo. */
const COURT_ICONS: Record<MechanismKind, string> = {
  sigil:
    '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="7"/><path d="M16 2v5M16 25v5M2 16h5M25 16h5M6 6l4 4M22 22l4 4M26 6l-4 4M10 22l-4 4"/></svg>',
  // Una scala di tacche: l'ombra avanza di un passo alla volta.
  step: '<svg viewBox="0 0 32 32"><circle cx="8" cy="8" r="3"/><path d="M3 27h7v-5h7v-5h7v-5h5M24 6l4 4-4 4"/></svg>',
  gnomon:
    '<svg viewBox="0 0 32 32"><ellipse cx="16" cy="23" rx="13" ry="6"/><path d="M14 23V4l10 17zM14 23l-7 2"/></svg>',
  gate: '<svg viewBox="0 0 32 32"><path d="M7 29V15c0-8 4-12 9-12s9 4 9 12v14zM16 5v24"/></svg>',
};

export const COURT: SceneDefinition = {
  layouts: { landscape: LANDSCAPE, portrait: PORTRAIT },
  background,
  artwork: { gate, sigil, gnomon, step: shadowStep },
  // La porta sta dietro, lo gnomone davanti.
  layers: ["gate", "sigil", "step", "gnomon"],
  icons: COURT_ICONS,
};

export function mountScene(container: HTMLElement, scene: SceneDefinition): void {
  const svg = (className: string, content: string, kind?: MechanismKind): string =>
    `<svg class="layer ${className}"${kind ? ` data-kind="${kind}"` : ""} xmlns="http://www.w3.org/2000/svg" focusable="false">${content}</svg>`;
  container.innerHTML =
    svg("layer-background", scene.background()) +
    scene.layers
      .map((kind) =>
        svg("layer-mechanism", `<g class="place">${scene.artwork[kind]?.() ?? ""}</g>`, kind),
      )
      .join("");
}

/**
 * Adatta il `viewBox` perché l'area di gioco stia sempre tra l'HUD e i
 * pulsanti, qualunque sia la proporzione dello schermo.
 */
export function frameScene(
  container: HTMLElement,
  scene: SceneDefinition,
  insets: { top: number; bottom: number },
): void {
  const { clientWidth: width, clientHeight: height } = container;
  if (width === 0 || height === 0) return;
  const portrait = width / height < 1.1;
  const layout = portrait ? scene.layouts.portrait : scene.layouts.landscape;
  // Le sale possono mostrare parti dello sfondo diverse per inquadratura.
  container.dataset.layout = portrait ? "portrait" : "landscape";
  const { focus, places } = layout;
  const freeHeight = Math.max(height * 0.35, height - insets.top - insets.bottom);
  const scale = Math.min(width / focus.width, freeHeight / focus.height);
  const viewWidth = width / scale;
  const viewHeight = height / scale;
  const x = focus.x + focus.width / 2 - viewWidth / 2;
  // L'area di gioco è centrata nello spazio libero, non nell'intero schermo.
  const y = focus.y + focus.height / 2 - (insets.top + freeHeight / 2) / scale;
  for (const layer of container.querySelectorAll<SVGSVGElement>("svg.layer")) {
    layer.setAttribute("viewBox", `${x} ${y} ${viewWidth} ${viewHeight}`);
    const kind = layer.dataset.kind;
    if (!kind) continue;
    const place = places[kind];
    if (!place) continue;
    layer
      .querySelector(".place")
      ?.setAttribute("transform", `translate(${place.x} ${place.y}) scale(${place.scale})`);
  }
}
