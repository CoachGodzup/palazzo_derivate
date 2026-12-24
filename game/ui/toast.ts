import { byId } from "../../shared/dom";

const VISIBLE_MS = 4600;
let timer = 0;

/** Un messaggio breve in fondo alla pagina; il successivo prende il posto del precedente. */
export function showToast(message: string, icon = "✦", success = false): void {
  window.clearTimeout(timer);
  byId("toast-icon").textContent = icon;
  byId("toast-message").textContent = message;
  const toast = byId("toast");
  toast.className = success ? "toast is-success" : "toast";
  toast.hidden = false;
  timer = window.setTimeout(() => {
    toast.hidden = true;
  }, VISIBLE_MS);
}
