/**
 * De productielaag uit M23: het draaiboek van de voorbereiding, de
 * materiaallijst, de crew, de locatie, het budget, de checklist, de generale
 * repetitie, het papieren spoor en het logboek. Alles is data, zodat de app
 * het kan tonen, bewaren en exporteren zonder de avond zelf te raken.
 */
import type { Leeftijdsgroep } from "../bibliotheek/types";

export type ProductieTaakStatus = "open" | "bezig" | "klaar";

export type ProductieInstelling = "groep" | "teams" | "presentatoren";

export const PRODUCTIE_INSTELLINGEN: readonly ProductieInstelling[] = [
  "groep",
  "teams",
  "presentatoren",
];

export const PRODUCTIE_TAAK_STATUSSEN: readonly ProductieTaakStatus[] = [
  "open",
  "bezig",
  "klaar",
];

export type ProductiePrintSoort =
  | "draaiboek"
  | "pocket"
  | "briefgeld"
  | "jokers"
  | "vrijstellingen"
  | "enveloppen"
  | "molboekjes"
  | "testformulieren"
  | "naamkaartjes"
  | "bordjes"
  | "checklist";

export const PRODUCTIE_PRINT_SOORTEN: readonly ProductiePrintSoort[] = [
  "draaiboek",
  "pocket",
  "briefgeld",
  "jokers",
  "vrijstellingen",
  "enveloppen",
  "molboekjes",
  "testformulieren",
  "naamkaartjes",
  "bordjes",
  "checklist",
];

export interface ProductieTaak {
  naam: string;
  wie: string;
  wanneer: string;
  status: ProductieTaakStatus;
}

export interface ProductieMateriaal {
  naam: string;
  aantal: number;
  waar: string;
  opdracht: string;
  wie: string;
  status: ProductieTaakStatus;
}

export interface ProductieCrew {
  naam: string;
  rol: string;
  telefoon: string;
  status: ProductieTaakStatus;
}

export interface ProductieLocatie {
  naam: string;
  adres: string;
  binnen: boolean | null;
  parkeren: boolean;
  ov: string;
  toegankelijk: boolean;
  vergunning: boolean;
  wie: string;
  status: ProductieTaakStatus;
}

export interface ProductieChecklistRecord {
  naam: string;
  klaar: boolean;
  wie: string;
}

export interface ProductieBudgetpost {
  naam: string;
  bedrag: number;
  soort: "kost" | "dekking";
  betaald: boolean;
  status: ProductieTaakStatus;
}

export interface DraaiboekRegel {
  id: string;
  naam: string;
  tijdMs: number | null;
  materiaal: string[];
  crew: string[];
  opzet: string;
  reserve: string;
  checklist: string[];
  print: string[];
  binnen: boolean | null;
}

export interface ProductieDefinitie {
  toolId: string;
  heeftTool: boolean;
  naam: string;
  locatie: string;
  binnen: boolean | null;
  weer: string;
  bereikbaarheid: string;
  vergunning: boolean;
  ehbo: string;
  verzekering: boolean;
  noodplan: string;
  privacy: boolean;
  budget: number;
  leeftijd: Leeftijdsgroep;
  groep: number;
  teams: number;
  presentatoren: number;
  print: string[];
  checklist: string[];
  taken: ProductieTaak[];
  materialen: ProductieMateriaal[];
  crew: ProductieCrew[];
  locaties: ProductieLocatie[];
  budgetposten: ProductieBudgetpost[];
  draaiboek: DraaiboekRegel[];
  problemen: string[];
}

export interface ProductieMateriaalRegel {
  naam: string;
  aantal: number;
  waar: string;
  opdrachten: string[];
  wie: string;
  status: ProductieTaakStatus;
}

export interface ProductieBudget {
  inkoop: number;
  dekking: number;
  budget: number;
  rest: number;
  tekort: number;
  posten: ProductieBudgetpost[];
}

export interface Groepsadvies {
  aantal: number;
  teams: number;
  spelleiders: number;
  helpers: number;
  crewNodig: boolean;
  aanpak: string;
  waarschuwing: string | null;
}

export interface Leeftijdsvariant {
  leeftijd: Leeftijdsgroep;
  geld: boolean;
  dilemmas: boolean;
  alcohol: boolean;
  engeLocaties: boolean;
  korteOpdrachten: boolean;
  teams: boolean;
  uitsluiting: boolean;
  toelichting: string;
}

export interface ProefStap {
  id: string;
  label: string;
}

export const PRODUCTIE_PROEF_STAPPEN: readonly ProefStap[] = [
  { id: "droge-run", label: "Droge run zonder spelers" },
  { id: "tijden", label: "Tijden en timers" },
  { id: "geluid", label: "Geluid en scherm" },
  { id: "print", label: "Print en materiaal" },
  { id: "noodplan", label: "Noodplan en EHBO" },
];

export interface PapierGroep {
  id: string;
  groep: string;
  score: number;
  notitie: string;
  tijd: number;
}

export interface ProductieLogregel {
  id: string;
  tijd: number;
  tekst: string;
}

export interface ProductieTerugblik {
  duurder: string;
  werkteNiet: string;
  volgendeKeer: string;
}

export interface ProductieState {
  versie: 1;
  toolId: string;
  sessieId: string;
  /** De aantallen die de organisator in de tool kan aanpassen. */
  groep: number;
  teams: number;
  presentatoren: number;
  checklist: Record<string, boolean>;
  taken: Record<string, ProductieTaakStatus>;
  proef: {
    gestartOp: number | null;
    stappen: Record<string, boolean>;
    klaar: boolean;
  };
  terugblik: ProductieTerugblik;
  papier: PapierGroep[];
  log: ProductieLogregel[];
  revisie: number;
}

/** De productiestand hoort bij de sessie, niet bij een tabblad. */
export interface ProductieSessie {
  versie: 1;
  toolId: string;
  state: ProductieState;
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

export function isProductieTaakStatus(
  waarde: unknown,
): waarde is ProductieTaakStatus {
  return (
    waarde === "open" || waarde === "bezig" || waarde === "klaar"
  );
}

export function isProductieState(waarde: unknown): waarde is ProductieState {
  if (!isRecord(waarde)) return false;
  if (waarde.versie !== 1) return false;
  if (typeof waarde.toolId !== "string") return false;
  if (typeof waarde.sessieId !== "string") return false;
  // Een oude stand mist de instellingen. De veilige lezer vult die aan.
  for (const veld of PRODUCTIE_INSTELLINGEN) {
    if (
      veld in waarde &&
      (typeof waarde[veld] !== "number" || !Number.isFinite(waarde[veld]))
    ) {
      return false;
    }
  }
  if (!isRecord(waarde.checklist)) return false;
  for (const klaar of Object.values(waarde.checklist)) {
    if (typeof klaar !== "boolean") return false;
  }
  if (!isRecord(waarde.taken)) return false;
  for (const status of Object.values(waarde.taken)) {
    if (!isProductieTaakStatus(status)) return false;
  }
  if (!isRecord(waarde.proef)) return false;
  if (typeof waarde.proef.klaar !== "boolean") return false;
  if (!isRecord(waarde.proef.stappen)) return false;
  for (const klaar of Object.values(waarde.proef.stappen)) {
    if (typeof klaar !== "boolean") return false;
  }
  if (waarde.proef.gestartOp !== null && typeof waarde.proef.gestartOp !== "number") {
    return false;
  }
  if (!isRecord(waarde.terugblik)) return false;
  for (const tekst of Object.values(waarde.terugblik)) {
    if (typeof tekst !== "string") return false;
  }
  if (!Array.isArray(waarde.papier)) return false;
  for (const groep of waarde.papier) {
    if (
      !isRecord(groep) ||
      typeof groep.id !== "string" ||
      typeof groep.groep !== "string" ||
      typeof groep.score !== "number" ||
      typeof groep.notitie !== "string" ||
      typeof groep.tijd !== "number"
    ) {
      return false;
    }
  }
  if (!Array.isArray(waarde.log)) return false;
  for (const regel of waarde.log) {
    if (
      !isRecord(regel) ||
      typeof regel.id !== "string" ||
      typeof regel.tijd !== "number" ||
      typeof regel.tekst !== "string"
    ) {
      return false;
    }
  }
  return typeof waarde.revisie === "number";
}

export function isProductieSessie(
  waarde: unknown,
): waarde is ProductieSessie {
  if (!isRecord(waarde)) return false;
  return (
    waarde.versie === 1 &&
    typeof waarde.toolId === "string" &&
    isProductieState(waarde.state)
  );
}
