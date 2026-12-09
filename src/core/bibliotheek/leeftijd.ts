import { BIBLIOTHEEK } from "./kaarten";
import type { BibliotheekKaart, Leeftijdsgroep } from "./types";

const LEEFTIJDSGROEPEN: readonly Leeftijdsgroep[] = [
  "8-12",
  "12-16",
  "16+",
  "18+",
  "familie",
];

export function isLeeftijdsgroep(waarde: unknown): waarde is Leeftijdsgroep {
  return (
    typeof waarde === "string" &&
    (LEEFTIJDSGROEPEN as readonly string[]).includes(waarde)
  );
}

function verbodenTags(leeftijd: Leeftijdsgroep): Set<string> {
  switch (leeftijd) {
    case "8-12":
      return new Set([
        "geld",
        "dilemma",
        "donker",
        "hoogte",
        "durven",
        "veiling",
        "koffers",
        "alcohol",
      ]);
    case "12-16":
    case "familie":
      return new Set(["donker", "hoogte", "durven", "alcohol"]);
    default:
      return new Set();
  }
}

/**
 * De leeftijd is een filter op de bibliotheek, geen harde blokkade. De
 * organisator ziet minder zware kaarten, maar houdt de keuze.
 */
export function bibliotheekVoorLeeftijd(
  leeftijd: Leeftijdsgroep,
): BibliotheekKaart[] {
  if (!isLeeftijdsgroep(leeftijd)) return [...BIBLIOTHEEK];
  const verboden = verbodenTags(leeftijd);
  return BIBLIOTHEEK.filter((kaart) => {
    if (leeftijd === "8-12") {
      if (kaart.categorie === "Geld") return false;
      if (kaart.moeilijkheid >= 3) return false;
    }
    if (leeftijd === "familie" && kaart.moeilijkheid >= 3) return false;
    return !kaart.tags.some((tag) => verboden.has(tag));
  });
}
