import { expect, test, type Page } from "@playwright/test";
import { prepareGame, saveSolved } from "./support";

// La musica: ogni momento ha il suo brano, ne suona uno alla volta e, finito,
// ricomincia. I brani sono elementi `<audio>` fuori dalla pagina: per vederli si
// tiene nota di ogni `play()`.

interface Track {
  name: string;
  playing: boolean;
  time: number;
}

test.beforeEach(async ({ page }, { title }) => {
  await prepareGame(page, { prologue: title.includes("prologo") });
  await page.addInitScript(() => {
    const tracks = new Set<HTMLMediaElement>();
    Object.assign(window, { tracks });
    const play = Reflect.get(HTMLMediaElement.prototype, "play");
    HTMLMediaElement.prototype.play = function () {
      tracks.add(this);
      return Reflect.apply(play, this, []);
    };
  });
});

/** I brani partiti finora, nell'ordine: `prologo`, `duello`, `camera`, `vittoria`. */
const tracks = (page: Page): Promise<Track[]> =>
  page.evaluate(() =>
    [...(window as unknown as { tracks: Set<HTMLMediaElement> }).tracks].map((track) => ({
      name: /([a-z]+)[^/]*\.mp3$/.exec(track.currentSrc || track.src)?.[1] ?? track.src,
      playing: !track.paused && !track.ended,
      time: track.currentTime,
    })),
  );

/** Aspetta che suoni solo `name`; una dissolvenza può durare un paio di secondi. */
async function expectOnly(page: Page, ...names: string[]): Promise<void> {
  await expect
    .poll(async () => (await tracks(page)).filter(({ playing }) => playing).map((t) => t.name), {
      timeout: 10_000,
    })
    .toEqual(names);
}

/** Porta il brano che suona a mezzo secondo dalla fine e aspetta che riparta. */
async function expectRestart(page: Page, name: string): Promise<void> {
  await expectOnly(page, name);
  await page.evaluate(async () => {
    const all = [...(window as unknown as { tracks: Set<HTMLMediaElement> }).tracks];
    const track = all.find(({ paused }) => !paused)!;
    // La durata si sa solo quando è arrivato l'inizio del file.
    while (!Number.isFinite(track.duration)) await new Promise(requestAnimationFrame);
    track.currentTime = track.duration - 0.5;
  });
  await expect
    .poll(async () => (await tracks(page)).find(({ playing }) => playing)?.time ?? Infinity)
    .toBeLessThan(20);
  await expectOnly(page, name);
}

const openRules = (page: Page): Promise<void> =>
  page.getByRole("button", { name: "Consulta le regole" }).click();

test("nel prologo suona il tema del racconto, e finito ricomincia", async ({ page }) => {
  await page.goto("/");
  await page.locator(".book-start").click();
  await expectRestart(page, "prologo");
  // Continua nell'arrivo e tace quando si entra.
  for (let i = 0; i < 4; i += 1) await page.locator("dialog.book .book-next").click();
  const arrival = page.locator("dialog.arrival");
  await expect(arrival).toBeVisible({ timeout: 8_000 });
  await expectOnly(page, "prologo");
  await arrival.locator(".book-skip").click();
  await expectOnly(page);
});

test("la Camera ha il suo brano, che cede il posto al libro e poi riprende", async ({ page }) => {
  await page.goto("/?stanza=camera");
  await page.locator("#enter-button").click();
  await expectRestart(page, "camera");

  await openRules(page);
  await page.locator("#replay-prologue").click();
  await page.locator(".book-start").click();
  await expectOnly(page, "prologo");
  await page.locator("dialog.book .book-skip").click();
  await expectOnly(page, "camera");
});

test("nel finale suona la vittoria, dalle tavole all'epilogo", async ({ page }) => {
  await saveSolved(page, "camera", () => true);
  await page.goto("/?stanza=camera&anteprima");
  await page.getByRole("button", { name: /Completa la stanza/ }).click();
  await expect(page.locator("dialog.book")).toBeVisible();
  await expectRestart(page, "vittoria");
});

test("nel duello il tema del racconto lascia il posto al brano della sfida", async ({ page }) => {
  await page.goto("/?stanza=specchi&duello");
  // Il browser vuole un gesto prima di suonare.
  const next = page.locator("dialog.arrival .book-next");
  while (await next.isVisible()) await next.click();
  await expect(page.locator("dialog.duel")).toBeVisible();
  await expectRestart(page, "duello");
});

test("i passaggi riprendono il tema e non restano mai in silenzio", async ({ page }) => {
  await saveSolved(page, "corte", () => true);
  await page.goto("/?stanza=corte&anteprima");
  await page.getByRole("button", { name: /Completa la stanza/ }).click();
  await page.locator("#completion-dialog").getByRole("button", { name: "Prosegui" }).click();
  await expect(page.locator("dialog.book")).toBeVisible();
  await expectRestart(page, "prologo");
});

test("spenta tace, riaccesa subito continua, e spenta non scarica brani", async ({ page }) => {
  await page.goto("/?stanza=camera");
  await page.locator("#enter-button").click();
  await openRules(page);
  await page.locator("#replay-prologue").click();
  await page.locator(".book-start").click();
  await expectOnly(page, "prologo");

  const music = page.locator(".book-music");
  // Riaccesa prima che la dissolvenza finisca: non deve fermarsi dopo.
  await music.dblclick();
  await page.waitForTimeout(1000);
  await expectOnly(page, "prologo");
  await music.click();
  await expect(music).toHaveAttribute("aria-pressed", "false");
  await expectOnly(page);

  const downloaded: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (url.includes("/audio/music/") && !url.includes("?")) downloaded.push(url);
  });
  await page.reload();
  await page.mouse.click(5, 5);
  await page.waitForTimeout(1000);
  expect(downloaded).toEqual([]);
});
