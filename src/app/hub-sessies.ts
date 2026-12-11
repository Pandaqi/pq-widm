import type { WidmSessieBestand } from "../core/formaten/sessie";

/** De sessie die bovenaan de hub doorgaat: actief, anders de nieuwste. */
export function kiesDoorgaandeSessie(
  sessies: WidmSessieBestand[],
  actieveSessieId: string | null,
): WidmSessieBestand | undefined {
  const actief = sessies.find((sessie) => sessie.id === actieveSessieId);
  if (actief) return actief;
  return [...sessies]
    .filter((sessie) => sessie.status !== "gearchiveerd")
    .sort((a, b) => b.bijgewerkt.localeCompare(a.bijgewerkt))[0];
}
