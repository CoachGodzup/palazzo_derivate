/**
 * La bilancia a giogo comune a Cucina e Bazar: i pezzi della «scale» di
 * cactus_cowboy (Openclipart 286612, CC0), messi insieme dal codice. Fusto e
 * pomo stanno fermi; il giogo ruota sul fulcro; corde e piatti non ruotano,
 * si traslano restando verticali. Ogni pezzo ha come riquadro il proprio
 * rettangolo nel sistema dell'originale (813,5 × 621,9), così combaciano da
 * soli sotto una scala comune. Origine del disegno: centro del fulcro in
 * orizzontale, base del fusto in verticale (y = 0), la bilancia sta sopra.
 */
import corde from "../assets/kitchen/bilancia-corde.svg";
import fusto from "../assets/kitchen/bilancia-fusto.svg";
import giogo from "../assets/kitchen/bilancia-giogo.svg";
import icona from "../assets/kitchen/bilancia-icona.svg";
import piatto from "../assets/kitchen/bilancia-piatto.svg";
import testa from "../assets/kitchen/bilancia-testa.svg";

/** Icona della bilancia intera, per i pulsanti. */
export const SCALES_ICON = icona;

/** Origine della rotazione nel riquadro del giogo (per `transform-origin` in CSS). */
export const SCALES_BEAM_ORIGIN = "49.8% 67.8%";

const FULCRUM = { x: 412.5, y: 98 };
const BASE_Y = 621.9;
/** Attacchi delle corde (sinistro e destro) e scostamento del piatto destro. */
const HANG_L = { x: 158.4, y: 113.9 };
const HANG_R = { x: 655.3, y: 116.5 };
const RIGHT = { x: 496.9, y: 2.6 };
/** Quota della superficie dei piatti e centri dei due piatti, nell'originale. */
const PLATE_TOP = 329;
const PLATE_CX = { l: 160, r: 657 };

export interface Scales {
  /** Fusto e base a gradini. */
  stand: string;
  /** Pomo centrale, da disegnare sopra il giogo. */
  knob: string;
  /** Il giogo con gli attributi dati (es. `class="..."` o `transform="..."`). */
  beam: (attrs: string) => string;
  /**
   * Piatto con corde; `heaps` sta sopra il piatto, `dy` lo sposta, `className`
   * si anima.
   */
  pan: (side: "l" | "r", heaps: string, className: string, dy: number) => string;
  /** Spostamento verticale dei piatti, per un giogo inclinato di `deg` gradi. */
  drop: (deg: number) => number;
  /** Mucchietto di polvere sul piatto: `dx` dal centro, larghezza e altezza in px. */
  heap: (
    side: "l" | "r",
    dx: number,
    w: number,
    h: number,
    fill: string,
    ink: string,
    sw: number,
  ) => string;
  /** Coordinate di sala (px) di un punto dell'originale. */
  ax: (x: number) => number;
  ay: (y: number) => number;
  /** Larghezza totale in px. */
  width: number;
}

export function scales(k: number): Scales {
  const ax = (x: number): number => (x - FULCRUM.x) * k;
  const ay = (y: number): number => (y - BASE_Y) * k;
  const img = (href: string, x: number, y: number, w: number, h: number, g = ""): string =>
    `<image href="${href}" x="${ax(x).toFixed(1)}" y="${ay(y).toFixed(1)}" width="${(w * k).toFixed(1)}" height="${(h * k).toFixed(1)}" preserveAspectRatio="none"${g}/>`;
  return {
    stand: img(fusto, 171.82, 165.06, 480.71, 456),
    knob: img(testa, 356.38, 1.11, 112.63, 175.95),
    beam: (attrs) => `<g ${attrs}>${img(giogo, 116.96, 14.69, 592.9, 122.83)}</g>`,
    pan: (side, heaps, className, dy) => {
      const o = side === "l" ? { x: 0, y: 0 } : RIGHT;
      return (
        `<g transform="translate(0 ${dy.toFixed(1)})"><g class="${className}">` +
        img(corde, 39.7 + o.x, 109.61 + o.y, 237.93, 223.77) +
        img(piatto, 1.49 + o.x, 323.39 + o.y, 317.49, 43.71) +
        heaps +
        `</g></g>`
      );
    },
    drop: (deg) => (FULCRUM.x - HANG_L.x) * Math.sin((deg * Math.PI) / 180) * k,
    heap: (side, dx, w, h, fill, ink, sw) => {
      const y = ay(PLATE_TOP + 4 + (side === "l" ? 0 : RIGHT.y));
      const x0 = ax(PLATE_CX[side]) + dx - w / 2;
      return `<path d="M ${x0.toFixed(1)} ${y.toFixed(1)} Q ${(x0 + w / 2).toFixed(1)} ${(y - h * 2).toFixed(1)} ${(x0 + w).toFixed(1)} ${y.toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    },
    ax,
    ay,
    width: 813.5 * k,
  };
}

export const SCALES_HANG = { l: HANG_L, r: HANG_R };
