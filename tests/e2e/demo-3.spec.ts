import { expect, test, type Page } from "@playwright/test";

// La demo-3 è statica e ha un proprio server (vedi `playwright.config.ts`).
test.use({ baseURL: process.env.PLAYWRIGHT_DEMO3_URL ?? "http://127.0.0.1:5185" });

async function enterCourt(page: Page): Promise<void> {
  await page.goto("/");
  await page.getByRole("button", { name: /Entra nella corte/ }).click();
  await expect(page.locator("#welcome-dialog")).not.toBeVisible();
}

async function openPuzzle(page: Page, name: RegExp): Promise<void> {
  await page.locator("#device-row").getByRole("button", { name }).click();
  await expect(page.locator("#puzzle-dialog")).toBeVisible();
}

async function answer(page: Page, latex: string): Promise<void> {
  await page.locator("#answer-field").evaluate((field, value) => {
    (field as HTMLElement & { setValue(value: string): void }).setValue(value);
  }, latex);
  await page.getByRole("button", { name: /Verifica e attiva/ }).click();
}

async function solve(page: Page, name: RegExp, latex: string): Promise<void> {
  await openPuzzle(page, name);
  await answer(page, latex);
  await expect(page.locator("#verification-feedback")).toContainText("Ben fatto");
  await expect(page.locator("#puzzle-dialog")).not.toBeVisible({ timeout: 5_000 });
}

const litLayer = (page: Page, kind: string) => page.locator(`.layer.is-on[data-kind="${kind}"]`);

test.describe("demo-3, corte cartoon", () => {
  test("errore, sintassi e indizio non accendono il meccanismo", async ({ page }) => {
    await enterCourt(page);
    await openPuzzle(page, /sigillo solare/);

    await answer(page, "6x+");
    await expect(page.locator("#verification-feedback")).toHaveClass(/syntax_error/);

    await answer(page, "6x");
    await expect(page.locator("#verification-feedback")).toHaveClass(/incorrect/);
    await expect(page.locator("#answer-row")).toHaveClass(/is-error/);

    await page.getByRole("button", { name: /Rivela il primo indizio/ }).click();
    await expect(page.locator("#hint-list li")).toHaveCount(1);

    await page.keyboard.press("Escape");
    await expect(page.locator(".layer.is-on")).toHaveCount(0);
    await expect(page.locator(".star.is-lit")).toHaveCount(0);
  });

  test("ogni risposta accende il meccanismo e l'ultima completa la corte", async ({ page }) => {
    await enterCourt(page);

    // Ordine libero e forme equivalenti non semplificate.
    await solve(page, /porta delle meridiane/, "10x^{4}+8x^{-3}");
    await expect(litLayer(page, "gate")).toHaveCount(1);
    await expect(page.locator(".star.is-lit")).toHaveCount(1);
    await expect(page.locator(".room-stage")).not.toHaveClass(/is-complete/);

    await solve(page, /sigillo solare/, "3\\cdot 2x-5");
    await expect(litLayer(page, "sigil")).toHaveCount(1);
    await solve(page, /ingranaggi gemelli/, "6x(x+1)+3x^{2}-2");
    await expect(litLayer(page, "gear")).toHaveCount(1);
    await solve(page, /fontana del tempo/, "\\frac{3+6x}{2\\sqrt{x}}");
    await expect(litLayer(page, "fountain")).toHaveCount(1);

    await expect(page.locator(".room-stage")).toHaveClass(/is-complete/);
    await expect(page.locator("#completion-dialog")).toBeVisible({ timeout: 8_000 });
    await expect(page.locator("#final-score")).toHaveText("400");
    await page.getByRole("button", { name: /Ammira la corte/ }).click();
    await expect(page.locator(".device").first()).not.toBeVisible();
  });

  test("ripristina la corte dopo un reload e la spegne con il reset @smoke", async ({ page }) => {
    await enterCourt(page);
    await solve(page, /sigillo solare/, "6x-5");

    await page.reload();
    await expect(litLayer(page, "sigil")).toHaveCount(1);
    await expect(page.locator("#hud-score")).toHaveText("100");

    await page.getByRole("button", { name: "Ricomincia la stanza" }).first().click();
    await page.getByRole("button", { name: /Sì, ricomincia/ }).click();
    await expect(page.locator(".layer.is-on")).toHaveCount(0);
    await expect(page.locator("#hud-score")).toHaveText("0");
  });

  test("i meccanismi restano visibili tra HUD e pulsanti", async ({ page }) => {
    await enterCourt(page);
    await expect(page.locator(".layer-mechanism")).toHaveCount(4);

    const layout = await page.evaluate(() => {
      const row = document.getElementById("device-row")!.getBoundingClientRect();
      const buttons = [...document.querySelectorAll(".device, .round-button")].map((button) =>
        button.getBoundingClientRect(),
      );
      const hidden = [...document.querySelectorAll<SVGSVGElement>(".layer-mechanism")]
        .filter((layer) => {
          const art = layer.querySelector(".place")!.getBoundingClientRect();
          // La porta sta sul fondo: può arrivare dietro i pulsanti.
          const bottom = layer.dataset.kind === "gate" ? innerHeight : row.top + 12;
          return art.left < -1 || art.right > innerWidth + 1 || art.top < -1 || art.bottom > bottom;
        })
        .map((layer) => layer.dataset.kind);
      return {
        hidden,
        smallTargets: buttons.filter((box) => box.width < 44 || box.height < 44).length,
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });

    expect(layout.hidden).toEqual([]);
    expect(layout.smallTargets).toBe(0);
    expect(layout.overflow).toBeLessThanOrEqual(1);
    await page.screenshot({ path: `artifacts/demo3-${test.info().project.name}.png` });
  });
});
