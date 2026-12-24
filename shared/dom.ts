/** Accesso al DOM che fallisce subito, e con un nome, se manca un elemento. */

/** Il primo elemento che corrisponde a `selector` dentro `root`. */
export function query<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`Elemento mancante: ${selector}`);
  return found;
}

/** L'elemento della pagina con quell'`id`. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Elemento mancante: #${id}`);
  return found as T;
}

/** Riavvia le animazioni CSS legate alla classe: la toglie, forza il ricalcolo e la rimette. */
export function restartAnimation(node: HTMLElement, className: string): void {
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
}
