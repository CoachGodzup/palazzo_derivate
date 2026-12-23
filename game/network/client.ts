/**
 * Il client dell'API REST (`server/app/`): l'unico punto del gioco che usa la
 * rete. Ogni metodo corrisponde a un endpoint e restituisce `null` se il
 * server manca, tarda o risponde qualcosa di inatteso: decide chi chiama.
 */
import type { Lang } from "../../shared/i18n";
import type { VerificationResult, VerificationStatus } from "../../shared/verify";

const HEALTH_TIMEOUT_MS = 2500;
const VERIFY_TIMEOUT_MS = 10_000;

const STATUSES: Record<VerificationStatus, true> = {
  correct: true,
  incorrect: true,
  syntax_error: true,
  unsupported_expression: true,
};

function isVerificationResult(body: unknown): body is VerificationResult {
  if (!body || typeof body !== "object") return false;
  const { status, message } = body as Record<keyof VerificationResult, unknown>;
  return typeof status === "string" && status in STATUSES && typeof message === "string";
}

async function request(path: string, timeoutMs: number, init: RequestInit = {}): Promise<unknown> {
  try {
    const response = await fetch(`/api${path}`, {
      ...init,
      signal: AbortSignal.timeout(timeoutMs),
    });
    return response.ok ? ((await response.json()) as unknown) : null;
  } catch {
    return null;
  }
}

export interface PalaceApi {
  /** `GET /api/health` */
  isAvailable(): Promise<boolean>;
  /** `POST /api/puzzles/{id}/verify` */
  verifyAnswer(puzzleId: string, answer: string, lang: Lang): Promise<VerificationResult | null>;
}

export const palaceApi: PalaceApi = {
  async isAvailable() {
    const body = await request("/health", HEALTH_TIMEOUT_MS);
    return (body as { status?: unknown } | null)?.status === "ok";
  },

  async verifyAnswer(puzzleId, answer, lang) {
    const path = `/puzzles/${encodeURIComponent(puzzleId)}/verify`;
    const body = await request(path, VERIFY_TIMEOUT_MS, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer, lang }),
    });
    return isVerificationResult(body) ? body : null;
  },
};
