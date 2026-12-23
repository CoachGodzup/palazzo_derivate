/**
 * Chi controlla le risposte. La verifica simbolica vera è il backend SymPy,
 * presente in sviluppo con `npm run dev`. Online, su GitHub Pages, il backend
 * non c'è: si usa la verifica di prova di `shared/verify.ts`.
 */
import { lang } from "../../shared/i18n";
import { verifyDerivative, type VerificationResult } from "../../shared/verify";
import type { Mechanism } from "../campaign/types";
import type { PalaceApi } from "../network/client";

export interface AnswerVerifier {
  /** Vero se risponde SymPy, falso se si usa la verifica di prova. */
  readonly symbolic: Promise<boolean>;
  verify(mechanism: Mechanism, answer: string): Promise<VerificationResult>;
}

export function createVerifier(api: PalaceApi): AnswerVerifier {
  const symbolic = api.isAvailable();
  return {
    symbolic,
    async verify(mechanism, answer) {
      const result = (await symbolic) ? await api.verifyAnswer(mechanism.id, answer, lang()) : null;
      // Se il backend manca o smette di rispondere si ripiega sulla verifica locale.
      return result ?? verifyDerivative(answer, mechanism.derivativeSympy);
    },
  };
}
