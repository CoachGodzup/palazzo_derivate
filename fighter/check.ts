import { verifyDerivative, type VerificationStatus } from "../shared/verify";
import type { Exercise } from "./exercises";

/**
 * Adapter verso il verificatore del Palazzo. Per ora usa la verifica di prova
 * di `shared/verify.ts` (la stessa del gioco pubblicato online): equivalenza su
 * punti campione rispetto alla derivata calcolata da SymPy, mai un confronto
 * di stringhe. Il passaggio alla verifica SymPy del backend cambierà solo
 * questo file.
 */
export function checkDerivativeAnswer(userInput: string, exercise: Exercise): VerificationStatus {
  return verifyDerivative(userInput, exercise.derivative).status;
}
