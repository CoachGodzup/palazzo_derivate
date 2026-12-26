/**
 * Il motore delle scene, comune a tutte le sale (`rooms/`).
 *
 * Una scena è divisa in livelli SVG sovrapposti che condividono lo stesso
 * `viewBox`: lo sfondo e un livello per meccanismo. Ogni livello è un elemento
 * HTML, quindi i filtri CSS dello stato "spento" funzionano su tutti i browser.
 */

import { sceneStyles, splitPlanes } from "./planes";
import { startTicker } from "./ticker";

/** Tipo di meccanismo: la chiave del suo disegno dentro la scena. */
export type MechanismKind = string;

interface Placement {
  x: number;
  y: number;
  scale: number;
}

export interface Layout {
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
  /**
   * Finale della sala, per una scena che ne ha uno lungo (la Camera del
   * Tempo): il brano che entra a sala completa, dopo quanti millisecondi dalla
   * reazione della scena, e quando arriva il passaggio. Senza, il passaggio
   * arriva come nelle altre sale.
   */
  finale?: { music?: string; musicAt: number; passageAt: number };
}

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
  // Cielo dietro, sala ferma, animazioni davanti: si ridipinge solo ciò che si muove.
  splitPlanes(container, sceneStyles(Array.from(document.styleSheets)));
  // One clock and one pause for everything that moves in the room.
  startTicker();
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
  const portrait = width / height < 1.1;
  const layout = portrait ? scene.layouts.portrait : scene.layouts.landscape;
  // Le sale possono mostrare parti dello sfondo diverse per inquadratura.
  container.dataset.layout = portrait ? "portrait" : "landscape";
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
