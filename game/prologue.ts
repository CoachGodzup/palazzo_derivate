/**
 * La cornice di Sherazade (`docs/design/narrative.md`, sezioni 5 e 6), che
 * racconta al Sultano la fuga del giovane ladro: il prologo, i passaggi fra i
 * capitoli e il finale, tutti nel libro di `book.ts`.
 *
 * - Il prologo si apre da solo la prima volta che si entra nella corte, poi
 *   con `?prologo` o dal taccuino; dopo viene l'arrivo (`arrival.ts`).
 * - Il passaggio chiude ogni capitolo: prima il dialogo della sala completata,
 *   poi il riepilogo, infine una tavola con la chiusa di Sherazade che porta al
 *   capitolo successivo.
 * - La Camera del Tempo chiude con il finale: la tavola del Visir, il dialogo
 *   del documento di progetto (§11) e l'ultima tavola di Sherazade. Suona il
 *   brano della vittoria, ripreso dal punto in cui era nella Camera.
 */
import { showArrival } from "./arrival";
import { gameAudio, musicFile } from "./audio";
import { showTale, type TalePlate } from "./book";
import { showDialogue, type DialogueLine } from "./dialogue";
import { catalogValue, t } from "./i18n";
import plate1 from "./assets/prologue/tavola-1.jpg";
import plate2 from "./assets/prologue/tavola-2.jpg";
import plate3 from "./assets/prologue/tavola-3.jpg";
import mechanism from "./assets/prologue/meccanismo.jpg";
import cover from "./assets/prologue/copertina.jpg";
import corte from "./assets/tavole/corte.jpg";
import fontane from "./assets/tavole/fontane.jpg";
import bazar from "./assets/tavole/bazar.jpg";
import torre from "./assets/tavole/torre.jpg";
import specchi from "./assets/tavole/specchi.jpg";
import campane from "./assets/tavole/campane.jpg";
import osservatorio from "./assets/tavole/osservatorio.jpg";
import tesoro from "./assets/tavole/tesoro.jpg";
import visir from "./assets/tavole/visir.jpg";

const SEEN_KEY = "palazzo-derivate:prologo-visto";

/** Il brano della vittoria (`music/vittoria.mp3`), se c'è. */
const VICTORY_URL = musicFile("vittoria");
const victory = (): { music?: { url: string; title: string }; musicFrom?: number } =>
  VICTORY_URL
    ? {
        music: { url: VICTORY_URL, title: "The Triumph of Al-Zahra" },
        musicFrom: gameAudio.trackTime(),
      }
    : {};

/** Le immagini del prologo, nell'ordine delle tavole di `story.prologue.plates`. */
const PROLOGUE_IMAGES = [plate1, mechanism, plate2, plate3];

/** Il prologo nella lingua del gioco: immagini qui, testi nel catalogo. */
const prologuePlates = (): TalePlate[] =>
  catalogValue<{ alt: string; text: string }[]>("story.prologue.plates").map((plate, i) => ({
    image: PROLOGUE_IMAGES[i] ?? cover,
    ...plate,
  }));

/** La tavola di ogni passaggio, per slug del capitolo appena finito. */
const PASSAGE_IMAGES: Record<string, string> = {
  corte,
  fontane,
  bazar,
  torre,
  specchi,
  hammam: campane,
  osservatorio,
  tesoro,
};

function passagePlate(slug: string): { image: string; alt: string } | undefined {
  const image = PASSAGE_IMAGES[slug];
  return image ? { image, alt: t(`story.passage.plates.${slug}`) } : undefined;
}

export interface PassageRoom {
  slug: string;
  number: number;
  outro: string;
  /** Il dialogo a sala completata, se c'è. */
  dialogue: DialogueLine[];
}

/** Il prologo si apre con `?prologo` o da solo alla prima entrata nella corte. */
export function prologueRequested(firstChapter: boolean): boolean {
  if (new URLSearchParams(window.location.search).has("prologo")) return true;
  if (!firstChapter) return false;
  try {
    return localStorage.getItem(SEEN_KEY) !== "1";
  } catch {
    return false;
  }
}

/**
 * Mostra il prologo e poi l'arrivo al palazzo (`arrival.ts`), e chiama `onDone`
 * alla fine. «Salta» nel prologo salta anche l'arrivo.
 */
export function showPrologue(onDone: () => void): void {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Senza localStorage il prologo si ripresenta alla prossima visita.
  }
  showTale({
    label: t("story.prologue.label"),
    plates: prologuePlates(),
    cover: {
      eyebrow: t("story.prologue.eyebrow"),
      title: t("story.title"),
      subtitle: t("story.prologue.subtitle"),
      image: cover,
      start: t("story.prologue.start"),
    },
    finalLabel: t("story.prologue.finalLabel"),
    credit: t("story.prologue.credit"),
    // La musica del prologo continua nell'arrivo e sfuma quando si entra.
    keepMusic: true,
    onDone: (skipped, release) =>
      skipped
        ? onDone()
        : showArrival(() => {
            release();
            onDone();
          }),
  });
}

/**
 * Il passaggio che chiude un capitolo: il dialogo della sala completata, poi la
 * tavola con la chiusa di Sherazade. La Camera del Tempo apre invece il finale.
 *
 * `beforeStory` si inserisce fra il dialogo e la tavola: la corte lo usa per
 * mostrare prima il riepilogo e lasciare la tavola come ultima schermata.
 */
export function showPassage(
  room: PassageRoom,
  onDone: () => void,
  beforeStory?: (showStory: () => void) => void,
): void {
  if (room.slug === "camera") {
    showFinale(room, onDone, beforeStory);
    return;
  }
  showDialogue({
    lines: room.dialogue,
    label: t("dialogue.complete"),
    onDone: () => {
      const showStory = (): void => passageStory(room, onDone);
      if (beforeStory) beforeStory(showStory);
      else showStory();
    },
  });
}

/**
 * La sola tavola che chiude il capitolo. La usa la stanza completata quando si
 * prosegue dal fondo dopo «Ammira la stanza»: il racconto non va saltato.
 */
export function showPassageStory(room: PassageRoom, onDone: () => void): void {
  if (room.slug === "camera") {
    finaleStory(onDone);
    return;
  }
  passageStory(room, onDone);
}

/** La tavola di Sherazade del capitolo, con la ripresa del brano. */
function passageStory(room: PassageRoom, onDone: () => void): void {
  const plate = passagePlate(room.slug);
  if (!plate) {
    onDone();
    return;
  }
  showTale({
    label: t("story.passage.label"),
    variant: "is-passage",
    plates: [{ ...plate, text: room.outro }],
    finalLabel: t("story.passage.next"),
    // Ogni passaggio riprende il brano da un punto diverso.
    musicFrom: (room.number * 23) % 150,
    onDone,
  });
}

/** L'ultima tavola del finale (la chiusa di Sherazade). */
function finaleStory(onDone: () => void): void {
  showTale({
    label: t("story.finale.closeLabel"),
    variant: "is-finale",
    plates: [{ image: cover, alt: t("story.finale.closeAlt"), text: t("story.finale.close") }],
    finalLabel: t("story.finale.closeButton"),
    musicFrom: 150,
    ...victory(),
    onDone,
  });
}

/** Il finale: il palazzo riparte, il dialogo della libertà, la chiusa di Sherazade. */
function showFinale(
  room: PassageRoom,
  onDone: () => void,
  beforeStory?: (showStory: () => void) => void,
): void {
  const showStory = (): void => finaleStory(onDone);
  showTale({
    label: t("story.finale.label"),
    variant: "is-finale",
    plates: [
      {
        image: visir,
        alt: t("story.finale.visirAlt"),
        text: room.outro,
      },
    ],
    finalLabel: t("story.finale.next"),
    musicFrom: 120,
    ...victory(),
    onDone: () =>
      showDialogue({
        lines: room.dialogue,
        label: t("dialogue.finale"),
        onDone: () => {
          if (beforeStory) beforeStory(showStory);
          else showStory();
        },
      }),
  });
}
