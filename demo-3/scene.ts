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
    fountain: { x: 640, y: 545, scale: 0.74 },
    gear: { x: 945, y: 462, scale: 1 },
  },
};

const PORTRAIT: Layout = {
  focus: { x: 370, y: 60, width: 540, height: 760 },
  places: {
    gate: { x: 640, y: 0, scale: 1 },
    sigil: { x: 462, y: 705, scale: 0.7 },
    fountain: { x: 640, y: 545, scale: 0.7 },
    gear: { x: 808, y: 718, scale: 0.7 },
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
const WATER = "#6fe0f2";
const FOAM = "#ffffff";
const DRY = "#c79a68";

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
    .map((x) => horseshoe(x, 462, 48, 384, "#c9764a") + horseshoe(x, 462, 33, 390, "#7e3f2e"))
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
      .map((x) => ellipse(x, -12, 10, 15, INK, 1) + circle(x + 3, -18, 4, FOAM, 0))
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

/** Ruota dentata centrata in (0, 0), così ruota attorno al proprio perno. */
function cog(r: number, teeth: number, fill: string): string {
  const step = (2 * Math.PI) / teeth;
  const polar = (angle: number, radius: number): string =>
    `${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`;
  const points = range(0, teeth - 1, 1)
    .flatMap((i) =>
      [
        [0, r],
        [0.18, r + 20],
        [0.48, r + 20],
        [0.66, r],
      ].map(([fraction = 0, radius = 0]) => polar(i * step + fraction * step, radius)),
    )
    .join(" ");
  const spokes = range(0, 5, 1)
    .map((k) => line(`M 0 0 L ${polar((k * Math.PI) / 3, r - 18)}`, fill, 12))
    .join("");
  return `<polygon points="${points}" fill="${fill}" ${stroke()}/>${circle(0, 0, r - 14, "#8a5a2b", 4)}${spokes}${circle(0, 0, 17, "#7a4a22")}<circle cx="-5" cy="-5" r="4" fill="#fff3c4"/>`;
}

/** Ingranaggi gemelli sul loro basamento. Centro dell'ingranaggio grande in (0, 0). */
function gears(): string {
  return (
    shape("M -70 140 L -30 55 L 90 55 L 130 140 Z", TERRA) +
    group("cog cog-large", cog(66, 11, "#f0a93b")) +
    `<g transform="translate(93 -68)">${group("cog cog-small", cog(40, 8, "#d9822b"))}</g>` +
    group("when-on sparkles", sparkle(-96, -74, 0.8) + sparkle(142, -128, 0.6))
  );
}

function jet(d: string, width = 10): string {
  return (
    line(d, INK, width + 8) +
    line(d, WATER, width) +
    `<path class="flow" d="${d}" fill="none" stroke="${FOAM}" stroke-width="3" stroke-linecap="round" stroke-dasharray="10 14"/>`
  );
}

function drop(x: number, y: number, size = 1): string {
  return `<g class="drop">${shape(
    `M ${x} ${y - 12 * size} Q ${x + 11 * size} ${y + 4 * size} ${x} ${y + 8 * size} Q ${x - 11 * size} ${y + 4 * size} ${x} ${y - 12 * size} Z`,
    WATER,
    3,
  )}</g>`;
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

/** Fontana del tempo a due vasche. La base della vasca grande è a y = 154. */
function fountain(): string {
  const basin =
    shape("M -128 88 L -114 140 L -58 154 L 58 154 L 114 140 L 128 88 Z", BLUE) +
    [-84, -28, 28, 84].map((x) => star8(x, 128, 0.2)).join("") +
    shape("M -136 88 L -64 66 L 64 66 L 136 88 L 64 110 L -64 110 Z", STONE);
  const poolPath = "M -110 88 L -58 75 L 58 75 L 110 88 L 58 101 L -58 101 Z";
  const pool =
    group("when-off", shape(poolPath, DRY, 4)) +
    group(
      "when-on",
      shape(poolPath, WATER, 4) + line("M -70 85 q 18 -7 42 -5 M 24 93 q 16 4 36 -1", FOAM, 4),
    );
  const bowl = (y: number, rx: number): string =>
    group("when-off", ellipse(0, y, rx, 9, DRY, 3)) +
    group("when-on", ellipse(0, y, rx, 9, WATER, 3));
  const stand =
    shape("M -22 84 Q -8 52 -16 22 L 16 22 Q 8 52 22 84 Z", STONE) +
    shape("M -86 8 Q -64 46 0 46 Q 64 46 86 8 Z", TEAL) +
    ellipse(0, 8, 86, 17, STONE) +
    bowl(7, 68) +
    shape("M -12 4 Q -4 -22 -10 -44 L 10 -44 Q 4 -22 12 4 Z", STONE) +
    shape("M -50 -56 Q -36 -30 0 -30 Q 36 -30 50 -56 Z", BLUE) +
    ellipse(0, -56, 50, 11, STONE) +
    group("when-off", ellipse(0, -57, 37, 5, DRY, 3)) +
    group("when-on", ellipse(0, -57, 37, 5, WATER, 3)) +
    shape("M -8 -60 L -6 -82 L 6 -82 L 8 -60 Z", GOLD, 4) +
    shape("M 0 -122 Q 24 -100 14 -88 Q 0 -76 -14 -88 Q -24 -100 0 -122 Z", GOLD);
  const water =
    jet("M -42 -52 Q -74 -46 -70 2") +
    jet("M 42 -52 Q 74 -46 70 2") +
    jet("M -78 12 Q -112 24 -104 82") +
    jet("M 78 12 Q 112 24 104 82") +
    jet("M -4 -120 Q -26 -158 -52 -112", 7) +
    jet("M 4 -120 Q 26 -158 52 -112", 7) +
    drop(0, -152) +
    drop(-66, -96, 0.7) +
    drop(66, -96, 0.7);

  return basin + pool + group("bounce", stand + group("when-on water", water));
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
  gear: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="8"/><circle cx="16" cy="16" r="2.5"/><path d="M16 3v5M16 24v5M3 16h5M24 16h5M7 7l3.5 3.5M21.500 21.500L25 25M25 7l-3.500 3.500M10.500 21.500L7 25"/></svg>',
  fountain:
    '<svg viewBox="0 0 32 32"><path d="M16 15V6M16 7c-4-5-8-1-8 3M16 7c4-5 8-1 8 3M5 18h22c-1 6-5 9-11 9S6 24 5 18z"/></svg>',
  gate: '<svg viewBox="0 0 32 32"><path d="M7 29V15c0-8 4-12 9-12s9 4 9 12v14zM16 5v24"/></svg>',
};

export const COURT: SceneDefinition = {
  layouts: { landscape: LANDSCAPE, portrait: PORTRAIT },
  background,
  artwork: { gate, sigil, fountain, gear: gears },
  // La porta sta dietro, la fontana davanti.
  layers: ["gate", "sigil", "gear", "fountain"],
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
  const layout = width / height < 1.1 ? scene.layouts.portrait : scene.layouts.landscape;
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
