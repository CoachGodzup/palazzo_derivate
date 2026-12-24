/**
 * Il duello del bazar (`docs/design/duello-del-bazar.md`): dopo la Galleria
 * degli Specchi il Visir sfida il ladro a una gara di derivate a tempo, col motore
 * di Derivator. In palio la borsa del ladro e il sigillo del Visir; l'esito migliore
 * decide il finale (col bottino o a mani vuote).
 *
 * Qui il racconto: la sfida, l'arena (`arena.ts`) e la chiusa, a tutto schermo.
 * Il duello non blocca mai: si può saltare (vale come sconfitta) e riprovare.
 */
import type { DuelOutcome } from "../../fighter/duel";
import { DUEL_AFTER, duelThemes, themesSeen } from "../../fighter/themes";
import { catalogValue, t } from "../../shared/i18n";
import { sessionSettings } from "../config/session";
import { storyMusic } from "../story/book";
import { showDialogue, type DialogueLine } from "../story/dialogue";
import { openArena } from "./arena";

/** Da dove parte il tema del racconto nel duello (i passaggi partono da punti diversi). */
const STORY_FROM = 95;
/** Sfuma in fretta: subito dopo entra il brano del duello. */
const STORY_FADE_MS = 900;

type Scene = "intro" | "won" | "lost" | "skipped";

const CLOSING: Record<DuelOutcome, Scene> = {
  vinto: "won",
  perso: "lost",
  saltato: "skipped",
};

export interface DuelOptions {
  /** Chiamata alla fine della chiusa, qualunque sia l'esito. */
  onDone: () => void;
}

/** `?duello` apre il duello subito, per provarlo. */
export const duelRequested = (): boolean =>
  new URLSearchParams(window.location.search).has("duello");

/** Apre il duello con le impostazioni della sessione (bonus, durata, temi). */
export function openDuel({ onDone }: DuelOptions): void {
  const { duel: settings, themes: allowed } = sessionSettings();
  const themes = duelThemes(themesSeen(DUEL_AFTER), allowed);
  tell("intro", settings.seconds, () => {
    openArena({
      themes,
      settings,
      // Si racconta questo tentativo; il migliore, salvato a parte, decide il finale.
      onClosed: (outcome) => tell(CLOSING[outcome], settings.seconds, onDone),
    });
  });
}

/** Una scena del racconto, col tema dei passaggi; nell'arena suona il brano del duello. */
function tell(scene: Scene, seconds: number, onDone: () => void): void {
  const story = storyMusic(STORY_FROM);
  story.start();
  showDialogue({
    lines: lines(scene, seconds),
    label: t("duel.title"),
    ...(scene === "intro" ? { finalLabel: t("duel.accept") } : {}),
    variant: "book",
    onDone: () => {
      void story.stop(STORY_FADE_MS);
      onDone();
    },
  });
}

/** Le battute, con la durata scelta dal docente scritta in lettere. */
function lines(scene: Scene, seconds: number): DialogueLine[] {
  const word =
    catalogValue<Record<string, string>>("duel.secondsWords")[seconds] ?? String(seconds);
  const capital = word.charAt(0).toUpperCase() + word.slice(1);
  return catalogValue<DialogueLine[]>(`duel.lines.${scene}`).map((line) => ({
    ...line,
    text: line.text.replaceAll("{Secondi}", capital).replaceAll("{secondi}", word),
  }));
}
