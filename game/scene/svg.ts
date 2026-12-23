/**
 * I mattoni SVG comuni alle scene: funzioni pure che restituiscono markup.
 *
 * Qui sta solo ciò che è identico in più sale. Le varianti di una sala sola
 * (contorni, raggi, opacità diverse) restano nel suo file.
 */

/** L'inchiostro dei contorni, uguale in tutto il gioco. */
export const INK = "#3a2418";

export const image = (href: string, x: number, y: number, width: number, height = width): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;

/** Come `image`, con le misure arrotondate a un decimale (coordinate calcolate). */
export const imageRounded = (
  href: string,
  x: number,
  y: number,
  width: number,
  height = width,
): string =>
  `<image href="${href}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${width.toFixed(1)}" height="${height.toFixed(1)}" preserveAspectRatio="none"/>`;

export const group = (className: string, content: string, style = ""): string =>
  `<g class="${className}"${style ? ` style="${style}"` : ""}>${content}</g>`;

/** Sposta il contenuto in (x, y); `extra` continua la trasformazione (es. ` scale(2)`). */
export const at = (x: number, y: number, content: string, extra = ""): string =>
  `<g transform="translate(${x} ${y})${extra}">${content}</g>`;

/** Ellisse con il contorno d'inchiostro. */
export const ell = (cx: number, cy: number, rx: number, ry: number, fill: string, w = 4): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;

/** Tracciato pieno con il contorno d'inchiostro. */
export const path = (d: string, fill: string, w = 4): string =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;

/** Tratto senza riempimento. */
export const line = (d: string, color: string, width: number, extra = ""): string =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;

/** Fascia orizzontale ottenuta ripetendo un'immagine. */
export const tiled = (
  id: string,
  href: string,
  y: number,
  w: number,
  h: number,
  height = h,
): string =>
  `<defs><pattern id="${id}" x="0" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${image(href, 0, 0, w + 0.5, h + 0.5)}</pattern></defs>` +
  `<rect x="-1300" y="${y}" width="3900" height="${height}" fill="url(#${id})"/>`;

/** Da `from` a `to` compreso, a passi di `step`. */
export const range = (from: number, to: number, step: number): number[] =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** Arco acuto sopra un vano: mezza larghezza, imposta, cima e base. */
export function pointed(
  cx: number,
  half: number,
  spring: number,
  apex: number,
  bottom: number,
): string {
  const R = 1.25 * Math.hypot(half, spring - apex);
  return (
    `M ${cx - half} ${bottom} V ${spring} A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${cx} ${apex} ` +
    `A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${cx + half} ${spring} V ${bottom} Z`
  );
}
