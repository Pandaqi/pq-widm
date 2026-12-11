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

describe("projectie en privacy", () => {
  test("de projectie verraadt de mol niet voortijdig", () => {
    const { definitie, plan } = planVoor();
    const state = beginExecutie(definitie, plan, 0);
    const projectie = executieProjectie(definitie, state);
    expect(projectie.mol).toBeNull();
    expect(JSON.stringify(projectie)).not.toContain(`"mol":"${MOL}"`);
    expect(isExecutieProjectie(projectie)).toBe(true);

    const metMol = executieProjectie(
      definitie,
      onthulMol(definitie, { ...state, stap: "terugblik" }, 100),
    );
    expect(metMol.mol).toBe(MOL);
    expect(JSON.stringify(metMol)).not.toContain("juryStemmen");
  });

  test("de projectie toont één kandidaat per keer", () => {
    const { definitie, plan } = planVoor();
    let state = beginExecutie(definitie, plan, 0);
    state = volgendeStap(definitie, state, 100);
    const projectie = executieProjectie(definitie, state);
    expect(projectie.kandidaat).toBeNull();
    expect(projectie.stap).toBe("opstelling");

    state = volgendeStap(definitie, state, 200);
    const bijKandidaat = executieProjectie(definitie, state);
    expect(bijKandidaat.kandidaat).toBe(plan.volgorde[0]!);
    expect(bijKandidaat.kleur).toBe("open");
    expect(bijKandidaat.nummer).toBe(1);
    expect(bijKandidaat.totaal).toBe(plan.volgorde.length);
  });

  test("EigenScherm geeft elke speler alleen het eigen beeld", () => {
    const { definitie, plan } = planVoor(
      vervang("Weergave => Projector", "Weergave => EigenScherm"),
    );
    let state = beginExecutie(definitie, plan, 0);
    expect(eigenUitslag(definitie, state, "Raf")).toBe("wacht");

    state = volgendeStap(definitie, volgendeStap(definitie, state, 100), 200);
    // Loïs staat eerst en is nog niet onthuld.
    expect(eigenUitslag(definitie, state, "Loïs")).toBe("wacht");
    state = volgendeStap(definitie, state, 300);
    expect(eigenUitslag(definitie, state, "Loïs")).toBe("blijft");
    // Raf is nog niet geweest, dus die wacht nog.
    expect(eigenUitslag(definitie, state, "Raf")).toBe("wacht");

    while (state.stap === "kandidaat") {
      state = volgendeStap(definitie, state, 400);
    }
    expect(eigenUitslag(definitie, state, "Raf")).toBe("eruit");
    expect(eigenUitslag(definitie, state, "Tiamo")).toBe("blijft");
    expect(eigenUitslag(definitie, state, MOL)).toBe("blijft");
    expect(eigenUitslag(definitie, state, "Onbekend")).toBe("wacht");
  });

  test("kleur, icoon en tekst vertellen hetzelfde verhaal", () => {
    const groen = kleurLabel("groen");
    const rood = kleurLabel("rood");
    expect(groen.tekst).toBe("Je blijft.");
    expect(rood.tekst).toBe("Je ligt eruit.");
    expect(groen.icoon).not.toBe(rood.icoon);
    expect(kleurLabel("open").tekst).not.toBe(groen.tekst);
    expect(kleurLabel("passeer").tekst).not.toBe(rood.tekst);
  });

  test("een ongeldige stand wordt geweigerd", () => {
    const { definitie, plan } = planVoor();
    const state = beginExecutie(definitie, plan, 0);
    expect(isExecutieState(state)).toBe(true);
    expect(isExecutieState({ ...state, stap: "bestaat-niet" })).toBe(false);
    expect(isExecutieState({ ...state, versie: 2 })).toBe(false);
    expect(isExecutieState(null)).toBe(false);
    expect(isExecutieProjectie({ versie: 2 })).toBe(false);
  });
});
