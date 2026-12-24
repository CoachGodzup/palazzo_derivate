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
 * - La Camera del Tempo chiude con il finale (documento di progetto, §11),
 *   lungo come prologo e arrivo: sei tavole in cui il palazzo riparte (il
 *   Meccanismo, l'acqua, le ombre, gli ingranaggi, le stelle, il Visir), il
 *   dialogo a tutto schermo fino alla porta che si apre, il riepilogo e altre
 *   tre tavole (il destino del Visir, lasciato aperto come nel documento, il
 *   ladro all'alba e la chiusa di Sherazade). Suona il brano della vittoria.
 */
import { catalogValue, t } from "../../shared/i18n";
import cover from "../assets/prologue/copertina.jpg";
import mechanism from "../assets/prologue/meccanismo.jpg";
import plate1 from "../assets/prologue/tavola-1.jpg";
import plate2 from "../assets/prologue/tavola-2.jpg";
import plate3 from "../assets/prologue/tavola-3.jpg";
import bazar from "../assets/tavole/bazar.jpg";
import campane from "../assets/tavole/campane.jpg";
import corte from "../assets/tavole/corte.jpg";
import cucina from "../assets/tavole/cucina.jpg";
import finaleAcqua from "../assets/tavole/finale-acqua.jpg";
import finaleAlba from "../assets/tavole/finale-alba.jpg";
import finaleDestino from "../assets/tavole/finale-destino.jpg";
import finaleIngranaggi from "../assets/tavole/finale-ingranaggi.jpg";
import finaleOmbre from "../assets/tavole/finale-ombre.jpg";
import finaleStelle from "../assets/tavole/finale-stelle.jpg";
import fontane from "../assets/tavole/fontane.jpg";
import madrasa from "../assets/tavole/madrasa.jpg";
import osservatorio from "../assets/tavole/osservatorio.jpg";
import specchi from "../assets/tavole/specchi.jpg";
import tesoro from "../assets/tavole/tesoro.jpg";
import torre from "../assets/tavole/torre.jpg";
import visir from "../assets/tavole/visir.jpg";
import { gameAudio } from "../audio/engine";
import { musicFile } from "../audio/tracks";
import { showArrival } from "./arrival";
import { showTale, type TalePlate } from "./book";
import { showDialogue, type DialogueLine } from "./dialogue";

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

/**
 * Le immagini del finale, nell'ordine di `story.finale.plates`: prima di loro
 * il Meccanismo del Tempo, la stessa tavola del prologo, con l'outro della Camera.
 */
const FINALE_IMAGES = [finaleAcqua, finaleOmbre, finaleIngranaggi, finaleStelle, visir];

/** Le tavole dopo il riepilogo (`story.finale.epilogue`), prima della chiusa. */
const EPILOGUE_IMAGES = [finaleDestino, finaleAlba];

interface CatalogPlate {
  alt: string;
  text: string;
}

/** Le tavole di una chiave del catalogo (testi) con le loro immagini, nell'ordine. */
const withImages = (key: string, images: string[]): TalePlate[] =>
  catalogValue<CatalogPlate[]>(key).map((plate, i) => ({ image: images[i] ?? cover, ...plate }));

/** Il prologo nella lingua del gioco: immagini qui, testi nel catalogo. */
const prologuePlates = (): TalePlate[] => withImages("story.prologue.plates", PROLOGUE_IMAGES);

/** La tavola di ogni passaggio, per slug del capitolo appena finito. */
const PASSAGE_IMAGES: Record<string, string> = {
  corte,
  cucina,
  fontane,
  bazar,
  torre,
  specchi,
  hammam: campane,
  osservatorio,
  tesoro,
  madrasa,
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
  /** Solo per il finale: vero se il ladro ha svuotato la stanza segreta del tesoro. */
  treasure?: boolean;
  /** Solo per il finale: ricomincia la partita dalla prima pagina. */
  restart?: () => void;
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
  // Visto solo quando finisce o si salta: chi ricarica a metà (o sulla
  // copertina) lo ritrova alla visita successiva.
  const done = (): void => {
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Senza localStorage il prologo si ripresenta alla prossima visita.
    }
    onDone();
  };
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
        ? done()
        : showArrival(() => {
            release();
            done();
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
    finaleStory(onDone, room.treasure, room.restart);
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

/**
 * Le tavole dopo il riepilogo: il destino del Visir, l'alba e la chiusa di
 * Sherazade. Il finale è doppio: all'alba il ladro esce a mani vuote oppure,
 * se ha trovato la stanza segreta del tesoro, con le tasche piene.
 */
function finaleStory(onDone: () => void, treasure = false, restart?: () => void): void {
  const epilogue = withImages("story.finale.epilogue", EPILOGUE_IMAGES);
  const dawn = epilogue[1];
  if (treasure && dawn) epilogue[1] = { ...dawn, text: t("story.finale.dawnTreasure") };
  showTale({
    label: t("story.finale.closeLabel"),
    variant: "is-finale",
    plates: [
      ...epilogue,
      { image: cover, alt: t("story.finale.closeAlt"), text: t("story.finale.close") },
    ],
    // Alla fine si può ricominciare il libro dalla prima pagina; «Chiudi il
    // libro» lascia il giocatore nella Camera.
    finalLabel: t(restart ? "story.finale.restart" : "story.finale.closeButton"),
    finalSkipLabel: restart ? t("story.finale.closeButton") : undefined,
    musicFrom: 150,
    ...victory(),
    onDone: (skipped) => (skipped || !restart ? onDone() : restart()),
  });
}

/**
 * L'ultima tavola della demo (`demo.ts`): Sherazade annuncia al Sultano che la
 * storia proseguirà. Come il finale, si può ricominciare dalla prima pagina;
 * «Chiudi il libro» lascia il giocatore nella stanza.
 */
export function showDemoEnd(restart: () => void): void {
  showTale({
    label: t("story.demoEnd.label"),
    variant: "is-finale",
    plates: [{ image: plate1, alt: t("story.demoEnd.alt"), text: t("story.demoEnd.text") }],
    finalLabel: t("story.finale.restart"),
    finalSkipLabel: t("story.finale.closeButton"),
    musicFrom: 150,
    onDone: (skipped) => {
      if (!skipped) restart();
    },
  });
}

/**
 * Il finale: il palazzo riparte in sei tavole, poi il dialogo a tutto schermo
 * (come l'arrivo) con il brano che continua, il riepilogo e le ultime tavole.
 * «Salta» nelle tavole porta al dialogo, che non si perde mai.
 */
function showFinale(
  room: PassageRoom,
  onDone: () => void,
  beforeStory?: (showStory: () => void) => void,
): void {
  const showStory = (): void => finaleStory(onDone, room.treasure, room.restart);
  const afterTale = (): void => {
    if (beforeStory) beforeStory(showStory);
    else showStory();
  };
  showTale({
    label: t("story.finale.label"),
    variant: "is-finale",
    plates: [
      { image: mechanism, alt: t("story.finale.outroAlt"), text: room.outro },
      ...withImages("story.finale.plates", FINALE_IMAGES),
    ],
    finalLabel: t("story.finale.next"),
    credit: t("story.finale.credit"),
    musicFrom: 120,
    ...victory(),
    keepMusic: true,
    // Il dialogo (il Custode, il ladro e il suo «lavoro senza matematica») si
    // vede anche se si saltano le tavole.
    onDone: (_skipped, release) =>
      showDialogue({
        lines: room.dialogue,
        label: t("story.finale.dialogueLabel"),
        finalLabel: t("story.finale.dialogueNext"),
        variant: "book",
        onDone: () => {
          release();
          afterTale();
        },
      }),
  });
}
