/**
 * I tre piani della scena: il cielo dietro, la sala ferma, le animazioni davanti.
 *
 * Un'animazione dentro un `<svg>` non va alla GPU: a ogni fotogramma il browser
 * ridipinge il livello che la contiene, con tutto quello che c'è sotto. Così la
 * sala si dipinge una volta sola e a ogni fotogramma si ridipinge soltanto ciò
 * che si muove (`docs/design/style.md`, sezione 5.1):
 *
 * - **cielo** (`.plane-sky`): i gruppi `data-plane="sky"` (vedi `sky()`), che
 *   stanno dietro le pareti e si vedono dalle finestre;
 * - **sala**: ciò che si disegna prima del primo elemento che si muove (di
 *   solito muri, pavimenti, motivi: il grosso del lavoro);
 * - **animazioni** (`.plane-motion`): dal primo elemento che si muove in poi,
 *   tutto, anche ciò che è fermo. L'ordine di pittura non cambia, quindi ciò
 *   che stava sopra resta sopra; quando qualcosa si muove si ridipinge il suo
 *   riquadro in questo piano, senza la sala ferma sotto.
 *
 * Si muove un elemento con un'animazione CSS infinita (letta dai fogli di
 * stile) o una superficie degli shader (`foreignObject`). Un `data-plane="still"`
 * resta nella sala ferma: serve per un'animazione che trascinerebbe nel piano
 * animato quasi tutta la sala. Nulla esce da un gruppo citato da un `<use>`.
 *
 * Ciò che si sposta porta con sé la catena dei suoi gruppi: un gemello del
 * livello (stesse classi e stesso `data-kind`) e copie vuote dei gruppi intorno
 * (trasformazioni, ritagli, classi come `when-on`), così posizione e selettori
 * CSS restano quelli di prima. Un gruppo che il CSS trasforma, anima, filtra o
 * sfuma non si divide: si sposta intero. I livelli che seguono si spostano interi.
 */

/** Dove un elemento resta: un riferimento (`url(#…)`, `<use>`) lo cerca lì. */
const DEFS = "defs, pattern, mask, clipPath, symbol, marker";
const SKY = '[data-plane="sky"]';
/** Si muove ma resta nella sala ferma (un'eccezione da motivare dove la si usa). */
const STILL = '[data-plane="still"]';

/** Divide un selettore alle virgole fuori dalle parentesi. */
function splitTop(text: string, at: (char: string) => boolean): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i] ?? "";
    if (char === "(" || char === "[") depth += 1;
    else if (char === ")" || char === "]") depth -= 1;
    else if (depth === 0 && at(char)) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** Le classi di un selettore semplice composto, fuori da `:not()`, `:is()` e attributi. */
function classesOf(compound: string): string {
  let flat = compound;
  for (let previous = ""; previous !== flat;) {
    previous = flat;
    flat = flat.replace(/\([^()]*\)/g, "");
  }
  flat = flat.replace(/\[[^\]]*\]/g, "").replace(/::?[\w-]+/g, "");
  return (flat.match(/\.[\w-]+/g) ?? []).join("");
}

/**
 * Gli elementi colpiti da un selettore, ridotti alle loro classi: da
 * `.layer.is-on .fo-glint` a `.fo-glint`. Se l'ultimo pezzo non ha classi
 * (`.hm-glyphs path`) vale il gruppo più vicino che ne ha, lungo i discendenti;
 * mai attraverso `+` o `~`, che indicano un fratello.
 */
export function subjectsOf(selectorText: string): string[] {
  const subjects: string[] = [];
  for (const selector of splitTop(selectorText, (char) => char === ",")) {
    const tokens = splitTop(selector.replace(/\s*([>+~])\s*/g, " $1 "), (char) => char === " ");
    for (let i = tokens.length - 1; i >= 0; i -= 1) {
      const token = tokens[i] ?? "";
      if (token === "+" || token === "~") break;
      if (token === ">") continue;
      const classes = classesOf(token);
      if (classes) {
        subjects.push(classes);
        break;
      }
    }
  }
  return subjects;
}

/** Ciò che i fogli di stile dicono della scena (vedi `sceneStyles`). */
export interface SceneStyles {
  /** Gli elementi con un'animazione infinita: il primo apre il piano animato. */
  moving: string;
  /**
   * Gli elementi che il CSS trasforma, anima, filtra o sfuma: non si dividono fra
   * due piani. Il loro riquadro (`transform-box: fill-box`) cambierebbe, e con
   * lui il perno di una rotazione.
   */
  whole: string;
}

const WHOLE = [
  "animationName",
  "transform",
  "transformBox",
  "transformOrigin",
  "rotate",
  "scale",
  "translate",
  "filter",
  "opacity",
] as const;

function collectRules(rules: CSSRuleList, moving: Set<string>, whole: Set<string>): void {
  for (const rule of Array.from(rules)) {
    if (rule instanceof CSSStyleRule) {
      const { style } = rule;
      const subjects = subjectsOf(rule.selectorText);
      if (style.animationIterationCount.includes("infinite")) {
        for (const subject of subjects) moving.add(subject);
      }
      if (WHOLE.some((name) => style[name] !== "")) {
        for (const subject of subjects) whole.add(subject);
      }
    } else if ("cssRules" in rule) {
      collectRules((rule as CSSGroupingRule).cssRules, moving, whole);
    }
  }
}

/** Legge dai fogli di stile caricati quali elementi si muovono e quali non si dividono. */
export function sceneStyles(sheets: Iterable<CSSStyleSheet>): SceneStyles {
  const moving = new Set<string>();
  const whole = new Set<string>();
  for (const sheet of sheets) {
    try {
      collectRules(sheet.cssRules, moving, whole);
    } catch {
      // Un foglio di un'altra origine non si legge: non riguarda la scena.
    }
  }
  // Un livello non si sposta mai intero, né il gruppo dei meccanismi.
  for (const set of [moving, whole]) {
    set.delete(".layer");
    set.delete(".place");
  }
  return { moving: [...moving].join(", "), whole: [...whole].join(", ") };
}

/** Copie vuote dei gruppi intorno agli elementi spostati, nel gemello del livello. */
function shells(layer: SVGSVGElement, twin: SVGSVGElement): (element: Element) => Element {
  const copies = new Map<Element, Element>([[layer, twin]]);
  const shell = (element: Element): Element => {
    let copy = copies.get(element);
    if (!copy) {
      copy = element.cloneNode(false) as Element;
      copy.removeAttribute("id");
      copies.set(element, copy);
      shell(element.parentElement ?? layer).append(copy);
    }
    return copy;
  };
  return shell;
}

/** Sposta i gruppi del cielo di un livello nel suo gemello, dentro il piano del cielo. */
function moveSky(layer: SVGSVGElement, plane: HTMLElement): void {
  const skies = Array.from(layer.querySelectorAll(SKY)).filter(
    (element) => element.parentElement?.closest(SKY) === null,
  );
  if (skies.length === 0) return;
  const twin = layer.cloneNode(false) as SVGSVGElement;
  const shell = shells(layer, twin);
  for (const element of skies) shell(element.parentElement ?? layer).append(element);
  plane.append(twin);
}

/**
 * Sposta `first` e tutto ciò che viene disegnato dopo di lui nel livello: i
 * fratelli che lo seguono e, risalendo, quelli che seguono ogni suo gruppo.
 */
function moveFrom(layer: SVGSVGElement, first: Element, plane: HTMLElement): void {
  const twin = layer.cloneNode(false) as SVGSVGElement;
  const shell = shells(layer, twin);
  // La catena dei gruppi originali, presa prima di spostare: dopo, il genitore di
  // `first` è già la sua copia nel gemello.
  const chain: Element[] = [];
  for (let node: Element | null = first; node && node !== layer; node = node.parentElement) {
    chain.push(node);
  }
  for (const node of chain) {
    const into = shell(node.parentElement ?? layer);
    const rest: Node[] = [];
    for (let next: Node | null = node; next; next = next.nextSibling) rest.push(next);
    // `first` si sposta con i fratelli che lo seguono; i suoi gruppi sono già nel
    // gemello, quindi da lì in su si spostano solo i fratelli.
    into.append(...(node === first ? rest : rest.slice(1)));
  }
  plane.append(twin);
}

/** I gruppi citati da un `<use>`, come selettori `#id`. */
function referenced(container: HTMLElement): string[] {
  const ids = new Set<string>();
  for (const use of Array.from(container.querySelectorAll("use"))) {
    const href = use.getAttribute("href") ?? use.getAttribute("xlink:href") ?? "";
    if (href.startsWith("#") && href.length > 1) ids.add(`#${CSS.escape(href.slice(1))}`);
  }
  return [...ids];
}

/** Divide i livelli montati in `container` nei tre piani. */
export function splitPlanes(container: HTMLElement, styles: SceneStyles): void {
  const plane = (name: string): HTMLElement => {
    const div = document.createElement("div");
    div.className = `plane plane-${name}`;
    div.setAttribute("aria-hidden", "true");
    return div;
  };
  const sky = plane("sky");
  const motion = plane("motion");
  const moving = [styles.moving, "foreignObject"].filter(Boolean).join(", ");
  const layers = Array.from(container.querySelectorAll<SVGSVGElement>(":scope > svg.layer"));
  for (const layer of layers) moveSky(layer, sky);
  // Nulla esce da un gruppo citato da un `<use>` (il riflesso degli Specchi):
  // la copia perderebbe ciò che si sposta.
  const kept = [DEFS, STILL, ...referenced(container)].join(", ");
  // Il primo elemento che si muove, nell'ordine in cui la sala si disegna: da lì
  // in poi tutto va nel piano animato, così ciò che stava sopra resta sopra.
  let started = false;
  for (const layer of layers) {
    if (started) {
      motion.append(layer);
      continue;
    }
    const first = Array.from(layer.querySelectorAll(moving)).find(
      (element) => element.closest(kept) === null,
    );
    if (!first) continue;
    // Si parte dal gruppo più esterno che non si può dividere.
    let start = first;
    for (
      let node: Element | null = first.parentElement;
      node && node !== layer;
      node = node.parentElement
    ) {
      if (styles.whole && node.matches(styles.whole)) start = node;
    }
    moveFrom(layer, start, motion);
    started = true;
  }
  if (sky.childElementCount) container.prepend(sky);
  if (motion.childElementCount) container.append(motion);
}
