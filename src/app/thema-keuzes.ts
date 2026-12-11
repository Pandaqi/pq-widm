/**
 * De keuzelijst met thema's. Ingebouwde thema's staan vooraan, daarna de
 * thema's die iemand zelf heeft opgeslagen. Het actieve thema staat er altijd
 * bij, ook als de opslag het (nog) niet teruggeeft.
 */

export type ThemaKeuzeSoort = "standaard" | "eigen";

export interface ThemaKeuze {
  id: string;
  naam: string;
  soort: ThemaKeuzeSoort;
}

export interface ThemaNaam {
  id: string;
  naam: string;
}

export function bouwThemaKeuzes(
  standaard: readonly ThemaNaam[],
  eigen: readonly ThemaNaam[] = [],
  actief?: ThemaNaam | null,
): ThemaKeuze[] {
  const keuzes: ThemaKeuze[] = [];
  const ids = new Set<string>();

  function voegToe(item: ThemaNaam, soort: ThemaKeuzeSoort): void {
    const id = item.id.trim();
    if (!id || ids.has(id)) return;
    const naam = item.naam.trim() || id;
    ids.add(id);
    keuzes.push({ id, naam, soort });
  }

  for (const thema of standaard) voegToe(thema, "standaard");
  for (const thema of eigen) voegToe(thema, "eigen");
  if (actief) voegToe(actief, "eigen");

  return keuzes;
}
