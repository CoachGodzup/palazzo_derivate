import { mainMechanisms } from "../campaign/campaign";
import type { Room } from "../campaign/types";
import type { SceneDefinition } from "../scene/scene";
import { BAZAAR } from "./bazaar";
import { COURT } from "./court";
import { FOUNTAINS } from "./fountains";
import { HAMMAM } from "./hammam";
import { KITCHEN } from "./kitchen";
import { MADRASA } from "./madrasa";
import { MIRRORS } from "./mirrors";
import { OBSERVATORY } from "./observatory";
import { plainScene } from "./plain";
import { TIME } from "./time";
import { TOWER } from "./tower";
import { TREASURE } from "./treasure";

/** Le sale illustrate, per il campo `scene` di `campaign.json`. */
const SCENES: Record<string, SceneDefinition> = {
  court: COURT,
  kitchen: KITCHEN,
  fountains: FOUNTAINS,
  tower: TOWER,
  treasure: TREASURE,
  madrasa: MADRASA,
  bazaar: BAZAAR,
  hammam: HAMMAM,
  observatory: OBSERVATORY,
  mirrors: MIRRORS,
  time: TIME,
};

/** La scena di una sala; senza illustrazione si usa la schermata semplice. */
export const sceneFor = (room: Room): SceneDefinition =>
  SCENES[room.scene] ?? plainScene(mainMechanisms(room).map((mechanism) => mechanism.icon));
