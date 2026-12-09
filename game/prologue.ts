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

const PROLOGUE: TalePlate[] = [
  {
    image: plate1,
    alt: "Sherazade, avvolta in uno scialle rosso, fra gli aranci e un pavone bianco.",
    text: "Molte sono le storie di ladri astuti e tesori nascosti. Poche, però, raccontano di un ladro che cercò una borsa d'oro e finì per perdere persino la strada di casa...",
  },
  {
    image: mechanism,
    alt: "Un orologio ad acqua a forma di elefante, con una torre, figure meccaniche, un serpente e un uccello sulla cupola.",
    text: "Secoli prima, un grande matematico e astronomo aveva costruito un palazzo che era una macchina meravigliosa. Al centro batteva il Meccanismo del Tempo: non creava il tempo, ne mostrava il ritmo.",
  },
  {
    image: plate2,
    alt: "Un uomo potente avvolto in un mantello scuro, sotto un cielo immobile.",
    text: "Ma il Visir voleva il potere e il controllo del Tempo. Alterò il Meccanismo, e il palazzo si fermò in un istante impossibile: una goccia sopra la vasca, un ingranaggio fra due denti, le stelle ferme nel cielo.",
  },
  {
    image: plate3,
    alt: "Un uomo davanti alle mura di una città silenziosa.",
    text: "Una notte, mio Sultano, un giovane ladro correva sui tetti della città con le guardie alle calcagna. E quel palazzo gli sembrò il nascondiglio perfetto.",
  },
];

/** La tavola di ogni passaggio, per slug del capitolo appena finito. */
const PASSAGE_PLATES: Record<string, { image: string; alt: string }> = {
  corte: {
    image: corte,
    alt: "Un vecchio con il bastone cammina nel sole, e la sua ombra si allunga sul muro bianco.",
  },
  fontane: {
    image: fontane,
    alt: "Una vasca d'acqua in penombra, dietro una tenda sollevata.",
  },
  bazar: { image: bazar, alt: "Un uomo fra grandi giare di terracotta, al crepuscolo." },
  torre: {
    image: torre,
    alt: "Una sala buia piena di lanterne appese e di fumo che gira in cerchio.",
  },
  specchi: { image: specchi, alt: "Alcune donne reggono un grande specchio rotondo." },
  campane: {
    image: campane,
    alt: "Un cavaliere vola nel vento fra le nuvole, sotto la luna.",
  },
  osservatorio: {
    image: osservatorio,
    alt: "Una donna davanti a una città notturna punteggiata di luci come stelle.",
  },
  tesoro: { image: tesoro, alt: "Una caverna piena di tesori e di forzieri aperti." },
};

/** L'ultima tavola del finale (documento di progetto, §11). */
const FINALE_CLOSE =
  "E così terminò la straordinaria fuga del giovane ladro. Ma questa, mio Sultano, è un'altra storia...";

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
    label: "Prologo: Sherazade racconta al Sultano",
    plates: PROLOGUE,
    cover: {
      eyebrow: "Racconta Sherazade",
      title: "Le mille e una derivata",
      subtitle: "La straordinaria fuga del giovane ladro",
      image: cover,
      start: "Ascolta il racconto",
    },
    finalLabel: "Entra nel palazzo",
    credit: "Tavole di Edmund Dulac (1907) e di al-Jazari, Libro dei congegni meccanici (1315)",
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
    label: "Dialogo a sala completata",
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
  const plate = PASSAGE_PLATES[room.slug];
  if (!plate) {
    onDone();
    return;
  }
  showTale({
    label: "Fine del capitolo: racconta Sherazade",
    variant: "is-passage",
    plates: [{ ...plate, text: room.outro }],
    finalLabel: "Prosegui",
    // Ogni passaggio riprende il brano da un punto diverso.
    musicFrom: (room.number * 23) % 150,
    onDone,
  });
}

/** L'ultima tavola del finale (la chiusa di Sherazade). */
function finaleStory(onDone: () => void): void {
  showTale({
    label: "Finale: racconta Sherazade",
    variant: "is-finale",
    plates: [{ image: cover, alt: "Il palazzo dorato nella luce dell'alba.", text: FINALE_CLOSE }],
    finalLabel: "Chiudi il libro",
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
    label: "Finale: il Meccanismo del Tempo riparte",
    variant: "is-finale",
    plates: [
      {
        image: visir,
        alt: "Un vecchio visir dalla barba bianca, in piedi su un tappeto.",
        text: room.outro,
      },
    ],
    finalLabel: "Prosegui",
    musicFrom: 120,
    ...victory(),
    onDone: () =>
      showDialogue({
        lines: room.dialogue,
        label: "Dialogo finale",
        onDone: () => {
          if (beforeStory) beforeStory(showStory);
          else showStory();
        },
      }),
  });
}
