/**
 * I mattoni SVG comuni alle scene: funzioni pure che restituiscono markup.
 *
 * Qui sta solo ciò che è identico in più sale. Le varianti di una sala sola
 * (contorni, raggi, opacità diverse) restano nel suo file.
 */

/** L'inchiostro dei contorni, uguale in tutto il gioco. */
export const INK = "#3a2418";

export const image = (
  href: string,
  x: number,
  y: number,
  width: number,
  height = width,
  extra = "",
): string =>
  `<image href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"${extra}/>`;

/** Immagine quadrata centrata in (x, y): scintille, stelle, rosoni. */
export const imageCentered = (
  href: string,
  x: number,
  y: number,
  size: number,
  extra = "",
): string => image(href, x - size / 2, y - size / 2, size, size, extra);

/** L'icona di un meccanismo per il suo pulsante, che è HTML e non SVG. */
export const icon = (href: string): string => `<img src="${href}" alt="" />`;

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

/** Attributi del contorno d'inchiostro, per le forme disegnate a mano. */
export const stroked = (width: number): string =>
  `stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"`;

/** Rettangolo di solo colore. */
export const rect = (
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  extra = "",
): string => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

/** Rettangolo smussato con il contorno d'inchiostro: assi, basi, tubi. */
export const box = (
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  r = 4,
  width = 4,
): string => rect(x, y, w, h, fill, ` rx="${r}" ${stroked(width)}`);

/** Ombra a terra sotto un oggetto. */
export const shadow = (cx: number, cy: number, rx: number, ry = 9, opacity = 0.26): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" opacity="${opacity}"/>`;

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

/** Arco acuto con la base in (0, 0) e la cima in (0, -h): i due archi hanno raggio w. */
export function arch(w: number, h: number): string {
  const spring = h - 0.866 * w;
  return `M ${-w / 2} 0 V ${-spring} A ${w} ${w} 0 0 1 0 ${-h} A ${w} ${w} 0 0 1 ${w / 2} ${-spring} V 0 Z`;
}
