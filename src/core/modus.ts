import type { SessieStatus } from "./formaten/sessie";

/**
 * De app is altijd in één van deze vier modi. De modus bepaalt wat de home
 * pagina toont en wat de header aanbiedt, zodat niemand tussen schermen hoeft
 * te zoeken naar de volgende stap.
 */
export type Modus = "start" | "editen" | "spelen" | "afterparty";

export const MODI: readonly Modus[] = [
  "start",
  "editen",
  "spelen",
  "afterparty",
];

export function isModus(waarde: unknown): waarde is Modus {
  return MODI.includes(waarde as Modus);
}

/**
 * De modus die bij een sessiestatus hoort. Een gearchiveerde sessie telt niet
 * meer, want die is niet meer actief.
 */
export function modusVanSessie(
  status: SessieStatus | null | undefined,
): Modus | null {
  switch (status) {
    case "nieuw":
    case "lobby":
    case "actief":
    case "gepauzeerd":
      return "spelen";
    case "afgerond":
      return "afterparty";
    case "gearchiveerd":
    case null:
    case undefined:
      return null;
  }
}

export interface ModusInvoer {
  /** De status van de actieve sessie, als die er is. */
  sessieStatus?: SessieStatus | null;
  /** Staat er een pakket klaar om te bewerken? */
  heeftPakket?: boolean;
}

export function bepaalModus(invoer: ModusInvoer = {}): Modus {
  const uitSessie = modusVanSessie(invoer.sessieStatus ?? null);
  if (uitSessie) return uitSessie;
  if (invoer.heeftPakket) return "editen";
  return "start";
}

/** De stap die de knop om een modus te verlaten moet uitvoeren. */
export type VerlaatStap = "niets" | "stop-editen" | "pauzeer" | "archiveer";

export function verlaatModus(modus: Modus): VerlaatStap {
  switch (modus) {
    case "editen":
      return "stop-editen";
    case "spelen":
      return "pauzeer";
    case "afterparty":
      return "archiveer";
    case "start":
      return "niets";
  }
}
