import clickUrl from "../game/assets/audio/sfx/click.mp3";
import completeUrl from "../game/assets/audio/sfx/complete.mp3";
import hintUrl from "../game/assets/audio/sfx/hint.mp3";
import openUrl from "../game/assets/audio/sfx/open.mp3";
import solvedUrl from "../game/assets/audio/sfx/solved.mp3";
import unlockUrl from "../game/assets/audio/sfx/unlock.mp3";
import wrongUrl from "../game/assets/audio/sfx/wrong.mp3";

/** Effetti Kenney (CC0) del Palazzo, già registrati in `game/CREDITS.md`. */
const SOURCES = {
  click: clickUrl,
  correct: solvedUrl,
  wrong: wrongUrl,
  attack: openUrl,
  ready: unlockUrl,
  special: hintUrl,
  end: completeUrl,
} as const;

export type Sound = keyof typeof SOURCES;

let muted = localStorage.getItem("deriv-fighter-muto") === "1";

export function isMuted(): boolean {
  return muted;
}

export function setMuted(value: boolean): void {
  muted = value;
  localStorage.setItem("deriv-fighter-muto", value ? "1" : "0");
}

/** `pitch` alza il suono: la combo cresce anche all'orecchio. */
export function play(sound: Sound, pitch = 1, volume = 0.6): void {
  if (muted) return;
  const audio = new Audio(SOURCES[sound]);
  audio.volume = volume;
  audio.preservesPitch = false;
  audio.playbackRate = pitch;
  void audio.play().catch(() => undefined);
}
