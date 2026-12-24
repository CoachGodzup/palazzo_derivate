/**
 * Il portale comune (`assets/portale/`): le misure del vano e le due ante, che
 * si aprono restringendosi verso il proprio cardine (`.door-panel` in CSS).
 * Ogni sala disegna da sé il portale, ciò che si vede oltre e gli ornamenti.
 */
import doorLeft from "../../assets/portale/door-left.svg";
import doorRight from "../../assets/portale/door-right.svg";
import { at, group, image } from "../../scene/svg";

/** Riquadro di `portal.svg`: 616 × 856, con il vano di 208 × 408 a quota 440. */
const BOX = { width: 616, height: 856 };
const DOOR = { half: 104, top: 440, height: 408 };

export interface PortalFrame {
  /** Scala rispetto al disegno originale. */
  k: number;
  width: number;
  top: number;
  /** Il vano: angolo in alto a sinistra, mezza larghezza, altezza. */
  door: { x: number; y: number; half: number; height: number };
  /** Le due ante chiuse, da disegnare sopra ciò che sta oltre la porta. */
  leaves: string;
}

/**
 * Le misure di un portale alto `height` con la base a quota `floor`, centrato
 * in `cx`. `leafClass` è la classe che apre le ante.
 */
export function portalFrame(
  height: number,
  floor: number,
  cx = 0,
  leafClass = "door-panel",
): PortalFrame {
  const k = height / BOX.height;
  const top = floor - height;
  const half = DOOR.half * k;
  const door = { x: cx - half, y: top + DOOR.top * k, half, height: DOOR.height * k };
  const leaf = (side: -1 | 1): string =>
    at(
      cx + side * half,
      0,
      group(
        leafClass,
        image(side < 0 ? doorLeft : doorRight, side < 0 ? 0 : -half, door.y, half, door.height),
      ),
    );
  return { k, width: BOX.width * k, top, door, leaves: leaf(-1) + leaf(1) };
}
