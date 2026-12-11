/**
 * Modalità anteprima: serve a rivedere le sale una dopo l'altra mentre si
 * disegnano, finché non c'è il pannello docente.
 *
 * Si accende con `?anteprima` nell'indirizzo e resta accesa per la scheda
 * (sessionStorage) finché non si preme «Esci» o si apre `?anteprima=0`. Mostra
 * una barra con capitolo precedente e successivo, l'elenco dei capitoli e un
 * interruttore che accende o spegne tutta la scena. L'interruttore non salva
 * progressi: la scena accesa è solo un'anteprima visiva. Il pulsante
 * «Completa», invece, risolve davvero tutti i meccanismi della stanza (serve
 * per provare finale e capitolo successivo; da togliere nella versione finale).
 *
 * Scorciatoie (fuori dai campi di testo e con i dialoghi chiusi): `[` e `]`
 * cambiano capitolo, `L` accende o spegne la scena.
 */
import "./preview.css";

const KEY = "palazzo-derivate:anteprima";

interface PreviewRoom {
  slug: string;
  number: number;
  name: string;
}

function readFlag(): boolean {
  const param = new URLSearchParams(window.location.search).get("anteprima");
  try {
    if (param === "0") window.sessionStorage.removeItem(KEY);
    else if (param !== null) window.sessionStorage.setItem(KEY, "1");
    return window.sessionStorage.getItem(KEY) === "1";
  } catch {
    return param !== null && param !== "0";
  }
}

/** Vero se la scheda è in modalità anteprima. */
export const isPreview = readFlag();

function go(slug: string): void {
  window.location.search = `?stanza=${encodeURIComponent(slug)}`;
}

function button(label: string, text: string, onClick: () => void): HTMLButtonElement {
  const item = document.createElement("button");
  item.type = "button";
  item.className = "preview-button";
  item.textContent = text;
  item.setAttribute("aria-label", label);
  item.title = label;
  item.addEventListener("click", onClick);
  return item;
}

function setLit(on: boolean, toggle: HTMLButtonElement): void {
  document
    .querySelectorAll<HTMLElement>(".layer-mechanism")
    .forEach((layer) => layer.classList.toggle("is-on", on));
  document.getElementById("room-stage")?.classList.toggle("is-complete", on);
  toggle.setAttribute("aria-pressed", String(on));
  toggle.textContent = on ? "☀ Spegni" : "☀ Accendi";
}

/** Aggiunge la barra di anteprima, se la modalità è attiva. */
export function initPreview(
  rooms: PreviewRoom[],
  currentSlug: string,
  completeRoom: () => void,
  /** Strumenti in più nella barra (per esempio il debug del duello). */
  tools: readonly HTMLElement[] = [],
): void {
  if (!isPreview) return;
  const index = rooms.findIndex((room) => room.slug === currentSlug);
  const previous = rooms[index - 1];
  const next = rooms[index + 1];

  // In anteprima si entra subito nella scena.
  document.querySelector<HTMLDialogElement>("#welcome-dialog[open]")?.close();

  const bar = document.createElement("nav");
  bar.className = "preview-bar";
  bar.setAttribute("aria-label", "Anteprima delle sale");

  const title = document.createElement("span");
  title.className = "preview-title";
  title.textContent = "Anteprima";

  const select = document.createElement("select");
  select.className = "preview-select";
  select.setAttribute("aria-label", "Vai al capitolo");
  for (const room of rooms) {
    const option = document.createElement("option");
    option.value = room.slug;
    option.textContent = `${room.number} · ${room.name}`;
    option.selected = room.slug === currentSlug;
    select.append(option);
  }
  select.addEventListener("change", () => go(select.value));

  const back = button("Capitolo precedente ([)", "‹", () => previous && go(previous.slug));
  back.disabled = !previous;
  const forward = button("Capitolo successivo (])", "›", () => next && go(next.slug));
  forward.disabled = !next;
  const toggle = button("Accendi o spegni tutta la scena (L)", "", () =>
    setLit(toggle.getAttribute("aria-pressed") !== "true", toggle),
  );
  setLit(false, toggle);
  // Provvisorio: da togliere nella versione finale.
  const complete = button("Completa la stanza (risolve tutti i meccanismi)", "✓ Completa", () => {
    complete.disabled = true;
    completeRoom();
    setLit(true, toggle);
  });
  const exit = button("Esci dall'anteprima", "✕", () => {
    try {
      window.sessionStorage.removeItem(KEY);
    } catch {
      // Senza sessionStorage basta togliere il parametro dall'indirizzo.
    }
    go(currentSlug);
  });

  bar.append(title, back, select, forward, toggle, complete, ...tools, exit);
  document.body.append(bar);

  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("input, textarea, select, math-field, [contenteditable]")) return;
    if (document.querySelector("dialog[open]")) return;
    if (event.key === "[" && previous) go(previous.slug);
    else if (event.key === "]" && next) go(next.slug);
    else if (event.key.toLowerCase() === "l") toggle.click();
  });
}
