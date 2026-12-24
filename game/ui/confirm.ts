import { byId } from "../../shared/dom";

export interface Confirmation {
  eyebrow: string;
  title: string;
  text: string;
  ok: string;
  action: () => void;
}

const dialog = (): HTMLDialogElement => byId<HTMLDialogElement>("confirm-dialog");

let pending: (() => void) | null = null;

/** Chiede conferma prima di un'azione che cancella progressi. */
export function askConfirmation({ eyebrow, title, text, ok, action }: Confirmation): void {
  byId("confirm-eyebrow").textContent = eyebrow;
  byId("confirm-title").textContent = title;
  byId("confirm-text").textContent = text;
  byId("confirm-reset").textContent = ok;
  pending = action;
  if (!dialog().open) dialog().showModal();
  byId("cancel-reset").focus();
}

export function mountConfirmation(): void {
  byId("cancel-reset").addEventListener("click", () => dialog().close());
  byId("confirm-reset").addEventListener("click", () => {
    dialog().close();
    pending?.();
  });
}
