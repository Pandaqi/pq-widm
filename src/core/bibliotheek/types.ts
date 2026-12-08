export type BibliotheekBegeleiding = "Zelf" | "Een spelleider" | "Meerdere";

export interface BibliotheekKaart {
  id: string;
  titel: string;
  categorie: string;
  uitleg: string;
  duur: number;
  minSpelers: number;
  maxSpelers: number;
  materiaal: string[];
  moeilijkheid: 1 | 2 | 3;
  begeleiding: BibliotheekBegeleiding;
  licentie: string;
  tags: string[];
  /** Een opdrachtblok dat zo in een pakket past. */
  fragment: string;
  /** Een compleet voorbeeldpakket met deze kaart. */
  voorbeeld: string;
}

export interface BibliotheekCategorie {
  naam: string;
  aantal: number;
}

export interface BibliotheekSamenvatting {
  kaarten: number;
  categorieen: number;
}

export interface BibliotheekProbleem {
  kaartId: string;
  code: string;
  bericht: string;
}
