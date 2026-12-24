import { expect, test, type Locator, type Page } from "@playwright/test";
import campaign from "../../content/campaign.json" with { type: "json" };
import campaignEn from "../../content/locales/campaign/en.json" with { type: "json" };
import en from "../../content/locales/en.json" with { type: "json" };
import it from "../../content/locales/it.json" with { type: "json" };
import { seededRandom } from "../random";
import { enterCourt, openHudMenu, prepareGame, saveSolved } from "./support";

// Il racconto: prologo, arrivo, dialoghi delle sale e finale. Si sfoglia avanti
// e indietro, si salta, si legge in due lingue, con la sua musica.

const CATALOGS = { it, en };
type Lang = keyof typeof CATALOGS;

const book = (page: Page): Locator => page.locator("dialog.book:not(.arrival)");
const arrival = (page: Page): Locator => page.locator("dialog.arrival");
const welcome = (page: Page): Locator => page.locator("#welcome-dialog");
const skipButton = (dialog: Locator): Locator => dialog.locator(".book-skip");

const prologueTexts = (lang: Lang): string[] =>
  CATALOGS[lang].story.prologue.plates.map(({ text }) => text);
const arrivalLines = (lang: Lang) => CATALOGS[lang].story.arrival.lines;

const room = (slug: string) => campaign.rooms.find((candidate) => candidate.slug === slug)!;
const linesWhen = (slug: string, when: string) =>
  ("lines" in room(slug) ? room(slug).lines : []).filter((line) => line.when === when);

/** Apre il prologo alla prima visita e passa la copertina. */
async function openPrologue(page: Page, address = "/"): Promise<void> {
  await page.goto(address);
  await book(page).locator(".book-start").click();
}

/** Va avanti di `times` pagine, o fino alla fine. */
async function turn(dialog: Locator, times: number): Promise<void> {
  for (let i = 0; i < times; i += 1) await dialog.locator(".book-next").click();
}

/** L'anteprima, con la sala già completa, rivede subito il suo passaggio. */
async function replayPassage(page: Page, slug: string): Promise<void> {
  await saveSolved(page, slug, () => true);
  await page.goto(`/?stanza=${slug}&anteprima`);
  await page.getByRole("button", { name: /Completa la stanza/ }).click();
}

/**
 * Sfoglia a caso, coi pulsanti e con le frecce, e controlla a ogni passo di
 * essere alla pagina giusta. Parte dalla prima pagina e finisce sull'ultima.
 */
async function browseAtRandom(page: Page, dialog: Locator, texts: string[], seed: number) {
  const random = seededRandom(seed);
  const last = texts.length - 1;
  let at = 0;
  const check = async (): Promise<void> => {
    const place = `seme ${seed}, pagina ${at}`;
    await expect(dialog.locator(".book-text, .dialogue-text"), place).toHaveText(texts[at]!);
    await expect(dialog.locator(".book-dots li.is-current"), place).toHaveCount(1);
    await expect(dialog.locator(".book-dots li").nth(at), place).toHaveClass(/is-current/);
    await expect(dialog.locator(".book-back"), place).toBeVisible({ visible: at > 0 });
  };
  const go = async (forward: boolean): Promise<void> => {
    if (random() < 0.5) await page.keyboard.press(forward ? "ArrowRight" : "ArrowLeft");
    else await dialog.locator(forward ? ".book-next" : ".book-back").click();
    at += forward ? 1 : -1;
    await check();
  };
  await check();
  // Prima della prima pagina non c'è niente.
  await page.keyboard.press("ArrowLeft");
  await check();
  for (let step = 0; step < 25; step += 1) await go(at === 0 || (at < last && random() < 0.55));
  while (at < last) await go(true);
}

test.beforeEach(({ page }, { title }) =>
  prepareGame(page, { prologue: title.includes("prologo"), dialogues: true }),
);

test.describe("avanti e indietro", () => {
  test("a caso nel prologo e nell'arrivo, poi si entra nella corte", async ({ page }) => {
    await openPrologue(page);
    await browseAtRandom(page, book(page), prologueTexts("it"), 1);
    await turn(book(page), 1);
    await expect(arrival(page)).toBeVisible({ timeout: 8_000 });
    await browseAtRandom(
      page,
      arrival(page),
      arrivalLines("it").map(({ text }) => text),
      2,
    );
    await turn(arrival(page), 1);
    await expect(arrival(page)).toHaveCount(0);
    await expect(welcome(page)).toBeVisible();
  });

  test("a caso nel finale: tavole, dialogo ed epilogo", async ({ page }) => {
    await replayPassage(page, "camera");
    const { finale } = it.story;
    await browseAtRandom(
      page,
      book(page),
      [room("camera").outro, ...finale.plates.map(({ text }) => text)],
      3,
    );
    await turn(book(page), 1);
    await expect(arrival(page)).toBeVisible({ timeout: 8_000 });
    await browseAtRandom(
      page,
      arrival(page),
      linesWhen("camera", "complete").map(({ text }) => text),
      4,
    );
    await turn(arrival(page), 1);
    await page.locator("#completion-dialog").getByRole("button", { name: "Prosegui" }).click();
    await browseAtRandom(
      page,
      book(page),
      [...finale.epilogue.map(({ text }) => text), finale.close],
      5,
    );
  });
});

test.describe("salta", () => {
  for (const pages of [0, 2, 3]) {
    test(`nel prologo dopo ${pages} pagine salta anche l'arrivo`, async ({ page }) => {
      await openPrologue(page);
      await turn(book(page), pages);
      // Due clic di fila valgono uno.
      await skipButton(book(page)).dblclick();
      await expect(book(page)).toHaveCount(0);
      await expect(arrival(page)).toHaveCount(0);
      await expect(welcome(page)).toBeVisible();
      // Saltato vale come visto.
      await page.reload();
      await expect(welcome(page)).toBeVisible();
      await expect(book(page)).toHaveCount(0);
    });
  }

  test("Esc chiude il prologo già dalla copertina", async ({ page }) => {
    await page.goto("/");
    await expect(book(page).locator(".book-start")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(book(page)).toHaveCount(0);
    await expect(welcome(page)).toBeVisible();
  });

  test("nell'arrivo dopo il prologo, da una battuta a metà", async ({ page }) => {
    await openPrologue(page);
    await turn(book(page), prologueTexts("it").length);
    await expect(arrival(page)).toBeVisible({ timeout: 8_000 });
    await turn(arrival(page), 6);
    await skipButton(arrival(page)).click();
    await expect(arrival(page)).toHaveCount(0);
    await expect(welcome(page)).toBeVisible();
  });

  test("nel finale si saltano le tavole ma non il dialogo né l'epilogo", async ({ page }) => {
    await replayPassage(page, "camera");
    await skipButton(book(page)).click();
    await expect(arrival(page)).toBeVisible({ timeout: 8_000 });
    await skipButton(arrival(page)).click();
    const completion = page.locator("#completion-dialog");
    await expect(completion).toBeVisible();
    await completion.getByRole("button", { name: "Prosegui" }).click();
    await expect(book(page).locator(".book-text")).toHaveText(it.story.finale.epilogue[0]!.text);
  });
});

test.describe("lingue", () => {
  for (const lang of ["it", "en"] as const) {
    test(`il prologo e l'arrivo si leggono per intero in «${lang}»`, async ({ page }) => {
      const { speakers } = CATALOGS[lang];
      await openPrologue(page, `/?lang=${lang}`);
      for (const text of prologueTexts(lang)) {
        await expect(book(page).locator(".book-text")).toHaveText(text);
        await turn(book(page), 1);
      }
      await expect(arrival(page)).toBeVisible({ timeout: 8_000 });
      for (const { who, text } of arrivalLines(lang)) {
        await expect(arrival(page).locator(".dialogue-text")).toHaveText(text);
        await expect(arrival(page).locator(".dialogue-who")).toHaveText(
          speakers[who as keyof typeof speakers],
        );
        await turn(arrival(page), 1);
      }
      await expect(welcome(page)).toBeVisible();
    });
  }

  test("cambiata a metà del prologo, il racconto ricomincia nell'altra", async ({ page }) => {
    await openPrologue(page);
    await turn(book(page), 2);
    for (const lang of ["en", "it", "en"] as const) {
      await openPrologue(page, `/?lang=${lang}`);
      await expect(book(page).locator(".book-text")).toHaveText(prologueTexts(lang)[0]!);
      await turn(book(page), 1);
      await expect(book(page).locator(".book-text")).toHaveText(prologueTexts(lang)[1]!);
    }
  });

  test("cambiata dalla barra, vale per i dialoghi e per il racconto riaperto", async ({ page }) => {
    await enterCourt(page);
    await openHudMenu(page);
    await page.locator("#lang-button").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("#room-title")).toHaveText(campaignEn.rooms.c0.name);

    await page.getByRole("button", { name: en.hud.help }).click();
    await page.locator("#replay-prologue").click();
    await book(page).locator(".book-start").click();
    await expect(book(page).locator(".book-text")).toHaveText(prologueTexts("en")[0]!);
    await expect(skipButton(book(page))).toHaveText(en.dialogue.skip);
  });
});

test.describe("i personaggi si vedono tutti", () => {
  /** Vero se l'immagine è arrivata, è opaca e sta quasi tutta nello schermo. */
  const isSeen = (image: Locator): Promise<boolean> =>
    image.evaluate((element) => {
      const img = element as HTMLImageElement;
      const box = img.getBoundingClientRect();
      const width = Math.min(box.right, innerWidth) - Math.max(box.left, 0);
      const height = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
      const shown = Math.max(0, width) * Math.max(0, height);
      return (
        img.complete &&
        img.naturalWidth > 0 &&
        img.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
        shown > 0.6 * box.width * box.height &&
        box.height > 30
      );
    });

  /** Legge un dialogo fino in fondo e guarda chi parla a ogni battuta. */
  async function meetSpeakers(
    dialog: Locator,
    lines: readonly { who: string; text: string; revealed?: boolean }[],
    image: string,
  ): Promise<Set<string>> {
    const met = new Set<string>();
    for (const { who, text, revealed } of lines) {
      const place = `${who}: ${text.slice(0, 40)}`;
      await expect(dialog.locator(".dialogue-text"), place).toHaveText(text);
      await expect(dialog.locator(".dialogue-who"), place).toHaveText(
        it.speakers[who as keyof typeof it.speakers],
      );
      if (who === "voce" && !revealed) {
        // La Voce non ha volto finché non si rivela.
        await expect(dialog.locator(".dialogue-figure"), place).toBeHidden();
      } else {
        await expect.poll(() => isSeen(dialog.locator(image)), { message: place }).toBe(true);
        met.add(who);
      }
      await turn(dialog, 1);
    }
    await expect(dialog).toHaveCount(0);
    return met;
  }

  test("a figura intera nell'arrivo dopo il prologo", async ({ page }) => {
    await openPrologue(page);
    await turn(book(page), prologueTexts("it").length);
    await expect(arrival(page)).toBeVisible({ timeout: 8_000 });
    const met = await meetSpeakers(arrival(page), arrivalLines("it"), ".dialogue-figure");
    expect([...met].sort()).toEqual(["custode", "ladro", "racconto"]);
  });

  test("a figura intera nel finale, anche la Voce rivelata", async ({ page }) => {
    await replayPassage(page, "camera");
    await skipButton(book(page)).click();
    await expect(arrival(page)).toBeVisible({ timeout: 8_000 });
    const met = await meetSpeakers(
      arrival(page),
      linesWhen("camera", "complete"),
      ".dialogue-figure",
    );
    expect([...met].sort()).toEqual(["custode", "ladro", "racconto", "visir", "voce"]);
  });

  for (const { slug, name } of campaign.rooms.filter((candidate) => candidate.slug !== "camera")) {
    test(`in un quadretto: ${name}`, async ({ page }) => {
      // Nel benvenuto…
      await page.goto(`/?stanza=${slug}`);
      await expect(welcome(page)).toBeVisible();
      const speakers = linesWhen(slug, "welcome").filter(({ who }) => who !== "voce");
      const portraits = page.locator("#welcome-lines .portrait img");
      await expect(portraits).toHaveCount(speakers.length);
      for (const image of await portraits.all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => isSeen(image)).toBe(true);
      }
      // …e nel dialogo a sala completata.
      await replayPassage(page, slug);
      const dialogue = page.locator("dialog.dialogue-scene");
      await meetSpeakers(dialogue, linesWhen(slug, "complete"), ".dialogue-portrait img");
    });
  }
});
