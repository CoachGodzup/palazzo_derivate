import { expect, test, type Page } from "@playwright/test";
import campaign from "../../content/campaign.json" with { type: "json" };
import { prepareGame } from "./support";

// Il Cortile delle Fontane è la sala più pesante: acqua, zampilli e riflessi
// animati. I fotogrammi al secondo dipendono dalla macchina (in CI non c'è la
// scheda grafica), quindi qui si conta il LAVORO che la sala chiede: disegni per
// fotogramma, animazioni, livelli. Sono numeri uguali ovunque. I tetti stanno
// poco sopra le misure del 24 dicembre 2026: si abbassano quando la sala si
// alleggerisce, non si alzano per far passare una modifica
// (`docs/design/testing.md`, sezione «Prestazioni»).
const BUDGET = {
  /** Superfici calcolate dallo shader in un fotogramma (misurate: 13–19). */
  shadersPerFrame: 22,
  /** Copie su canvas in un fotogramma (misurate: 24–36). */
  copiesPerFrame: 42,
  /** Canvas visibili (misurati: 38). */
  canvases: 42,
  /** Animazioni CSS in corso (misurate: 56). */
  animations: 60,
  /** Livelli che il browser ricompone a ogni fotogramma (misurati: 162). */
  layers: 180,
};

/** Un tasto deve costare meno di un fotogramma e mezzo a 60 Hz (misurati: 2 ms). */
const KEY_BUDGET_MS = 25;

interface Work {
  shaders: number;
  copies: number;
  frames: number;
}

/** Conta, da prima che il gioco parta, ogni disegno e i fotogrammi in cui avviene. */
async function countWork(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const work = { shaders: 0, copies: 0, frames: 0 };
    let lastFrame: unknown = null;
    Object.assign(window, { drawWork: work });
    const onEachCall = (prototype: object, method: string, note: () => void): void => {
      const original = Reflect.get(prototype, method) as (...args: unknown[]) => unknown;
      Reflect.set(prototype, method, function (this: unknown, ...args: unknown[]) {
        note();
        return Reflect.apply(original, this, args);
      });
    };
    onEachCall(WebGLRenderingContext.prototype, "drawArrays", () => {
      work.shaders += 1;
    });
    onEachCall(CanvasRenderingContext2D.prototype, "drawImage", () => {
      work.copies += 1;
      // Fermo per tutto il fotogramma: cambia solo al successivo.
      const frame = document.timeline.currentTime;
      if (frame !== lastFrame) work.frames += 1;
      lastFrame = frame;
    });
  });
}

const totalWork = (page: Page): Promise<Work> =>
  page.evaluate(() => ({ ...(window as unknown as { drawWork: Work }).drawWork }));

/** Il lavoro fatto in `ms` millisecondi. */
async function workDuring(page: Page, ms: number): Promise<Work> {
  const before = await totalWork(page);
  await page.waitForTimeout(ms);
  const after = await totalWork(page);
  return {
    shaders: after.shaders - before.shaders,
    copies: after.copies - before.copies,
    frames: after.frames - before.frames,
  };
}

/** Aspetta che la sala abbia disegnato almeno `frames` fotogrammi da adesso. */
async function waitForFrames(page: Page, frames: number): Promise<void> {
  const { frames: start } = await totalWork(page);
  await expect
    .poll(async () => (await totalWork(page)).frames - start, { timeout: 30_000 })
    .toBeGreaterThanOrEqual(frames);
}

/** L'anteprima accende tutta la sala senza risolverne gli enigmi. */
async function lightFountains(page: Page): Promise<void> {
  await page.goto("/?stanza=fontane&anteprima");
  await page.getByRole("button", { name: /Accendi o spegni/ }).click();
  await expect(page.locator(".room-stage")).toHaveClass(/is-complete/);
}

test.beforeEach(async ({ page }) => {
  await prepareGame(page);
  await countWork(page);
});

test.describe("fontane con le animazioni accese", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("ogni fotogramma resta entro il lavoro previsto", async ({ page }) => {
    await lightFountains(page);
    await waitForFrames(page, 5);

    const before = await totalWork(page);
    await waitForFrames(page, 20);
    const after = await totalWork(page);
    const frames = after.frames - before.frames;
    expect((after.shaders - before.shaders) / frames).toBeLessThanOrEqual(BUDGET.shadersPerFrame);
    expect((after.copies - before.copies) / frames).toBeLessThanOrEqual(BUDGET.copiesPerFrame);
  });

  test("canvas, animazioni e livelli restano entro il tetto", async ({ page }) => {
    let layers = 0;
    const devtools = await page.context().newCDPSession(page);
    devtools.on("LayerTree.layerTreeDidChange", (event) => {
      layers = event.layers?.length ?? layers;
    });
    await lightFountains(page);
    await devtools.send("LayerTree.enable");
    await waitForFrames(page, 10);

    const { canvases, animations } = await page.evaluate(() => ({
      canvases: [...document.querySelectorAll("#scene canvas")].filter(
        (canvas) => canvas.getClientRects().length > 0,
      ).length,
      animations: document.getAnimations().filter((animation) => animation.playState === "running")
        .length,
    }));
    // Se una misura fosse a zero il test non starebbe misurando nulla.
    expect(canvases).toBeGreaterThan(0);
    expect(canvases).toBeLessThanOrEqual(BUDGET.canvases);
    expect(animations).toBeGreaterThan(0);
    expect(animations).toBeLessThanOrEqual(BUDGET.animations);
    expect(layers).toBeGreaterThan(0);
    expect(layers).toBeLessThanOrEqual(BUDGET.layers);
  });

  test("dietro il libro di Sherazade l'acqua si ferma, poi riparte", async ({ page }) => {
    await lightFountains(page);
    await waitForFrames(page, 5);
    await page.getByRole("button", { name: "Consulta le regole" }).click();
    await page.getByRole("button", { name: /Rivedi il racconto di Sherazade/ }).click();
    const book = page.locator("dialog.book");
    await expect(book).toBeVisible();
    await page.waitForTimeout(300);
    expect((await workDuring(page, 1000)).copies).toBe(0);

    await page.keyboard.press("Escape");
    await expect(book).toHaveCount(0);
    await waitForFrames(page, 5);
  });

  test("a sala spenta l'acqua non consuma", async ({ page }) => {
    await page.goto("/?stanza=fontane&anteprima");
    await expect(page.locator(".layer-mechanism")).toHaveCount(4);
    await page.waitForTimeout(1000);
    expect((await workDuring(page, 1000)).copies).toBe(0);
  });

  test("con tre fontane accese si scrive la risposta senza attese", async ({ page }) => {
    // La partita vera: tre meccanismi risolti, si apre il quarto.
    const room = campaign.rooms.find(({ slug }) => slug === "fontane")!;
    const mechanisms = Object.fromEntries(
      room.mechanisms
        .filter((mechanism) => !("exit" in mechanism) && !("secret" in mechanism))
        .map(({ id }) => [id, { solved: true, attempts: 1 }]),
    );
    await page.addInitScript(
      ([version, saved]) => {
        localStorage.setItem(
          "palazzo-derivate:gioco:fontane",
          JSON.stringify({ version, mechanisms: saved }),
        );
        localStorage.setItem("palazzo-tastiera", "matematica");
      },
      [campaign.version, mechanisms] as const,
    );
    await page.goto("/?stanza=fontane");
    await expect(page.locator(".layer-mechanism.is-on")).toHaveCount(3);
    const welcome = page.getByRole("button", { name: /Entra nel cortile/ });
    if (await welcome.isVisible()) await welcome.click();
    await page
      .locator("#device-row")
      .getByRole("button", { name: /grande fontana/ })
      .click();
    await expect(page.locator("#answer-field")).toBeFocused();

    // Quanto il tasto tiene occupata la pagina, un fotogramma alla volta.
    const delays = await page.evaluate(async () => {
      const keys = [...document.querySelectorAll<HTMLElement>("#math-pad .is-digit")];
      const measured: number[] = [];
      for (let i = 0; i < 30; i += 1) {
        const start = performance.now();
        keys[i % keys.length]!.click();
        measured.push(performance.now() - start);
        await new Promise(requestAnimationFrame);
      }
      return measured.sort((a, b) => a - b);
    });
    expect(delays[Math.floor(delays.length / 2)]).toBeLessThan(KEY_BUDGET_MS);
  });
});

test("con le animazioni ridotte le fontane disegnano una volta sola", async ({ page }) => {
  await lightFountains(page);
  await expect.poll(async () => (await totalWork(page)).copies).toBeGreaterThan(0);
  await page.waitForTimeout(500);
  expect((await workDuring(page, 1000)).copies).toBe(0);
});
