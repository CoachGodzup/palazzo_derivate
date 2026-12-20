/**
 * Musica, suoni d'ambiente ed effetti del gioco (`docs/design/audio.md`).
 *
 * I file stanno in `assets/audio/`: basta aggiungerne o toglierne uno, il
 * codice li trova da sé. Se un file manca il gioco resta in silenzio, senza
 * errori. L'audio parte solo dopo il primo gesto del giocatore, come chiedono
 * i browser, e non serve mai per capire l'esito di un enigma.
 */

/** Nomi degli effetti: `assets/audio/sfx/<nome>.mp3` (oppure `.ogg`). */
export type Sfx =
  "click" | "open" | "close" | "page" | "hint" | "wrong" | "solved" | "unlock" | "complete";

/** Volume di ciascun effetto, per bilanciare file nati con livelli diversi. */
const SFX_GAIN: Record<Sfx, number> = {
  click: 0.12,
  open: 0.35,
  close: 0.35,
  page: 0.45,
  hint: 0.8,
  wrong: 0.45,
  solved: 0.7,
  unlock: 0.8,
  complete: 0.8,
};

const MUSIC_VOLUME = 0.32;
const AMBIENT_VOLUME = 0.22;
const AMBIENT_FADE_SECONDS = 4;
const SFX_VOLUME = 0.8;
const FADE_SECONDS = 2.5;

export const AUDIO_KEYS = {
  master: "palazzo-derivate:audio",
  music: "palazzo-derivate:audio:musica",
  sfx: "palazzo-derivate:audio:effetti",
  ambient: "palazzo-derivate:audio:ambiente",
} as const;

/** Stato della stanza per il suono d'ambiente: meccanismi spenti o stanza riaccesa. */
export type AmbientState = "spento" | "acceso";

type Channel = keyof typeof AUDIO_KEYS;

/** Da `./assets/audio/sfx/click.mp3` a `click`; a parità di nome vince l'mp3. */
function byName(files: Record<string, string>): Map<string, string> {
  const map = new Map<string, string>();
  const entries = Object.entries(files).sort(
    ([a], [b]) => (a.endsWith(".mp3") ? 1 : 0) - (b.endsWith(".mp3") ? 1 : 0),
  );
  for (const [path, url] of entries) {
    const name = path
      .split("/")
      .pop()
      ?.replace(/\.(mp3|ogg)$/, "");
    if (name) map.set(name, url);
  }
  return map;
}

const SFX_FILES = byName(
  import.meta.glob<string>("./assets/audio/sfx/*.{mp3,ogg}", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);
const MUSIC_FILES = byName(
  import.meta.glob<string>("./assets/audio/music/*.{mp3,ogg}", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);

const AMBIENT_FILES = byName(
  import.meta.glob<string>("./assets/audio/ambient/*.{mp3,ogg}", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);

/** Quel che serve di una stanza per sceglierne i suoni d'ambiente. */
export interface AmbientRoom {
  slug: string;
  theme: string;
  /** Fondo condiviso da più stanze, per esempio `chiusa` per le sale al chiuso. */
  ambient?: string;
}

/**
 * Fondo d'ambiente di un capitolo in uno stato: `ambient/<slug>-<stato>.mp3`,
 * altrimenti il fondo condiviso `ambient/<fondo>-<stato>.mp3` (o, se manca
 * quello dello stato, `ambient/<fondo>-spento.mp3`: una sala chiusa riaccesa
 * resta una stanza vuota, non si riempie di uccelli), altrimenti
 * `ambient/<tema>-<stato>.mp3`, altrimenti `ambient/<stato>.mp3`.
 */
export function ambientFor(
  room: AmbientRoom,
  state: AmbientState,
  files = AMBIENT_FILES,
): string | undefined {
  return (
    files.get(`${room.slug}-${state}`) ??
    (room.ambient
      ? (files.get(`${room.ambient}-${state}`) ?? files.get(`${room.ambient}-spento`))
      : undefined) ??
    files.get(`${room.theme}-${state}`) ??
    files.get(state)
  );
}

/**
 * I loop d'ambiente di un capitolo in uno stato: il fondo e, se c'è, lo strato
 * tematico `ambient/<slug>-<stato>-strato.mp3` che suona sopra.
 */
export function ambientTracks(
  room: AmbientRoom,
  state: AmbientState,
  files = AMBIENT_FILES,
): string[] {
  const layer = files.get(`${room.slug}-${state}-strato`);
  return [ambientFor(room, state, files), layer].filter((url): url is string => !!url);
}

/**
 * Brano di un capitolo: `music/<slug>.mp3`, altrimenti quello del suo tema
 * (`music/<tema>.mp3`), altrimenti il brano comune `music/palazzo.mp3`.
 */
export function musicFor(slug: string, theme: string, files = MUSIC_FILES): string | undefined {
  return files.get(slug) ?? files.get(theme) ?? files.get("palazzo");
}

/** Il brano di un momento preciso (per esempio `vittoria`), senza ripieghi. */
export function musicFile(name: string, files = MUSIC_FILES): string | undefined {
  return files.get(name);
}

function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) !== "off";
  } catch {
    return true;
  }
}

function writeFlag(key: string, on: boolean): void {
  try {
    localStorage.setItem(key, on ? "on" : "off");
  } catch {
    // Senza localStorage la scelta vale solo per questa visita.
  }
}

type AudioContextConstructor = new () => AudioContext;

class GameAudio {
  private context?: AudioContext;
  private musicGain?: GainNode;
  private sfxGain?: GainNode;
  private music?: HTMLAudioElement;
  private musicUrl?: string;
  private ambientGain?: GainNode;
  private ambientUrls: Partial<Record<AmbientState, readonly string[]>> = {};
  private ambientState: AmbientState = "spento";
  /** I loop d'ambiente che suonano (fondo e strato), ognuno col suo guadagno per le dissolvenze. */
  private readonly ambientVoices = new Map<
    string,
    { source: AudioBufferSourceNode; gain: GainNode }
  >();
  /** I loop che si stanno caricando, perché non partano due volte. */
  private readonly ambientPending = new Set<string>();
  private readonly buffers = new Map<string, Promise<AudioBuffer | null>>();
  private readonly flags: Record<Channel, boolean> = {
    master: readFlag(AUDIO_KEYS.master),
    music: readFlag(AUDIO_KEYS.music),
    sfx: readFlag(AUDIO_KEYS.sfx),
    ambient: readFlag(AUDIO_KEYS.ambient),
  };
  private readonly listeners = new Set<() => void>();
  private readonly prefetched = new Set<string>();
  private prefetching = false;
  /** Vero mentre un'altra scena (il prologo) ha una colonna sonora propria. */
  private held = false;

  /**
   * Sospende musica e ambiente della stanza, per esempio durante il prologo,
   * e li riprende con dissolvenza quando `on` torna falso. Gli effetti restano.
   */
  hold(on: boolean): void {
    this.held = on;
    this.apply();
  }

  /** Il brano impostato in questo momento, per riprenderlo dopo un cambio. */
  currentTrack(): string | undefined {
    return this.musicUrl;
  }

  /** Il brano da suonare in questo capitolo; parte al primo gesto. */
  setTrack(url: string | undefined): void {
    this.musicUrl = url;
  }

  /**
   * Cambia brano mentre si gioca: sfuma quello in corso e, dopo `silenceMs`
   * di silenzio, fa entrare `url` con la dissolvenza solita.
   */
  changeTrack(url: string | undefined, silenceMs = 0): void {
    if (url === this.musicUrl) return;
    const { context, musicGain } = this;
    const old = this.music;
    this.musicUrl = url;
    this.music = undefined;
    if (!context || !musicGain || !old) {
      this.applyMusic();
      return;
    }
    const now = context.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setValueAtTime(musicGain.gain.value, now);
    musicGain.gain.linearRampToValueAtTime(0, now + 0.6);
    window.setTimeout(
      () => {
        old.pause();
        if (this.musicUrl === url) this.applyMusic();
      },
      Math.max(650, silenceMs),
    );
  }

  /** Secondi già suonati del brano corrente, per riprenderlo altrove. */
  trackTime(): number {
    return this.music?.currentTime ?? 0;
  }

  /** I loop d'ambiente del capitolo per ciascuno stato: il fondo e l'eventuale strato. */
  setAmbientTracks(urls: Partial<Record<AmbientState, readonly string[]>>): void {
    this.ambientUrls = urls;
  }

  /** Passa al loop dello stato indicato, con una dissolvenza incrociata lenta. */
  setAmbient(state: AmbientState): void {
    this.ambientState = state;
    this.applyAmbient();
  }

  isOn(channel: Channel): boolean {
    return this.flags[channel];
  }

  set(channel: Channel, on: boolean): void {
    this.flags[channel] = on;
    writeFlag(AUDIO_KEYS[channel], on);
    // Riattivare l'audio generale con tutti i canali spenti non avrebbe effetto.
    if (channel === "master" && on && !this.flags.music && !this.flags.sfx && !this.flags.ambient) {
      this.set("music", true);
      this.set("sfx", true);
      this.set("ambient", true);
      return;
    }
    void this.unlock().then(() => this.apply());
    this.listeners.forEach((listener) => listener());
  }

  onChange(listener: () => void): void {
    this.listeners.add(listener);
  }

  /**
   * Da chiamare dentro un gesto del giocatore (clic, tasto): crea il contesto
   * audio e avvia la musica, se attiva.
   */
  async unlock(): Promise<void> {
    if (!this.context) {
      const Context =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext;
      if (!Context) return;
      try {
        this.context = new Context();
      } catch {
        return;
      }
      this.musicGain = this.context.createGain();
      this.musicGain.gain.value = 0;
      this.musicGain.connect(this.context.destination);
      this.sfxGain = this.context.createGain();
      this.sfxGain.gain.value = SFX_VOLUME;
      this.sfxGain.connect(this.context.destination);
      this.ambientGain = this.context.createGain();
      this.ambientGain.gain.value = AMBIENT_VOLUME;
      this.ambientGain.connect(this.context.destination);
    }
    if (this.context.state === "suspended" && document.visibilityState === "visible") {
      await this.context.resume().catch(() => undefined);
    }
    this.apply();
  }

  /** Con la scheda in secondo piano la musica si ferma e riprende al ritorno. */
  setHidden(hidden: boolean): void {
    if (!this.context) return;
    if (hidden) void this.context.suspend().catch(() => undefined);
    else void this.unlock();
  }

  play(name: Sfx): void {
    const { context, sfxGain } = this;
    if (!context || !sfxGain || context.state !== "running") return;
    if (!this.flags.master || !this.flags.sfx) return;
    void this.buffer(SFX_FILES.get(name)).then((buffer) => {
      if (!buffer) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      const gain = context.createGain();
      gain.gain.value = SFX_GAIN[name];
      source.connect(gain).connect(sfxGain);
      source.start();
    });
  }

  /** Carica in anticipo gli effetti, perché il primo non arrivi in ritardo. */
  async preload(): Promise<void> {
    const urls = (Object.keys(SFX_GAIN) as Sfx[]).map((name) => SFX_FILES.get(name));
    if (this.flags.master && this.flags.ambient) urls.push(...(this.ambientUrls.acceso ?? []));
    await Promise.all(urls.map((url) => this.buffer(url)));
  }

  /**
   * Scarica nella cache del browser, uno alla volta e a bassa priorità, i file
   * che serviranno fra poco (sala successiva, duello, finale). Salta i canali
   * spenti, chi ha chiesto di risparmiare dati e i file già presi; mentre suona
   * il libro aspetta la chiamata seguente.
   */
  async prefetch(next: { music: string[]; ambient: string[] }): Promise<void> {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (this.held || this.prefetching || connection?.saveData) return;
    this.prefetching = true;
    const wanted = (["music", "ambient"] as const).flatMap((channel) =>
      this.flags.master && this.flags[channel] ? next[channel] : [],
    );
    for (const url of wanted) {
      if (this.prefetched.has(url)) continue;
      this.prefetched.add(url);
      await fetch(url, { priority: "low" })
        .then((response) => response.blob())
        .catch(() => this.prefetched.delete(url));
    }
    this.prefetching = false;
  }

  private buffer(url: string | undefined): Promise<AudioBuffer | null> {
    const context = this.context;
    if (!context || !url) return Promise.resolve(null);
    let pending = this.buffers.get(url);
    if (!pending) {
      pending = fetch(url)
        .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(url))))
        .then((data) => context.decodeAudioData(data))
        .catch(() => null);
      this.buffers.set(url, pending);
    }
    return pending;
  }

  private apply(): void {
    this.applyMusic();
    this.applyAmbient();
  }

  /** I loop d'ambiente che dovrebbero suonare adesso. */
  private wantedAmbient(): readonly string[] {
    const wanted = !this.held && this.flags.master && this.flags.ambient;
    return wanted ? (this.ambientUrls[this.ambientState] ?? []) : [];
  }

  /**
   * Suona i loop d'ambiente dello stato corrente (fondo e strato) e sfuma
   * quelli che non servono più; un loop presente in entrambi gli stati
   * continua senza interruzioni. I loop usano un buffer Web Audio, senza lo
   * stacco che `<audio loop>` lascia fra la fine e l'inizio di un mp3, e
   * saltano i pochi millesimi di silenzio che l'encoder aggiunge ai due capi.
   */
  private applyAmbient(): void {
    const { context, ambientGain } = this;
    if (!context || !ambientGain) return;
    const urls = this.wantedAmbient();
    // Dissolvenza lenta fra i due stati, più breve all'ingresso e allo spegnimento.
    const crossfade = this.ambientVoices.size > 0;
    const fadeOut = urls.length ? AMBIENT_FADE_SECONDS : 0.6;
    const fadeIn = crossfade ? AMBIENT_FADE_SECONDS : 2;
    const now = context.currentTime;
    for (const [url, voice] of this.ambientVoices) {
      if (urls.includes(url)) continue;
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
      voice.gain.gain.linearRampToValueAtTime(0, now + fadeOut);
      voice.source.stop(now + fadeOut + 0.1);
      this.ambientVoices.delete(url);
    }
    for (const url of urls) {
      if (this.ambientVoices.has(url) || this.ambientPending.has(url)) continue;
      this.ambientPending.add(url);
      void this.buffer(url).then((buffer) => {
        this.ambientPending.delete(url);
        // Nel frattempo lo stato può essere cambiato: suona solo se serve ancora.
        if (!buffer || this.ambientVoices.has(url) || !this.wantedAmbient().includes(url)) return;
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const trim = Math.min(0.03, buffer.duration / 10);
        source.loopStart = trim;
        source.loopEnd = buffer.duration - trim;
        const gain = context.createGain();
        const start = context.currentTime;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(1, start + fadeIn);
        source.connect(gain).connect(ambientGain);
        source.start(start, trim);
        this.ambientVoices.set(url, { source, gain });
      });
    }
  }

  /** Accende o spegne la musica secondo le scelte del giocatore, con dissolvenza. */
  private applyMusic(): void {
    const { context, musicGain } = this;
    if (!context || !musicGain || !this.musicUrl) return;
    const wanted = !this.held && this.flags.master && this.flags.music;
    const now = context.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setValueAtTime(musicGain.gain.value, now);
    if (!wanted) {
      musicGain.gain.linearRampToValueAtTime(0, now + 0.4);
      const music = this.music;
      window.setTimeout(() => {
        if (this.held || !(this.flags.master && this.flags.music)) music?.pause();
      }, 450);
      return;
    }
    if (!this.music) {
      this.music = new Audio(this.musicUrl);
      this.music.loop = true;
      this.music.preload = "auto";
      // Il volume passa dal nodo di guadagno: su iOS `audio.volume` non ha effetto.
      context.createMediaElementSource(this.music).connect(musicGain);
    }
    void this.music.play().catch(() => undefined);
    musicGain.gain.linearRampToValueAtTime(MUSIC_VOLUME, now + FADE_SECONDS);
  }
}

export const gameAudio = new GameAudio();
