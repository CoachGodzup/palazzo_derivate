/**
 * La torcia a muro: un braciere di bronzo su un sostegno, con la fiamma a
 * goccia disegnata in codice (la stessa dei bracieri della Camera del Tempo e
 * del bazar: contorno d'inchiostro, cuore chiaro, lieve guizzo in CSS).
 * Spenta ha solo i carboni; si accende quando l'intera stanza è risolta
 * (`when-on`/`when-off`). Sostituisce le torce Kenney.
 */
import { INK } from "../svg";

/** Torcia con il centro della coppa in `(x, y)`. */
export function torch(x: number, y: number): string {
  const holder =
    `<rect x="${x - 7}" y="${y + 10}" width="14" height="34" rx="5" fill="#5a3a22" stroke="${INK}" stroke-width="4"/>` +
    `<path d="M ${x - 26} ${y - 6} Q ${x} ${y + 32} ${x + 26} ${y - 6} Z" fill="#8a5a2c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M ${x - 17} ${y + 2} Q ${x} ${y + 18} ${x + 17} ${y + 2}" fill="none" stroke="#c98a45" stroke-width="3" stroke-linecap="round"/>`;
  const coals = `<ellipse cx="${x}" cy="${y - 6}" rx="21" ry="4" fill="#2a1a12" stroke="${INK}" stroke-width="3"/>`;
  const fire =
    `<circle cx="${x}" cy="${y - 34}" r="44" fill="#ff9a3a" opacity="0.22"/>` +
    `<g transform="translate(${x} ${y + 2}) scale(0.7)"><g class="torch-flicker">` +
    `<path d="M0 -92 C 20 -60, 30 -40, 16 -18 C 9 -8, -9 -8, -16 -18 C -30 -40, -20 -60, 0 -92 Z" fill="#ff9900" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M0 -60 C 10 -44, 14 -32, 7 -20 C 3 -15, -3 -15, -7 -20 C -14 -32, -10 -44, 0 -60 Z" fill="#ffd21f"/>` +
    `</g></g>`;
  return `<g class="when-off">${holder}${coals}</g>` + `<g class="when-on">${holder}${fire}</g>`;
}
