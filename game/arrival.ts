/**
 * L'arrivo (documento di progetto, §7): la fuga sui tetti, la porta che si
 * chiude alle spalle del ladro e l'incontro con il Custode nella Corte delle
 * Meridiane. Viene dopo il prologo di Sherazade, a tutto schermo; «Salta» ed
 * Esc lo chiudono sempre. È il copione del documento accorciato: alcune
 * battute sono tolte, quelle rimaste sono alla lettera; le righe di racconto
 * riassumono le didascalie di scena.
 */
import { showDialogue, type DialogueLine } from "./dialogue";

export const ARRIVAL: DialogueLine[] = [
  {
    who: "racconto",
    text: "Il ladro aveva appena commesso un furto, e le guardie lo inseguivano sui tetti della città.",
  },
  {
    who: "ladro",
    text: "Per tutti i geni della lampada! Dovevo proprio scegliere la casa del capitano delle guardie?",
  },
  { who: "ladro", text: "Magnifico! Un palazzo deserto. Mi nascondo qui." },
  {
    who: "racconto",
    text: "Entrò. La porta sbatté con violenza alle sue spalle, e non si riaprì più.",
  },
  { who: "ladro", text: "Ah. Padroni di casa poco socievoli." },
  { who: "custode", text: "Fermati! Chi sei?" },
  { who: "ladro", text: "Uno che cerca l'uscita." },
  { who: "custode", text: "Impossibile. Il palazzo è prigioniero del Tempo." },
  { who: "ladro", text: "Capisco. E chi è il responsabile?" },
  { who: "custode", text: "Il Visir." },
  { who: "ladro", text: "Naturalmente. Mai una volta che sia colpa del portiere!" },
  { who: "custode", text: "Poche ciance. Vuoi uscire di qui?" },
  { who: "ladro", text: "Naturalmente!" },
  { who: "custode", text: "Bene, hai quattro meccanismi. Devi riattivarli." },
  { who: "voce", text: "Non tutte le porte si aprono con una chiave." },
];

/** Mostra l'arrivo e chiama `onDone` quando il giocatore lo finisce o lo salta. */
export function showArrival(onDone: () => void): void {
  showDialogue({
    lines: ARRIVAL,
    label: "L'arrivo al palazzo",
    finalLabel: "Riattiva i meccanismi",
    variant: "book",
    onDone,
  });
}
