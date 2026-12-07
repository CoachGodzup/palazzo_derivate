/**
 * L'arrivo (canovaccio del 2 dicembre, §6): dopo il prologo di Sherazade, il
 * viaggiatore entra nel palazzo fermo e incontra il Custode, che racconta che
 * cosa è successo e lo porta nella corte.
 *
 * È una scena da visual novel, per ora solo testo: le battute si susseguono
 * con «Avanti», «Salta» ed Esc la chiudono sempre. Le immagini dei personaggi
 * arriveranno dopo (`docs/design/proposta-testi-2026-12-06.docx`, Appendice B).
 */
import "./book.css";
import "./arrival.css";
import { gameAudio } from "./audio";

interface ArrivalLine {
  /** `racconto` è Sherazade che racconta, `custode` parla il Custode. */
  who: "racconto" | "custode";
  text: string;
}

const LINES: ArrivalLine[] = [
  {
    who: "racconto",
    text: "Il palazzo è immenso e silenzioso. Nessuna guardia, nessuna voce: solo la porta principale, socchiusa.",
  },
  {
    who: "racconto",
    text: "Dentro, ogni cosa è ferma a metà di un gesto: una fontana trattiene il getto a mezz'aria, una tenda resta gonfia di un vento che non c'è, una clessidra non lascia cadere neanche un granello.",
  },
  {
    who: "racconto",
    text: "Il palazzo sembra vivo, ma incapace di muoversi. Nella prima sala un vecchio, chino su una carta del cielo, alza gli occhi verso di te.",
  },
  {
    who: "custode",
    text: "Finalmente qualcuno! Tu vieni da fuori, vero? Allora là fuori il tempo scorre ancora.",
  },
  {
    who: "custode",
    text: "Qui no. Il tempo si è fermato… da quando il Visir mise le mani sul Meccanismo del Tempo, nel cuore del palazzo.",
  },
  {
    who: "custode",
    text: "Io sono il Custode. Osservavo il cielo per l'astronomo che costruì queste sale, quando ancora si muovevano e insegnavano a chi sapeva guardare.",
  },
  {
    who: "custode",
    text: "Poi le porte si sono sigillate, una dopo l'altra, fino alla Camera del Tempo. Si riaprono solo se qualcuno rimette in moto i meccanismi, e le mie mani non ci riescono più.",
  },
  {
    who: "custode",
    text: "Ma tu vieni da un mondo che cambia ancora. Forse puoi capire come.",
  },
  {
    who: "racconto",
    text: "Il Custode prende la lanterna e ti fa strada verso la corte delle meridiane.",
  },
];

const WHO: Record<ArrivalLine["who"], string> = {
  racconto: "Racconta Sherazade",
  custode: "Il Custode",
};

/** Mostra l'arrivo e chiama `onDone` quando il giocatore lo finisce o lo salta. */
export function showArrival(onDone: () => void): void {
  const dialog = document.createElement("dialog");
  dialog.className = "book arrival";
  dialog.setAttribute("aria-label", "L'arrivo al palazzo");
  dialog.innerHTML = `
    <div class="arrival-stage">
      <figure class="arrival-line" aria-live="polite">
        <figcaption class="arrival-who"></figcaption>
        <blockquote class="arrival-text"></blockquote>
      </figure>
    </div>
    <nav class="book-controls">
      <ol class="book-dots" aria-hidden="true">${LINES.map(() => "<li></li>").join("")}</ol>
      <button class="book-next" type="button"></button>
      <button class="book-skip" type="button">Salta</button>
    </nav>`;
  document.body.append(dialog);
  gameAudio.hold(true);

  const q = <T extends Element>(selector: string): T => dialog.querySelector<T>(selector)!;
  const line = q<HTMLElement>(".arrival-line");
  const who = q<HTMLElement>(".arrival-who");
  const text = q<HTMLElement>(".arrival-text");
  const next = q<HTMLButtonElement>(".book-next");
  const dots = [...dialog.querySelectorAll<HTMLLIElement>(".book-dots li")];
  let index = -1;
  let finished = false;

  const show = (i: number): void => {
    index = i;
    const current = LINES[i];
    line.dataset.who = current.who;
    line.classList.remove("is-shown");
    void line.offsetWidth;
    who.textContent = WHO[current.who];
    text.textContent = current.text;
    line.classList.add("is-shown");
    dots.forEach((dot, n) => dot.classList.toggle("is-current", n === i));
    next.innerHTML =
      i === LINES.length - 1
        ? 'Segui il Custode <span aria-hidden="true">→</span>'
        : 'Avanti <span aria-hidden="true">›</span>';
    next.focus();
  };

  const finish = (): void => {
    if (finished) return;
    finished = true;
    dialog.close();
    dialog.remove();
    gameAudio.hold(false);
    onDone();
  };

  next.addEventListener("click", () => {
    gameAudio.play("page");
    if (index < LINES.length - 1) show(index + 1);
    else finish();
  });
  q<HTMLButtonElement>(".book-skip").addEventListener("click", finish);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    finish();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLButtonElement) return;
    if (event.key === "ArrowRight" || event.key === " ") {
      event.preventDefault();
      next.click();
    }
  });

  dialog.showModal();
  show(0);
}
