/**
 * Il prologo raccontato da Sherazade (`docs/design/narrative.md`, sezione 5).
 *
 * Una copertina e tre tavole di Edmund Dulac (1907, pubblico dominio), con il
 * testo sotto e il brano «Suspended time» del progetto. Si apre con
 * `?prologo`; il pulsante «Salta» e il tasto Esc lo chiudono in ogni momento.
 * La musica parte solo dopo il clic su «Ascolta il racconto», come chiedono i
 * browser, e rispetta le scelte di musica del taccuino.
 */
import "./prologue.css";
import { gameAudio } from "./audio";
import plate1 from "./assets/prologue/tavola-1.jpg";
import plate2 from "./assets/prologue/tavola-2.jpg";
import plate3 from "./assets/prologue/tavola-3.jpg";
import cover from "./assets/prologue/copertina.jpg";
import themeUrl from "./assets/audio/music/prologo.mp3";

interface Plate {
  image: string;
  /** Descrizione per chi usa un lettore di schermo. */
  alt: string;
  text: string;
}

const PLATES: Plate[] = [
  {
    image: plate1,
    alt: "Sherazade racconta al sultano, in una sala illuminata dalle lampade.",
    text: "È la mille-e-unesima notte, e Sherazade comincia un nuovo racconto: c'era una volta un palazzo costruito dal Maestro delle Ore, dove ogni sala custodiva una legge del mondo.",
  },
  {
    image: plate2,
    alt: "Un uomo potente avvolto in un mantello scuro, sotto un cielo immobile.",
    text: "Ma il Visir ne alterò il cuore, il Meccanismo del Tempo: le fontane si fermarono a metà del getto, le ruote fra un dente e l'altro, le stelle in mezzo al cielo.",
  },
  {
    image: plate3,
    alt: "Un viaggiatore davanti alle mura di una città silenziosa.",
    text: "Molti anni dopo un giovane viaggiatore, seguendo una vecchia leggenda, trovò la porta socchiusa. Quel viaggiatore sei tu.",
  },
];

const MUSIC_VOLUME = 0.5;
const FADE_IN_MS = 2500;
const FADE_OUT_MS = 1800;

/** Il prologo si apre con `?prologo` (scorciatoia di revisione finché non si decide quando mostrarlo). */
export function prologueRequested(): boolean {
  return new URLSearchParams(window.location.search).has("prologo");
}

function fade(audio: HTMLAudioElement, to: number, ms: number): Promise<void> {
  const from = audio.volume;
  const startedAt = performance.now();
  return new Promise((resolve) => {
    const step = (now: number): void => {
      const t = Math.min(1, (now - startedAt) / ms);
      audio.volume = from + (to - from) * t;
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

/** Mostra il prologo e chiama `onDone` quando il giocatore lo finisce o lo salta. */
export function showPrologue(onDone: () => void): void {
  const dialog = document.createElement("dialog");
  dialog.className = "prologue";
  dialog.setAttribute("aria-label", "Prologo: il racconto di Sherazade");
  dialog.innerHTML = `
    <div class="prologue-stage">
      <figure class="prologue-plate" aria-live="polite">
        <div class="prologue-frame"><img alt="" /></div>
        <figcaption class="prologue-text"></figcaption>
      </figure>
      <div class="prologue-cover">
        <p class="prologue-eyebrow">Le Mille e Una Derivata</p>
        <h2>Il Palazzo delle Derivate</h2>
        <p class="prologue-subtitle">Il racconto della mille-e-unesima notte</p>
        <button class="primary-button prologue-start" type="button">Ascolta il racconto <span aria-hidden="true">▶</span></button>
      </div>
    </div>
    <nav class="prologue-controls">
      <ol class="prologue-dots" aria-hidden="true">${PLATES.map(() => "<li></li>").join("")}</ol>
      <button class="prologue-next" type="button">Avanti <span aria-hidden="true">›</span></button>
      <button class="prologue-music" type="button" aria-pressed="true"></button>
      <button class="prologue-skip" type="button">Salta</button>
    </nav>
    <p class="prologue-credit">Tavole di Edmund Dulac (1907) · Musica: <i>Suspended time</i></p>`;
  document.body.append(dialog);
  // Ambiente e musica della stanza tacciono finché Sherazade racconta.
  gameAudio.hold(true);

  const q = <T extends Element>(selector: string): T => dialog.querySelector<T>(selector)!;
  const coverImage = q<HTMLDivElement>(".prologue-cover");
  const image = q<HTMLImageElement>(".prologue-frame img");
  const text = q<HTMLElement>(".prologue-text");
  const next = q<HTMLButtonElement>(".prologue-next");
  const dots = [...dialog.querySelectorAll<HTMLLIElement>(".prologue-dots li")];
  coverImage.style.setProperty("--cover", `url("${cover}")`);
  for (const plate of PLATES) new Image().src = plate.image;

  const music = new Audio(themeUrl);
  music.preload = "auto";
  music.volume = 0;
  const musicOn = (): boolean => gameAudio.isOn("master") && gameAudio.isOn("music");

  // Musica sì/no: è la stessa scelta del taccuino, quindi vale anche nelle stanze.
  const musicButton = q<HTMLButtonElement>(".prologue-music");
  const renderMusicButton = (): void => {
    const on = musicOn();
    musicButton.setAttribute("aria-pressed", String(on));
    musicButton.innerHTML = on
      ? '<span aria-hidden="true">♪</span> Musica sì'
      : '<span aria-hidden="true">♪</span> Musica no';
    musicButton.title = on ? "Spegni la musica" : "Accendi la musica";
  };
  renderMusicButton();
  musicButton.addEventListener("click", () => {
    const on = !musicOn();
    if (on && !gameAudio.isOn("master")) gameAudio.set("master", true);
    gameAudio.set("music", on);
    renderMusicButton();
    if (index < 0) return;
    if (on) {
      void music.play().then(
        () => fade(music, MUSIC_VOLUME, FADE_IN_MS),
        () => undefined,
      );
    } else {
      void fade(music, 0, 400).then(() => music.pause());
    }
  });

  let index = -1;
  let finished = false;

  const show = (i: number): void => {
    index = i;
    const plate = PLATES[i];
    dialog.dataset.step = String(i);
    dialog.classList.remove("is-cover");
    // Riavvia le animazioni della tavola: dissolvenza e lento avvicinamento.
    const figure = q<HTMLElement>(".prologue-plate");
    figure.classList.remove("is-shown");
    void figure.offsetWidth;
    image.src = plate.image;
    image.alt = plate.alt;
    text.textContent = plate.text;
    figure.classList.add("is-shown");
    dots.forEach((dot, n) => dot.classList.toggle("is-current", n === i));
    next.innerHTML =
      i === PLATES.length - 1
        ? 'Entra nel palazzo <span aria-hidden="true">→</span>'
        : 'Avanti <span aria-hidden="true">›</span>';
    next.focus();
  };

  const finish = async (): Promise<void> => {
    if (finished) return;
    finished = true;
    dialog.classList.add("is-leaving");
    if (!music.paused) await fade(music, 0, FADE_OUT_MS);
    music.pause();
    dialog.close();
    dialog.remove();
    gameAudio.hold(false);
    onDone();
  };

  q<HTMLButtonElement>(".prologue-start").addEventListener("click", () => {
    gameAudio.play("page");
    if (musicOn()) {
      void music.play().then(
        () => fade(music, MUSIC_VOLUME, FADE_IN_MS),
        () => undefined,
      );
    }
    show(0);
  });
  next.addEventListener("click", () => {
    gameAudio.play("page");
    if (index < PLATES.length - 1) show(index + 1);
    else void finish();
  });
  q<HTMLButtonElement>(".prologue-skip").addEventListener("click", () => void finish());
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    void finish();
  });
  dialog.addEventListener("keydown", (event) => {
    if (index < 0 || event.target instanceof HTMLButtonElement) return;
    if (event.key === "ArrowRight" || event.key === " ") {
      event.preventDefault();
      next.click();
    }
  });

  dialog.classList.add("is-cover");
  dialog.showModal();
  q<HTMLButtonElement>(".prologue-start").focus();
}
