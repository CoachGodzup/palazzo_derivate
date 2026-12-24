/** La campagna: quali sale si giocano, in che ordine e con quali deviazioni. */
import type { CampaignData, Mechanism, Room } from "./types";

export interface Campaign {
  title: string;
  version: string;
  /** Tutte le sale, anche quelle segrete. */
  rooms: Room[];
  /** I capitoli giocabili in ordine; nella demo finiscono con la sala del duello. */
  sequence: Room[];
  /** La sala dopo la quale il Visir sfida il ladro. */
  duelRoom: Room | undefined;
  /** Il capitolo dopo il duello (e dopo il tesoro); nella demo non c'è. */
  afterDuelRoom: Room | undefined;
  /** Si apre subito dopo la loggia se il ladro ha vinto il sigillo. */
  treasureRoom: Room | undefined;
  /** Rilascio demo: la partita finisce dopo il duello (`config/demo.ts`). */
  endsAfterDuel: boolean;
}

export interface CampaignOptions {
  /** `id` della sala del duello. */
  duelAfter: string;
  endsAfterDuel: boolean;
}

export function createCampaign(data: CampaignData, options: CampaignOptions): Campaign {
  const chapters = data.rooms.filter((room) => !room.secret);
  const duelIndex = chapters.findIndex((room) => room.id === options.duelAfter);
  return {
    title: data.title,
    version: data.version,
    rooms: data.rooms,
    sequence: options.endsAfterDuel ? chapters.slice(0, duelIndex + 1) : chapters,
    duelRoom: chapters[duelIndex],
    afterDuelRoom: options.endsAfterDuel ? undefined : chapters[duelIndex + 1],
    treasureRoom: data.rooms.find((room) => room.scene === "treasure"),
    endsAfterDuel: options.endsAfterDuel,
  };
}

/** I meccanismi che il gioco mostra: quelli segreti ne restano fuori. */
export const mainMechanisms = (room: Room): Mechanism[] =>
  room.mechanisms.filter((mechanism) => !mechanism.secret);

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

/** Il numero del capitolo in cifre romane, come nel documento di progetto. */
export const chapterNumber = (room: Room): string => ROMAN[room.number] ?? String(room.number);
