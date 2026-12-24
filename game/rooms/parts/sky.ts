/**
 * Il cielo comune del palazzo: `sky(hour)` restituisce il markup SVG da mettere
 * dietro a muri e archi, in `background()` di ogni sala. Le sale non
 * ridisegnano il cielo: scelgono l'ora.
 *
 * Coordinate della torre: il cielo copre x da -1300 a 2600 e arriva molto in
 * alto (gradiente fino a y = -2000), così riempie anche gli schermi molto
 * verticali. Pavimento a y = 522: gli elementi lontani hanno la base a y ~ 500
 * e la sala li nasconde in basso. Va disegnato per primo.
 *
 * Le ore (docs/design/style.md, sezione 9.1):
 *
 * | ora               | capitolo       | cielo                                                   | `when-on` (stanza completata)                    |
 * | ----------------- | -------------- | ------------------------------------------------------- | ------------------------------------------------ |
 * | `alba`            | 0 Corte        | lilla in alto, rosa e oro all'orizzonte, sole che sorge | il sole sale, l'alone si allarga, i raggi si aprono |
 * | `mattina`         | 1 Fontane      | turchese chiaro, nuvole che scorrono, torri lontane     | spunta il sole alto con il suo alone             |
 * | `pomeriggio`      | 3 Tesoro       | sottoterra: spiraglio dorato in alto, polvere nel raggio | il raggio si allarga e la luce si scalda         |
 * | `tramonto`        | 4 Bazar        | indaco, rosa e arancio, sole basso, sagome lontane      | compaiono le prime stelle e la falce di luna     |
 * | `notte`           | 5 Osservatorio | blu notte, luna, stelle che brillano, pianeti           | brillano le stelle grandi e un pianeta si accende |
 * | `notte-fonda`     | 6 Specchi      | indaco quasi nero, poche stelle, luna piena             | la luna si circonda di un grande alone           |
 * | `fuori-dal-tempo` | 7 Camera       | viola cosmico, stelle e pianeti fermi                   | spunta l'alba: fascia calda e sole all'orizzonte |
 *
 * Gli elementi `when-on` hanno anche la classe `sky-fade`: `sky.css` li fa
 * sfumare in 2,4 s invece di farli comparire di colpo. Asset in
 * `assets/sky/` (Kenney, CC0); l'unico disegno in codice sono i gradienti e i
 * raggi di luce, dichiarati in `CREDITS.md`.
 */
import cloud1Night from "../../assets/sky/cloud1-night.png";
import cloud1Warm from "../../assets/sky/cloud1-warm.png";
import cloud1 from "../../assets/sky/cloud1.png";
import cloud2Night from "../../assets/sky/cloud2-night.png";
import cloud2Warm from "../../assets/sky/cloud2-warm.png";
import cloud2 from "../../assets/sky/cloud2.png";
import cloud3Warm from "../../assets/sky/cloud3-warm.png";
import cloud3 from "../../assets/sky/cloud3.png";
import glintA from "../../assets/sky/glint-a.png";
import glintB from "../../assets/sky/glint-b.png";
import glintC from "../../assets/sky/glint-c.png";
import glow from "../../assets/sky/glow.png";
import moon from "../../assets/sky/moon.png";
import moonFull from "../../assets/sky/moonFull.png";
import planet2 from "../../assets/sky/planet2.png";
import planet5 from "../../assets/sky/planet5.png";
import planet7 from "../../assets/sky/planet7.png";
import planet9 from "../../assets/sky/planet9.png";
import skylineDay from "../../assets/sky/skyline-day.png";
import skylineDusk from "../../assets/sky/skyline-dusk.png";
import skylineNight from "../../assets/sky/skyline-night.png";
import sunOrange from "../../assets/sky/sun-orange.png";
import sun from "../../assets/sky/sun.png";
import { group, image } from "../../scene/svg";

export type SkyHour =
  "alba" | "mattina" | "pomeriggio" | "tramonto" | "notte" | "notte-fonda" | "fuori-dal-tempo";

const LEFT = -1300;
const WIDTH = 3900;
const TOP = -2000;
const HORIZON = 540;

/** Immagine con l'altezza che segue le proporzioni dell'originale. */
const picture = (href: string, x: number, y: number, width: number, ratio: number): string =>
  image(href, x, y, width, width * ratio);

/**
 * Passo di una fila di nuvole, in unità di scena (lo stesso numero è in
 * `sky.css`, `@keyframes sky-drift`). Le nuvole di una fila stanno entro un
 * passo e la fila è copiata una volta a sinistra: scorrendo di un passo si
 * ritrova uguale a se stessa, quindi le nuvole vanno sempre nello stesso verso
 * e rientrano senza rimbalzi.
 */
const CLOUD_PERIOD = 1700;
/** Una fila di nuvole che scorre in continuo (`sky-drift` più vicina, `-slow` lontana: parallasse). */
const cloudRow = (className: string, content: string): string =>
  group(className, `${content}<g transform="translate(${-CLOUD_PERIOD} 0)">${content}</g>`);

/** Gradiente verticale; la prima fermata vale per tutto ciò che sta più in alto. */
function gradient(id: string, stops: [number, string][], from = -260, to = HORIZON): string {
  const colors = stops
    .map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`)
    .join("");
  return (
    `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${from}" x2="0" y2="${to}">${colors}</linearGradient></defs>` +
    `<rect x="${LEFT}" y="${TOP}" width="${WIDTH}" height="${HORIZON + 400 - TOP}" fill="url(#${id})"/>`
  );
}

/** Luce che sfuma da un colore a trasparente: alone di sole e di luna. */
function halo(id: string, color: string, cx: number, cy: number, r: number, alpha = 0.9): string {
  return (
    `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${alpha}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`
  );
}

/** Posizioni fisse (generatore congruenziale), uguali a ogni caricamento. */
function scatter(count: number, seed: number, xs: [number, number], ys: [number, number]) {
  let state = seed;
  const next = (): number => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  return Array.from({ length: count }, () => ({
    x: xs[0] + next() * (xs[1] - xs[0]),
    y: ys[0] + next() * (ys[1] - ys[0]),
    size: next(),
    kind: Math.floor(next() * 3),
  }));
}

/** Stelle: piccoli bagliori; con `still` restano ferme. */
function stars(
  count: number,
  seed: number,
  range: { xs: [number, number]; ys: [number, number] },
  size: [number, number],
  still = false,
): string {
  return scatter(count, seed, range.xs, range.ys)
    .map(({ x, y, size: t, kind }, i) => {
      const s = size[0] + t * (size[1] - size[0]);
      const href = [glintA, glintB, glintC][kind % 3] ?? glintA;
      const motion = still ? "" : `sky-twinkle t${(i % 3) + 1}`;
      return `<g${motion ? ` class="${motion}"` : ""}>${image(href, x - s / 2, y - s / 2, s)}</g>`;
    })
    .join("");
}

const STAR_FIELD = { xs: [-250, 1550] as [number, number], ys: [-250, 400] as [number, number] };

export function skyline(href: string, y = HORIZON - 20, opacity = 1): string {
  // Due strisce, la seconda rovesciata, per non ripetere lo stesso profilo.
  const w = 560;
  const h = w * (490 / 900);
  return (
    `<g opacity="${opacity}">` +
    picture(href, -60, y - h, w, 490 / 900) +
    `<g transform="translate(1900 0) scale(-1 1)">${picture(href, 300, y - h * 0.85, w * 0.85, 490 / 900)}</g>` +
    picture(href, 1240, y - h * 0.92, w * 0.92, 490 / 900) +
    `</g>`
  );
}

/** Raggi del sole che sorge: ventagli chiari che sfumano verso l'alto. */
function sunrays(id: string, cx: number, cy: number, length: number, alpha: number): string {
  const rays = [-62, -38, -14, 10, 34, 58]
    .map((angle) => {
      const a = ((angle - 90) * Math.PI) / 180;
      const w = 0.07;
      const pt = (t: number): string =>
        `${(cx + length * Math.cos(t)).toFixed(1)},${(cy + length * Math.sin(t)).toFixed(1)}`;
      return `<polygon points="${cx},${cy} ${pt(a - w)} ${pt(a + w)}" fill="url(#${id})"/>`;
    })
    .join("");
  return (
    `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${length}"><stop offset="0" stop-color="#fff4c2" stop-opacity="${alpha}"/><stop offset="1" stop-color="#fff4c2" stop-opacity="0"/></radialGradient></defs>` +
    rays
  );
}

function dawn(): string {
  // Il sole è basso a sinistra, appena sopra i muri della corte (y ~ 250).
  return (
    gradient("sky-alba", [
      [0, "#8f8fd6"],
      [0.42, "#e9a6c4"],
      [0.72, "#ffc79a"],
      [1, "#ffe7a8"],
    ]) +
    image(glow, 20, -40, 420) +
    group("sky-dawn-sun", image(sunOrange, 168, 150, 120)) +
    cloudRow(
      "sky-drift",
      picture(cloud1Warm, 520, 90, 240, 242 / 406) + picture(cloud3Warm, 1080, 30, 220, 278 / 432),
    ) +
    cloudRow(
      "sky-drift-slow",
      picture(cloud2Warm, -200, 60, 170, 312 / 392) +
        picture(cloud1Warm, 860, -120, 160, 242 / 406),
    ) +
    group(
      "when-on sky-fade",
      sunrays("sky-alba-rays", 228, 160, 900, 0.55) +
        halo("sky-alba-sun", "#fff1b8", 228, 120, 260) +
        image(sun, 168, 50, 120),
    )
  );
}

function morning(): string {
  return (
    gradient("sky-mattina", [
      [0, "#4fc0ea"],
      [0.55, "#a8e6f5"],
      [1, "#fff0c4"],
    ]) +
    skyline(skylineDay, HORIZON - 10) +
    cloudRow(
      "sky-drift",
      picture(cloud1, 120, 120, 230, 242 / 406) +
        picture(cloud3, 820, 70, 270, 278 / 432) +
        picture(cloud2, 460, 250, 150, 312 / 392),
    ) +
    cloudRow(
      "sky-drift-slow",
      picture(cloud3, -180, 230, 200, 278 / 432) +
        picture(cloud1, 1150, 220, 190, 242 / 406) +
        picture(cloud2, 650, -60, 170, 312 / 392),
    ) +
    group(
      "when-on sky-fade",
      image(glow, 640, -230, 520) +
        halo("sky-mattina-sun", "#fff6c8", 900, 30, 150) +
        image(sun, 835, -35, 130),
    )
  );
}

function afternoon(): string {
  // Sottoterra: buio caldo, tranne lo spiraglio da cui scende un raggio dorato.
  const shaft = (spread: number, id: string, alpha: number): string =>
    `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-40" x2="0" y2="560"><stop offset="0" stop-color="#fff2b0" stop-opacity="${alpha}"/><stop offset="1" stop-color="#ffcf66" stop-opacity="0"/></linearGradient></defs>` +
    `<polygon points="${640 - 55} -40 ${640 + 55} -40 ${640 + 70 + spread} 560 ${640 - 70 - spread} 560" fill="url(#${id})"/>`;
  const motes = [
    [600, 140],
    [690, 260],
    [630, 360],
    [720, 90],
    [560, 300],
  ]
    .map(
      ([x = 0, y = 0], i) =>
        `<g class="sky-mote${i % 2 ? " t2" : ""}">${image(glintA, x - 14, y - 14, 28)}</g>`,
    )
    .join("");
  return (
    gradient("sky-pomeriggio", [
      [0, "#ffd878"],
      [0.18, "#c98a45"],
      [0.5, "#6a3d22"],
      [1, "#3b2014"],
    ]) +
    halo("sky-pomeriggio-hole", "#fff6c0", 640, -30, 260, 1) +
    group("sky-shaft", shaft(60, "sky-pomeriggio-shaft", 0.7)) +
    motes +
    group("when-on sky-fade", shaft(210, "sky-pomeriggio-wide", 0.55) + image(glow, 440, -230, 400))
  );
}

function sunset(): string {
  return (
    gradient("sky-tramonto", [
      [0, "#3c2f86"],
      [0.38, "#b4488f"],
      [0.72, "#ff8a4a"],
      [1, "#ffd27a"],
    ]) +
    image(glow, 400, 180, 480) +
    image(sunOrange, 548, 330, 184) +
    skyline(skylineDusk, HORIZON - 10) +
    cloudRow(
      "sky-drift",
      picture(cloud1Warm, 100, 190, 260, 242 / 406) + picture(cloud3Warm, 880, 150, 250, 278 / 432),
    ) +
    cloudRow(
      "sky-drift-slow",
      picture(cloud2Warm, 360, 40, 150, 312 / 392) + picture(cloud1Warm, 1020, 330, 180, 242 / 406),
    ) +
    group(
      "when-on sky-fade",
      stars(14, 11, { xs: [100, 1180], ys: [-120, 150] }, [22, 44]) +
        image(moon, 930, -40, 100, 103),
    )
  );
}

function night(): string {
  return (
    gradient("sky-notte", [
      [0, "#0a1240"],
      [0.6, "#1f3484"],
      [1, "#3f58b0"],
    ]) +
    stars(46, 5, STAR_FIELD, [18, 42]) +
    image(planet9, 250, 120, 72) +
    image(planet5, 1090, 120, 48) +
    halo("sky-notte-moon", "#fff0b8", 860, 110, 170, 0.5) +
    image(moon, 790, 30, 150, 154) +
    skyline(skylineNight, HORIZON - 10) +
    cloudRow(
      "sky-drift",
      picture(cloud1Night, 130, 300, 220, 242 / 406) +
        picture(cloud2Night, 960, 180, 120, 312 / 392),
    ) +
    group(
      "when-on sky-fade",
      stars(12, 91, { xs: [80, 1200], ys: [-150, 330] }, [64, 110]) +
        halo("sky-notte-planet", "#ffd9a0", 286, 156, 100, 0.6),
    )
  );
}

function deepNight(): string {
  return (
    gradient("sky-notte-fonda", [
      [0, "#04051a"],
      [0.65, "#120f3e"],
      [1, "#241c5c"],
    ]) +
    stars(18, 23, STAR_FIELD, [14, 30]) +
    halo("sky-notte-fonda-moon", "#e8e4ff", 640, 140, 150, 0.32) +
    image(moonFull, 560, 60, 160) +
    skyline(skylineNight, HORIZON - 10, 0.8) +
    group(
      "when-on sky-fade",
      image(glow, 380, -160, 520) + halo("sky-notte-fonda-bloom", "#cfd0ff", 640, 140, 320, 0.45),
    )
  );
}

function outOfTime(): string {
  return (
    gradient("sky-fuori", [
      [0, "#2a1262"],
      [0.5, "#5b2a9c"],
      [1, "#8a4cb8"],
    ]) +
    stars(40, 77, STAR_FIELD, [16, 38], true) +
    image(planet7, 190, 90, 130) +
    image(planet2, 1000, 200, 84) +
    image(planet9, 900, -40, 56) +
    image(moon, 560, 20, 90, 92) +
    group(
      "when-on sky-fade",
      `<defs><linearGradient id="sky-fuori-alba" gradientUnits="userSpaceOnUse" x1="0" y1="120" x2="0" y2="${HORIZON}"><stop offset="0" stop-color="#ff9a5a" stop-opacity="0"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0.95"/></linearGradient></defs>` +
        `<rect x="${LEFT}" y="120" width="${WIDTH}" height="${HORIZON + 300 - 120}" fill="url(#sky-fuori-alba)"/>` +
        image(glow, 380, 250, 520) +
        image(sunOrange, 556, 400, 168),
    )
  );
}

const HOURS: Record<SkyHour, () => string> = {
  alba: dawn,
  mattina: morning,
  pomeriggio: afternoon,
  tramonto: sunset,
  notte: night,
  "notte-fonda": deepNight,
  "fuori-dal-tempo": outOfTime,
};

/**
 * Markup SVG del cielo dell'ora indicata, da mettere in `background()`. Sta nel
 * piano del cielo (`planes.ts`), dietro la sala: va disegnato prima di ciò che
 * lo copre, e nulla di fermo sotto di lui deve trasparire.
 */
export function sky(hour: SkyHour): string {
  return skyPlane(HOURS[hour]());
}

/**
 * Il cielo dentro una piccola apertura con qualcosa di fermo sotto (il rosone
 * degli Specchi): resta al suo posto nella sala, fuori dal piano del cielo.
 */
export function skyView(hour: SkyHour): string {
  return HOURS[hour]();
}

/** Mette un disegno nel piano del cielo (`planes.ts`). */
export const skyPlane = (content: string): string => `<g data-plane="sky">${content}</g>`;
