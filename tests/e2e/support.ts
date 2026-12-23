/** Gesti comuni ai test end-to-end. */
import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Prima di aprire il gioco: prologo e lezione della tangente si aprono da soli
 * la prima volta e i dialoghi coprono la sala. Si danno per visti o si saltano,
 * tranne nei test che li provano.
 */
export async function prepareGame(
  page: Page,
  { prologue = false, tangent = false, dialogues = false } = {},
): Promise<void> {
  await page.addInitScript(
    ([skipPrologue, skipTangent]) => {
      if (skipPrologue) localStorage.setItem("palazzo-derivate:prologo-visto", "1");
      if (skipTangent) localStorage.setItem("palazzo-derivate:tangente-vista", "1");
    },
    [!prologue, !tangent],
  );
  if (dialogues) return;
  // `noWaitAfter`: chiuso un dialogo se ne può aprire subito un altro, e allora
  // il gestore riparte invece di aspettare che non ce ne siano più.
  await page.addLocatorHandler(
    page.locator("dialog.dialogue-scene"),
    async (dialogue) => {
      await dialogue.getByRole("button", { name: /^(Salta|Skip)$/ }).click();
    },
    { noWaitAfter: true },
  );
}

/** Su schermi stretti i comandi secondari stanno nel menu a hamburger: lo apre. */
export async function openHudMenu(page: Page): Promise<void> {
  const menu = page.locator("#menu-button");
  if (await menu.isVisible()) await menu.click();
}

export async function enterCourt(page: Page): Promise<void> {
  await page.goto("/");
  await page.getByRole("button", { name: /Entra nella corte/ }).click();
  await expect(page.locator("#welcome-dialog")).not.toBeVisible();
}

export async function openPuzzle(page: Page, name: RegExp): Promise<void> {
  await page.locator("#device-row").getByRole("button", { name }).click();
  await expect(page.locator("#puzzle-dialog")).toBeVisible();
}

export async function answer(page: Page, latex: string): Promise<void> {
  await page.locator("#answer-field").evaluate((field, value) => {
    (field as HTMLElement & { setValue(value: string): void }).setValue(value);
  }, latex);
  await page.getByRole("button", { name: /Verifica e attiva/ }).click();
}

export async function solve(page: Page, name: RegExp, latex: string): Promise<void> {
  await openPuzzle(page, name);
  await answer(page, latex);
  await expect(page.locator("#verification-feedback")).toContainText("Ben fatto");
  await expect(page.locator("#puzzle-dialog")).not.toBeVisible({ timeout: 5_000 });
}

export const litLayer = (page: Page, kind: string): Locator =>
  page.locator(`.layer.is-on[data-kind="${kind}"]`);
