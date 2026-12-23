/**
 * La lezione della tangente (`docs/design/campaign.md`, sezione 4).
 *
 * La prima volta che si apre lo gnomone il Custode mostra l'ombra f(x) = x²:
 * un punto P, un secondo punto a distanza h e la secante che li unisce. Il
 * cursore avvicina h a zero e la secante diventa tangente; accanto si legge il
 * rapporto incrementale. P si sposta su x = 1, 2, 3, e il taccuino annota la
 * pendenza trovata in ciascun punto. La lezione non scrive né la regola né il
 * risultato: la derivata di x² la scrive poi il giocatore.
 *
 * Il grafico è un SVG disegnato in codice, uno dei casi in cui un disegno è
 * indispensabile (`docs/design/style.md`, sezione 7).
 */
import { query } from "../../shared/dom";
import { formatNumber, quote, t } from "../../shared/i18n";
import { gameAudio } from "../audio/engine";

const SEEN_KEY = "palazzo-derivate:tangente-vista";

/** I passi del cursore: il secondo punto si avvicina a P. */
const STEPS = [1, 0.5, 0.1, 0.01, 0.001] as const;
const POINTS = [1, 2, 3] as const;

// Piano cartesiano: x da -0,4 a 4,4; y da -1,5 a 17.
const W = 320;
const H = 240;
const PAD = 14;
const X0 = -0.4;
const X1 = 4.4;
const Y0 = -1.5;
const Y1 = 17;
const px = (x: number): number => PAD + ((x - X0) / (X1 - X0)) * (W - 2 * PAD);
const py = (y: number): number => H - PAD - ((y - Y0) / (Y1 - Y0)) * (H - 2 * PAD);
const f = (x: number): number => x * x;

/** Numeri nella forma della lingua, senza zeri inutili. */
const fmt = (n: number, digits = 3): string => formatNumber(Number(n.toFixed(digits)), digits);

export function tangentLessonSeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function curvePath(): string {
  const parts: string[] = [];
  for (let i = 0; i <= 60; i += 1) {
    const x = X0 + ((X1 - X0) * i) / 60;
    parts.push(`${i === 0 ? "M" : "L"}${px(x).toFixed(1)} ${py(f(x)).toFixed(1)}`);
  }
  return parts.join(" ");
}

/** Mostra la lezione e chiama `onDone` con «Ho capito», Esc o la ×. */
export function showTangentLesson(onDone: () => void): void {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Senza localStorage la lezione si ripresenta alla prossima visita.
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dialog = document.createElement("dialog");
  dialog.className = "modal tangent-modal";
  dialog.setAttribute("aria-labelledby", "tangent-title");
  dialog.innerHTML = `
    <button class="modal-close tangent-close" type="button" aria-label="${t("tangent.close")}">×</button>
    <span class="eyebrow">${t("tangent.eyebrow")}</span>
    <h2 id="tangent-title">${t("tangent.title")}</h2>
    <figure class="speech tangent-speech">
      <blockquote>${quote(t("tangent.speech"))}</blockquote>
      <figcaption>${t("tangent.keeper")}</figcaption>
    </figure>
    <svg class="tangent-graph" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="tangent-graph-label">
      <title id="tangent-graph-label">${t("tangent.graph")}</title>
      <defs><clipPath id="tangent-clip"><rect x="${PAD}" y="${PAD}" width="${W - 2 * PAD}" height="${H - 2 * PAD}"/></clipPath></defs>
      <g class="tangent-grid">
        ${POINTS.map((x) => `<line x1="${px(x)}" y1="${PAD}" x2="${px(x)}" y2="${H - PAD}"/>`).join("")}
      </g>
      <line class="tangent-axis" x1="${PAD}" y1="${py(0)}" x2="${W - PAD}" y2="${py(0)}"/>
      <line class="tangent-axis" x1="${px(0)}" y1="${PAD}" x2="${px(0)}" y2="${H - PAD}"/>
      <g clip-path="url(#tangent-clip)">
        <path class="tangent-curve" d="${curvePath()}"/>
        <line class="tangent-secant"/>
      </g>
      <line class="tangent-rise"/>
      <line class="tangent-run"/>
      <circle class="tangent-q" r="6"/>
      <circle class="tangent-p" r="7"/>
      <text class="tangent-label tangent-label-p">P</text>
      <text class="tangent-label tangent-label-q">Q</text>
    </svg>
    <div class="tangent-controls">
      <fieldset class="tangent-points">
        <legend>${t("tangent.where")}</legend>
        ${POINTS.map(
          (x, i) =>
            `<label><input type="radio" name="tangent-p" value="${x}" ${i === 0 ? "checked" : ""}/> x = ${x}</label>`,
        ).join("")}
      </fieldset>
      <label class="tangent-slider">
        <span>${t("tangent.distance")} <strong class="tangent-h"></strong></span>
        <input type="range" min="0" max="${STEPS.length - 1}" step="1" value="0" aria-describedby="tangent-ratio"/>
      </label>
      <p id="tangent-ratio" class="tangent-ratio" aria-live="polite"></p>
    </div>
    <table class="tangent-notes">
      <caption>${t("tangent.notes")}</caption>
      <tr><th scope="row">${t("tangent.pAt")}</th>${POINTS.map((x) => `<td>${x}</td>`).join("")}</tr>
      <tr><th scope="row">${t("tangent.slope")}</th>${POINTS.map((x) => `<td data-x="${x}">?</td>`).join("")}</tr>
    </table>
    <button class="primary-button tangent-done" type="button">${t("tangent.done")} <span aria-hidden="true">→</span></button>`;
  document.body.append(dialog);

  const q = <T extends Element>(selector: string): T => query<T>(dialog, selector);
  const slider = q<HTMLInputElement>('input[type="range"]');
  const secant = q<SVGLineElement>(".tangent-secant");
  const rise = q<SVGLineElement>(".tangent-rise");
  const run = q<SVGLineElement>(".tangent-run");
  const pDot = q<SVGCircleElement>(".tangent-p");
  const qDot = q<SVGCircleElement>(".tangent-q");
  const pLabel = q<SVGTextElement>(".tangent-label-p");
  const qLabel = q<SVGTextElement>(".tangent-label-q");

  let x0: number = POINTS[0];
  let h: number = STEPS[0];
  let frame = 0;

  const set = (el: Element, attrs: Record<string, number>): void => {
    for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value.toFixed(2));
  };

  /** Disegna la secante per P = (x0, x0²) e Q = (x0 + h, …). */
  const draw = (hNow: number): void => {
    const x1 = x0 + hNow;
    const slope = (f(x1) - f(x0)) / hNow;
    // La retta attraversa tutto il piano: si vede diventare tangente.
    const left = X0;
    const right = X1;
    set(secant, {
      x1: px(left),
      y1: py(f(x0) + slope * (left - x0)),
      x2: px(right),
      y2: py(f(x0) + slope * (right - x0)),
    });
    set(run, { x1: px(x0), y1: py(f(x0)), x2: px(x1), y2: py(f(x0)) });
    set(rise, { x1: px(x1), y1: py(f(x0)), x2: px(x1), y2: py(f(x1)) });
    set(pDot, { cx: px(x0), cy: py(f(x0)) });
    set(qDot, { cx: px(x1), cy: py(f(x1)) });
    set(pLabel, { x: px(x0) - 18, y: py(f(x0)) - 8 });
    set(qLabel, { x: px(x1) + 9, y: py(f(x1)) + 4 });
    // Q si confonde con P quando è vicinissimo: la sua etichetta sparisce.
    qLabel.style.opacity = px(x1) - px(x0) < 12 ? "0" : "1";
  };

  const writeValues = (): void => {
    const ratio = (f(x0 + h) - f(x0)) / h;
    q(".tangent-h").textContent = `h = ${fmt(h)}`;
    q("#tangent-ratio").innerHTML =
      `<span class="tangent-formula">(<span class="math-f">f</span>(${x0} + h) − <span class="math-f">f</span>(${x0})) / h</span> = <strong>${fmt(ratio)}</strong>`;
    // Con Q vicinissimo il taccuino annota la pendenza in P, arrotondata.
    if (h <= 0.001) {
      const cell = q<HTMLTableCellElement>(`td[data-x="${x0}"]`);
      if (cell.textContent === "?") {
        cell.textContent = t("tangent.about", { value: fmt(ratio, 0) });
        cell.classList.add("is-found");
        gameAudio.play("hint");
      }
    }
  };

  /** Porta h al nuovo valore, con un breve movimento se non si chiede meno animazione. */
  const moveTo = (target: number): void => {
    cancelAnimationFrame(frame);
    const from = h;
    h = target;
    writeValues();
    if (reduced) {
      draw(h);
      return;
    }
    const startedAt = performance.now();
    const step = (now: number): void => {
      const progress = Math.min(1, (now - startedAt) / 450);
      const eased = 1 - (1 - progress) ** 3;
      // Interpolazione logaritmica: da 1 a 0,001 il movimento resta regolare.
      draw(Math.exp(Math.log(from) + (Math.log(target) - Math.log(from)) * eased));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  slider.addEventListener("input", () => moveTo(STEPS[Number(slider.value)] ?? h));
  for (const radio of dialog.querySelectorAll<HTMLInputElement>('input[name="tangent-p"]')) {
    radio.addEventListener("change", () => {
      x0 = Number(radio.value);
      // Spostato P, Q riparte lontano: la scoperta si ripete.
      slider.value = "0";
      h = STEPS[0];
      writeValues();
      draw(h);
    });
  }

  let closed = false;
  const close = (): void => {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(frame);
    dialog.close();
    dialog.remove();
    onDone();
  };
  q(".tangent-done").addEventListener("click", () => {
    gameAudio.play("page");
    close();
  });
  q(".tangent-close").addEventListener("click", close);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });

  writeValues();
  draw(h);
  gameAudio.play("page");
  dialog.showModal();
  slider.focus();
}
