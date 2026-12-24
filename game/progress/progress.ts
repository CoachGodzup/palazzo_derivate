/** I progressi di una sala: forma, controllo dei dati salvati e punteggio. */
import { mainMechanisms } from "../campaign/campaign";
import type { Room } from "../campaign/types";

export interface MechanismProgress {
  solved: boolean;
  attempts: number;
  errors: number;
  hintsUsed: number;
  startedAt: number | null;
  completedAt: number | null;
  score: number;
}

/** I progressi dei meccanismi di una sala, per `id`. */
export type RoomRecord = Record<string, MechanismProgress>;

/** Quello che si salva: con un'altra versione dei contenuti si riparte da zero. */
export interface SavedRoom {
  version: string;
  mechanisms: RoomRecord;
}

/** Lo stesso dato prima del controllo: può essere vecchio o manomesso. */
interface UntrustedRoom {
  version?: unknown;
  mechanisms?: Record<string, Partial<Record<keyof MechanismProgress, unknown>> | null>;
}

export const MECHANISM_MAX_SCORE = 100;

export function emptyProgress(): MechanismProgress {
  return {
    solved: false,
    attempts: 0,
    errors: 0,
    hintsUsed: 0,
    startedAt: null,
    completedAt: null,
    score: 0,
  };
}

export function emptyRecord(room: Room): RoomRecord {
  return Object.fromEntries(
    mainMechanisms(room).map((mechanism) => [mechanism.id, emptyProgress()]),
  );
}

function counter(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function timestamp(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
}

/** Controlla campo per campo un salvataggio: ciò che non torna riparte da zero. */
export function parseRecord(raw: unknown, room: Room, version: string): RoomRecord {
  const record = emptyRecord(room);
  if (!raw || typeof raw !== "object") return record;
  const saved = raw as UntrustedRoom;
  if (saved.version !== version || !saved.mechanisms) return record;
  for (const mechanism of mainMechanisms(room)) {
    const candidate = saved.mechanisms[mechanism.id];
    if (!candidate || typeof candidate !== "object") continue;
    record[mechanism.id] = {
      solved: candidate.solved === true,
      attempts: counter(candidate.attempts),
      errors: counter(candidate.errors),
      hintsUsed: Math.min(counter(candidate.hintsUsed), mechanism.hints.length),
      startedAt: timestamp(candidate.startedAt),
      completedAt: timestamp(candidate.completedAt),
      score: Math.min(MECHANISM_MAX_SCORE, counter(candidate.score)),
    };
  }
  return record;
}

/**
 * I punti di una risposta giusta: 50 al primo tentativo, 25 senza indizi, 15
 * senza errori, 10 entro il tempo previsto.
 */
export function scoreFor(
  progress: Pick<MechanismProgress, "attempts" | "errors" | "hintsUsed">,
  elapsedSeconds: number,
  targetSeconds: number,
): number {
  return (
    (progress.attempts === 1 ? 50 : 0) +
    (progress.hintsUsed === 0 ? 25 : 0) +
    (progress.errors === 0 ? 15 : 0) +
    (elapsedSeconds <= targetSeconds ? 10 : 0)
  );
}

/** Da millisecondi a `minuti:secondi`. */
export function formatTime(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.round(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
