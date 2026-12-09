import { useLang } from "../game/i18n";

/**
 * Deriv Fighter è solo in italiano: le scritte sono nel codice. Va importato
 * per primo, prima di tastierino e campi di MathLive, che leggono la lingua
 * all'avvio (il tasto del seno è «sen» in italiano, «sin» in inglese).
 */
useLang("it");
