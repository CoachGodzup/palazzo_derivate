import clickUrl from "../game/assets/audio/sfx/click.mp3";
import completeUrl from "../game/assets/audio/sfx/complete.mp3";
import hintUrl from "../game/assets/audio/sfx/hint.mp3";
import openUrl from "../game/assets/audio/sfx/open.mp3";
import solvedUrl from "../game/assets/audio/sfx/solved.mp3";
import unlockUrl from "../game/assets/audio/sfx/unlock.mp3";
import wrongUrl from "../game/assets/audio/sfx/wrong.mp3";
import musicUrl from "./assets/music/shadow-of-the-caliph.mp3";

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
  if (value) stopMusic(0);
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

// --- Colonna sonora ------------------------------------------------------------

/** _The Shadow of the Caliph_, gritz16: in loop durante la partita, sotto gli effetti. */
const MUSIC_VOLUME = 0.32;
const FADE_MS = 1200;

let musicMuted = localStorage.getItem("deriv-fighter-musica") === "off";
let music: HTMLAudioElement | null = null;
let fadeTimer = 0;

export function isMusicMuted(): boolean {
  return musicMuted;
}

export function setMusicMuted(value: boolean): void {
  musicMuted = value;
  localStorage.setItem("deriv-fighter-musica", value ? "off" : "on");
  if (value) stopMusic(0);
}

function fadeTo(target: number, ms: number, done?: () => void): void {
  window.clearInterval(fadeTimer);
  if (!music) return;
  const track = music;
  const start = track.volume;
  const began = performance.now();
  fadeTimer = window.setInterval(() => {
    const t = ms > 0 ? Math.min(1, (performance.now() - began) / ms) : 1;
    track.volume = start + (target - start) * t;
    if (t >= 1) {
      window.clearInterval(fadeTimer);
      done?.();
    }
  }, 40);
}

/** Parte dall'inizio a ogni partita; va chiamata da un gesto (il pulsante Combatti). */
export function startMusic(): void {
  if (muted || musicMuted) return;
  music ??= new Audio(musicUrl);
  music.loop = true;
  music.currentTime = 0;
  music.volume = 0;
  void music.play().catch(() => undefined);
  fadeTo(MUSIC_VOLUME, FADE_MS);
}

export function stopMusic(ms = FADE_MS): void {
  if (!music) return;
  const track = music;
  fadeTo(0, ms, () => track.pause());
}
