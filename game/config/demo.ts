/**
 * Il rilascio demo: la partita finisce dopo il duello col Visir nella loggia,
 * comunque vada. Sherazade chiude il libro con l'ultima tavola («la storia
 * proseguirà alla prossima derivata»). La sala del tesoro e le sale dopo il
 * duello restano raggiungibili solo con `?stanza=`. Con `false` torna la
 * campagna completa, dove il sigillo vinto apre subito il tesoro.
 */
// Il tipo largo è voluto: con `true` il compilatore scarterebbe la campagna completa.
// eslint-disable-next-line @typescript-eslint/no-inferrable-types
export const DEMO_ENDS_AFTER_DUEL: boolean = true;
