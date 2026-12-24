import type { Theme } from "./config";
import { POOL } from "./exercises";

/**
 * Temi con esercizi giocabili nel duello: il roster della demo (monomi semplici
 * con un parametro) più gli esercizi riservati al duello.
 */
export const PLAYABLE_THEMES: ReadonlySet<Theme> = new Set(
  POOL.filter((exercise) => exercise.demo || exercise.duel).map((exercise) => exercise.theme),
);

/**
 * Temi introdotti da ogni sala ufficiale della campagna (`campaign.md`,
 * sezione 0). Le stanze extra approfondiscono temi già visti e non ne aggiungono.
 */
export const CHAPTER_THEMES: Record<string, readonly Theme[]> = {
  c0: ["monomi", "polinomi"],
  c1: ["radicali"],
  c2: ["potenze-negative"],
  c3: ["prodotto", "quoziente"],
  c4: ["goniometriche"],
  c5: ["esponenziali", "logaritmi"],
  c6: ["catena"],
  c7: ["catena"],
  c8: [],
};

export const CHAPTER_ORDER = Object.keys(CHAPTER_THEMES);

/** Temi visti fino al capitolo indicato, compreso. */
export function themesSeen(upTo: string): Theme[] {
  const last = CHAPTER_ORDER.indexOf(upTo);
  if (last < 0) throw new Error(`capitolo sconosciuto: ${upTo}`);
  return [...new Set(CHAPTER_ORDER.slice(0, last + 1).flatMap((id) => CHAPTER_THEMES[id] ?? []))];
}

/**
 * Temi del duello: quelli visti nella campagna e sbloccati dal docente
 * (null = nessuna restrizione, cioè gioco senza docente), fra quelli che hanno
 * esercizi nel roster. Se l'intersezione è vuota, il duello ripiega sui monomi.
 */
export function duelThemes(seen: readonly Theme[], teacher: readonly Theme[] | null): Theme[] {
  const themes = seen.filter(
    (theme) => PLAYABLE_THEMES.has(theme) && (!teacher || teacher.includes(theme)),
  );
  return themes.length ? themes : ["monomi"];
}

/**
 * Il duello col Visir arriva dopo questa sala, la Galleria degli Specchi (dal
 * 19 dicembre 2026; prima veniva dopo il Bazar e poi dopo gli Ingranaggi). Così
 * nel mazzo entrano anche k·eˣ e k·ln x, senza funzioni composte.
 */
export const DUEL_AFTER = "c5";
