import { describe, expect, test } from "bun:test";
import { parseWidm } from "../src/core/widm";
import {
  bepaalExecutiePlan,
  beginExecutie,
  eigenUitslag,
  executieDefinitieVanTool,
  executiesUitPakket,
  executieProjectie,
  isExecutieProjectie,
  isExecutieState,
  kleurLabel,
  laatTerugkomen,
  ongedaan,
  onthulKandidaat,
  onthulMol,
  onthullingenVan,
  rijenVanUitslag,
  schakelPauze,
  slaOver,
  stemJury,
  tikExecutie,
  volgendeStap,
  vrijstellingMogelijk,
  type ExecutieRij,
} from "../src/core/executie";
import { berekenUitslag, testenUitPakket } from "../src/core/test";

const SPELERS = [
  "Tiamo",
  "Noor",
  "Bram",
  "Jada",
  "Sam",
  "Floor",
  "Raf",
  "Loïs",
] as const;

/** Rang 1 is de beste, rang 8 de slechtste. */
const RIJEN: ExecutieRij[] = [
  { speler: "Tiamo", rang: 1 },
  { speler: "Noor", rang: 2 },
  { speler: "Bram", rang: 3 },
  { speler: "Jada", rang: 4 },
  { speler: "Sam", rang: 5 },
  { speler: "Floor", rang: 6 },
  { speler: "Raf", rang: 7 },
  { speler: "Loïs", rang: 8 },
];

const MOL = "Loïs";

function pakketTekst(executie: string): string {
  return `# Pakket
Naam => Executietest

# Spelers
${SPELERS.map((naam) => `## ${naam}`).join("\n")}

# Mol
## ${MOL}

# Opdrachten
## De avond
${executie}
`;
}

const BASIS = `### Executie
Naam => De executie
Weergave => Projector
Timing => Handmatig
Afvallers => 1
MolRegel => Ja
Volgorde => Ranglijst
OnthulMol => AanHetEind
TijdPerSpeler => 3s
TijdOnthulling => 2s
Geluid => Ja
Bron => Test
TieBreak => Spelleider
Vrijstelling => Geen
Comeback => Nee
Finale => Nee
Jury => Nee
Molbrief => Nee`;

function lees(wijziging?: (tekst: string) => string) {
  const tekst = pakketTekst(wijziging ? wijziging(BASIS) : BASIS);
  const { pakket, diagnoses } = parseWidm(tekst);
  return { definitie: executiesUitPakket(pakket)[0]!, pakket, diagnoses };
}

function vervang(zoek: string, door: string): (tekst: string) => string {
  return (tekst) => tekst.replace(zoek, door);
}

function planVoor(
  wijziging?: (tekst: string) => string,
  opties: Parameters<typeof bepaalExecutiePlan>[2] = {},
  rijen: ExecutieRij[] = RIJEN,
) {
  const { definitie } = lees(wijziging);
  return {
    definitie,
    plan: bepaalExecutiePlan(definitie, rijen, { mol: MOL, ...opties }),
  };
}

describe("de afvaller bepalen", () => {
  test("de mol onderaan schuift de afvaller één plek op", () => {
    const { plan } = planVoor();
    expect(plan.afvallers).toEqual(["Raf"]);
    expect(plan.afvallers).not.toContain(MOL);
    expect(plan.gedeeld).toBe(false);
    expect(plan.volgorde[0]).toBe("Loïs");
    expect(plan.volgorde.at(-1)).toBe("Tiamo");
  });

  test("zonder molregel kan de mol wel afvallen", () => {
    const { plan } = planVoor(vervang("MolRegel => Ja", "MolRegel => Nee"));
    expect(plan.afvallers).toEqual(["Loïs"]);
  });

  test("een gedeelde laatste plaats vraagt om een keuze en crasht niet", () => {
    const rijen = RIJEN.map((rij) =>
      rij.speler === "Raf" || rij.speler === "Bram" ? { ...rij, rang: 8 } : rij,
    );
    const { definitie } = lees();
    const plan = bepaalExecutiePlan(definitie, rijen, { mol: MOL });
    expect(plan.gedeeld).toBe(true);
    expect(plan.kandidaten.sort()).toEqual(["Bram", "Raf"]);
    expect(plan.afvallers).toEqual([]);

    const gekozen = bepaalExecutiePlan(definitie, rijen, {
      mol: MOL,
      gekozen: ["Raf"],
    });
    expect(gekozen.gedeeld).toBe(false);
    expect(gekozen.afvallers).toEqual(["Raf"]);
  });

  test("een tiebreak met de snelste tijd kiest de langzaamste", () => {
    const rijen = RIJEN.map((rij) =>
      rij.speler === "Raf"
        ? { ...rij, rang: 8, tijd: 40_000 }
        : rij.speler === "Bram"
          ? { ...rij, rang: 8, tijd: 90_000 }
          : rij,
    );
    const { plan } = planVoor(
      vervang("TieBreak => Spelleider", "TieBreak => Snelste"),
      {},
      rijen,
    );
    // Bram deed er langer over en valt daarom af.
    expect(plan.afvallers).toEqual(["Bram"]);
    expect(plan.gedeeld).toBe(false);
  });

  test("een tiebreak met minste fouten kiest de speler met de meeste fouten", () => {
    const rijen = RIJEN.map((rij) =>
      rij.speler === "Raf"
        ? { ...rij, rang: 8, fout: 4 }
        : rij.speler === "Jada"
          ? { ...rij, rang: 8, fout: 1 }
          : rij,
    );
    const { definitie } = lees(vervang("TieBreak => Spelleider", "TieBreak => MinsteFouten"));
    const plan = bepaalExecutiePlan(definitie, rijen, { mol: "Tiamo" });
    expect(plan.afvallers).toEqual(["Raf"]);
    expect(plan.gedeeld).toBe(false);
  });

  test("twee afvallers slaan de mol over", () => {
    const { plan } = planVoor(vervang("Afvallers => 1", "Afvallers => 2"));
    expect(plan.afvallers.sort()).toEqual(["Floor", "Raf"]);
  });

  test("een handmatige bron levert geen automatische afvaller", () => {
    const { plan } = planVoor(vervang("Bron => Test", "Bron => Handmatig"));
    expect(plan.afvallers).toEqual([]);
    expect(plan.gedeeld).toBe(false);

    const gekozen = planVoor(vervang("Bron => Test", "Bron => Handmatig"), {
      gekozen: ["Sam"],
    });
    expect(gekozen.plan.afvallers).toEqual(["Sam"]);
  });

  test("een finale kent geen afvaller", () => {
    const { definitie, plan } = planVoor(vervang("Finale => Nee", "Finale => Ja"));
    expect(definitie.finale).toBe(true);
    expect(plan.afvallers).toEqual([]);
    expect(plan.gedeeld).toBe(false);
  });

  test("niemand afvallen is een geldige uitkomst", () => {
    const { plan } = planVoor(vervang("Afvallers => 1", "Afvallers => 0"));
    expect(plan.afvallers).toEqual([]);
    expect(plan.gedeeld).toBe(false);
  });

  test("een groene vrijstelling houdt de laagste speler erin", () => {
    const { plan } = planVoor(undefined, { veilig: ["Raf"] });
    expect(plan.afvallers).toEqual(["Floor"]);
  });

  test("een zwarte vrijstelling laat de eigenaar kiezen", () => {
    const { definitie, plan } = planVoor(
      vervang("Vrijstelling => Geen", "Vrijstelling => Zwart"),
    );
    expect(definitie.vrijstelling).toBe("zwart");
    expect(plan.gedeeld).toBe(true);
    expect(plan.kandidaten).toContain("Raf");
    expect(plan.kandidaten).not.toContain(MOL);

    const gekozen = bepaalExecutiePlan(definitie, RIJEN, {
      mol: MOL,
      gekozen: ["Sam"],
    });
    expect(gekozen.afvallers).toEqual(["Sam"]);
  });

  test("een groepsvrijstelling bestaat alleen met teams", () => {
    const { definitie } = lees(
      vervang("Vrijstelling => Geen", "Vrijstelling => Groep"),
    );
    expect(vrijstellingMogelijk(definitie, false)).toBe(false);
    expect(vrijstellingMogelijk(definitie, true)).toBe(true);
    const plan = bepaalExecutiePlan(definitie, RIJEN, {
      mol: MOL,
      veilig: ["Raf", "Floor"],
    });
    expect(plan.afvallers).toEqual(["Sam"]);
  });

  test("een zwarte vrijstelling kan een doelwit vastzetten", () => {
    const { definitie } = lees(
      vervang("Vrijstelling => Geen", "Vrijstelling => Zwart"),
    );
    const plan = bepaalExecutiePlan(definitie, RIJEN, {
      mol: MOL,
      gedwongenAfvaller: "Jada",
    });
    expect(plan.afvallers).toEqual(["Jada"]);
    expect(plan.gedeeld).toBe(false);
  });

  test("een handmatige volgorde bepaalt wie eerst langskomt", () => {
    const { plan } = planVoor(vervang("Volgorde => Ranglijst", "Volgorde => Handmatig"), {
      handmatigeVolgorde: ["Noor", "Tiamo"],
    });
    expect(plan.volgorde.slice(0, 2)).toEqual(["Noor", "Tiamo"]);
    expect(plan.volgorde.length).toBe(RIJEN.length);
  });

  test("een willekeurige volgorde is met dezelfde seed gelijk", () => {
    const { definitie } = lees(vervang("Volgorde => Ranglijst", "Volgorde => Willekeurig"));
    const een = bepaalExecutiePlan(definitie, RIJEN, { mol: MOL, seed: 7 });
    const twee = bepaalExecutiePlan(definitie, RIJEN, { mol: MOL, seed: 7 });
    expect(een.volgorde).toEqual(twee.volgorde);
    expect([...een.volgorde].sort()).toEqual([...SPELERS].sort());
  });

  test("de ranglijst van de test wordt een executieplan", () => {
    const { pakket } = parseWidm(`# Pakket
Naam => Executietest

# Spelers
${SPELERS.map((naam) => `## ${naam}`).join("\n")}

# Mol
## ${MOL}

# Opdrachten
## De avond
### Test
Naam => De test
#### Wie is de mol?
Antwoorden => Tiamo | Noor | Raf | Sam
Correct => ${MOL}

${BASIS}
`);
    const test = testenUitPakket(pakket)[0]!;
    const uitslag = berekenUitslag(
      test,
      {
        versie: 1,
        id: "test-1",
        toolId: test.toolId,
        toolNaam: test.toolNaam,
        naam: test.naam,
        status: "onthuld",
        gestartOp: new Date(0).toISOString(),
        antwoorden: {},
      },
      SPELERS.map((naam) => ({ naam })),
      MOL,
    );
    const rijen = rijenVanUitslag(uitslag);
    expect(rijen.length).toBe(SPELERS.length);
    expect(rijen.every((rij) => typeof rij.rang === "number")).toBe(true);
    const { definitie } = lees();
    const plan = bepaalExecutiePlan(definitie, rijen, { mol: MOL });
    expect(plan.volgorde.length).toBe(SPELERS.length);
    expect(plan.afvallers).not.toContain(MOL);
  });
});
