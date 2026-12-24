/**
 * Dove stanno i progressi. Il gioco parla solo con `ProgressStore`: oggi li
 * tiene `localStorage`; con le sessioni del docente un altro store potrà
 * mandarli anche al server, senza toccare il resto (`docs/design/backend.md`).
 */
import { readJson, writeJson } from "../../shared/storage";
import type { Room } from "../campaign/types";
import { parseRecord, type RoomRecord, type SavedRoom } from "./progress";

export interface ProgressStore {
  load(room: Room): RoomRecord;
  save(room: Room, record: RoomRecord): void;
}

const storageKey = (room: Room): string => `palazzo-derivate:gioco:${room.slug}`;

/** `version` è quella dei contenuti: se cambia, i vecchi progressi non valgono più. */
export function createLocalStore(version: string): ProgressStore {
  return {
    load: (room) => parseRecord(readJson(storageKey(room)), room, version),
    save: (room, mechanisms) => {
      writeJson(storageKey(room), { version, mechanisms } satisfies SavedRoom);
    },
  };
}
