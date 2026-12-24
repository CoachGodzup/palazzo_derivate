/** Come sono fatti i contenuti di `content/campaign.json`, visti dal gioco. */

/** Chi parla: Sherazade (`racconto`), i personaggi e la Voce. */
export type Speaker = "racconto" | "ladro" | "custode" | "visir" | "voce";

export interface Mechanism {
  id: string;
  name: string;
  /** Il livello della scena che si accende quando è risolto. */
  kind: string;
  icon: string;
  functionDisplay: string;
  functionSympy: string;
  functionLatex: string;
  derivativeSympy: string;
  prompt: string;
  rule: string;
  difficulty: number;
  targetSeconds: number;
  /** Il meccanismo d'uscita si sblocca dopo tutti gli altri. */
  exit?: boolean;
  /** Meccanismo segreto: nei contenuti, ma il gioco non lo mostra ancora. */
  secret?: boolean;
  /** Lezione che precede il primo tentativo (`tangente`: lo gnomone della corte). */
  lesson?: "tangente";
  hints: string[];
}

export interface RoomCopy {
  eyebrow: string;
  welcomeTitle: string;
  enter: string;
  completeState: string;
  completionEyebrow: string;
  completionTitle: string;
  admire: string;
  resetToast: string;
  exitUnlocked: string;
  /** Pulsante verso il capitolo successivo; manca nell'ultimo. */
  next?: string;
}

export interface RoomLine {
  who: Speaker;
  /**
   * `welcome` (nel benvenuto), `progress:<n>` (dopo n meccanismi riattivati),
   * `solved:<id del meccanismo>` oppure `complete` (prima della chiusa).
   */
  when: string;
  text: string;
  /** Solo per la Voce, dopo la rivelazione del finale (`DialogueLine.revealed`). */
  revealed?: boolean;
  /**
   * Battuta legata all'esito del duello del bazar: `vinto` se il ladro ha il
   * sigillo, `perso` se il Visir tiene la borsa (anche se il duello è stato
   * saltato). Senza duello giocato non parla.
   */
  duel?: "vinto" | "perso";
}

export interface Room {
  id: string;
  number: number;
  /** Valore di `?stanza=` nell'indirizzo. */
  slug: string;
  name: string;
  hour: string;
  theme: string;
  /** Chiave di `rooms/index.ts` (`court`, `tower`, …) oppure `plain` per la schermata semplice. */
  scene: string;
  /** Fondo d'ambiente condiviso (`chiusa` per le sale al chiuso), vedi `audio/tracks.ts`. */
  ambient?: string;
  /** Stanza segreta: fuori dalla sequenza dei capitoli e dalla mappa. */
  secret?: boolean;
  intro: string;
  outro: string;
  /** Iscrizione falsa del Visir (`docs/design/narrative.md`, sezione 4). */
  page?: string;
  /** La correzione, che compare quando la sala è completa. */
  pageFix?: string;
  /** Quando la pagina compare nella scena: da subito (predefinito) o a sala completata. */
  pageAt?: "welcome" | "complete";
  /** Battute dei personaggi: nel benvenuto, a un meccanismo risolto o al completamento. */
  lines?: RoomLine[];
  copy: RoomCopy;
  mechanisms: Mechanism[];
}

/** Il file della campagna così com'è scritto. */
export interface CampaignData {
  version: string;
  title: string;
  rooms: Room[];
}
