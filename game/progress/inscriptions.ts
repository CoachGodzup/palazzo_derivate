/** Le iscrizioni del Visir copiate nel taccuino, di sala in sala. */
import { readJson, writeJson } from "../../shared/storage";

export const INSCRIPTIONS_KEY = "palazzo-derivate:quaderno";

/** Gli `slug` delle sale di cui si è trovata l'iscrizione. */
export function foundInscriptions(): Set<string> {
  const raw = readJson(INSCRIPTIONS_KEY);
  return new Set(Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : []);
}

export function markInscriptionFound(slug: string): void {
  const found = foundInscriptions();
  if (found.has(slug)) return;
  writeJson(INSCRIPTIONS_KEY, [...found, slug]);
}
