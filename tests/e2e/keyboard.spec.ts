import { expect, test, type Page } from "@playwright/test";
import { litLayer, openPuzzle, prepareGame } from "./support";

// La tastiera della risposta, come la usa chi gioca: ogni tasto del tastierino,
// i nomi delle funzioni scritti a mano, il testo senza senso. Verifica SymPy vera.

type AnswerField = HTMLElement & {
  getValue(format?: string): string;
  setValue(value: string): void;
};

const field = (page: Page) => page.locator("#answer-field");
const feedback = (page: Page) => page.locator("#verification-feedback");

/** Ciò che il gioco manda alla verifica, senza gli spazi messi da MathLive. */
const sent = (page: Page): Promise<string> =>
  field(page).evaluate((element) =>
    (element as AnswerField).getValue("ascii-math").replace(/\s/g, ""),
  );

/** Entra nella torre e apre un enigma, col cursore già nella risposta. */
async function openTower(
  page: Page,
  mode: "matematica" | "dispositivo",
  puzzle: RegExp,
): Promise<void> {
  await page.addInitScript((value) => {
    localStorage.setItem("palazzo-tastiera", value);
  }, mode);
  await page.goto("/?stanza=torre");
  await page.getByRole("button", { name: /Entra nella sala/ }).click();
  await openPuzzle(page, puzzle);
  await expect(field(page)).toBeFocused();
}

/** Scrive sulla tastiera fisica; «→» è la freccia, per uscire da un esponente. */
async function write(page: Page, text: string): Promise<void> {
  for (const [index, part] of text.split("→").entries()) {
    if (index > 0) await page.keyboard.press("ArrowRight");
    await page.keyboard.type(part);
  }
}

/** Sostituisce tutta la risposta scrivendo sulla tastiera fisica. */
async function rewrite(page: Page, text: string): Promise<void> {
  await expect(field(page)).toBeFocused();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Backspace");
  await expect.poll(() => sent(page)).toBe("");
  await write(page, text);
}

test.beforeEach(({ page }) => prepareGame(page));

test.describe("tastierino", () => {
  /** Che cosa resta nel campo premendo ogni tasto dopo aver scritto «x+1». */
  const KEYS: Record<string, string> = {
    Seno: "x+1sen(())",
    Coseno: "x+1cos(())",
    Tangente: "x+1tan(())",
    "Logaritmo naturale": "x+1ln(())",
    "e alla x": "x+1e^x",
    Radice: "x+1root(())(())",
    // La frazione prende al numeratore ciò che precede il cursore.
    Frazione: "x+(1)/(())",
    x: "x+1x",
    "x al quadrato": "x+1x^2",
    "Parentesi aperta": "x+1(",
    "Parentesi chiusa": "x+1)",
    Più: "x+1+",
    Meno: "x+1-",
    Per: "x+1*",
    Cancella: "x+",
    // Questi spostano solo il cursore: dove, lo dice il test successivo.
    Esponente: "x+1",
    "Sposta a sinistra": "x+1",
    "Sposta a destra": "x+1",
    ...Object.fromEntries([..."0123456789"].map((digit) => [digit, `x+1${digit}`])),
  };
  const ACCELERATORS = ["Esponente", "Radice", "Frazione", "Sposta a destra"];

  for (const { mode, keys, names } of [
    { mode: "matematica", keys: "#math-pad .pad-key", names: Object.keys(KEYS) },
    { mode: "dispositivo", keys: "#accelerators .pad-key", names: ACCELERATORS },
  ] as const) {
    test(`ogni tasto scrive ciò che promette, tastiera «${mode}»`, async ({ page }) => {
      await openTower(page, mode, /ruota eccentrica/);
      const buttons = page.locator(keys);
      // Un tasto nuovo senza il suo risultato atteso fa fallire il test.
      const shown = await buttons.evaluateAll((all) =>
        all.map((button) => button.getAttribute("aria-label") ?? button.textContent),
      );
      expect([...shown].sort()).toEqual([...names].sort());

      for (const [index, name] of shown.entries()) {
        await field(page).evaluate((element) => {
          (element as AnswerField).setValue("x+1");
        });
        await buttons.nth(index).click();
        await expect.poll(() => sent(page), { message: `tasto «${name}»` }).toBe(KEYS[name]);
        await expect(field(page)).toBeFocused();
      }
    });
  }

  test("frecce ed esponente mettono il cursore al posto giusto", async ({ page }) => {
    await openTower(page, "matematica", /ruota eccentrica/);
    const pad = page.locator("#math-pad");
    const press = async (...names: string[]): Promise<void> => {
      for (const name of names) await pad.getByRole("button", { name, exact: true }).click();
    };
    await press("x", "Esponente", "3", "Sposta a destra", "Più", "2");
    await expect.poll(() => sent(page)).toBe("x^3+2");
    await press("Sposta a sinistra", "1");
    await expect.poll(() => sent(page)).toBe("x^3+12");
    await press("Cancella");
    await expect.poll(() => sent(page)).toBe("x^3+2");
  });
});

test.describe("nomi delle funzioni scritti a mano", () => {
  // La stessa derivata con i nomi inglesi e con quelli della scuola italiana.
  for (const { typed, puzzle, kind } of [
    { typed: "sin(x)+x*cos(x)", puzzle: /prima coppia/, kind: "pair" },
    { typed: "sen(x)+x*cos(x)", puzzle: /prima coppia/, kind: "pair" },
    { typed: "3x^2→-4-4tan(x)^2", puzzle: /ruota eccentrica/, kind: "eccentric" },
    { typed: "3x^2→-4-4tg(x)^2", puzzle: /ruota eccentrica/, kind: "eccentric" },
  ]) {
    test(`«${typed.replace("→", "")}» è giusta`, async ({ page }) => {
      await openTower(page, "dispositivo", puzzle);
      await write(page, typed);
      await page.keyboard.press("Enter");
      await expect(feedback(page)).toContainText("Ben fatto");
      await expect(litLayer(page, kind)).toHaveCount(1);
    });
  }

  test("ogni nome diventa la sua funzione, non un prodotto di lettere", async ({ page }) => {
    await openTower(page, "dispositivo", /prima coppia/);
    for (const [typed, expected] of [
      ["sin(x)", "sin(x)"],
      ["sen(x)", "sen(x)"],
      ["cos(x)", "cos(x)"],
      ["tan(x)", "tan(x)"],
      ["tg(x)", "tan(x)"],
      ["arctan(x)", "arctan(x)"],
      ["arctg(x)", "arctan(x)"],
      ["ln(x)", "ln(x)"],
      ["sqrt(x)", "sqrt((x))"],
    ] as const) {
      await rewrite(page, typed);
      await expect.poll(() => sent(page), { message: typed }).toBe(expected);
    }
  });
});

test.describe("virgola decimale", () => {
  for (const number of ["2,5", "2.5"]) {
    test(`in italiano «${number}» è un numero`, async ({ page }) => {
      await openTower(page, "dispositivo", /prima coppia/);
      await write(page, `${number}sin(x)-1,5sin(x)+x*cos(x)`);
      await page.keyboard.press("Enter");
      await expect(feedback(page)).toContainText("Ben fatto");
      await expect(litLayer(page, "pair")).toHaveCount(1);
    });
  }
});

test("anche nel duello «2,5» è un numero", async ({ page }) => {
  await page.goto("/?stanza=specchi&duello");
  const next = page.locator("dialog.arrival .book-next");
  while (await next.isVisible()) await next.click();
  const duel = page.locator("dialog.duel");
  await expect(duel.locator(".duel-play")).toHaveClass(/is-live/, { timeout: 10_000 });
  await expect(duel.locator("math-field").last()).toBeFocused();
  await page.keyboard.type("2,5");
  await page.keyboard.press("Enter");
  // Nessun termine ha 2,5 come derivata: è sbagliata, non scritta male.
  await expect(duel.locator(".duel-feedback")).toHaveClass(/is-wrong/);
});

test.describe("testo senza senso", () => {
  test("ogni risposta ha un messaggio, niente si accende e poi si può rispondere", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await openTower(page, "dispositivo", /prima coppia/);

    for (const text of [
      "asdf",
      "ciao mondo",
      "qwerty123",
      "@#%&!",
      "((((",
      ")x(",
      "2x+",
      "+*/",
      "x=2",
      "x,2",
      "<script>",
      "🙂",
      "x".repeat(300),
    ]) {
      await rewrite(page, text);
      const answered = page.waitForResponse(/\/verify$/);
      await page.keyboard.press("Enter");
      await answered;
      await expect(feedback(page), text.slice(0, 20)).toHaveClass(
        /syntax_error|unsupported_expression/,
      );
      await expect(feedback(page), text.slice(0, 20)).not.toHaveText("");
    }
    await expect(page.locator(".layer.is-on")).toHaveCount(0);

    await rewrite(page, "sin(x)+x*cos(x)");
    await page.keyboard.press("Enter");
    await expect(litLayer(page, "pair")).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test("«\\» non apre la modalità LaTeX e non sporca la risposta successiva", async ({ page }) => {
    await openTower(page, "dispositivo", /prima coppia/);
    await page.keyboard.type("\\2x\\");
    await expect.poll(() => sent(page)).toBe("2x");

    await page.keyboard.press("Escape");
    await expect(page.locator("#puzzle-dialog")).not.toBeVisible();
    await openPuzzle(page, /prima coppia/);
    await expect(field(page)).toBeFocused();
    await page.keyboard.type("3x");
    await expect.poll(() => sent(page)).toBe("3x");
  });
});
