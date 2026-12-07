/**
 * La cornice di Sherazade (`docs/design/narrative.md`, sezioni 5 e 6): il
 * prologo, i passaggi fra i capitoli e il finale, tutti nel libro di `tale.ts`.
 *
 * - Il prologo si apre da solo la prima volta che si entra nella corte, poi
 *   con `?prologo` o dal taccuino.
 * - Il passaggio chiude ogni capitolo: una tavola con l'outro di Sherazade e
 *   la frase della Voce, prima del riepilogo.
 * - La Camera del Tempo chiude con il finale in tre tavole.
 */
import { showArrival } from "./arrival";
import { showTale, type TalePlate } from "./book";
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
import maestro from "./assets/tavole/maestro.jpg";

const SEEN_KEY = "palazzo-derivate:prologo-visto";

const PROLOGUE: TalePlate[] = [
  {
    image: plate1,
    alt: "Sherazade racconta al sultano, in una sala illuminata dalle lampade.",
    text: "È la mille-e-unesima notte, e Sherazade comincia un nuovo racconto. C'era una volta un sovrano illuminato che chiese al più grande matematico e astronomo del regno di costruirgli un palazzo: non una reggia, ma una macchina per comprendere il mondo.",
  },
  {
    image: mechanism,
    alt: "Un orologio ad acqua a forma di elefante, con una torre, figure meccaniche, un serpente e un uccello sulla cupola.",
    text: "In ogni sala il palazzo custodiva un fenomeno: l'acqua che scorre, le ombre che si spostano, le ruote che girano, il moto degli astri. Al centro batteva il Meccanismo del Tempo, che il tempo non lo possedeva: ne mostrava il ritmo.",
  },
  {
    image: plate2,
    alt: "Un uomo potente avvolto in un mantello scuro, sotto un cielo immobile.",
    text: "Ma il Visir del sovrano aveva paura di ogni cambiamento, perché ogni cambiamento gli sembrava una perdita. Una notte alterò il Meccanismo, e il palazzo si fermò a metà di un respiro: una goccia sopra la vasca, una tenda gonfia di un vento sparito, le stelle inchiodate al cielo.",
  },
  {
    image: plate3,
    alt: "Un viaggiatore davanti alle mura di una città silenziosa.",
    text: "Molti anni dopo un giovane viaggiatore, seguendo una vecchia leggenda, arrivò davanti al palazzo. Quel viaggiatore sei tu.",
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

/** Le ultime due tavole del finale; la prima è il passaggio della Camera. */
const FINALE_DAWN =
  "Fuori dal palazzo del sultano spunta l'alba, e la mille-e-unesima notte è finita. Sherazade è salva, perché il racconto non si è fermato. «Anche tu sei l'ultimo apprendista», dice a chi ascolta. «Che cosa scriverai sulla pagina bianca?»";

export interface PassageRoom {
  slug: string;
  number: number;
  outro: string;
  /** La frase della Voce al completamento, se c'è. */
  voice?: string;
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
    label: "Prologo: il racconto di Sherazade",
    plates: PROLOGUE,
    cover: {
      eyebrow: "Le Mille e Una Derivata",
      title: "Il Palazzo delle Derivate",
      subtitle: "Una storia di tempo, movimento e cambiamento",
      image: cover,
      start: "Ascolta il racconto",
    },
    finalLabel: "Entra nel palazzo",
    credit: "Tavole di Edmund Dulac (1907) e di al-Jazari, Libro dei congegni meccanici (1315)",
    onDone: (skipped) => (skipped ? onDone() : showArrival(onDone)),
  });
}

/**
 * Il passaggio che chiude un capitolo. La Camera del Tempo apre invece il
 * finale: il Visir, la Voce che si rivela, l'alba.
 */
export function showPassage(room: PassageRoom, onDone: () => void): void {
  if (room.slug === "camera") {
    showTale({
      label: "Finale: il racconto di Sherazade",
      variant: "is-finale",
      plates: [
        {
          image: visir,
          alt: "Un vecchio visir dalla barba bianca, in piedi su un tappeto.",
          text: room.outro,
        },
        {
          image: maestro,
          alt: "Una figura alata appare fra nubi dorate, sopra le colline.",
          text: "Allora la Voce del Palazzo parla un'ultima volta, e capisci di chi era la voce che hai sentito in ogni sala.",
          voice: room.voice,
        },
        { image: cover, alt: "Il palazzo dorato nella luce dell'alba.", text: FINALE_DAWN },
      ],
      finalLabel: "Chiudi il libro",
      musicFrom: 120,
      onDone,
    });
    return;
  }
  const plate = PASSAGE_PLATES[room.slug];
  if (!plate) {
    onDone();
    return;
  }
  showTale({
    label: `Fine del capitolo: il racconto di Sherazade`,
    variant: "is-passage",
    plates: [{ ...plate, text: room.outro, voice: room.voice }],
    finalLabel: "Prosegui",
    // Ogni passaggio riprende il brano da un punto diverso.
    musicFrom: (room.number * 23) % 150,
    onDone,
  });
}
