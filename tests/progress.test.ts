import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import campaignData from "../content/campaign.json";
import type { CampaignData } from "../game/campaign/types";
import { foundInscriptions, markInscriptionFound } from "../game/progress/inscriptions";
import { emptyRecord, formatTime, parseRecord, scoreFor } from "../game/progress/progress";
import { clearEverything, clearGame } from "../game/progress/reset";
import { RoomProgress } from "../game/progress/room-progress";
import { markRoundCompleted } from "../game/progress/rounds";
import { createLocalStore } from "../game/progress/store";
import { useMemoryStorage } from "./memory-storage";

const VERSION = "test-1";
const room = (campaignData as CampaignData).rooms[0]!;
const KEY = `palazzo-derivate:gioco:${room.slug}`;

let clock = 0;
const open = () => new RoomProgress(room, createLocalStore(VERSION), () => clock);

beforeEach(() => {
  clock = 1_000_000;
  useMemoryStorage();
});
afterEach(() => vi.unstubAllGlobals());

describe("i progressi salvati", () => {
  it("con un'altra versione dei contenuti si riparte da zero", () => {
    const mechanisms = { [room.mechanisms[0]!.id]: { solved: true, score: 100 } };
    const fresh = emptyRecord(room);
    expect(parseRecord({ version: "vecchia", mechanisms }, room, VERSION)).toEqual(fresh);
    expect(parseRecord({ version: VERSION }, room, VERSION)).toEqual(fresh);
    expect(parseRecord("rotto", room, VERSION)).toEqual(fresh);
    expect(parseRecord(null, room, VERSION)).toEqual(fresh);
  });

  it("controlla ogni campo, uno per uno", () => {
    const first = room.mechanisms[0]!;
    const second = room.mechanisms[1]!;
    const record = parseRecord(
      {
        version: VERSION,
        mechanisms: {
          [first.id]: {
            solved: "sì",
            attempts: -3,
            errors: 2.9,
            hintsUsed: 99,
            startedAt: 0,
            completedAt: Number.NaN,
            score: 1000,
          },
          [second.id]: null,
          intruso: { solved: true },
        },
      },
      room,
      VERSION,
    );
    expect(record[first.id]).toEqual({
      solved: false,
      attempts: 0,
      errors: 2,
      hintsUsed: first.hints.length,
      startedAt: null,
      completedAt: null,
      score: 100,
    });
    expect(record[second.id]?.solved).toBe(false);
    expect(record.intruso).toBeUndefined();
  });

  it("si ritrovano dopo un reload", () => {
    const before = open();
    const [mechanism] = before.mechanisms;
    before.start(mechanism!);
    before.revealHint(mechanism!);
    before.recordAttempt(mechanism!, "correct");
    expect(open().of(mechanism!)).toEqual(before.of(mechanism!));
  });

  it("un salvataggio illeggibile non blocca il gioco", () => {
    localStorage.setItem(KEY, "{non è json");
    expect(open().solvedCount).toBe(0);
  });

  it("senza localStorage si gioca lo stesso, senza ricordare", () => {
    vi.stubGlobal("localStorage", undefined);
    const progress = open();
    progress.recordAttempt(progress.mechanisms[0]!, "correct");
    expect(progress.solvedCount).toBe(1);
    expect(open().solvedCount).toBe(0);
    expect(clearGame).not.toThrow();
    expect(clearEverything).not.toThrow();
  });
});

describe("la partita in una sala", () => {
  it("100 punti a chi risponde subito, senza indizi né errori", () => {
    const progress = open();
    const mechanism = progress.mechanisms[0]!;
    progress.start(mechanism);
    clock += mechanism.targetSeconds * 1000;
    expect(progress.recordAttempt(mechanism, "correct")).toBe(100);
    expect(progress.activeMs).toBe(mechanism.targetSeconds * 1000);
  });

  it("errori, indizi e tempo tolgono punti, mai la soluzione", () => {
    expect(scoreFor({ attempts: 1, errors: 0, hintsUsed: 1 }, 5, 60)).toBe(75);
    expect(scoreFor({ attempts: 1, errors: 0, hintsUsed: 0 }, 61, 60)).toBe(90);
    expect(scoreFor({ attempts: 3, errors: 2, hintsUsed: 2 }, 600, 60)).toBe(0);
  });

  it("conta tentativi ed errori; dopo la soluzione non cambia più nulla", () => {
    const progress = open();
    const mechanism = progress.mechanisms[0]!;
    progress.start(mechanism);
    expect(progress.recordAttempt(mechanism, "incorrect")).toBeNull();
    expect(progress.recordAttempt(mechanism, "syntax_error")).toBeNull();
    expect(progress.recordAttempt(mechanism, "correct")).toBe(35);
    expect(progress.recordAttempt(mechanism, "incorrect")).toBe(35);
    expect(progress.of(mechanism)).toMatchObject({ attempts: 3, errors: 2, solved: true });
    expect(progress.revealHint(mechanism)).toBe(false);
  });

  it("il tempo parte alla prima apertura, non alle successive", () => {
    const progress = open();
    const mechanism = progress.mechanisms[0]!;
    progress.start(mechanism);
    clock += 5000;
    progress.start(mechanism);
    expect(progress.of(mechanism).startedAt).toBe(1_000_000);
  });

  it("gli indizi si scoprono uno alla volta e finiscono", () => {
    const progress = open();
    const mechanism = progress.mechanisms[0]!;
    const revealed = mechanism.hints.map(() => progress.revealHint(mechanism));
    expect(revealed.every(Boolean)).toBe(true);
    expect(progress.revealHint(mechanism)).toBe(false);
    expect(progress.hintsUsed).toBe(mechanism.hints.length);
  });

  it("l'uscita si apre dopo tutti gli altri meccanismi", () => {
    const progress = open();
    const exit = progress.mechanisms.find((mechanism) => mechanism.exit)!;
    const others = progress.mechanisms.filter((mechanism) => mechanism !== exit);
    for (const mechanism of others) {
      expect(progress.isLocked(exit)).toBe(true);
      expect(progress.isLocked(mechanism)).toBe(false);
      progress.recordAttempt(mechanism, "correct");
    }
    expect(progress.isLocked(exit)).toBe(false);
    expect(progress.isComplete).toBe(false);
    expect(progress.phase).toBe(others.length);
    progress.recordAttempt(exit, "correct");
    expect(progress.isComplete).toBe(true);
    expect(progress.score).toBe(progress.maxScore);
    expect(progress.attempts).toBe(progress.mechanisms.length);
  });

  it("ricominciare la sala azzera anche il salvataggio", () => {
    const progress = open();
    progress.recordAttempt(progress.mechanisms[0]!, "correct");
    progress.reset();
    expect(progress.solvedCount).toBe(0);
    expect(open().solvedCount).toBe(0);
  });

  it("scrive il tempo in minuti e secondi", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(65_400)).toBe("1:05");
    expect(formatTime(-10)).toBe("0:00");
  });
});

describe("taccuino, giri e reset", () => {
  it("un'iscrizione si copia una volta sola", () => {
    markInscriptionFound("corte");
    markInscriptionFound("corte");
    markInscriptionFound("torre");
    expect([...foundInscriptions()]).toEqual(["corte", "torre"]);
    localStorage.setItem("palazzo-derivate:quaderno", '{"non":"un elenco"}');
    expect(foundInscriptions().size).toBe(0);
  });

  it("ricominciare la partita conserva preferenze e giri terminati", () => {
    markRoundCompleted();
    markRoundCompleted();
    markInscriptionFound("corte");
    open().reset();
    localStorage.setItem("palazzo-derivate:lingua", "en");
    localStorage.setItem("palazzo-derivate:prologo-visto", "1");
    clearGame();
    expect(Object.keys(localStorage).sort()).toEqual([
      "palazzo-derivate:giri",
      "palazzo-derivate:lingua",
    ]);
    const rounds = JSON.parse(localStorage.getItem("palazzo-derivate:giri")!) as object;
    expect(rounds).toMatchObject({ completati: 2 });
  });

  it("il reset completo cancella tutto", () => {
    markRoundCompleted();
    localStorage.setItem("palazzo-derivate:lingua", "en");
    clearEverything();
    expect(Object.keys(localStorage)).toEqual([]);
  });
});
