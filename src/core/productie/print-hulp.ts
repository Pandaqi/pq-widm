import type { WidmPakket } from "../widm/types";
export function escapeHtml(waarde: string): string {
  return waarde
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function geld(bedrag: number): string {
  return `€ ${Math.round(bedrag).toLocaleString("nl-NL")}`;
}

export function kop(pakket: WidmPakket, titel: string, onder: string): string {
  return `<header class="kop">
    <p class="merk">PQ WIDM · productie</p>
    <h1>${escapeHtml(titel)}</h1>
    <p class="pakket">${escapeHtml(pakket.naam)}</p>
    <p class="onder">${escapeHtml(onder)}</p>
  </header>`;
}

export function lijstOfLeeg(items: readonly string[], leeg = "Nog niet ingevuld."): string {
  if (items.length === 0) return `<p class="leeg">${escapeHtml(leeg)}</p>`;
  return `<ul>${items
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("")}</ul>`;
}

export function klok(ms: number): string {
  const datum = new Date(ms);
  return `${String(datum.getHours()).padStart(2, "0")}:${String(
    datum.getMinutes(),
  ).padStart(2, "0")}`;
}

