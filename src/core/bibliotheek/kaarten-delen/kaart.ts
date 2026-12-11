import type { BibliotheekKaart } from "../types";

export function kaart(
  invoer: Omit<BibliotheekKaart, "licentie" | "voorbeeld">,
): BibliotheekKaart {
  const voorbeeld = `# Pakket
Naam => ${invoer.titel}
Thema => basis

# Spelers
## Speler 1
## Speler 2

# Mol
## Speler 1

# Opdrachten
${invoer.fragment.trim()}
`;
  return { licentie: "CC0", voorbeeld, ...invoer };
}

