/**
 * Schermata semplice per i capitoli che non hanno ancora una stanza disegnata.
 *
 * Non c'è illustrazione: il cielo prende il colore dell'ora del capitolo
 * (`--theme-sky` in `theme.css`), il pavimento è lo stesso sprite di Kenney
 * della torre e ogni meccanismo è un medaglione (il pulsante tondo del UI Pack
 * di Kenney) con il simbolo del meccanismo, il campo `icon` dei contenuti.
 * Usa la stessa cornice a livelli delle altre scene, così un capitolo può
 * passare a una stanza illustrata senza cambiare il resto del gioco.
 */
import floorTop from "../assets/tower/kenney/terrain_sand_block_top.svg";
import medal from "../assets/ui/round_brown.png";
import type { SceneDefinition } from "../scene/scene";

/** I meccanismi della schermata semplice usano i tipi `m1` … `m4`. */
export const PLAIN_KINDS = ["m1", "m2", "m3", "m4"];

const FLOOR = 560;
const SIZE = 190;

const escape = (text: string): string =>
  text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

function background(): string {
  return (
    `<rect x="-2000" y="-2000" width="5280" height="${2000 + FLOOR}" style="fill: var(--theme-sky)"/>` +
    `<defs><pattern id="plain-floor" x="0" y="${FLOOR}" width="96" height="96" patternUnits="userSpaceOnUse">` +
    `<image href="${floorTop}" width="96.5" height="96.5" preserveAspectRatio="none"/></pattern></defs>` +
    `<rect x="-2000" y="${FLOOR}" width="5280" height="2000" fill="url(#plain-floor)"/>`
  );
}

function medallion(glyph: string): string {
  const half = SIZE / 2;
  return (
    `<g class="when-on"><circle cx="0" cy="${-half}" r="${half + 16}" class="plain-glow"/></g>` +
    `<g class="bounce">` +
    `<image href="${medal}" x="${-half}" y="${-SIZE}" width="${SIZE}" height="${SIZE}"/>` +
    `<text x="0" y="${-half}" class="plain-glyph">${escape(glyph)}</text>` +
    `</g>`
  );
}

/**
 * Crea la scena per i quattro meccanismi principali di un capitolo. `kinds`
 * permette a una stanza non ancora illustrata di usare già i propri tipi.
 */
export function plainScene(glyphs: string[], allKinds = PLAIN_KINDS): SceneDefinition {
  const kinds = allKinds.slice(0, glyphs.length);
  const row = (y: number, xs: number[], scale: number) =>
    Object.fromEntries(kinds.map((kind, i) => [kind, { x: xs[i] ?? 640, y, scale }]));
  return {
    layouts: {
      landscape: {
        focus: { x: 150, y: 120, width: 980, height: 520 },
        places: row(FLOOR - 40, [280, 520, 760, 1000], 1),
      },
      portrait: {
        focus: { x: 370, y: 120, width: 540, height: 600 },
        places: {
          ...row(FLOOR - 40, [500, 780, 500, 780], 1),
          ...Object.fromEntries(
            kinds
              .slice(0, 2)
              .map((kind, i) => [kind, { x: i === 0 ? 500 : 780, y: FLOOR - 250, scale: 1 }]),
          ),
        },
      },
    },
    background,
    artwork: Object.fromEntries(kinds.map((kind, i) => [kind, () => medallion(glyphs[i] ?? "✦")])),
    layers: kinds,
    icons: Object.fromEntries(
      kinds.map((kind, i) => [kind, `<span class="plain-icon">${escape(glyphs[i] ?? "✦")}</span>`]),
    ),
  };
}
