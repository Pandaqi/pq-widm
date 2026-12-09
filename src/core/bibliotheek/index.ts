import { parseWidm } from "../widm";
import { BIBLIOTHEEK } from "./kaarten";
import type {
  BibliotheekCategorie,
  BibliotheekKaart,
  BibliotheekProbleem,
  BibliotheekSamenvatting,
} from "./types";

export * from "./types";
export { BIBLIOTHEEK } from "./kaarten";
export {
  bibliotheekVoorLeeftijd,
  isLeeftijdsgroep,
} from "./leeftijd";

export function bibliotheekKaart(
  id: string,
): BibliotheekKaart | undefined {
  return BIBLIOTHEEK.find((kaart) => kaart.id === id);
}

export function zoekBibliotheek(
  term: string,
  categorie?: string,
): BibliotheekKaart[] {
  const zoek = term.trim().toLowerCase();
  return BIBLIOTHEEK.filter((kaart) => {
    if (categorie && kaart.categorie !== categorie) return false;
    if (!zoek) return true;
    const hooiberg = [
      kaart.titel,
      kaart.uitleg,
      kaart.categorie,
      ...kaart.tags,
    ]
      .join(" ")
      .toLowerCase();
    return hooiberg.includes(zoek);
  });
}

export function bibliotheekCategorieen(): BibliotheekCategorie[] {
  const telling = new Map<string, number>();
  for (const kaart of BIBLIOTHEEK) {
    telling.set(kaart.categorie, (telling.get(kaart.categorie) ?? 0) + 1);
  }
  return [...telling.entries()].map(([naam, aantal]) => ({ naam, aantal }));
}

export function bibliotheekSamenvatting(): BibliotheekSamenvatting {
  return {
    kaarten: BIBLIOTHEEK.length,
    categorieen: bibliotheekCategorieen().length,
  };
}

/** Een compleet pakket met één kaart, klaar om te plakken of te testen. */
export function bibliotheekPakket(kaart: BibliotheekKaart): string {
  return kaart.voorbeeld;
}

/** Laat zien welke kaarten niet door de linter komen. Leeg is goed. */
export function controleerBibliotheek(): BibliotheekProbleem[] {
  const problemen: BibliotheekProbleem[] = [];
  for (const kaart of BIBLIOTHEEK) {
    const resultaat = parseWidm(bibliotheekPakket(kaart));
    for (const diagnose of resultaat.diagnoses) {
      problemen.push({
        kaartId: kaart.id,
        code: diagnose.code,
        bericht: diagnose.bericht,
      });
    }
  }
  return problemen;
}
