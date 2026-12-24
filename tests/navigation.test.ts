import { describe, expect, it } from "vitest";
import campaignData from "../content/campaign.json";
import { DUEL_AFTER } from "../fighter/themes";
import { chapterNumber, createCampaign, mainMechanisms } from "../game/campaign/campaign";
import {
  LOGGIA,
  afterLoggia,
  afterPassage,
  isRoomOpen,
  resumesInLoggia,
  roomAfter,
  selectRoom,
  type Journey,
} from "../game/campaign/navigation";
import type { CampaignData } from "../game/campaign/types";

const data = campaignData as CampaignData;
const full = createCampaign(data, { duelAfter: DUEL_AFTER, endsAfterDuel: false });
const demo = createCampaign(data, { duelAfter: DUEL_AFTER, endsAfterDuel: true });
const bySlug = (slug: string) => data.rooms.find((room) => room.slug === slug)!;

/** Una partita con le prime `completed` sale finite e, forse, il duello giocato. */
function journey(completed: number, duel: "vinto" | "perso" | null = null, treasure = false) {
  const done = new Set(full.sequence.slice(0, completed));
  return {
    isComplete: (room) => done.has(room) || (treasure && room === full.treasureRoom),
    sealWon: () => duel === "vinto",
    duelDue: (roomId) => roomId === DUEL_AFTER && duel === null,
  } satisfies Journey;
}

describe("la campagna", () => {
  it("lascia fuori dalla sequenza le stanze segrete", () => {
    expect(full.sequence).toHaveLength(9);
    expect(full.sequence.some((room) => room.secret)).toBe(false);
    expect(full.duelRoom?.slug).toBe("specchi");
    expect(full.afterDuelRoom?.slug).toBe("hammam");
    expect(full.treasureRoom?.slug).toBe("tesoro");
  });

  it("nella demo finisce con la sala del duello", () => {
    expect(demo.sequence.at(-1)).toBe(demo.duelRoom);
    expect(demo.afterDuelRoom).toBeUndefined();
  });

  it("non mostra i meccanismi segreti", () => {
    const secret = data.rooms.flatMap((room) => room.mechanisms.filter((m) => m.secret));
    expect(secret.length).toBeGreaterThan(0);
    const shown = data.rooms.flatMap(mainMechanisms);
    expect(shown.some((mechanism) => secret.includes(mechanism))).toBe(false);
  });

  it("numera i capitoli in cifre romane", () => {
    expect(chapterNumber(bySlug("corte"))).toBe("I");
    expect(chapterNumber({ ...bySlug("corte"), number: 42 })).toBe("42");
  });
});

describe("quale sala si apre", () => {
  it("quella chiesta nell'indirizzo, anche se è chiusa", () => {
    expect(selectRoom(full, journey(0), "torre").slug).toBe("torre");
    expect(selectRoom(demo, journey(0), "tesoro").slug).toBe("tesoro");
  });

  it("per la loggia, la sala del duello", () => {
    expect(selectRoom(full, journey(6), LOGGIA)).toBe(full.duelRoom);
  });

  it("senza indirizzo, o con uno sconosciuto, la prima da completare", () => {
    expect(selectRoom(full, journey(0), null).slug).toBe("corte");
    expect(selectRoom(full, journey(2), null).slug).toBe("cucina");
    expect(selectRoom(full, journey(2), "inesistente").slug).toBe("cucina");
  });

  it("col sigillo vinto si riprende dal tesoro, finché non è completo", () => {
    expect(selectRoom(full, journey(6, "vinto"), null)).toBe(full.treasureRoom);
    expect(selectRoom(full, journey(6, "vinto", true), null)).toBe(full.afterDuelRoom);
    expect(selectRoom(full, journey(6, "perso"), null)).toBe(full.afterDuelRoom);
    expect(selectRoom(full, journey(4, "vinto"), null).slug).toBe("torre");
  });

  it("a campagna finita si riparte dalla corte, a demo finita dal duello", () => {
    expect(selectRoom(full, journey(9, "perso"), null).slug).toBe("corte");
    expect(selectRoom(demo, journey(6, "vinto"), null)).toBe(demo.duelRoom);
  });

  it("senza capitoli lo dice", () => {
    const empty = createCampaign({ ...data, rooms: [] }, { duelAfter: "", endsAfterDuel: false });
    expect(() => selectRoom(empty, journey(0), null)).toThrow("Nessun capitolo");
  });
});

describe("il percorso", () => {
  it("apre un capitolo dopo il completamento del precedente", () => {
    const open = full.sequence.map((room) => isRoomOpen(full, journey(2), room));
    expect(open).toEqual([true, true, true, false, false, false, false, false, false]);
  });

  it("conosce il capitolo successivo", () => {
    expect(roomAfter(full, bySlug("corte"))?.slug).toBe("fontane");
    expect(roomAfter(full, bySlug("tesoro"))?.slug).toBe("hammam");
    expect(roomAfter(full, bySlug("madrasa"))).toBeUndefined();
    expect(roomAfter(full, bySlug("camera"))).toBeUndefined();
    expect(roomAfter(demo, bySlug("specchi"))).toBeUndefined();
    expect(roomAfter(demo, bySlug("tesoro"))).toBeUndefined();
  });

  it("riprende dalla loggia finché il duello non è giocato", () => {
    expect(resumesInLoggia(full, journey(6), bySlug("hammam"))).toBe(true);
    expect(resumesInLoggia(full, journey(6, "perso"), bySlug("hammam"))).toBe(false);
    expect(resumesInLoggia(full, journey(5), bySlug("specchi"))).toBe(false);
    expect(resumesInLoggia(full, journey(0), bySlug("corte"))).toBe(false);
    expect(resumesInLoggia(demo, journey(6), bySlug("specchi"))).toBe(true);
    expect(resumesInLoggia(demo, journey(5), bySlug("specchi"))).toBe(false);
  });

  it("dopo una sala qualunque va al capitolo successivo; dopo l'ultima resta", () => {
    expect(afterPassage(full, journey(1), bySlug("corte"))).toEqual({
      to: "room",
      slug: "fontane",
    });
    expect(afterPassage(full, journey(9, "perso"), bySlug("camera"))).toEqual({ to: "stay" });
  });

  it("dopo la sala del duello passa dalla loggia, una volta sola", () => {
    const duelRoom = full.duelRoom!;
    expect(afterPassage(full, journey(6), duelRoom)).toEqual({ to: "room", slug: LOGGIA });
    expect(afterPassage(full, journey(6, "perso"), duelRoom)).toEqual({
      to: "room",
      slug: "hammam",
    });
  });

  it("il sigillo vinto apre il tesoro, e dal tesoro si prosegue", () => {
    expect(afterLoggia(full, journey(6, "vinto"))).toEqual({ to: "room", slug: "tesoro" });
    expect(afterLoggia(full, journey(6, "vinto", true))).toEqual({ to: "room", slug: "hammam" });
    expect(afterPassage(full, journey(6, "vinto", true), bySlug("tesoro"))).toEqual({
      to: "room",
      slug: "hammam",
    });
  });

  it("nella demo dopo il duello c'è l'ultima tavola, anche per chi vince", () => {
    expect(afterLoggia(demo, journey(6, "vinto"))).toEqual({ to: "demo-end" });
    expect(afterLoggia(demo, journey(6, "perso"))).toEqual({ to: "demo-end" });
  });
});
