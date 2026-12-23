// La lingua va fissata prima di tutto: tastierino e campi la leggono all'avvio.
import "./lang";
// Lo stile va caricato prima di MathLive: dichiara i suoi font statici.
import "./style.css";
import { byId as $ } from "../shared/dom";
import "mathlive";
import { Battle, type BattleEvent, type PlayerIndex } from "./battle";
import { CHARACTERS, characterById, type Character } from "./characters";
import { checkDerivativeAnswer } from "./check";
import { CpuController, type CpuLevel } from "./cpu";
import { seededRandom, type Exercise } from "./exercises";
import { Panel, portrait } from "./panel";
import {
  isMusicMuted,
  isMuted,
  play,
  setMusicMuted,
  setMuted,
  startMusic,
  stopMusic,
} from "./sound";

type Mode = "2p" | CpuLevel;

const params = new URLSearchParams(location.search);
const choice: { mode: Mode; characters: [string, string] } = {
  mode: "normale",
  characters: ["newton", "leibniz"],
};

let battle: Battle | null = null;
let cpu: CpuController | null = null;
let panels: [Panel, Panel] | null = null;
let lastFrame = 0;
let lastSecond = -1;
let frame = 0;

// --- Selezione ---------------------------------------------------------------

/** Lato che sta scegliendo: dopo il giocatore 1 tocca al 2 (o alla CPU). */
let active: PlayerIndex = 0;
/** Anteprima al passaggio del mouse, prima della conferma. */
const preview: [string | null, string | null] = [null, null];

function shownId(side: PlayerIndex): string {
  return preview[side] ?? choice.characters[side];
}

function setupGrid(): void {
  const grid = $("grid");
  const tiles = CHARACTERS.map((character) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.dataset.id = character.id;
    tile.style.setProperty("--hue", String(character.hue));
    tile.setAttribute("aria-label", `${character.name}, ${character.years}, ${character.place}`);
    const name = document.createElement("span");
    name.className = "tile-name";
    name.textContent = character.name;
    tile.append(portrait(character, 0), name);
    const hover = (): void => {
      preview[active] = character.id;
      renderRosters();
    };
    tile.addEventListener("mouseenter", hover);
    tile.addEventListener("focus", hover);
    tile.addEventListener("click", () => {
      choice.characters[active] = character.id;
      preview[active] = null;
      play("click", 1, 0.3);
      if (active === 0) active = 1;
      renderRosters();
    });
    return tile;
  });
  grid.replaceChildren(...tiles);
  grid.addEventListener("mouseleave", () => {
    preview[0] = preview[1] = null;
    renderRosters();
  });
  // Frecce: spostano il cursore sulla griglia.
  grid.addEventListener("keydown", (event) => {
    const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const step: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -cols,
      ArrowDown: cols,
    };
    const delta = step[event.key];
    if (delta === undefined) return;
    const index = tiles.indexOf(document.activeElement as HTMLButtonElement);
    const next = tiles[index + delta];
    if (next) {
      event.preventDefault();
      next.focus();
    }
  });
  for (const side of [0, 1] as const) {
    $(`pick-${side}`).addEventListener("click", () => {
      active = side;
      renderRosters();
    });
  }
}

const pickLabel = (side: PlayerIndex): string => {
  if (side === 0) return "Giocatore 1";
  return choice.mode === "2p" ? "Giocatore 2" : `CPU ${choice.mode}`;
};

function renderRosters(): void {
  const secondName = choice.mode === "2p" ? "G2" : "CPU";
  for (const side of [0, 1] as const) {
    const character = characterById(shownId(side));
    const box = $(`pick-${side}`);
    box.style.setProperty("--hue", String(character.hue));
    box.classList.toggle("is-active", active === side);
    box.replaceChildren();
    const tag = document.createElement("span");
    tag.className = "pick-tag";
    tag.textContent = pickLabel(side);
    const name = document.createElement("strong");
    name.className = "pick-name";
    name.textContent = character.name;
    const meta = document.createElement("span");
    meta.className = "pick-meta";
    meta.textContent = `${character.years} · ${character.place}`;
    const bio = document.createElement("p");
    bio.className = "pick-bio";
    bio.textContent = character.bio;
    box.append(tag, portrait(character, side), name, meta, bio);
  }
  for (const tile of document.querySelectorAll<HTMLElement>("#grid .tile")) {
    const id = tile.dataset.id;
    const cursors = ([0, 1] as const).filter((side) => shownId(side) === id);
    tile.dataset.cursor = cursors.join(" ");
    tile.dataset.tag = cursors.map((side) => (side === 0 ? "G1" : secondName)).join("+");
  }
  $("grid-title").textContent = `Scegli: ${active === 0 ? "Giocatore 1" : secondName}`;
  $("grid-title").style.setProperty("--accent", active === 0 ? "var(--p1)" : "var(--p2)");
}

function setupSelect(): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>(".mode")) {
    button.addEventListener("click", () => {
      choice.mode = button.dataset.mode as Mode;
      for (const other of document.querySelectorAll(".mode")) {
        other.setAttribute("aria-pressed", String(other === button));
      }
      renderRosters();
    });
  }
  const mute = $<HTMLButtonElement>("mute");
  const syncMute = (): void => {
    mute.textContent = isMuted() ? "Audio: spento" : "Audio: acceso";
    mute.setAttribute("aria-pressed", String(isMuted()));
  };
  const music = $<HTMLButtonElement>("music");
  const syncMusic = (): void => {
    const off = isMusicMuted();
    music.textContent = off ? "Musica: spenta" : "Musica: accesa";
    music.setAttribute("aria-pressed", String(off));
    music.disabled = isMuted();
  };
  mute.addEventListener("click", () => {
    setMuted(!isMuted());
    syncMute();
    syncMusic();
  });
  music.addEventListener("click", () => {
    setMusicMuted(!isMusicMuted());
    syncMusic();
  });
  syncMute();
  syncMusic();
  $("fight").addEventListener("click", startBattle);
  $("rematch").addEventListener("click", startBattle);
  $("change").addEventListener("click", () => show("select"));
  setupGrid();
  renderRosters();
}

function show(screen: "select" | "arena" | "results"): void {
  for (const id of ["select", "arena", "results"]) $(id).hidden = id !== screen;
}

// --- Partita -----------------------------------------------------------------

function label(side: PlayerIndex): string {
  if (side === 0) return "G1";
  return choice.mode === "2p" ? "G2" : "CPU";
}

function startBattle(): void {
  startMusic();
  const characters: [Character, Character] = [
    characterById(choice.characters[0]),
    characterById(choice.characters[1]),
  ];
  const seed = Number(params.get("seme")) || Date.now();
  battle = new Battle(characters, seed);
  cpu = choice.mode === "2p" ? null : new CpuController(1, choice.mode, seededRandom(seed + 7));
  const current = battle;
  const panelFor = (side: PlayerIndex): Panel =>
    new Panel(current.players[side], side === 1 && cpu !== null, label(side), {
      submit: (answer) => submit(side, answer),
      skip: () => dispatch(current.skip(side)),
      special: () => dispatch(current.activateSpecial(side)),
    });
  panels = [panelFor(0), panelFor(1)];
  $("panels").replaceChildren(...panels.map((panel) => panel.root));
  for (const side of [0, 1] as const) {
    $(`name-${side}`).textContent = `${label(side)} · ${characters[side].name}`;
    shown[side] = current.players[side].exercise;
    panels[side].showExercise(current.players[side].exercise, null, current.attacksEnabled);
    panels[side].setEnabled(false);
  }
  $("arena").dataset.mode = choice.mode;
  show("arena");
  lastSecond = -1;
  lastFrame = performance.now();
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(loop);
  if (params.has("debug")) Object.assign(window, { derivFighter: { battle, cpu } });
}

function submit(side: PlayerIndex, answer: string): void {
  if (battle?.status !== "playing") return;
  const status = checkDerivativeAnswer(answer, battle.players[side].exercise);
  if (status === "syntax_error" || status === "unsupported_expression") {
    // Una formula incompleta non è un errore di matematica: la combo resta.
    panels?.[side].showSyntax();
    return;
  }
  dispatch(battle.answer(side, status === "correct"));
}

/** Esercizio mostrato in ciascun pannello. */
const shown: [Exercise | null, Exercise | null] = [null, null];

function dispatch(events: BattleEvent[]): void {
  if (!battle || !panels) return;
  const { players } = battle;
  const answered = (player: PlayerIndex): Exercise => shown[player] ?? players[player].exercise;
  for (const event of events) {
    switch (event.type) {
      case "playing":
        $("countdown").textContent = "FIGHT!";
        $("countdown").classList.add("go");
        window.setTimeout(() => {
          $("countdown").textContent = "";
          $("countdown").classList.remove("go");
        }, 700);
        for (const panel of panels) panel.setEnabled(true);
        panels[0].focus();
        break;
      case "exercise":
        panels[event.player].showExercise(event.exercise, event.attack, battle.attacksEnabled);
        shown[event.player] = event.exercise;
        break;
      case "correct":
        // Gli eventi arrivano prima del cambio di esercizio: `shown` è ancora quello risolto.
        if (panels[event.player].isCpu) panels[event.player].showCpuAnswer(answered(event.player));
        panels[event.player].showPoints(event.points, event.multiplier, event.bonus);
        play("correct", 1 + 0.07 * Math.min(event.combo - 1, 6));
        break;
      case "wrong":
        // Gli eventi arrivano prima del cambio di esercizio: `shown` è ancora quello sbagliato.
        panels[event.player].showWrong(event.lostCombo, answered(event.player));
        play("wrong", 1, 0.45);
        break;
      case "skip":
        panels[event.player].showSkip(answered(event.player));
        break;
      case "attack": {
        const target = event.from === 0 ? 1 : 0;
        if (event.blocked) panels[event.from].blockedAttack();
        else {
          panels[target].incomingAttack(event.level);
          play("attack", event.level === "medium" ? 1 : 0.85);
        }
        break;
      }
      case "special-ready":
        panels[event.player].specialReady(battle.canUseSpecial(event.player));
        play("ready", 1, 0.5);
        break;
      case "special":
        panels[event.player].showReveal(event.reveal);
        play("special");
        break;
      case "finished":
        finish(event.winner);
        break;
    }
  }
}

function loop(now: number): void {
  if (!battle || !panels) return;
  const ms = now - lastFrame;
  lastFrame = now;
  const countdownBefore = battle.status === "countdown";
  const events = battle.advance(ms);
  if (cpu) events.push(...cpu.update(battle, ms));
  dispatch(events);
  renderHud(countdownBefore);
  if (battle.status !== "finished") frame = requestAnimationFrame(loop);
}

function renderHud(counting: boolean): void {
  if (!battle || !panels) return;
  if (counting && battle.status === "countdown") {
    const n = Math.ceil(battle.countdown / 1000);
    const text = String(n);
    if ($("countdown").textContent !== text) {
      $("countdown").textContent = text;
      play("click", 0.8, 0.5);
    }
  }
  const seconds = Math.ceil(battle.remaining / 1000);
  const timer = $("timer");
  if (seconds !== lastSecond) {
    lastSecond = seconds;
    timer.textContent = String(seconds);
    timer.classList.toggle("is-low", seconds <= 10);
  }
  for (const side of [0, 1] as const) {
    $(`score-${side}`).textContent = battle.players[side].score.toLocaleString("it-IT");
    panels[side].render(side === 1 && cpu ? cpu.progress : 0, battle.canUseSpecial(side));
  }
}

function finish(winner: PlayerIndex | null): void {
  if (!battle || !panels) return;
  for (const panel of panels) panel.setEnabled(false);
  $("countdown").textContent = "TEMPO!";
  $("countdown").classList.add("go");
  play("end");
  stopMusic();
  const done = battle;
  window.setTimeout(() => {
    $("countdown").textContent = "";
    $("countdown").classList.remove("go");
    showResults(done, winner);
  }, 1400);
}

function showResults(done: Battle, winner: PlayerIndex | null): void {
  $("winner").textContent =
    winner === null
      ? "Pareggio!"
      : `Vince ${done.players[winner].character.name} (${label(winner)})`;
  $("results").dataset.winner = winner === null ? "none" : String(winner);
  $("result-cards").replaceChildren(
    ...done.players.map((player) => {
      const { stats } = player;
      const answers = stats.correct + stats.wrong;
      const card = document.createElement("section");
      card.className = `result-card side-${player.index}${winner === player.index ? " is-winner" : ""}`;
      card.style.setProperty("--hue", String(player.character.hue));
      const rows: [string, string][] = [
        ["Termini in catena", String(player.chain.length)],
        ["Termini risolti", String(stats.correct)],
        ["Passati", String(stats.skipped)],
        ["Errori", String(stats.wrong)],
        ["Combo massima", String(stats.maxCombo)],
        ["Precisione", answers ? `${Math.round((100 * stats.correct) / answers)}%` : "—"],
        ...(done.attacksEnabled
          ? ([["Attacchi inviati", String(stats.attacksSent)]] as [string, string][])
          : []),
        ...(player.character.ability
          ? ([["Tecniche speciali", String(stats.specials)]] as [string, string][])
          : []),
      ];
      card.innerHTML = `
        <p class="result-label">${label(player.index)}</p>
        <h3>${player.character.name}</h3>
        <p class="result-score">${player.score.toLocaleString("it-IT")}<small> punti</small></p>
        <dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
      card.prepend(portrait(player.character, player.index));
      return card;
    }),
  );
  show("results");
  $<HTMLButtonElement>("rematch").focus();
}

setupSelect();
