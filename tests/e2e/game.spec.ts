import { expect, test, type Page } from "@playwright/test";
import campaign from "../../content/campaign.json" with { type: "json" };
import { DEMO_ENDS_AFTER_DUEL } from "../../game/config/demo";
import {
  answer,
  enterCourt,
  litLayer,
  openHudMenu,
  openPuzzle,
  prepareGame,
  saveSolved,
  solve,
} from "./support";

// Il gioco gira con il backend (`npm run dev`): le risposte passano dalla
// verifica SymPy vera, non da quella di prova.

test.beforeEach(({ page }, { title }) =>
  prepareGame(page, {
    prologue: title.includes("prologo"),
    tangent: title.includes("tangente"),
    dialogues: title.includes("dialog"),
  }),
);

/**
 * Dalla fine di un capitolo: il dialogo della sala completata lo salta il
 * gestore di `beforeEach`; il riepilogo si apre prima e la tavola di Sherazade
 * dopo. Qui si apre la tavola con «Prosegui» e poi la si chiude, il che porta
 * al capitolo successivo.
 */
async function openPassage(page: Page): Promise<void> {
  const completion = page.locator("#completion-dialog");
  await expect(completion).toBeVisible({ timeout: 8_000 });
  await completion.getByRole("button", { name: "Prosegui" }).click();
  await expect(completion).not.toBeVisible();
}

/** Chiude la tavola di Sherazade che conclude il capitolo. */
async function closePassage(page: Page): Promise<void> {
  const book = page.locator("dialog.book");
  await expect(book).toBeVisible({ timeout: 8_000 });
  await book.getByRole("button", { name: /Prosegui|Chiudi il libro/ }).click();
  await expect(book).toHaveCount(0);
}

test("ogni funzione della campagna sta intera nella riga, anche a 390 px", async ({ page }) => {
  const functions = campaign.rooms.flatMap((room) =>
    room.mechanisms.map(({ id, functionLatex }) => ({ id, functionLatex })),
  );
  await enterCourt(page);
  await openPuzzle(page, /sigillo solare/);
  await page.setViewportSize({ width: 390, height: 844 });
  const cut = await page.evaluate(async (list) => {
    const field = document.querySelector<HTMLElement & { setValue(value: string): void }>(
      "#function-field",
    )!;
    const row = field.parentElement!;
    const ids: string[] = [];
    for (const { id, functionLatex } of list) {
      field.setValue(functionLatex);
      // MathLive disegna al fotogramma dopo, poi si adatta la dimensione: almeno
      // due fotogrammi, e qualcuno in più se il browser è in ritardo.
      for (let i = 0; i < 2; i += 1) await new Promise(requestAnimationFrame);
      for (let i = 0; i < 20 && row.scrollWidth > row.clientWidth; i += 1) {
        await new Promise(requestAnimationFrame);
      }
      if (row.scrollWidth > row.clientWidth) {
        ids.push(`${id}: ${row.scrollWidth} > ${row.clientWidth} (${row.style.cssText})`);
      }
    }
    return ids;
  }, functions);
  expect(cut, "funzioni tagliate a 390 px").toEqual([]);
});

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
    // Il riepilogo arriva prima della tavola e chiude con «Prosegui».
    const completion = page.locator("#completion-dialog");
    await expect(completion).toBeVisible({ timeout: 8_000 });
    await expect(page.locator("#final-score")).toHaveText("400");
    await openPassage(page);
    await closePassage(page);
    await expect(page).toHaveURL(/stanza=fontane/);
  });

  test("ripristina la corte dopo un reload e la spegne con il reset @smoke", async ({ page }) => {
    await enterCourt(page);
    await solve(page, /sigillo solare/, "2x+2");

    await page.reload();
    await expect(litLayer(page, "sigil")).toHaveCount(1);
    await expect(page.locator("#hud-score")).toHaveText("100");

    await openHudMenu(page);
    await page.getByRole("button", { name: "Ricomincia la stanza" }).first().click();
    await page.getByRole("button", { name: /Sì, ricomincia/ }).click();
    await expect(page.locator(".layer.is-on")).toHaveCount(0);
    await expect(page.locator("#hud-score")).toHaveText("0");
  });

  test("il reset totale cancella la memoria locale e riparte dall'inizio", async ({ page }) => {
    await enterCourt(page);
    await solve(page, /sigillo solare/, "2x+2");
    await page.reload();
    await expect(litLayer(page, "sigil")).toHaveCount(1);

    await openHudMenu(page);
    await page.getByRole("button", { name: "Ricomincia dall'inizio" }).click();
    await expect(page.locator("#confirm-dialog")).toContainText("Cancellare tutto il progresso?");
    await page.getByRole("button", { name: /Sì, cancella tutto/ }).click();

    await expect(litLayer(page, "sigil")).toHaveCount(0);
    await expect(page.locator("#hud-score")).toHaveText("0");
    await expect
      .poll(() =>
        page.evaluate(() =>
          Object.keys(localStorage).filter(
            (key) =>
              key.startsWith("palazzo-derivate:") &&
              key !== "palazzo-derivate:prologo-visto" &&
              key !== "palazzo-derivate:tangente-vista",
          ),
        ),
      )
      .toEqual([]);
  });

  test("i meccanismi restano visibili tra HUD e pulsanti", async ({ page }) => {
    await enterCourt(page);
    await expect(page.locator(".layer-mechanism")).toHaveCount(4);

    const layout = await page.evaluate(() => {
      const row = document.getElementById("device-row")!.getBoundingClientRect();
      // Solo i pulsanti mostrati.
      const buttons = [...document.querySelectorAll(".device, .round-button")]
        .filter((button) => button.getClientRects().length > 0)
        .map((button) => button.getBoundingClientRect());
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
    await page.screenshot({ path: `.cache/screenshots/corte-${test.info().project.name}.png` });
  });
});

test.describe("sala degli ingranaggi", () => {
  async function enterTower(page: Page): Promise<void> {
    await page.goto("/?stanza=torre");
    await page.getByRole("button", { name: /Entra nella sala/ }).click();
    await expect(page.locator("#welcome-dialog")).not.toBeVisible();
  }

  test("seno, coseno e tangente rimettono in moto la torre @smoke", async ({ page }) => {
    // Qui il dialogo finale si legge: niente salto automatico.
    await page.removeLocatorHandler(page.locator("dialog.dialogue-scene"));
    await enterTower(page);
    const great = page.locator("#device-row").getByRole("button", { name: /grande meccanismo/ });
    await expect(great).toBeDisabled();

    await solve(page, /prima coppia/, "\\sin(x)+x\\cos(x)");
    await expect(litLayer(page, "pair")).toHaveCount(1);
    await solve(page, /ruota eccentrica/, "3x^{2}-\\frac{4}{\\cos^{2}(x)}");
    await expect(litLayer(page, "eccentric")).toHaveCount(1);
    await solve(page, /ruota e la leva/, "3\\cos(x)-2\\sin(x)");
    await expect(litLayer(page, "root")).toHaveCount(1);
    await expect(great).toBeEnabled();
    await solve(page, /grande meccanismo/, "\\frac{1}{1+\\cos(x)}");
    await expect(litLayer(page, "great")).toHaveCount(1);

    await expect(page.locator(".room-stage")).toHaveClass(/is-complete/);
    // Prima parla la Voce, poi il riepilogo, e solo alla fine Sherazade chiude
    // il capitolo con una tavola.
    const dialogue = page.locator("dialog.dialogue-scene");
    await expect(dialogue).toBeVisible({ timeout: 8_000 });
    await expect(dialogue.locator(".dialogue-text")).toHaveText("Nessuna ruota gira da sola.");
    await dialogue.getByRole("button", { name: /Avanti/ }).click();
    const completion = page.locator("#completion-dialog");
    await expect(completion).toBeVisible({ timeout: 8_000 });
    await expect(page.locator("#final-score")).toHaveText("400");
    await expect(completion.getByRole("button", { name: "Prosegui" })).toBeVisible();
    await completion.getByRole("button", { name: "Prosegui" }).click();
    const book = page.locator("dialog.book");
    await expect(book).toBeVisible({ timeout: 8_000 });
    await expect(book.locator(".book-text")).toContainText("Galleria degli Specchi");
    await expect(book.getByRole("button", { name: "Prosegui" })).toBeVisible();
  });

  test("ha progressi separati dalla corte", async ({ page }) => {
    await enterTower(page);
    await solve(page, /prima coppia/, "\\sin(x)+x\\cos(x)");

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
    await page.screenshot({
      path: `.cache/screenshots/ingranaggi-${test.info().project.name}.png`,
    });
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
      const key = getComputedStyle(keys[0]!);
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
    // Il prodotto ora sta nel bazar: lì il backend riconosce l'errore (fg)′ = f′g′.
    await page.goto("/?stanza=bazar");
    await page.getByRole("button", { name: /Entra nel bazar/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-verify", "sympy");
    await openPuzzle(page, /calderone che fermenta/);
    await answer(page, "2x\\cdot 3x^{2}");
    await expect(page.locator("#verification-feedback")).toContainText(
      "Hai moltiplicato le derivate dei due fattori",
    );
  });
});

test.describe("galleria degli specchi", () => {
  test("lo specchio infranto accetta la radice quarta scritta col tastierino", async ({ page }) => {
    await page.goto("/?stanza=specchi");
    await page.getByRole("button", { name: /Entra fra gli specchi/ }).click();
    await expect(page.locator("#welcome-dialog")).not.toBeVisible();
    await openPuzzle(page, /specchio infranto/);
    await page.locator('.keyboard-switch [data-mode="matematica"]').click();
    const pad = page.locator("#math-pad");
    for (const name of ["Radice", "4", "Sposta a destra", "x"]) {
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
      .toBe("root(4)(x)");
    await answer(page, "\\frac{1}{x}+\\frac{5}{4}\\sqrt[4]{x}");
    await expect(page.locator("#verification-feedback")).toContainText("Ben fatto");
    await expect(page.locator(`.layer.is-on[data-kind="shattered"]`)).toHaveCount(1);
  });
});

test.describe("campagna", () => {
  test("dalla corte completata si scende alle fontane, poi si riparte da lì", async ({ page }) => {
    await enterCourt(page);
    await solve(page, /Lo gnomone/, "2x");
    await solve(page, /passo dell'ombra/, "4");
    await solve(page, /sigillo solare/, "2x+2");
    await solve(page, /porta delle meridiane/, "6x-5");

    // Il riepilogo precede la tavola: si prosegue prima al riepilogo, poi si
    // chiude la tavola e si scende alle fontane.
    await openPassage(page);
    await closePassage(page);
    await expect(page).toHaveURL(/stanza=fontane/);
    await expect(page.locator("#room-title")).toHaveText("Il Cortile delle Fontane");
    await expect(page.locator("#welcome-eyebrow")).toHaveText("Capitolo II · Mattina");

    // Senza indirizzo il gioco riprende dal primo capitolo non completato.
    await page.goto("/");
    await expect(page.locator("#room-title")).toHaveText("Il Cortile delle Fontane");
  });

  test("il riepilogo mostra l'iscrizione del Visir prima della tavola", async ({ page }) => {
    await enterCourt(page);
    await solve(page, /Lo gnomone/, "2x");
    await solve(page, /passo dell'ombra/, "4");
    await solve(page, /sigillo solare/, "2x+2");
    await solve(page, /porta delle meridiane/, "6x-5");

    // Il riepilogo arriva prima della tavola e mostra l'iscrizione: nella corte
    // il Visir scrive il vero, quindi niente barrato né correzione.
    const completion = page.locator("#completion-dialog");
    await expect(completion).toBeVisible({ timeout: 8_000 });
    const completionPage = page.locator("#completion-page");
    await expect(completionPage.locator(".notebook-wrong")).toContainText("(5)′ = 0");
    await expect(completionPage.locator("s")).toHaveCount(0);
    await expect(completionPage.locator(".notebook-fix")).toBeHidden();
    await openPassage(page);
    await closePassage(page);
    await expect(page).toHaveURL(/stanza=fontane/);
  });

  test("il passaggio in fondo alla stanza compare solo dopo «Ammira»", async ({ page }) => {
    await enterCourt(page);
    await solve(page, /Lo gnomone/, "2x");
    await solve(page, /passo dell'ombra/, "4");
    await solve(page, /sigillo solare/, "2x+2");
    await solve(page, /porta delle meridiane/, "6x-5");

    const completion = page.locator("#completion-dialog");
    await expect(completion).toBeVisible({ timeout: 8_000 });
    // Mentre il riepilogo è aperto il passaggio non si vede dietro la modale.
    const next = page.locator("#room-next-button");
    await expect(next).not.toBeVisible();

    await completion.getByRole("button", { name: /Ammira la corte/ }).click();
    await expect(completion).not.toBeVisible();
    await expect(next).toBeVisible();
    await expect(next).toContainText("Scendi nel Cortile delle Fontane");
    // La CTA non salta il racconto: apre la tavola, poi si passa al capitolo.
    await next.click();
    await closePassage(page);
    await expect(page).toHaveURL(/stanza=fontane/);
  });

  test("il passaggio resta anche se il riepilogo si chiude con Esc", async ({ page }) => {
    await saveSolved(page, "corte", ({ exit }) => !exit);
    await page.goto("/?stanza=corte");
    await page.getByRole("button", { name: /Entra nella corte/ }).click();
    await solve(page, /porta delle meridiane/, "6x-5");

    const completion = page.locator("#completion-dialog");
    await expect(completion).toBeVisible({ timeout: 8_000 });
    await page.keyboard.press("Escape");
    await expect(completion).not.toBeVisible();
    await expect(page.locator("#room-next-button")).toBeVisible();
  });

  test("ricominciando la stanza dal riepilogo il passaggio sparisce", async ({ page }) => {
    await saveSolved(page, "corte", ({ exit }) => !exit);
    await page.goto("/?stanza=corte");
    await page.getByRole("button", { name: /Entra nella corte/ }).click();
    await solve(page, /porta delle meridiane/, "6x-5");

    await expect(page.locator("#completion-dialog")).toBeVisible({ timeout: 8_000 });
    await page.locator("#replay-button").click();
    await page.getByRole("button", { name: /Entra nella corte/ }).click();
    await expect(page.locator("#device-row .device").first()).toBeVisible();
    await expect(page.locator("#room-next-button")).not.toBeVisible();
  });

  for (const { slug, name } of campaign.rooms) {
    test(`tornando in una sala completata si può proseguire: ${name}`, async ({ page }) => {
      await saveSolved(page, slug, () => true);
      await page.goto(`/?stanza=${slug}`);
      await page.locator("#enter-button").click();
      // La prova di `click` controlla anche che nulla copra il pulsante.
      await page.locator("#room-next-button").click();
      await expect(page.locator("dialog.book")).toBeVisible();
    });
  }

  test("dalla galleria degli specchi il passaggio porta al duello", async ({ page }) => {
    await saveSolved(page, "specchi", () => true);
    await page.goto("/?stanza=specchi");
    await page.locator("#enter-button").click();
    const next = page.locator("#room-next-button");
    await expect(next).toContainText("Prosegui");
    await next.click();
    // Nella loggia si apre subito un altro libro, quello della sfida.
    await page.locator("dialog.book").getByRole("button", { name: "Prosegui" }).click();
    await expect(page).toHaveURL(/stanza=loggia/);
  });

  test("il cortile delle fontane accende il pozzo delle radici", async ({ page }) => {
    await page.goto("/?stanza=fontane");
    await page.getByRole("button", { name: /Entra nel cortile/ }).click();
    await expect(page.locator(".layer-mechanism")).toHaveCount(4);
    await expect(page.locator("#device-row .device")).toHaveCount(4);

    await solve(page, /pozzo delle radici/, "\\frac{3}{2\\sqrt{x}}+3\\sqrt{x}");
    await expect(litLayer(page, "well")).toHaveCount(1);
  });

  test("nel cortile delle fontane l'iscrizione del Visir finisce nel taccuino", async ({
    page,
  }) => {
    await page.goto("/?stanza=fontane");
    await expect(page.locator("#room-title")).toHaveText("Il Cortile delle Fontane");
    // Il ladro parla nel benvenuto; l'iscrizione è un oggetto nella scena.
    await expect(page.locator("#welcome-lines")).toContainText("Il ladro");
    await expect(page.locator("#welcome-lines")).toContainText("Quasi quasi faccio un tuffo");
    await page.getByRole("button", { name: /Entra nel cortile/ }).click();
    const sheet = page.getByRole("button", { name: "Un'iscrizione con il sigillo del Visir" });
    await expect(sheet).not.toHaveClass(/is-found/);
    await sheet.click();
    const dialog = page.locator("#page-dialog");
    await expect(dialog).toContainText("moltiplica il coefficiente");
    await expect(dialog).toContainText("il sigillo del Visir");
    // Qui il Visir scrive il vero: nessuna correzione.
    await expect(dialog.locator(".notebook-fix")).toBeHidden();
    await dialog.getByRole("button", { name: "Chiudi la pagina" }).click();
    await expect(sheet).toHaveClass(/is-found/);
    // Resta nel taccuino.
    await page.getByRole("button", { name: "Consulta le regole" }).click();
    await expect(page.locator("#collection-list li")).toHaveCount(1);
    await expect(page.locator("#collection-count")).toContainText(
      `1 iscrizione su ${DEMO_ENDS_AFTER_DUEL ? 6 : 8}`,
    );
  });

  test("l'hammam è illustrato e il tesoro resta segreto", async ({ page }) => {
    await page.goto("/?stanza=hammam");
    await expect(page.locator("#welcome-eyebrow")).toHaveText("Capitolo VII · Notte");
    await page.getByRole("button", { name: /Entra nell'hammam/ }).click();
    await expect(page.locator("#device-row .device")).toHaveCount(4);
    await expect(page.locator('.layer[data-kind="hotdoor"]')).toHaveCount(1);

    await page.goto("/?stanza=tesoro");
    await expect(page.locator("#welcome-eyebrow")).toContainText("Stanza bonus");
  });

  test("la mappa mostra i capitoli e chiude quelli non ancora raggiunti", async ({ page }) => {
    await enterCourt(page);
    await page.getByRole("button", { name: "Mappa del palazzo" }).click();
    const map = page.locator("#map-dialog");
    await expect(map).toBeVisible();
    // Nella demo i capitoli finiscono con la Galleria degli Specchi, dove c'è il duello.
    await expect(map.locator(".map-item")).toHaveCount(DEMO_ENDS_AFTER_DUEL ? 6 : 9);
    await expect(map.locator('[aria-current="page"]')).toContainText("La Corte delle Meridiane");
    await expect(map.locator("a")).toHaveCount(0);
    await expect(map.locator(".map-item").nth(1)).toContainText("chiuso");
  });

  /** Scrive l'esito del duello come se fosse stato giocato. */
  const duelOutcome = async (page: Page, outcome: "vinto" | "perso"): Promise<void> => {
    await page.addInitScript((migliore) => {
      localStorage.setItem(
        "palazzo-derivate:gioco-duello:c5",
        JSON.stringify({ migliore, tentativi: 1, ultimo: new Date().toISOString() }),
      );
    }, outcome);
  };

  /** Nella loggia salta il duello: l'esito migliore già scritto non cambia. */
  const leaveDuel = async (page: Page): Promise<void> => {
    // Prima la tavola di Sherazade che presenta la sfida.
    await page.getByRole("button", { name: "Salta", exact: true }).click();
    await page.getByRole("button", { name: "Salta il duello" }).click();
    await page.getByRole("button", { name: "Sì, salta" }).click();
    // Poi la chiusa del duello, anche questa nel libro.
    await page.getByRole("button", { name: "Salta", exact: true }).click();
  };

  /** L'ultima tavola della demo, che offre di ricominciare. */
  const expectDemoEnd = async (page: Page): Promise<void> => {
    await expect(page.locator("body")).toContainText(
      "La storia proseguirà alla prossima derivata.",
    );
    await expect(page.getByRole("button", { name: "Ricomincia dalla prima pagina" })).toBeVisible();
  };

  test("col sigillo vinto la loggia apre il tesoro, ma nella demo il libro si chiude", async ({
    page,
  }) => {
    await duelOutcome(page, "vinto");
    await page.goto("/?stanza=loggia");
    await leaveDuel(page);
    if (DEMO_ENDS_AFTER_DUEL) {
      await expectDemoEnd(page);
      await expect(page).toHaveURL(/stanza=loggia/);
    } else {
      await expect(page).toHaveURL(/stanza=tesoro/);
      await expect(page.locator("#welcome-eyebrow")).toContainText("Stanza bonus");
    }
  });

  test("a mani vuote la loggia prosegue oltre il tesoro", async ({ page }) => {
    await duelOutcome(page, "perso");
    await page.goto("/?stanza=loggia");
    await leaveDuel(page);
    if (DEMO_ENDS_AFTER_DUEL) await expectDemoEnd(page);
    else await expect(page).toHaveURL(/stanza=hammam/);
  });
});

test.describe("dialoghi", () => {
  test("dopo il primo meccanismo il dialogo parla sopra la sala e si salta", async ({ page }) => {
    await enterCourt(page);
    await solve(page, /passo dell'ombra/, "4");
    const dialogue = page.locator("dialog.dialogue-scene");
    await expect(dialogue).toBeVisible({ timeout: 5_000 });
    await expect(dialogue.locator(".dialogue-who")).toHaveText("Il ladro");
    await expect(dialogue.locator(".dialogue-text")).toHaveText(
      "Ha funzionato! E senza grimaldello!",
    );
    await dialogue.getByRole("button", { name: /Avanti/ }).click();
    await expect(dialogue.locator(".dialogue-who")).toHaveText("Il Custode");
    await dialogue.getByRole("button", { name: "Salta" }).click();
    await expect(dialogue).toHaveCount(0);
    await expect(litLayer(page, "step")).toHaveCount(1);
  });
});

test.describe("cornice", () => {
  test("il prologo si apre da solo alla prima visita della corte, poi dal taccuino", async ({
    page,
  }) => {
    await page.goto("/");
    const book = page.locator("dialog.book");
    await expect(book).toBeVisible();
    await page.getByRole("button", { name: /Ascolta il racconto/ }).click();
    await expect(book.locator(".book-text")).toContainText(
      "ladri astuti in cerca di tesori nascosti",
    );
    await book.getByRole("button", { name: "Salta" }).click();
    await expect(book).toHaveCount(0);
    await expect(page.locator("#welcome-dialog")).toBeVisible();

    await page.reload();
    await expect(page.locator("#welcome-dialog")).toBeVisible();
    await expect(book).toHaveCount(0);

    await page.getByRole("button", { name: /Entra nella corte/ }).click();
    await page.getByRole("button", { name: "Consulta le regole" }).click();
    await page.getByRole("button", { name: /Rivedi il racconto di Sherazade/ }).click();
    await expect(book).toBeVisible();
  });

  test("dopo il prologo il ladro fugge nel palazzo e incontra il Custode", async ({ page }) => {
    await page.goto("/");
    const book = page.locator("dialog.book:not(.arrival)");
    await page.getByRole("button", { name: /Ascolta il racconto/ }).click();
    for (let i = 0; i < 3; i += 1) await book.getByRole("button", { name: /Avanti/ }).click();
    await book.getByRole("button", { name: /Entra nel palazzo/ }).click();

    const arrival = page.locator("dialog.arrival");
    await expect(arrival).toBeVisible({ timeout: 8_000 });
    await expect(arrival.locator(".dialogue-who")).toHaveText("Il ladro");
    await expect(arrival.locator(".dialogue-text")).toHaveText(
      "Tra tutte le case, dovevo proprio scegliere la casa del capitano delle guardie?",
    );
    for (let i = 0; i < 4; i += 1) await arrival.getByRole("button", { name: /Avanti/ }).click();
    await expect(arrival.locator(".dialogue-who")).toHaveText("Il Custode");
    await expect(arrival.locator(".dialogue-text")).toHaveText("Fermati! Chi sei?");
    await arrival.getByRole("button", { name: "Salta" }).click();
    await expect(arrival).toHaveCount(0);
    await expect(page.locator("#welcome-dialog")).toBeVisible();
  });

  test("il prologo lasciato a metà si riapre da solo", async ({ page }) => {
    await page.goto("/");
    const book = page.locator("dialog.book");
    await expect(book).toBeVisible();
    await page.reload();
    await expect(book).toBeVisible();
    await page.getByRole("button", { name: /Ascolta il racconto/ }).click();
    await page.reload();
    await expect(book).toBeVisible();
  });

  test("nell'arrivo dopo il prologo «Avanti» e «Salta» non si sovrappongono", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Ascolta il racconto/ }).click();
    const tale = page.locator("dialog.book:not(.arrival)");
    for (let i = 0; i < 4; i += 1) await tale.locator(".book-next").click();
    const arrival = page.locator("dialog.arrival");
    await expect(arrival).toBeVisible();
    for (const width of [360, 430, 480, 560, 621, 700]) {
      await page.setViewportSize({ width, height: 900 });
      // I due pulsanti si misurano nello stesso istante, e solo a finestra già
      // ridimensionata: letti uno dopo l'altro, durante il riadattamento della
      // pagina, darebbero posizioni di due disposizioni diverse.
      await expect
        .poll(
          () =>
            page.evaluate((expected) => {
              const [next, skip] = [".book-next", ".book-skip"].map((selector) =>
                document.querySelector(`dialog.arrival ${selector}`)!.getBoundingClientRect(),
              );
              return (
                window.innerWidth === expected &&
                (next!.right <= skip!.x || next!.bottom <= skip!.y)
              );
            }, width),
          { message: `larghezza ${width}` },
        )
        .toBe(true);
    }
  });

  test("il prologo non si apre da solo negli altri capitoli", async ({ page }) => {
    await page.goto("/?stanza=fontane");
    await expect(page.locator("#welcome-dialog")).toBeVisible();
    await expect(page.locator("dialog.book")).toHaveCount(0);
  });
});

test.describe("effetti", () => {
  // Il resto della suite gira con le animazioni ridotte (`playwright.config.ts`).
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  for (const [slug, effect] of [
    ["fontane", "acqua"],
    ["hammam", "vapore"],
  ]) {
    test(`con le animazioni accese ${effect} si disegna senza errori`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.goto(`/?stanza=${slug}&anteprima`);
      expect(
        await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches),
      ).toBe(false);
      await page.getByRole("button", { name: /Accendi o spegni/ }).click();
      // Almeno una superficie visibile ha pixel non trasparenti.
      await expect
        .poll(() =>
          page.evaluate(() =>
            [...document.querySelectorAll<HTMLCanvasElement>("#scene canvas")].some((canvas) => {
              const ctx = canvas.getContext("2d");
              if (!ctx || !canvas.width || !canvas.height) return false;
              return ctx
                .getImageData(0, 0, canvas.width, canvas.height)
                .data.some((value, i) => i % 4 === 3 && value > 0);
            }),
          ),
        )
        .toBe(true);
      expect(errors).toEqual([]);
    });
  }
});

test.describe("lezione della tangente", () => {
  test("la tangente precede il primo gnomone e si rivede dal taccuino", async ({ page }) => {
    await enterCourt(page);
    await page
      .locator("#device-row")
      .getByRole("button", { name: /Lo gnomone/ })
      .click();
    const lesson = page.locator(".tangent-modal");
    await expect(lesson).toBeVisible();
    // Con Q lontano il rapporto incrementale in x = 1 vale 3; vicinissimo, circa 2.
    await expect(lesson.locator(".tangent-ratio")).toContainText("3");
    const slider = lesson.getByRole("slider");
    await slider.fill("4");
    await expect(lesson.locator(".tangent-ratio")).toContainText("2,001");
    await expect(lesson.locator('td[data-x="1"]')).toHaveText("circa 2");
    // In x = 2 la pendenza cambia; la regola non è mai scritta.
    await lesson.getByLabel("x = 2").check();
    await slider.fill("4");
    await expect(lesson.locator('td[data-x="2"]')).toHaveText("circa 4");
    await expect(lesson).not.toContainText("2x");
    await lesson.getByRole("button", { name: /Ho capito/ }).click();
    await expect(page.locator("#puzzle-dialog")).toBeVisible();

    // La seconda volta lo gnomone apre subito l'enigma.
    await page.keyboard.press("Escape");
    await page
      .locator("#device-row")
      .getByRole("button", { name: /Lo gnomone/ })
      .click();
    await expect(page.locator("#puzzle-dialog")).toBeVisible();
    await expect(lesson).toHaveCount(0);
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Consulta le regole" }).click();
    await page.getByRole("button", { name: /Rivedi la lezione della tangente/ }).click();
    await expect(lesson).toBeVisible();
  });
});

test.describe("suoni", () => {
  test("il pulsante ♪ spegne tutto e il taccuino sceglie musica ed effetti", async ({ page }) => {
    await enterCourt(page);
    const button = page.locator("#audio-button");
    await expect(button).toHaveAttribute("aria-pressed", "true");

    await openHudMenu(page);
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

test.describe("lingua inglese", () => {
  test("con ?lang=en si gioca in inglese, e la scelta resta @smoke", async ({ page }) => {
    await page.goto("/?lang=en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("#welcome-title")).toContainText("Court of Sundials");
    await page.getByRole("button", { name: /Enter the court/ }).click();

    await openPuzzle(page, /sun seal/);
    await page.locator("#answer-field").evaluate((field) => {
      (field as HTMLElement & { setValue(value: string): void }).setValue("2x+");
    });
    await page.getByRole("button", { name: /Check and activate/ }).click();
    await expect(page.locator("#verification-feedback")).toHaveClass(/syntax_error/);
    await expect(page.locator("#verification-feedback")).toContainText("syntax is incomplete");

    await page.locator("#answer-field").evaluate((field) => {
      (field as HTMLElement & { setValue(value: string): void }).setValue("2x+2");
    });
    await page.getByRole("button", { name: /Check and activate/ }).click();
    await expect(page.locator("#verification-feedback")).toContainText("Well done");
    await expect(page.locator("#puzzle-dialog")).not.toBeVisible({ timeout: 5_000 });
    await expect(page.locator("#scene-state")).toHaveText("1 / 4 mechanisms reawakened");

    // Senza `?lang=` la lingua scelta resta; dal taccuino si torna all'italiano.
    await page.goto("/");
    await expect(page.locator("#room-title")).toHaveText("The Court of Sundials");
    await page.getByRole("button", { name: "Read the rules" }).click();
    await page.locator("#rules-dialog").getByRole("button", { name: "Italiano" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "it");
    await expect(page.locator("#room-title")).toHaveText("La Corte delle Meridiane");
  });
});

test.describe("pulsante di lingua", () => {
  test("il pulsante in alto passa da italiano a inglese e ritorno", async ({ page }) => {
    await enterCourt(page);
    await expect(page.locator("html")).toHaveAttribute("lang", "it");
    await openHudMenu(page);
    await expect(page.locator("#lang-button")).toHaveText("EN");
    await page.locator("#lang-button").click();

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("#room-title")).toHaveText("The Court of Sundials");
    await openHudMenu(page);
    await expect(page.locator("#lang-button")).toHaveText("IT");
    await page.locator("#lang-button").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "it");
  });

  test("su schermo stretto i comandi secondari stanno nell'hamburger", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await enterCourt(page);
    const menu = page.locator("#menu-button");
    await expect(menu).toBeVisible();
    await expect(page.locator("#lang-button")).toBeHidden();
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#lang-button")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#lang-button")).toBeHidden();
  });
});
