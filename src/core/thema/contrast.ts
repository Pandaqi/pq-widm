import { contrastVerhouding } from "./kleur";

/**
 * De verplichte contrastparen uit de roadmap. De drempel is 4,5:1 voor tekst
 * en 3:1 voor grote tekst en randen. Een thema dat hieronder zakt, is geen
 * geldig thema: de build stopt en de editor toont rood.
 */

export interface ContrastPaar {
  voor: string;
  achter: string;
  minimum: number;
}

export interface ContrastUitkomst extends ContrastPaar {
  ratio: number;
  voldoet: boolean;
}

const TEKST = 4.5;
const GROOT = 3;

export const CONTRAST_PAREN: readonly ContrastPaar[] = [
  { voor: "tekst", achter: "achtergrond", minimum: TEKST },
  { voor: "tekst", achter: "paneel", minimum: TEKST },
  { voor: "tekst", achter: "paneel-2", minimum: TEKST },
  { voor: "tekst", achter: "veld", minimum: TEKST },
  { voor: "tekst-zwak", achter: "achtergrond", minimum: TEKST },
  { voor: "tekst-zwak", achter: "paneel", minimum: TEKST },
  { voor: "tekst-zwak", achter: "paneel-2", minimum: TEKST },
  { voor: "tekst-zwak", achter: "veld", minimum: TEKST },
  { voor: "accent-tekst", achter: "accent", minimum: TEKST },
  { voor: "scherm-tekst", achter: "scherm-achtergrond", minimum: TEKST },
  { voor: "gevaar", achter: "paneel", minimum: TEKST },
  { voor: "waarschuwing", achter: "paneel", minimum: TEKST },
  { voor: "succes", achter: "paneel", minimum: TEKST },
  { voor: "focus", achter: "achtergrond", minimum: GROOT },
];

/** Meet elk verplicht paar. Een onbekende kleur telt als onvoldoende. */
export function meetContrast(
  waarden: Readonly<Record<string, string | number>>,
): ContrastUitkomst[] {
  return CONTRAST_PAREN.map((paar) => {
    const ratio =
      contrastVerhouding(
        waarden[paar.voor] ?? "",
        waarden[paar.achter] ?? "",
      ) ?? 0;
    return { ...paar, ratio, voldoet: ratio >= paar.minimum };
  });
}

export function mislukteParen(
  waarden: Readonly<Record<string, string | number>>,
): ContrastUitkomst[] {
  return meetContrast(waarden).filter((uitkomst) => !uitkomst.voldoet);
}

/** Kort label voor de contrastmeter, bijvoorbeeld `tekst op paneel`. */
export function contrastLabel(paar: ContrastPaar): string {
  return `${paar.voor} op ${paar.achter}`;
}
