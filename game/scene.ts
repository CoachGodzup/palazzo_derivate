/**
 * Scene della demo 3: cornice comune e illustrazione cartoon della Corte delle
 * Meridiane (tema "fiaba solare"). La torre degli ingranaggi è in `tower.ts`.
 *
 * La scena è divisa in livelli SVG sovrapposti che condividono lo stesso
 * `viewBox`: lo sfondo e un livello per meccanismo. Ogni livello è un elemento
 * HTML, quindi i filtri CSS dello stato "spento" funzionano su tutti i browser.
 * I colori dell'illustrazione sono qui; quelli dell'interfaccia in `theme.css`.
 */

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
}

const LANDSCAPE: Layout = {
  focus: { x: 150, y: 70, width: 980, height: 590 },
  places: {
    gate: { x: 640, y: 0, scale: 1 },
    sigil: { x: 300, y: 450, scale: 0.95 },
    gnomon: { x: 640, y: 545, scale: 0.74 },
    step: { x: 945, y: 462, scale: 1 },
  },
};

const PORTRAIT: Layout = {
  focus: { x: 370, y: 60, width: 540, height: 760 },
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
const TEAL = "#27a9a1";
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

function horseshoe(cx: number, bottom: number, half: number, spring: number, fill: string): string {
  const r = half * 1.16;
  return shape(
    `M ${cx - half} ${bottom} L ${cx - half} ${spring} A ${r} ${r} 0 1 1 ${cx + half} ${spring} L ${cx + half} ${bottom} Z`,
    fill,
  );
}

/**
 * Arco della Mezquita di Cordova: ferro di cavallo con i conci alternati
 * rossi e bianchi, su due colonnine; dentro, in ombra, un secondo arco uguale
 * più piccolo, come la foresta di colonne della sala di preghiera.
 */
function cordobaArch(cx: number, bottom: number, half: number, spring: number): string {
  const r = half * 1.16;
  const cy = spring - Math.sqrt(r * r - half * half);
  const band = 17;
  const R = r + band;
  const start = Math.atan2(spring - cy, -half);
  const end = Math.atan2(spring - cy, half) + 2 * Math.PI;
  const count = 13;
  const step = (end - start) / count;
  const pt = (rad: number, a: number): string =>
    `${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`;
  const voussoirs = Array.from({ length: count }, (_, i) => {
    const a0 = start + i * step;
    const a1 = a0 + step;
    return shape(
      `M ${pt(r, a0)} L ${pt(R, a0)} A ${R} ${R} 0 0 1 ${pt(R, a1)} L ${pt(r, a1)} A ${r} ${r} 0 0 0 ${pt(r, a0)} Z`,
      i % 2 ? "#fbe9c8" : "#c2412d",
      3,
    );
  }).join("");
  const inner = (k: number, fill: string): string => {
    const h = half * k;
    const rr = h * 1.16;
    return shape(
      `M ${cx - h} ${bottom} L ${cx - h} ${spring + (1 - k) * 34} A ${rr} ${rr} 0 1 1 ${cx + h} ${spring + (1 - k) * 34} L ${cx + h} ${bottom} Z`,
      fill,
      3,
    );
  };
  const column = (x: number): string =>
    `<rect x="${x - 6}" y="${spring}" width="12" height="${bottom - spring}" fill="#e9c08a" ${stroke(3)}/>` +
    `<rect x="${x - 10}" y="${spring - 8}" width="20" height="10" rx="2" fill="${GOLD}" ${stroke(3)}/>`;
  return (
    horseshoe(cx, bottom, half, spring, "#6b3324") +
    // La foresta di archi, sempre più lontana e in ombra.
    `<g opacity="0.75">${inner(0.62, "#7e3f2e")}</g>` +
    `<g opacity="0.55">${inner(0.36, "#4a2219")}</g>` +
    voussoirs +
    column(cx - half) +
    column(cx + half)
  );
}

function dome(
  cx: number,
  base: number,
  width: number,
  height: number,
  fill: string,
  shine: string,
): string {
  const body = `M ${cx - width / 2} ${base} C ${cx - width * 0.78} ${base - height * 0.55}, ${cx - width * 0.12} ${base - height * 0.62}, ${cx} ${base - height} C ${cx + width * 0.12} ${base - height * 0.62}, ${cx + width * 0.78} ${base - height * 0.55}, ${cx + width / 2} ${base} Z`;
  const gloss = `M ${cx - width * 0.36} ${base - height * 0.14} Q ${cx - width * 0.42} ${base - height * 0.4} ${cx - width * 0.16} ${base - height * 0.54}`;
  return (
    shape(body, fill) +
    line(gloss, shine, 10) +
    line(`M ${cx} ${base - height} L ${cx} ${base - height - 30}`, INK, 5) +
    circle(cx, base - height - 36, 9, GOLD, 4)
  );
}

function palm(x: number, y: number, flip: 1 | -1): string {
  const leaves = [
    [-120, 10, -70],
    [-95, -55, -90],
    [-20, -90, -85],
    [70, -70, -95],
    [120, -5, -75],
  ]
    .map(([dx = 0, dy = 0, bend = 0]) =>
      shape(
        `M 0 -190 Q ${dx * 0.5} ${-190 + bend} ${dx} ${-190 + dy} Q ${dx * 0.45} ${-190 + bend * 0.35} 0 -170 Z`,
        "#3fae5a",
      ),
    )
    .join("");
  const rings = [1, 2, 3, 4, 5]
    .map((i) => line(`M ${-17 + i * 0.8} ${-i * 31} q 17 12 ${34 - i * 1.6} 0`, INK, 4))
    .join("");
  return `<g transform="translate(${x} ${y}) scale(${1.15 * flip} 1.15)">${shape(
    "M -20 0 Q -4 -100 -10 -182 L 12 -182 Q 24 -90 20 0 Z",
    "#b8793c",
  )}${rings}${leaves}${circle(-12, -176, 13, "#8a4b24", 4)}${circle(13, -172, 13, "#a35a2c", 4)}</g>`;
}

function cloud(x: number, y: number, size: number): string {
  return `<g transform="translate(${x} ${y}) scale(${size})">${shape(
    "M 0 40 Q -6 12 30 14 Q 40 -18 76 -4 Q 108 -22 128 10 Q 168 8 160 40 Z",
    "#fffaf0",
    4,
  )}</g>`;
}

const range = (from: number, to: number, step: number): number[] =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** Sfondo: si estende ben oltre l'area di gioco per coprire ogni proporzione. */
function background(): string {
  const merlons = range(-1240, 2480, 62)
    .map((x) =>
      shape(`M ${x} 290 L ${x} 266 Q ${x + 19} 248 ${x + 38} 266 L ${x + 38} 290 Z`, STONE),
    )
    .join("");
  const arches = [
    -695, -540, -385, -230, -75, 80, 235, 390, 890, 1045, 1200, 1355, 1510, 1665, 1820,
  ]
    .map((x) => cordobaArch(x, 462, 46, 396))
    .join("");
  const towers = [150, 1130]
    .map(
      (x) =>
        `<rect x="${x - 48}" y="220" width="96" height="260" fill="#f2c48a" ${stroke()}/>` +
        `<rect x="${x + 24}" y="223" width="22" height="254" fill="${STONE_SHADE}"/>` +
        dome(x, 220, 114, 120, TEAL, "#8ee3d8") +
        horseshoe(x, 340, 17, 300, "#6b3b2a"),
    )
    .join("");
  const floorLines = [556, 608, 676, 760, 860, 980, 1120, 1290]
    .map((y) => line(`M -1300 ${y} L 2580 ${y}`, "#cf8b4a", 4))
    .join("");
  const floorRays = range(-2560, 3840, 160)
    .map((x) =>
      line(`M ${640 + (x - 640) * 0.45} 522 L ${640 + (x - 640) * 2.4} 1500`, "#cf8b4a", 4),
    )
    .join("");

  return [
    `<defs>
      <linearGradient id="sky" x1="0" y1="-300" x2="0" y2="500" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#47c4e0"/><stop offset="1" stop-color="#d9f6ee"/>
      </linearGradient>
      <pattern id="zellige" width="48" height="48" patternUnits="userSpaceOnUse">
        <rect width="48" height="48" fill="${BLUE}"/>
        <path d="M24 3 L30 15 L45 24 L30 33 L24 45 L18 33 L3 24 L18 15 Z" fill="#ffd56b" stroke="${INK}" stroke-width="2.5"/>
        <rect x="17" y="17" width="14" height="14" transform="rotate(45 24 24)" fill="#e8623d"/>
      </pattern>
    </defs>`,
    `<rect x="-1300" y="-1500" width="3900" height="2000" fill="url(#sky)"/>`,
    cloud(-260, 100, 0.9),
    cloud(90, 70, 1),
    cloud(330, 150, 0.6),
    cloud(390, -110, 0.9),
    cloud(760, -40, 0.8),
    cloud(965, 55, 1.15),
    cloud(1400, 130, 0.8),
    towers,
    dome(330, 292, 190, 150, "#e8623d", "#ffab85"),
    dome(950, 292, 190, 150, "#e8623d", "#ffab85"),
    dome(-320, 292, 150, 120, TEAL, "#8ee3d8"),
    dome(1600, 292, 150, 120, TEAL, "#8ee3d8"),
    `<rect x="-1300" y="290" width="3900" height="230" fill="${STONE}" ${stroke()}/>`,
    merlons,
    arches,
    `<rect x="-1300" y="462" width="3900" height="58" fill="url(#zellige)" ${stroke()}/>`,
    `<rect x="-1300" y="520" width="3900" height="1100" fill="#efb66f" ${stroke()}/>`,
    floorLines,
    floorRays,
    palm(55, 565, 1),
    palm(1228, 565, -1),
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
 * Il passo dell'ombra: un obelisco e una pietra graduata. Accesa, l'ombra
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
  const obelisk =
    shape("M -94 80 L -84 -76 L -68 -108 L -52 -76 L -42 80 Z", STONE) +
    `<path d="M -66 -100 L -55 -75 L -46 76 L -62 76 Z" fill="${STONE_SHADE}"/>` +
    shape("M -84 -76 L -68 -108 L -52 -76 Z", GOLD, 4) +
    shape("M -88 -14 L -48 -14 L -46 14 L -90 14 Z", BLUE, 4) +
    shape("M -68 -13 L -57 0 L -68 13 L -79 0 Z", "#ffd56b", 2.5);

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

function star8(x: number, y: number, size: number): string {
  const points = range(0, 15, 1)
    .map((i) => {
      const r = i % 2 === 0 ? 76 : 46;
      const angle = (Math.PI * i) / 8;
      return `${(r * Math.cos(angle)).toFixed(1)},${(r * Math.sin(angle)).toFixed(1)}`;
    })
    .join(" ");
  return `<g transform="translate(${x} ${y}) scale(${size})"><polygon points="${points}" fill="${GOLD}" ${stroke(18)}/></g>`;
}

/**
 * Lo gnomone: una meridiana su un tamburo di pietra. Accesa, l'ombra percorre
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
  const drum =
    shape("M -140 34 L -112 128 L 112 128 L 140 34 Z", BLUE) +
    [-76, -26, 26, 76].map((x) => star8(x, 100, 0.2)).join("") +
    `<rect x="-136" y="126" width="272" height="28" rx="9" fill="${TERRA}" ${stroke()}/>`;
  const dial =
    ellipse(0, 40, 146, 60, TERRA) +
    ellipse(0, 34, 140, 56, STONE) +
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

/** Porta delle meridiane. Origine in alto al centro (x = 640 nella scena). */
function gate(): string {
  const doorway = "M -80 522 L -80 358 A 92.8 92.8 0 1 1 80 358 L 80 522 Z";
  // Ogni anta si restringe verso il proprio cardine, dentro il vano della porta.
  const leaf = (side: -1 | 1): string => {
    const bars = [26, 52]
      .map((x) => line(`M ${side * x} 330 L ${side * x} 516`, "#6e3715", 5))
      .join("");
    const panel = `<rect x="${side < 0 ? -82 : 0}" y="240" width="82" height="282" fill="#9a5428" ${stroke()}/>${bars}<circle cx="${side * 18}" cy="420" r="11" fill="none" stroke="${GOLD}" stroke-width="7"/>`;
    return `<g clip-path="url(#doorway)"><g transform="translate(${side * 80} 0)"><g class="door-panel"><g transform="translate(${-side * 80} 0)">${panel}</g></g></g></g>`;
  };
  const garden =
    `<g clip-path="url(#doorway)"><rect x="-82" y="240" width="164" height="282" fill="#bdf0ff"/>` +
    `<circle cx="0" cy="372" r="34" fill="${LIGHT}" ${stroke(4)}/>` +
    shape("M -90 452 Q -40 400 6 446 Q 50 408 90 440 L 90 530 L -90 530 Z", "#3fae5a", 4) +
    shape("M -30 530 Q -6 482 0 450 Q 12 486 40 530 Z", STONE, 4) +
    `</g>`;

  return (
    `<defs><clipPath id="doorway"><path d="${doorway}"/></clipPath></defs>` +
    `<rect x="-154" y="180" width="308" height="342" rx="22" fill="#e9a96b" ${stroke(6)}/>` +
    `<rect x="-132" y="200" width="264" height="322" rx="10" fill="url(#zellige)" ${stroke(4)}/>` +
    horseshoe(0, 522, 102, 350, "#ffd56b") +
    garden +
    leaf(-1) +
    leaf(1) +
    line(doorway, INK, 5) +
    dome(0, 180, 150, 72, TEAL, "#8ee3d8") +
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
