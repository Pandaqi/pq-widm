/**
 * De test is de belangrijkste tool van de avond. Deze types zijn de grens
 * tussen de pure kern, de host, de speler en het scherm. De correcte
 * antwoorden blijven in `TestDefinitie` en gaan nooit mee in een projectie.
 */

export type TestVraagType = "meerkeuze" | "tekst" | "getal" | "waarne";

export type TestWinst = "meesteGoed" | "snelste" | "minsteFouten";

export type TestOnthul = "nooit" | "naElkeVraag" | "aanHetEind";

export type TestTroef =
  | "joker"
  | "antwoordweg"
  | "tijd"
  | "overslaan"
  | "pasvraag"
  | "verdubbelaar"
  | "inzet";

/** Troeven uit M20. Ze kosten bezit uit de spellenstand, geen testtroef. */
export const SPELLEN_TROEVEN: readonly TestTroef[] = [
  "pasvraag",
  "verdubbelaar",
  "inzet",
];

export function isSpellenTroef(troef: TestTroef): boolean {
  return SPELLEN_TROEVEN.includes(troef);
}

export type TestModus = "live" | "los" | "gedeeld";

export interface TestVraag {
  id: string;
  nummer: number;
  tekst: string;
  type: TestVraagType;
  opties: string[];
  correct: string[];
  accepteer: string[];
  punten: number;
  uitleg?: string;
  marge: number;
  /** Een vraag zonder Correct telt niet mee, maar blokkeert de test niet. */
  scorebaar: boolean;
}

export interface TestDefinitie {
  toolId: string;
  toolNaam: string;
  naam: string;
  vragen: TestVraag[];
  punten: number;
  straf: number;
  winst: TestWinst;
  maxTijd?: number;
  troeven: TestTroef[];
  troefPerSpeler: number;
  jokerPunten: number;
  troefTijd: number;
  onthul: TestOnthul;
  feedback: boolean;
  terug: boolean;
  schudAntwoorden: boolean;
  modus: TestModus;
  /** Leesbare problemen die de host vóór de start ziet. */
  problemen: string[];
}

/** Een vraag zonder sleutel, veilig voor spelers en scherm. */
export interface TestVraagProjectie {
  id: string;
  nummer: number;
  tekst: string;
  type: TestVraagType;
  opties: string[];
  punten: number;
  marge: number;
}

export interface TestSpellenBezit {
  jokers: number;
  pasvragen: number;
  verdubbelaars: number;
  geld: number;
  inzet: number;
}

export interface TestProjectie {
  id: string;
  toolId: string;
  toolNaam: string;
  naam: string;
  status: TestSessie["status"];
  gestartOp: string;
  vragen: TestVraagProjectie[];
  maxTijd?: number;
  eindTijd?: number;
  onthul: TestOnthul;
  feedback: boolean;
  terug: boolean;
  schudAntwoorden: boolean;
  troeven: TestTroef[];
  troefPerSpeler: number;
  jokerPunten: number;
  troefTijd: number;
  gedeeld: boolean;
  /** Alleen het eigen M20-bezit van deze speler. */
  spellen?: TestSpellenBezit;
}

export interface TestAntwoord {
  waarde: string;
  tijd: number;
  troef?: TestTroef;
}

export interface TestSpelerStand {
  antwoorden: Record<string, TestAntwoord>;
  klaar: boolean;
  ingediend?: string;
  tijd?: number;
  troeven: Partial<Record<TestTroef, number>>;
  hints: Record<string, string>;
}

export interface TestSessie {
  versie: 1;
  id: string;
  toolId: string;
  toolNaam: string;
  naam: string;
  status: "actief" | "gesloten" | "onthuld";
  gestartOp: string;
  eindTijd?: number;
  gedeeld?: boolean;
  /** Antwoorden per canonieke spelersnaam. De host is de enige schrijver. */
  antwoorden: Record<string, TestSpelerStand>;
  onthuldOp?: string;
  afvaller?: string;
  /** De host stuurde de uitslag naar het scherm voor de executie. */
  executie?: boolean;
  /** De host koos bewust voor geen eliminatie bij een gedeelde stand. */
  geenAfvaller?: boolean;
}

export interface TestAntwoordUitslag {
  vraagId: string;
  nummer: number;
  vraag: string;
  antwoord: string;
  correct: boolean;
  punten: number;
  troef?: TestTroef;
  scorebaar: boolean;
}

export interface TestScore {
  score: number;
  goed: number;
  fout: number;
  leeg: number;
  tijd: number;
  troeven: number;
  antwoorden: TestAntwoordUitslag[];
}

export interface TestUitslagRegel {
  speler: string;
  rang: number;
  score: number;
  goed: number;
  fout: number;
  leeg: number;
  tijd: number;
  troeven: number;
  klaar: boolean;
  mol: boolean;
}

export interface TestVraagAnalyse {
  vraagId: string;
  nummer: number;
  vraag: string;
  scorebaar: boolean;
  goed: number;
  fout: number;
  leeg: number;
  percentage: number;
  meestFout?: string;
}

export interface TestUitslag {
  testId: string;
  naam: string;
  regels: TestUitslagRegel[];
  perVraag: TestVraagAnalyse[];
  afvaller?: string;
  kandidaten: string[];
  gedeeld: boolean;
  onthuld: boolean;
}

export interface TestUitslagProjectie {
  testId: string;
  naam: string;
  regels: Array<Omit<TestUitslagRegel, "mol">>;
  afvaller?: string;
}

export interface TestImportUitkomst {
  ok: boolean;
  speler?: string;
  stand?: TestSpelerStand;
  probleem?: string;
}

export function legeTestStand(): TestSpelerStand {
  return { antwoorden: {}, klaar: false, troeven: {}, hints: {} };
}
