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

describe("Executie in het pakket", () => {
  test("de catalogus kent de tool en alle sleutels met hun standaard", () => {
    const { pakket, diagnoses } = parseWidm(pakketTekst("### Executie"));
    expect(diagnoses.some((item) => item.code === "ONBEKENDE_TOOL")).toBe(false);
    const tool = pakket.opdrachten[0]?.tools.find(
      (item) => item.type === "executie",
    );
    expect(tool).toBeDefined();

    const definitie = executieDefinitieVanTool(tool!);
    expect(definitie.weergave).toBe("projector");
    expect(definitie.timing).toBe("handmatig");
    expect(definitie.afvallers).toBe(1);
    expect(definitie.molRegel).toBe(true);
    expect(definitie.volgorde).toBe("ranglijst");
    expect(definitie.onthulMol).toBe("aanHetEind");
    expect(definitie.tijdPerSpeler).toBe(3000);
    expect(definitie.tijdOnthulling).toBe(2000);
    expect(definitie.geluid).toBe(true);
    expect(definitie.bron).toBe("test");
    expect(definitie.tieBreak).toBe("spelleider");
    expect(definitie.vrijstelling).toBe("geen");
    expect(definitie.comeback).toBe(false);
    expect(definitie.finale).toBe(false);
    expect(definitie.jury).toBe("nee");
    expect(definitie.molbrief).toBe(false);
  });

  test("elke sleutel uit het voorbeeld komt terug in de definitie", () => {
    const { definitie } = lees((tekst) =>
      tekst
        .replace("Weergave => Projector", "Weergave => EigenScherm")
        .replace("Timing => Handmatig", "Timing => Automatisch")
        .replace("Afvallers => 1", "Afvallers => 2")
        .replace("MolRegel => Ja", "MolRegel => Nee")
        .replace("Volgorde => Ranglijst", "Volgorde => Willekeurig")
        .replace("OnthulMol => AanHetEind", "OnthulMol => Nooit")
        .replace("TijdPerSpeler => 3s", "TijdPerSpeler => 7s")
        .replace("TijdOnthulling => 2s", "TijdOnthulling => 4s")
        .replace("Geluid => Ja", "Geluid => Nee")
        .replace("Bron => Test", "Bron => Handmatig")
        .replace("TieBreak => Spelleider", "TieBreak => Snelste")
        .replace("Vrijstelling => Geen", "Vrijstelling => Groen")
        .replace("Comeback => Nee", "Comeback => Ja")
        .replace("Finale => Nee", "Finale => Ja")
        .replace("Jury => Nee", "Jury => TienMollen")
        .replace("Molbrief => Nee", "Molbrief => Ja"),
    );
    expect(definitie.weergave).toBe("eigenScherm");
    expect(definitie.timing).toBe("automatisch");
    expect(definitie.afvallers).toBe(2);
    expect(definitie.molRegel).toBe(false);
    expect(definitie.volgorde).toBe("willekeurig");
    expect(definitie.onthulMol).toBe("nooit");
    expect(definitie.tijdPerSpeler).toBe(7000);
    expect(definitie.tijdOnthulling).toBe(4000);
    expect(definitie.geluid).toBe(false);
    expect(definitie.bron).toBe("handmatig");
    expect(definitie.tieBreak).toBe("snelste");
    expect(definitie.vrijstelling).toBe("groen");
    expect(definitie.comeback).toBe(true);
    expect(definitie.finale).toBe(true);
    expect(definitie.jury).toBe("tienMollen");
    expect(definitie.molbrief).toBe(true);
  });

  test("een executie zonder naam heet naar zijn tool", () => {
    const { pakket } = parseWidm(pakketTekst("### Executie\nAfvallers => 0"));
    const tool = pakket.opdrachten[0]!.tools.find(
      (item) => item.type === "executie",
    )!;
    expect(executieDefinitieVanTool(tool).naam).toBe("Executie");
  });

  test("meer afvallers dan kandidaten geeft een waarschuwing", () => {
    const { plan } = planVoor(vervang("Afvallers => 1", "Afvallers => 12"));
    expect(plan.waarschuwing).toBeDefined();
    expect(plan.afvallers.length).toBe(SPELERS.length - 1);
  });
});
