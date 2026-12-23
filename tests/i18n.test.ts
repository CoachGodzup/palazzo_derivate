/**
 * Le lingue del gioco (`docs/design/frontend.md`, sezione Lingue): i cataloghi
 * italiano e inglese hanno le stesse chiavi e gli stessi segnaposto, la
 * traduzione della campagna copre ogni capitolo e meccanismo senza toccarne
 * struttura e formule, e l'inglese rispetta la forma dei dialoghi italiani.
 */
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import campaign from "../content/campaign.json";
import enCampaign from "../content/locales/campaign/en.json";
import enCatalog from "../content/locales/en.json";
import itCatalog from "../content/locales/it.json";
import { formatNumber, localizeCampaign, plural, quote, t, useLang } from "../shared/i18n";

/** Ogni foglia di un oggetto, come `percorso → valore`. */
function leaves(value: unknown, path = ""): Map<string, unknown> {
  const out = new Map<string, unknown>();
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      for (const [p, v] of leaves(child, path ? `${path}.${key}` : key)) out.set(p, v);
    }
  } else {
    out.set(path, value);
  }
  return out;
}

const placeholders = (text: string): string[] =>
  [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1] ?? "").sort();

const itLeaves = leaves(itCatalog);
const enLeaves = leaves(enCatalog);

describe("cataloghi di lingua", () => {
  it("hanno le stesse chiavi in italiano e in inglese", () => {
    expect([...enLeaves.keys()].sort()).toEqual([...itLeaves.keys()].sort());
  });

  it("non hanno testi vuoti e tengono gli stessi segnaposto", () => {
    for (const [key, itValue] of itLeaves) {
      const enValue = enLeaves.get(key);
      expect(typeof enValue, key).toBe(typeof itValue);
      if (typeof itValue !== "string") continue;
      expect(String(enValue).trim(), key).not.toBe("");
      expect(placeholders(String(enValue)), key).toEqual(placeholders(itValue));
    }
  });

  it("dichiarano la propria lingua", () => {
    expect(itCatalog.language).toBe("it");
    expect(enCatalog.language).toBe("en");
  });

  it("ogni chiave usata dal codice esiste nel catalogo", () => {
    const files = [
      "game/main.ts",
      "game/story/prologue.ts",
      "game/story/arrival.ts",
      "game/story/dialogue.ts",
      "game/story/book.ts",
      "game/story/tangent.ts",
      "shared/keyboard.ts",
      "shared/verify.ts",
      "game/index.html",
    ];
    const keys = new Set<string>();
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      for (const [, key] of text.matchAll(/\bt\("([\w.]+)"/g)) keys.add(key!);
      for (const [, key] of text.matchAll(/data-i18n(?:-[\w-]+)?="([\w.]+)"/g)) keys.add(key!);
    }
    expect(keys.size).toBeGreaterThan(80);
    for (const key of keys) expect(itLeaves.has(key), key).toBe(true);
  });
});

describe("t()", () => {
  afterEach(() => useLang("it"));

  it("usa la lingua attiva e sostituisce i segnaposto", () => {
    expect(t("hud.progress", { solved: 2, total: 4 })).toBe("2 / 4 meccanismi riattivati");
    useLang("en");
    expect(t("hud.progress", { solved: 2, total: 4 })).toBe("2 / 4 mechanisms reawakened");
  });

  it("sceglie singolare e plurale", () => {
    useLang("en");
    expect(plural("rules.collectionCount", 1, { total: 7 })).toBe(
      "You have copied 1 inscription out of 7.",
    );
    expect(plural("rules.collectionCount", 3, { total: 7 })).toBe(
      "You have copied 3 inscriptions out of 7.",
    );
  });

  it("scrive numeri e virgolette nella forma della lingua", () => {
    expect(formatNumber(2.5)).toBe("2,5");
    expect(quote("Ascolta.")).toBe("«Ascolta.»");
    useLang("en");
    expect(formatNumber(2.5)).toBe("2.5");
    expect(quote("Listen.")).toBe("“Listen.”");
  });
});

type Room = (typeof campaign.rooms)[number];
type Mechanism = Room["mechanisms"][number];
const overlayRooms = enCampaign.rooms as Record<
  string,
  {
    lines?: { text: string }[];
    copy?: Record<string, string>;
    mechanisms?: Record<string, { hints?: string[] } & Record<string, unknown>>;
  } & Record<string, unknown>
>;

/** I soli campi di testo che una traduzione può sostituire. */
const ROOM_TEXT = [
  "name",
  "hour",
  "intro",
  "outro",
  "page",
  "pageFix",
  "lines",
  "copy",
  "mechanisms",
];
const MECHANISM_TEXT = ["name", "prompt", "rule", "hints"];

describe("traduzione inglese della campagna", () => {
  it("copre ogni capitolo e ogni meccanismo, e nient'altro", () => {
    expect(Object.keys(overlayRooms).sort()).toEqual(campaign.rooms.map((r) => r.id).sort());
    for (const room of campaign.rooms) {
      const overlay = overlayRooms[room.id]!;
      expect(Object.keys(overlay.mechanisms ?? {}).sort(), room.id).toEqual(
        room.mechanisms.map((m) => m.id).sort(),
      );
    }
  });

  it("traduce solo i testi, con le stesse battute, chiavi e indizi", () => {
    for (const room of campaign.rooms) {
      const overlay = overlayRooms[room.id]!;
      for (const field of Object.keys(overlay))
        expect(ROOM_TEXT, `${room.id}.${field}`).toContain(field);
      for (const field of ["name", "hour", "intro", "outro", "page", "pageFix"] as const) {
        expect(field in overlay, `${room.id}.${field}`).toBe(field in room);
      }
      expect(overlay.lines?.length ?? 0, room.id).toBe(room.lines?.length ?? 0);
      for (const line of overlay.lines ?? []) expect(Object.keys(line)).toEqual(["text"]);
      expect(Object.keys(overlay.copy ?? {}).sort(), room.id).toEqual(
        Object.keys(room.copy).sort(),
      );
      for (const mechanism of room.mechanisms as Mechanism[]) {
        const translated = overlay.mechanisms![mechanism.id]!;
        expect(Object.keys(translated).sort(), mechanism.id).toEqual([...MECHANISM_TEXT].sort());
        expect(translated.hints?.length, mechanism.id).toBe(mechanism.hints.length);
      }
    }
  });

  it("lascia intatte struttura, formule e derivate", () => {
    const localized = localizeCampaign(campaign, "en");
    expect(localized.title).toBe("The Thousand and One Derivatives");
    localized.rooms.forEach((room, r) => {
      const original = campaign.rooms[r]!;
      expect(room.slug).toBe(original.slug);
      expect(room.name).not.toBe(original.name);
      expect(room.lines?.map((l) => [l.who, l.when])).toEqual(
        original.lines?.map((l) => [l.who, l.when]),
      );
      room.mechanisms.forEach((mechanism, m) => {
        const source = original.mechanisms[m]!;
        for (const field of [
          "id",
          "kind",
          "functionDisplay",
          "functionSympy",
          "functionLatex",
          "derivativeSympy",
          "difficulty",
          "targetSeconds",
        ] as const) {
          expect(mechanism[field], `${mechanism.id}.${field}`).toEqual(source[field]);
        }
      });
    });
  });

  it("tiene i dialoghi inglesi veloci come gli italiani (§2, §14)", () => {
    const texts = [
      ...Object.values(overlayRooms).flatMap((room) => (room.lines ?? []).map((l) => l.text)),
      ...enCatalog.story.arrival.lines.map((l) => l.text),
    ];
    for (const text of texts) {
      expect(text.split(/\s+/).length, text).toBeLessThanOrEqual(30);
    }
    expect(enCatalog.story.arrival.lines.map((l) => l.who)).toEqual(
      itCatalog.story.arrival.lines.map((l) => l.who),
    );
  });

  it("non lascia italiano nei testi inglesi", () => {
    const english = [...leaves(enCatalog).entries(), ...leaves(enCampaign).entries()].filter(
      ([key]) => !key.startsWith("languageSwitch.legend"),
    );
    const italian =
      /\b(il|della|delle|degli|che|non|una|sono|alla|nella|derivata|meccanismo|Sherazade|Visir|Custode)\b/;
    for (const [key, value] of english) {
      if (typeof value !== "string") continue;
      expect(value, key).not.toMatch(italian);
      expect(value, key).not.toMatch(/[«»]/);
    }
  });
});
