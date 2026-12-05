import { expect, test, type Page } from "@playwright/test";

// Il gioco gira con il backend (`npm run dev`): le risposte passano dalla
// verifica SymPy vera, non da quella di prova.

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

test.describe("corte delle meridiane", () => {
  test("errore, sintassi e indizio non accendono il meccanismo", async ({ page }) => {
    await enterCourt(page);
    await openPuzzle(page, /sigillo solare/);

    await answer(page, "2x+");
    await expect(page.locator("#verification-feedback")).toHaveClass(/syntax_error/);

    await answer(page, "2x");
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

    const gate = page.locator("#device-row").getByRole("button", { name: /porta delle meridiane/ });
    await expect(gate).toBeDisabled();

    // Ordine libero fra i primi tre e forme equivalenti non semplificate.
    await solve(page, /sigillo solare/, "2(x+1)");
    await expect(litLayer(page, "sigil")).toHaveCount(1);
    await expect(page.locator(".star.is-lit")).toHaveCount(1);
    await solve(page, /passo dell'ombra/, "4");
    await expect(litLayer(page, "step")).toHaveCount(1);
    await expect(gate).toBeDisabled();
    await solve(page, /Lo gnomone/, "x+x");
    await expect(litLayer(page, "gnomon")).toHaveCount(1);
    await expect(page.locator("#toast")).toContainText("ora si può aprire");
    await expect(gate).toBeEnabled();
    await expect(page.locator(".room-stage")).not.toHaveClass(/is-complete/);

    // L'uscita chiude la stanza.
    await solve(page, /porta delle meridiane/, "3\\cdot 2x-5");
    await expect(litLayer(page, "gate")).toHaveCount(1);

    await expect(page.locator(".room-stage")).toHaveClass(/is-complete/);
    await expect(page.locator("#completion-dialog")).toBeVisible({ timeout: 8_000 });
    await expect(page.locator("#final-score")).toHaveText("400");
    await page.getByRole("button", { name: /Ammira la corte/ }).click();
    await expect(page.locator(".device").first()).not.toBeVisible();
  });

  test("ripristina la corte dopo un reload e la spegne con il reset @smoke", async ({ page }) => {
    await enterCourt(page);
    await solve(page, /sigillo solare/, "2x+2");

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

test.describe("torre degli ingranaggi", () => {
  async function enterTower(page: Page): Promise<void> {
    await page.goto("/?stanza=torre");
    await page.getByRole("button", { name: /Entra nella torre/ }).click();
    await expect(page.locator("#welcome-dialog")).not.toBeVisible();
  }

  test("i quattro prodotti rimettono in moto la torre @smoke", async ({ page }) => {
    await enterTower(page);
    const great = page.locator("#device-row").getByRole("button", { name: /grande meccanismo/ });
    await expect(great).toBeDisabled();

    await solve(page, /prima coppia/, "2x(x^{3}-1)+3x^{2}(x^{2}+3)");
    await expect(litLayer(page, "pair")).toHaveCount(1);
    await solve(page, /ruota eccentrica/, "10x^{4}+21x^{2}-4");
    await expect(litLayer(page, "eccentric")).toHaveCount(1);
    await solve(page, /ruota e la radice/, "2x\\sqrt{x}+\\frac{x^{2}+1}{2\\sqrt{x}}");
    await expect(litLayer(page, "root")).toHaveCount(1);
    await expect(great).toBeEnabled();
    await solve(page, /grande meccanismo/, "30x^{4}-16x^{3}+51x^{2}-20x+5");
    await expect(litLayer(page, "great")).toHaveCount(1);

    await expect(page.locator(".room-stage")).toHaveClass(/is-complete/);
    await expect(page.locator("#completion-dialog")).toBeVisible({ timeout: 8_000 });
    await expect(page.locator("#final-score")).toHaveText("400");
    await expect(page.locator("#next-room")).toContainText("Scendi nella sala del tesoro");
  });

  test("ha progressi separati dalla corte", async ({ page }) => {
    await enterTower(page);
    await solve(page, /prima coppia/, "2x(x^{3}-1)+3x^{2}(x^{2}+3)");

    await page.goto("/");
    await expect(page.locator("#hud-score")).toHaveText("0");
    await page.goto("/?stanza=torre");
    await expect(page.locator("#hud-score")).toHaveText("100");
  });

  test("meccanismi visibili e immagini caricate", async ({ page }) => {
    const failed: string[] = [];
    page.on("response", (response) => {
      if (response.status() >= 400) failed.push(response.url());
    });
    await enterTower(page);
    await expect(page.locator(".layer-mechanism")).toHaveCount(4);

    const hidden = await page.evaluate(() => {
      const row = document.getElementById("device-row")!.getBoundingClientRect();
      return [...document.querySelectorAll<SVGSVGElement>(".layer-mechanism")]
        .filter((layer) => {
          // Le catene partono dal soffitto: contano le ruote e le casse.
          const parts = [...layer.querySelectorAll(".wheel, .door-panel")];
          return parts.some((part) => {
            const box = part.getBoundingClientRect();
            return (
              box.left < -1 ||
              box.right > innerWidth + 1 ||
              box.top < -1 ||
              box.bottom > row.top + 12
            );
          });
        })
        .map((layer) => layer.dataset.kind);
    });

    expect(hidden).toEqual([]);
    expect(failed).toEqual([]);
    await page.screenshot({ path: `artifacts/demo3-torre-${test.info().project.name}.png` });
  });

  test("il tastierino scrive la risposta e si può sostituire con la tastiera di sistema", async ({
    page,
  }) => {
    await enterTower(page);
    await openPuzzle(page, /prima coppia/);
    await page.locator('.keyboard-switch [data-mode="matematica"]').click();
    const pad = page.locator("#math-pad");
    await expect(pad).toBeVisible();
    for (const name of ["2", "x", "Esponente", "3"]) {
      await pad.getByRole("button", { name, exact: true }).click();
    }
    await expect
      .poll(() =>
        page
          .locator("#answer-field")
          .evaluate((field) =>
            (field as HTMLElement & { getValue(format: string): string }).getValue("ascii-math"),
          ),
      )
      .toBe("2x^3");

    const layout = await page.evaluate(() => {
      const keys = [...document.querySelectorAll<HTMLElement>("#math-pad .pad-key")];
      const key = getComputedStyle(keys[0]);
      return {
        keyBorder: `${key.borderTopWidth} ${key.borderTopColor}`,
        smallKeys: keys.filter((element) => {
          const box = element.getBoundingClientRect();
          return box.width < 44 || box.height < 44;
        }).length,
        overflowX: document.documentElement.scrollWidth - innerWidth,
      };
    });
    expect(layout.keyBorder).toBe("3px rgb(58, 36, 24)");
    expect(layout.smallKeys).toBe(0);
    expect(layout.overflowX).toBeLessThanOrEqual(1);
    await expect(page.getByRole("button", { name: /Verifica e attiva/ })).toBeInViewport();

    // Tastiera di sistema: il tastierino sparisce, restano le scorciatoie.
    await page.locator('.keyboard-switch [data-mode="dispositivo"]').click();
    await expect(pad).toBeHidden();
    await expect(page.locator("#accelerators .pad-key")).toHaveCount(4);
    const inputMode = await page
      .locator("#answer-field")
      .evaluate((field) =>
        field.shadowRoot?.querySelector('[part="keyboard-sink"]')?.getAttribute("inputmode"),
      );
    expect(inputMode).toBe("text");

    // La scelta resta dopo il reload.
    await page.reload();
    await openPuzzle(page, /prima coppia/);
    await expect(page.locator("#accelerators")).toBeVisible();
    await expect(pad).toBeHidden();
  });

  test("usa la verifica SymPy del backend", async ({ page }) => {
    await enterTower(page);
    await expect(page.locator("html")).toHaveAttribute("data-verify", "sympy");
    // Feedback specifico del backend sull'errore (fg)′ = f′g′.
    await openPuzzle(page, /prima coppia/);
    await answer(page, "2x\\cdot 3x^{2}");
    await expect(page.locator("#verification-feedback")).toContainText(
      "Hai moltiplicato le derivate dei due fattori",
    );
  });
});

test.describe("campagna", () => {
  test("dalla corte completata si scende alle fontane, poi si riparte da lì", async ({ page }) => {
    await enterCourt(page);
    await solve(page, /Lo gnomone/, "2x");
    await solve(page, /passo dell'ombra/, "4");
    await solve(page, /sigillo solare/, "2x+2");
    await solve(page, /porta delle meridiane/, "6x-5");

    await page.getByRole("button", { name: /Scendi nel cortile delle fontane/ }).click();
    await expect(page).toHaveURL(/stanza=fontane/);
    await expect(page.locator("#room-title")).toHaveText("Il cortile delle fontane");
    await expect(page.locator("#welcome-eyebrow")).toHaveText("Capitolo 1 · Mattina");

    // Senza indirizzo il gioco riprende dal primo capitolo non completato.
    await page.goto("/");
    await expect(page.locator("#room-title")).toHaveText("Il cortile delle fontane");
  });

  test("chi ammira la stanza completata trova in basso il passaggio alla successiva", async ({
    page,
  }) => {
    await enterCourt(page);
    await solve(page, /Lo gnomone/, "2x");
    await solve(page, /passo dell'ombra/, "4");
    await solve(page, /sigillo solare/, "2x+2");
    await solve(page, /porta delle meridiane/, "6x-5");

    await page.getByRole("button", { name: /Ammira la corte/ }).click();
    await expect(page.locator("#completion-dialog")).not.toBeVisible();
    const next = page.locator("#room-next-button");
    await expect(next).toBeVisible();
    await expect(next).toContainText("Scendi nel cortile delle fontane");
    await next.click();
    await expect(page).toHaveURL(/stanza=fontane/);
  });

  test("il cortile delle fontane accende il pozzo delle radici", async ({ page }) => {
    await page.goto("/?stanza=fontane");
    await page.getByRole("button", { name: /Entra nel cortile/ }).click();
    await expect(page.locator(".layer-mechanism")).toHaveCount(4);
    await expect(page.locator("#device-row .device")).toHaveCount(4);

    await solve(page, /pozzo delle radici/, "\\frac{3}{2\\sqrt{x}}+3\\sqrt{x}");
    await expect(litLayer(page, "well")).toHaveCount(1);
  });

  test("la mappa mostra gli otto capitoli e chiude quelli non ancora raggiunti", async ({
    page,
  }) => {
    await enterCourt(page);
    await page.getByRole("button", { name: "Mappa del palazzo" }).click();
    const map = page.locator("#map-dialog");
    await expect(map).toBeVisible();
    await expect(map.locator(".map-item")).toHaveCount(8);
    await expect(map.locator('[aria-current="page"]')).toContainText("La Corte delle Meridiane");
    await expect(map.locator("a")).toHaveCount(0);
    await expect(map.locator(".map-item").nth(1)).toContainText("chiuso");
  });
});

test.describe("suoni", () => {
  test("il pulsante ♪ spegne tutto e il taccuino sceglie musica ed effetti", async ({ page }) => {
    await enterCourt(page);
    const button = page.locator("#audio-button");
    await expect(button).toHaveAttribute("aria-pressed", "true");

    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await page.reload();
    await expect(page.locator("#audio-button")).toHaveAttribute("aria-pressed", "false");

    await page.getByRole("button", { name: "Consulta le regole" }).click();
    const music = page.getByRole("checkbox", { name: "Musica" });
    const ambient = page.getByRole("checkbox", { name: "Ambiente" });
    const sfx = page.getByRole("checkbox", { name: "Effetti sonori" });
    await expect(music).not.toBeChecked();
    await expect(ambient).not.toBeChecked();
    await expect(sfx).not.toBeChecked();

    await sfx.check();
    await expect(sfx).toBeChecked();
    await expect(music).not.toBeChecked();
    await expect(ambient).not.toBeChecked();
    await expect(page.locator("#audio-button")).toHaveAttribute("aria-pressed", "true");
    const stored = await page.evaluate(() => ({ ...localStorage }));
    expect(stored["palazzo-derivate:audio:effetti"]).toBe("on");
    expect(stored["palazzo-derivate:audio:musica"]).toBe("off");
    expect(stored["palazzo-derivate:audio:ambiente"]).toBe("off");
  });
});
