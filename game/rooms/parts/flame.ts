import { INK } from "../../scene/svg";

export interface Flame {
  x: number;
  /** Quota a cui la fiamma si appoggia. */
  base: number;
  height: number;
  outer: string;
  inner: string;
  /** Sfasa il guizzo, perché fiamme vicine non si muovano insieme. */
  seed: number;
  /** Contorno, nelle unità del contenitore. */
  outline?: number;
}

/**
 * Fiamma a goccia: sagoma con contorno d'inchiostro e cuore chiaro. Il guizzo
 * è della sala, che lo anima nel suo foglio con la classe `flicker`.
 */
export function flame(flicker: string, options: Flame): string {
  const { x, base, height, outer, inner, seed, outline = 3.5 } = options;
  const k = height / 84;
  return (
    `<g transform="translate(${x} ${base + 10 * k}) scale(${k.toFixed(3)})">` +
    `<g class="${flicker}" style="--d:${(-seed * 0.37).toFixed(2)}s">` +
    `<path d="M0 -92 C 20 -60, 30 -40, 16 -18 C 9 -8, -9 -8, -16 -18 C -30 -40, -20 -60, 0 -92 Z" fill="${outer}" stroke="${INK}" stroke-width="${(outline / k).toFixed(1)}" stroke-linejoin="round"/>` +
    `<path d="M0 -60 C 10 -44, 14 -32, 7 -20 C 3 -15, -3 -15, -7 -20 C -14 -32, -10 -44, 0 -60 Z" fill="${inner}"/>` +
    `</g></g>`
  );
}
