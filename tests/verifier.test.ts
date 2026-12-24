import { afterEach, describe, expect, it, vi } from "vitest";
import campaignData from "../content/campaign.json";
import type { CampaignData } from "../game/campaign/types";
import { palaceApi, type PalaceApi } from "../game/network/client";
import { createVerifier } from "../game/verification/verifier";

const mechanism = (campaignData as CampaignData).rooms[0]!.mechanisms[0]!;
const fromServer = { status: "correct", message: "Lo dice SymPy." } as const;

function stubFetch(respond: () => Response | Promise<Response>) {
  const fetchStub = vi.fn((_url: string, _init?: RequestInit) => Promise.resolve(respond()));
  vi.stubGlobal("fetch", fetchStub);
  return fetchStub;
}

afterEach(() => vi.unstubAllGlobals());

describe("il client dell'API", () => {
  it("chiede a /api/health se il server c'è", async () => {
    const fetchStub = stubFetch(() => Response.json({ status: "ok" }));
    expect(await palaceApi.isAvailable()).toBe(true);
    expect(fetchStub.mock.calls[0]![0]).toBe("/api/health");
  });

  it("su GitHub Pages il server non c'è", async () => {
    stubFetch(() => new Response("<h1>404</h1>", { status: 404 }));
    expect(await palaceApi.isAvailable()).toBe(false);
    // Una pagina HTML con 200 non è un server che risponde.
    stubFetch(() => new Response("<h1>Il gioco</h1>"));
    expect(await palaceApi.isAvailable()).toBe(false);
  });

  it("manda la risposta e la lingua a /api/puzzles/{id}/verify", async () => {
    const fetchStub = stubFetch(() => Response.json(fromServer));
    expect(await palaceApi.verifyAnswer("c0/m 1", "2x", "en")).toEqual(fromServer);
    const [url, init] = fetchStub.mock.calls[0]!;
    expect(url).toBe("/api/puzzles/c0%2Fm%201/verify");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(init?.body as string)).toEqual({ answer: "2x", lang: "en" });
  });

  it("rifiuta una risposta che non rispetta il contratto", async () => {
    for (const body of [null, "correct", { status: "boh", message: "" }, { status: "correct" }]) {
      stubFetch(() => Response.json(body));
      expect(await palaceApi.verifyAnswer("m", "2x", "it")).toBeNull();
    }
  });

  it("non lancia mai: rete assente o tempo scaduto valgono come nessuna risposta", async () => {
    stubFetch(() => Promise.reject(new TypeError("Failed to fetch")));
    expect(await palaceApi.isAvailable()).toBe(false);
    expect(await palaceApi.verifyAnswer("m", "2x", "it")).toBeNull();
  });
});

describe("chi controlla la risposta", () => {
  const api = (over: Partial<PalaceApi>): PalaceApi => ({
    isAvailable: () => Promise.resolve(true),
    verifyAnswer: () => Promise.resolve(fromServer),
    ...over,
  });

  it("SymPy, se il server risponde", async () => {
    const verifier = createVerifier(api({}));
    expect(await verifier.symbolic).toBe(true);
    expect(await verifier.verify(mechanism, "sbagliata")).toEqual(fromServer);
  });

  it("la verifica di prova, se il server non c'è", async () => {
    const verifyAnswer = vi.fn(() => Promise.resolve(fromServer));
    const verifier = createVerifier(
      api({ isAvailable: () => Promise.resolve(false), verifyAnswer }),
    );
    expect(await verifier.symbolic).toBe(false);
    expect((await verifier.verify(mechanism, mechanism.derivativeSympy)).status).toBe("correct");
    expect((await verifier.verify(mechanism, "x^9+1")).status).toBe("incorrect");
    expect(verifyAnswer).not.toHaveBeenCalled();
  });

  it("la verifica di prova, se il server smette di rispondere", async () => {
    const verifier = createVerifier(api({ verifyAnswer: () => Promise.resolve(null) }));
    expect((await verifier.verify(mechanism, mechanism.derivativeSympy)).status).toBe("correct");
  });
});
