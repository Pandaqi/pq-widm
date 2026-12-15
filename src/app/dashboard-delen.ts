/**
 * Welke onderdelen het dashboard toont. De keuze hoort bij dit apparaat en
 * blijft bewaard. Standaard staat alleen het belangrijkste aan.
 */
export const DASHBOARD_DELEN = [
  "timer",
  "nu",
  "pot",
  "spelers",
  "opdrachten",
  "penningmeester",
  "afvallers",
  "acties",
] as const;

export type DashboardDeel = (typeof DASHBOARD_DELEN)[number];

export const STANDAARD_DASHBOARD_DELEN: DashboardDeel[] = [
  "nu",
  "opdrachten",
  "acties",
];

const ALLE_DELEN = new Set<string>(DASHBOARD_DELEN);

/** Leest de bewaarde keuze. Ontbrekende of kapotte data geeft de standaard. */
export function leesDashboardDelen(tekst: string | null): Set<DashboardDeel> {
  let waarden: unknown = null;
  try {
    waarden = tekst ? JSON.parse(tekst) : null;
  } catch {
    waarden = null;
  }
  if (!Array.isArray(waarden)) return new Set(STANDAARD_DASHBOARD_DELEN);
  const uit = new Set<DashboardDeel>();
  for (const waarde of waarden) {
    if (typeof waarde === "string" && ALLE_DELEN.has(waarde)) {
      uit.add(waarde as DashboardDeel);
    }
  }
  return uit;
}

/** Zet één onderdeel aan of uit en geeft een nieuwe set terug. */
export function wisselDashboardDeel(
  delen: Set<DashboardDeel>,
  deel: DashboardDeel,
  aan: boolean,
): Set<DashboardDeel> {
  const volgende = new Set(delen);
  if (aan) volgende.add(deel);
  else volgende.delete(deel);
  return volgende;
}
