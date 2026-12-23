/**
 * Le impostazioni della sessione scelte dal docente (`docs/design/teacher-sessions.md`).
 *
 * Il pannello docente non esiste ancora: quando ci sarà, scriverà queste
 * impostazioni (oggi le legge il gioco da `localStorage`, chiave
 * `palazzo-derivate:sessione`). Senza sessione valgono i valori predefiniti,
 * cioè il gioco come lo si pubblica oggi. Ogni campo è controllato: un valore
 * sconosciuto torna al predefinito, mai un errore.
 */
import type { Theme } from "../../fighter/config";
import { DEFAULT_DUEL, DUEL_LEVELS, DUEL_SECONDS, type DuelLevel } from "../../fighter/duel";

export const SESSION_KEY = "palazzo-derivate:sessione";

export interface DuelSessionSettings {
  /** Il duello del bazar c'è; spento, il finale è quello standard, a mani vuote. */
  enabled: boolean;
  /** Il bonus della risposta giusta. */
  level: DuelLevel;
  /** Durata, in secondi. */
  seconds: number;
}

export interface SessionSettings {
  duel: DuelSessionSettings;
  /** Temi sbloccati; null = tutti (gioco senza docente). */
  themes: readonly Theme[] | null;
}

export const DEFAULT_SESSION: SessionSettings = {
  duel: { enabled: true, ...DEFAULT_DUEL },
  themes: null,
};

const isLevel = (value: unknown): value is DuelLevel =>
  typeof value === "string" && value in DUEL_LEVELS;

const isSeconds = (value: unknown): value is number =>
  (DUEL_SECONDS as readonly unknown[]).includes(value);

/** Legge e controlla le impostazioni salvate; `raw` serve ai test. */
export function parseSession(raw: unknown): SessionSettings {
  const saved = (raw && typeof raw === "object" ? raw : {}) as {
    duello?: { attivo?: unknown; livello?: unknown; secondi?: unknown };
    temi?: unknown;
  };
  const duel = saved.duello ?? {};
  return {
    duel: {
      enabled: typeof duel.attivo === "boolean" ? duel.attivo : DEFAULT_SESSION.duel.enabled,
      level: isLevel(duel.livello) ? duel.livello : DEFAULT_SESSION.duel.level,
      seconds: isSeconds(duel.secondi) ? duel.secondi : DEFAULT_SESSION.duel.seconds,
    },
    themes: Array.isArray(saved.temi)
      ? saved.temi.filter((theme): theme is Theme => typeof theme === "string")
      : null,
  };
}

/**
 * Le impostazioni della sessione. Per provarle senza pannello:
 * `?duello=facile` (o `normale`, `difficile`) cambia solo il bonus del duello.
 */
export function sessionSettings(): SessionSettings {
  let raw: unknown = null;
  try {
    raw = JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null");
  } catch {
    raw = null;
  }
  const settings = parseSession(raw);
  const level = new URLSearchParams(window.location.search).get("duello");
  if (isLevel(level)) settings.duel.level = level;
  return settings;
}

/** Salva le impostazioni come le scriverà il pannello docente (lo usa l'anteprima). */
export function saveSession(settings: SessionSettings): void {
  const raw = {
    duello: {
      attivo: settings.duel.enabled,
      livello: settings.duel.level,
      secondi: settings.duel.seconds,
    },
    ...(settings.themes ? { temi: settings.themes } : {}),
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(raw));
  } catch {
    // Senza localStorage le impostazioni restano quelle predefinite.
  }
}

/** Torna alla sessione predefinita (gioco senza docente). */
export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Niente da cancellare.
  }
}
