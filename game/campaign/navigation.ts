/**
 * Dove si va: quale sala si apre, quale viene dopo, quando si passa dal duello
 * e dal tesoro. Solo funzioni pure: la pagina si cambia in `flow/travel.ts`.
 */
import type { Campaign } from "./campaign";
import type { Room } from "./types";

/**
 * La loggia del Visir (`?stanza=loggia`): la stanza del duello, fra la Galleria
 * degli Specchi e il capitolo successivo. La sala si chiude col suo passaggio
 * come le altre e porta qui; la loggia apre il duello e, finito, prosegue. Usa
 * la scena della sala (già accesa) dietro l'arena.
 */
export const LOGGIA = "loggia";

/** Quello che è successo finora nella partita. */
export interface Journey {
  isComplete(room: Room): boolean;
  /** Il ladro ha vinto il sigillo del Visir. */
  sealWon(): boolean;
  /** La sala ha il duello e il duello non è ancora stato giocato. */
  duelDue(roomId: string): boolean;
}

export type Destination =
  | { to: "room"; slug: string }
  /** L'ultima tavola della demo. */
  | { to: "demo-end" }
  | { to: "stay" };

const toRoom = (room: Room | undefined): Destination =>
  room ? { to: "room", slug: room.slug } : { to: "stay" };

/**
 * Vero se il ladro ha vinto il sigillo e la sala del tesoro è ancora chiusa.
 * Mai nella demo, che finisce col duello anche per chi vince.
 */
function treasureDue({ endsAfterDuel, treasureRoom }: Campaign, journey: Journey): boolean {
  return (
    !endsAfterDuel &&
    treasureRoom !== undefined &&
    journey.sealWon() &&
    !journey.isComplete(treasureRoom)
  );
}

/**
 * Dove si riprende senza `?stanza=`: il primo capitolo da completare. Se è
 * quello dopo il duello e il ladro ha il sigillo ma non ha ancora aperto il
 * tesoro, si riprende dal tesoro; nella demo finita si torna alla sala del duello.
 */
function resumeRoom(campaign: Campaign, journey: Journey): Room | undefined {
  const pending = campaign.sequence.find((room) => !journey.isComplete(room));
  const pastDuel = pending === undefined || pending === campaign.afterDuelRoom;
  if (pastDuel && treasureDue(campaign, journey)) return campaign.treasureRoom;
  return pending ?? (campaign.endsAfterDuel ? campaign.sequence.at(-1) : undefined);
}

/**
 * La sala da aprire. Con `?stanza=` si apre quel capitolo anche se è chiuso:
 * serve a rivedere le stanze una alla volta finché non c'è il pannello docente.
 */
export function selectRoom(campaign: Campaign, journey: Journey, slug: string | null): Room {
  const wanted = slug === LOGGIA ? campaign.duelRoom?.slug : slug;
  const room =
    campaign.rooms.find((candidate) => candidate.slug === wanted) ??
    resumeRoom(campaign, journey) ??
    campaign.sequence[0];
  if (!room) throw new Error("Nessun capitolo configurato.");
  return room;
}

/**
 * Il capitolo successivo. Il tesoro porta al capitolo dopo il duello; le altre
 * stanze segrete, e nella demo la sala del duello, non ne hanno.
 */
export function roomAfter(campaign: Campaign, room: Room): Room | undefined {
  const index = campaign.sequence.indexOf(room);
  if (index >= 0) return campaign.sequence[index + 1];
  return room === campaign.treasureRoom ? campaign.afterDuelRoom : undefined;
}

/** Il primo capitolo è sempre aperto; gli altri dopo il completamento del precedente. */
export function isRoomOpen(campaign: Campaign, journey: Journey, room: Room): boolean {
  const previous = campaign.sequence[campaign.sequence.indexOf(room) - 1];
  return !previous || journey.isComplete(previous);
}

/**
 * Vero se, riprendendo senza `?stanza=`, prima della sala manca ancora il
 * duello: si riparte dalla loggia. Nella demo finita si riprende dalla sala del
 * duello, quindi conta il duello di quella sala.
 */
export function resumesInLoggia(campaign: Campaign, journey: Journey, room: Room): boolean {
  if (campaign.endsAfterDuel && room === campaign.duelRoom && journey.isComplete(room)) {
    return journey.duelDue(room.id);
  }
  const previous = campaign.sequence[campaign.sequence.indexOf(room) - 1];
  return previous !== undefined && journey.duelDue(previous.id);
}

/** Dopo duello e tesoro: il capitolo successivo o, nella demo, l'ultima tavola. */
function afterDuel(campaign: Campaign): Destination {
  return campaign.endsAfterDuel ? { to: "demo-end" } : toRoom(campaign.afterDuelRoom);
}

/**
 * Uscendo dalla loggia: nella campagna completa il sigillo vinto apre subito la
 * sala del tesoro, altrimenti si prosegue; la demo finisce qui.
 */
export function afterLoggia(campaign: Campaign, journey: Journey): Destination {
  return treasureDue(campaign, journey) ? toRoom(campaign.treasureRoom) : afterDuel(campaign);
}

/**
 * Finita la tavola che chiude il capitolo, si passa al successivo. Dopo la sala
 * del duello, la prima volta, si passa dalla loggia del Visir.
 */
export function afterPassage(campaign: Campaign, journey: Journey, room: Room): Destination {
  if (journey.duelDue(room.id)) return { to: "room", slug: LOGGIA };
  if (room === campaign.duelRoom) return afterLoggia(campaign, journey);
  if (room === campaign.treasureRoom) return afterDuel(campaign);
  return toRoom(roomAfter(campaign, room));
}
