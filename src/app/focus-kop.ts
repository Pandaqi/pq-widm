import { tick } from "svelte";

/** Zet de focus op de paginakop, tenzij de gebruiker al in een veld werkt. */
export function focusKop(): void {
  void tick().then(() => {
    const actief = document.activeElement;
    if (actief instanceof HTMLElement) {
      if (actief.closest("dialog[open]")) return;
      if (
        actief.closest("#main") &&
        (actief.matches("input, textarea, select") || actief.isContentEditable)
      ) {
        return;
      }
    }
    const kop = document.querySelector<HTMLElement>("#main h1");
    if (!kop) return;
    kop.tabIndex = -1;
    kop.focus({ preventScroll: true });
  });
}
