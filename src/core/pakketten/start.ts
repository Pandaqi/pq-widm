import { parseWidm } from "../widm";

/**
 * Een klein geldig pakket met één hulpmiddel. Zo kan iemand vanuit een los
 * hulpmiddel meteen een eigen avond beginnen.
 */
export function startTekst(toolId: string, toolNaam: string): string {
  const naam = toolNaam.trim() || toolId;
  return `// Concept: mijn avond. Pas de namen en de opdracht aan.
# Pakket
Naam => Mijn avond
Taal => nl
Versie => 1
Thema => basis
Beschrijving => Een avond die ik zelf samenstel.
AantalSpelers => 4
Duur => 30m

# Spelers
## Speler 1
## Speler 2
## Speler 3
## Speler 4

# Mol
## Speler 1

# Opdrachten
## Opdracht 1
Intro => Beschrijf hier wat de groep gaat doen.
Pot => 500

### ${naam}
`;
}

/**
 * Zet nog een hulpmiddel in een bestaand concept. Staat het er al in, dan
 * verandert er niets. Zo groeit een concept terwijl iemand hulpmiddelen opent.
 */
export function voegToolToe(
  tekst: string,
  toolId: string,
  toolNaam: string,
): string {
  const { pakket } = parseWidm(tekst);
  const bestaat = pakket.opdrachten.some((opdracht) =>
    opdracht.tools.some((tool) => tool.type === toolId),
  );
  if (bestaat) return tekst;

  const naam = toolNaam.trim() || toolId;
  if (pakket.opdrachten.length === 0) {
    return `${tekst.replace(/\s+$/, "")}\n\n# Opdrachten\n## Opdracht 1\n\n### ${naam}\n`;
  }
  return `${tekst.replace(/\s+$/, "")}\n\n### ${naam}\n`;
}
