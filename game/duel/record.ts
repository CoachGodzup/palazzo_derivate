/** L'esito del duello salvato nel browser: quello migliore decide il finale. */
import { bestOutcome, type DuelOutcome } from "../../fighter/duel";
import { DUEL_AFTER } from "../../fighter/themes";
import { readJson, removeKey, writeJson } from "../../shared/storage";
import { sessionSettings } from "../config/session";

/**
 * Sta sotto il prefisso `palazzo-derivate:gioco`: «Ricomincia» lo cancella. Porta
 * la sala del duello: se il duello si sposta, un esito vecchio non lo fa saltare.
 */
export const DUEL_KEY = `palazzo-derivate:gioco-duello:${DUEL_AFTER}`;

/** I record personali fra i tentativi giocati: non decidono il finale. */
export interface DuelBest {
  giuste: number;
  serie: number;
  /** Il tempo della vittoria più rapida, se c'è stata. */
  vintoInMs?: number;
}

export interface DuelRecord {
  /** Il risultato migliore fra i tentativi. */
  migliore: DuelOutcome;
  tentativi: number;
  ultimo: string;
  meglio?: DuelBest;
}

/** Com'è andato un tentativo giocato fino in fondo. */
export interface AttemptStats {
  correct: number;
  maxCombo: number;
  winMs?: number;
}

/** Quali record personali ha battuto il tentativo (mai al primo). */
export interface Improved {
  correct: boolean;
  streak: boolean;
  time: boolean;
}

const NOTHING_IMPROVED: Improved = { correct: false, streak: false, time: false };

export function duelRecord(): DuelRecord | null {
  const saved = readJson(DUEL_KEY) as DuelRecord | null;
  return typeof saved?.migliore === "string" ? saved : null;
}

/** Azzera l'esito del duello: dopo la Galleria degli Specchi il Visir sfiderà di nuovo il ladro. */
export function resetDuel(): void {
  removeKey(DUEL_KEY);
}

/** Aggiunge un tentativo; `stats` manca se il duello è stato saltato. */
export function saveOutcome(
  outcome: DuelOutcome,
  stats?: AttemptStats,
): { record: DuelRecord; improved: Improved } {
  const previous = duelRecord();
  const best = stats ? mergeBest(previous?.meglio, stats) : previous?.meglio;
  const record: DuelRecord = {
    migliore: bestOutcome(previous?.migliore ?? null, outcome),
    tentativi: (previous?.tentativi ?? 0) + (outcome === "saltato" ? 0 : 1),
    ultimo: new Date().toISOString(),
    ...(best ? { meglio: best } : {}),
  };
  writeJson(DUEL_KEY, record);
  return { record, improved: stats ? improvedOver(previous?.meglio, stats) : NOTHING_IMPROVED };
}

/** Scrive un esito senza giocare: serve all'anteprima per provare il finale. */
export function forceDuelOutcome(outcome: DuelOutcome): void {
  resetDuel();
  saveOutcome(outcome);
}

/** Vero se il ladro ha il sigillo del Visir: decide il bottino nel finale. */
export const sealWon = (): boolean =>
  sessionSettings().duel.enabled && duelRecord()?.migliore === "vinto";

/** Il duello parte dopo questo capitolo, se non è già stato giocato. */
export const duelDue = (chapterId: string): boolean =>
  sessionSettings().duel.enabled && chapterId === DUEL_AFTER && duelRecord() === null;

function mergeBest(previous: DuelBest | undefined, stats: AttemptStats): DuelBest {
  const times = [previous?.vintoInMs, stats.winMs].filter((ms) => ms !== undefined);
  return {
    giuste: Math.max(previous?.giuste ?? 0, stats.correct),
    serie: Math.max(previous?.serie ?? 0, stats.maxCombo),
    ...(times.length ? { vintoInMs: Math.min(...times) } : {}),
  };
}

function improvedOver(previous: DuelBest | undefined, stats: AttemptStats): Improved {
  if (!previous) return NOTHING_IMPROVED;
  return {
    correct: stats.correct > previous.giuste,
    streak: stats.maxCombo > previous.serie,
    time:
      stats.winMs !== undefined &&
      (previous.vintoInMs === undefined || stats.winMs < previous.vintoInMs),
  };
}
