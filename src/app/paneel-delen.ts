/**
 * De panelen op de spelleiderpagina. De keuze hoort bij dit apparaat en
 * blijft bewaard. Standaard staan alleen de lobby en de deelnemers aan.
 * Zo zie je bij de start niets wat je nog niet nodig hebt.
 */
export const PANEEL_DELEN = [
  "lobby",
  "deelnemers",
  "fallback",
  "spelleider",
  "timer",
  "code",
  "mol",
  "portofoon",
  "hoofdkwartier",
  "schermen",
  "test",
  "executie",
  "herinneringen",
] as const;

export type PaneelDeel = (typeof PANEEL_DELEN)[number];

export const STANDAARD_PANEEL_DELEN: PaneelDeel[] = ["lobby", "deelnemers"];

const ALLE_DELEN = new Set<string>(PANEEL_DELEN);

/** Leest de bewaarde keuze. Ontbrekende of kapotte data geeft de standaard. */
export function leesPaneelDelen(tekst: string | null): Set<PaneelDeel> {
  let waarden: unknown = null;
  try {
    waarden = tekst ? JSON.parse(tekst) : null;
  } catch {
    waarden = null;
  }
  if (!Array.isArray(waarden)) return new Set(STANDAARD_PANEEL_DELEN);
  const uit = new Set<PaneelDeel>();
  for (const waarde of waarden) {
    if (typeof waarde === "string" && ALLE_DELEN.has(waarde)) {
      uit.add(waarde as PaneelDeel);
    }
  }
  return uit;
}

/** Zet één paneel aan of uit en geeft een nieuwe set terug. */
export function wisselPaneelDeel(
  delen: Set<PaneelDeel>,
  deel: PaneelDeel,
  aan: boolean,
): Set<PaneelDeel> {
  const volgende = new Set(delen);
  if (aan) volgende.add(deel);
  else volgende.delete(deel);
  return volgende;
}
