import { parseThema } from "../formaten/thema";
import type { WidmThemaBestand } from "../formaten/thema";
import { THEMA_TOKEN_DEFINITIES } from "../formaten/thema";
import { meetContrast, type ContrastUitkomst } from "./contrast";
import {
  STANDAARD_THEMAS,
  type StandaardThemaData,
} from "./standaard";
import { laadStandaardThema } from "./standaard-lader";

/**
 * Controle voor build, tests en de thema-editor. Eén functie, zodat de
 * opdrachtregel en de app nooit iets anders beweren.
 */

export interface ThemaControle {
  fouten: string[];
  waarschuwingen: string[];
  /** Alle verplichte paren, ook de paren die slagen. */
  contrast: ContrastUitkomst[];
  bytes: number;
}

function bytesVan(thema: WidmThemaBestand): number {
  return Object.values(thema.bestanden).reduce(
    (totaal, bestand) => totaal + bestand.byteLength,
    0,
  );
}

/** De totale grootte van de fonts in een thema. */
export function fontBytes(thema: WidmThemaBestand): number {
  return Object.entries(thema.bestanden)
    .filter(([naam]) => /\.(woff2?|ttf|otf)$/i.test(naam))
    .reduce((totaal, [, bestand]) => totaal + bestand.byteLength, 0);
}

export function beeldBytes(thema: WidmThemaBestand): number {
  return Object.entries(thema.bestanden)
    .filter(([naam]) => /\.(webp|png|jpe?g|gif)$/i.test(naam))
    .reduce((totaal, [, bestand]) => totaal + bestand.byteLength, 0);
}

export function controleerThema(
  thema: WidmThemaBestand,
  opties: { fontBudget?: number; beeldBudget?: number } = {},
): ThemaControle {
  const fouten: string[] = [];
  const waarschuwingen: string[] = [];

  for (const definitie of THEMA_TOKEN_DEFINITIES) {
    if (thema.waarden[definitie.sleutel] === undefined) {
      fouten.push(`Het token ${definitie.sleutel} ontbreekt.`);
    }
  }

  const contrast = meetContrast(thema.waarden);
  for (const paar of contrast) {
    if (paar.voldoet) continue;
    fouten.push(
      `Contrast ${paar.voor} op ${paar.achter} is ${paar.ratio.toFixed(2)}:1; minimaal ${paar.minimum}:1.`,
    );
  }

  if (opties.fontBudget !== undefined && fontBytes(thema) > opties.fontBudget) {
    fouten.push(
      `De fonts zijn ${(fontBytes(thema) / 1024).toFixed(0)} kB; het budget is ${(opties.fontBudget / 1024).toFixed(0)} kB.`,
    );
  }
  if (
    opties.beeldBudget !== undefined &&
    beeldBytes(thema) > opties.beeldBudget
  ) {
    fouten.push(
      `De beelden zijn ${(beeldBytes(thema) / 1024).toFixed(0)} kB; het budget is ${(opties.beeldBudget / 1024).toFixed(0)} kB.`,
    );
  }

  if (!thema.licentie) {
    waarschuwingen.push("Het thema heeft geen LICENTIE.txt.");
  }

  return {
    fouten,
    waarschuwingen,
    contrast,
    bytes: bytesVan(thema),
  };
}

/**
 * Het fontbudget uit de roadmap is 250 kB per thema. Voor `trol-ontwaakt` is
 * dat bewust hoger: HVD Poster is het vaste identity-font van De Trol
 * Ontwaakt en de subset daarvan is nu eenmaal zwaar. Het font vervangen zou
 * het thema onherkenbaar maken, dus het budget wijkt hier af in plaats van
 * het font.
 *
 * `controleerStandaardThemas` hieronder past die budgetten toe; de build en
 * `bun run contrast` gebruiken die functie, zodat er één controle is.
 */
const FONT_BUDGET: Readonly<Record<string, number>> = {
  basis: 250 * 1024,
  widm: 250 * 1024,
  "trol-ontwaakt": 400 * 1024,
};

export function controleerStandaardThemas(
  themas: readonly StandaardThemaData[] = STANDAARD_THEMAS,
): Array<{
  id: string;
  controle: ThemaControle;
}> {
  return themas.map((data) => {
    const thema = laadStandaardThema(data.id);
    return {
      id: data.id,
      controle: controleerThema(thema, {
        fontBudget: FONT_BUDGET[data.id] ?? 250 * 1024,
        ...(data.id === "trol-ontwaakt" ? { beeldBudget: 800 * 1024 } : {}),
      }),
    };
  });
}

/** Controleert de tekst van een thema zoals de parser hem leest. */
export function controleerThemaTekst(
  tekst: string,
  bestanden: readonly string[] = [],
): ThemaControle {
  const { thema, diagnoses } = parseThema(tekst, { bestanden });
  const controle = controleerThema(thema);
  for (const diagnose of diagnoses) {
    const regel = `regel ${diagnose.regel}: ${diagnose.bericht}`;
    if (diagnose.ernst === "fout") controle.fouten.push(regel);
    else controle.waarschuwingen.push(regel);
  }
  return controle;
}
