/**
 * Modalità anteprima: serve a rivedere le sale una dopo l'altra mentre si
 * disegnano, finché non c'è il pannello docente.
 *
 * È accesa solo finché `?anteprima` è nell'indirizzo: la barra lo conserva
 * passando da un capitolo all'altro, «Esci» lo toglie. Mostra
 * una barra con capitolo precedente e successivo, l'elenco dei capitoli e un
 * interruttore che accende o spegne tutta la scena. L'interruttore non salva
 * progressi: la scena accesa è solo un'anteprima visiva. Il pulsante
 * «Completa», invece, risolve davvero tutti i meccanismi della stanza (serve
 * per provare finale e capitolo successivo; da togliere nella versione finale).
 *
 * Scorciatoie (fuori dai campi di testo e con i dialoghi chiusi): `[` e `]`
 * cambiano capitolo, `L` accende o spegne la scena.
 */

interface PreviewRoom {
  slug: string;
  number: number;
  name: string;
}

const param = new URLSearchParams(window.location.search).get("anteprima");

/** Vero se l'indirizzo chiede l'anteprima (`?anteprima`, non `?anteprima=0`). */
export const isPreview = param !== null && param !== "0";

/** L'indirizzo di un capitolo, con l'anteprima se è accesa. */
export function roomSearch(slug: string, preview = isPreview): string {
  return `?stanza=${encodeURIComponent(slug)}${preview ? "&anteprima" : ""}`;
}

function go(slug: string, preview = isPreview): void {
  window.location.search = roomSearch(slug, preview);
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

  const back = button("Capitolo precedente ([)", "‹", () => {
    if (previous) go(previous.slug);
  });
  back.disabled = !previous;
  const forward = button("Capitolo successivo (])", "›", () => {
    if (next) go(next.slug);
  });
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
  const exit = button("Esci dall'anteprima", "✕", () => go(currentSlug, false));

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
