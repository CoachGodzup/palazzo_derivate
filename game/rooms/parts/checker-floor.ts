/**
 * Pavimento a scacchi in prospettiva, con il punto di fuga al centro: lo usano
 * la Cucina e la Madrasa, ognuna con i suoi colori.
 */
import { INK } from "../../scene/svg";

/** Quota dell'orizzonte. */
export const VANISH = 250;
/** Profondità delle file, dal muro verso chi guarda. */
export const ROWS = [1, 0.86, 0.74, 0.64, 0.55, 0.48, 0.42, 0.36, 0.31, 0.27];

/** Quota della fila `k` di un pavimento che comincia a `floor`. */
export const rowY = (floor: number, k: number): number =>
  VANISH + (floor - VANISH) / (ROWS[k] ?? 0.27);

export interface CheckerFloor {
  /** Quota a cui il pavimento incontra il muro. */
  floor: number;
  /** Piastrelle dispari, piastrelle pari (e fondo), fughe. */
  light: string;
  dark: string;
  joint: string;
  /** Listello alla base del muro. */
  skirting: string;
  /** Ombra del muro sul pavimento: id del gradiente e opacità. */
  shadeId: string;
  shade: number;
}

export function checkerFloor(options: CheckerFloor): string {
  const { floor, light, dark, joint, skirting, shadeId, shade } = options;
  const cx = 640;
  const tiles: string[] = [];
  for (let k = 0; k < ROWS.length - 1; k += 1) {
    const s0 = 1 / (ROWS[k] ?? 1);
    const s1 = 1 / (ROWS[k + 1] ?? 1);
    const y0 = rowY(floor, k);
    const y1 = rowY(floor, k + 1);
    for (let i = -22; i <= 22; i += 1) {
      const x = i * 100;
      const pts = [
        [cx + x * s0, y0],
        [cx + (x + 100) * s0, y0],
        [cx + (x + 100) * s1, y1],
        [cx + x * s1, y1],
      ]
        .map(([px, py]) => `${(px ?? 0).toFixed(1)},${(py ?? 0).toFixed(1)}`)
        .join(" ");
      tiles.push(
        `<polygon points="${pts}" fill="${(i + k) % 2 ? light : dark}" stroke="${joint}" stroke-width="2"/>`,
      );
    }
  }
  const last = rowY(floor, ROWS.length - 1);
  return (
    `<rect x="-1300" y="${floor}" width="3900" height="${last - floor + 400}" fill="${dark}"/>` +
    tiles.join("") +
    `<defs><linearGradient id="${shadeId}" gradientUnits="userSpaceOnUse" x1="0" y1="${floor}" x2="0" y2="${floor + 200}"><stop offset="0" stop-color="#2a140c" stop-opacity="${shade}"/><stop offset="1" stop-color="#2a140c" stop-opacity="0"/></linearGradient></defs>` +
    `<rect x="-1300" y="${floor}" width="3900" height="200" fill="url(#${shadeId})"/>` +
    `<rect x="-1300" y="${floor - 6}" width="3900" height="12" fill="${skirting}" stroke="${INK}" stroke-width="4"/>`
  );
}
