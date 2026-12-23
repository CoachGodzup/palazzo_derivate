import { byId, query } from "../../shared/dom";

/** Sotto questa scala la funzione non si leggerebbe più: meglio lo scorrimento. */
const MIN_SCALE = 0.65;
const STEP = 0.02;

/** Rimpicciolisce la funzione quel tanto che basta a farla stare nella riga. */
function fitFormula(row: HTMLElement): void {
  if (row.clientWidth === 0) return;
  let scale = 1;
  row.style.setProperty("--formula-scale", "1");
  while (row.scrollWidth > row.clientWidth && scale > MIN_SCALE) {
    scale = Math.max(MIN_SCALE, scale - STEP);
    row.style.setProperty("--formula-scale", scale.toFixed(2));
  }
}

/** MathLive disegna la funzione dopo `setValue`: si misura quando il campo cambia. */
export function keepFormulaFitted(): void {
  const row = query(document, ".formula-row");
  const observer = new ResizeObserver(() => fitFormula(row));
  observer.observe(row);
  observer.observe(byId("function-field"));
}
