/** `localStorage` che non fallisce mai: può mancare, essere pieno o contenere dati rotti. */

/** Il valore salvato, da controllare prima dell'uso; `null` se manca o non si legge. */
export function readJson(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as unknown;
  } catch {
    return null;
  }
}

/** Salva se può: senza `localStorage` il gioco continua, ma non ricorda. */
export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Navigazione privata o spazio esaurito: si gioca lo stesso.
  }
}

/** Dimentica un valore salvato. */
export function removeKey(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Senza `localStorage` non c'è niente da cancellare.
  }
}
