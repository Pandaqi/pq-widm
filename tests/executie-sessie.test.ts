import { describe, expect, test } from "bun:test";
import {
  parseSessieBestand,
  serialiseerSessieBestand,
} from "../src/core/formaten/sessie";
import { maakSessie } from "../src/core/sessie/cyclus";
import {
  bepaalExecutiePlan,
  beginExecutie,
  isExecutieState,
  volgendeStap,
  type ExecutieRij,
} from "../src/core/executie";
import {
  bewaarExecutieState,
  executiesVanSessie,
  executieSamenvatting,
  executieSessieVanSessie,
  rondExecutieAf,
  startExecutieSessie,
  stopExecutieSessie,
} from "../src/app/executie-sessie";

const PAKKET = `# Pakket
Naam => Executieavond

# Spelers
## Tiamo
## Noor
## Bram
## Raf

# Mol
## Noor

# Opdrachten
## De avond
### Executie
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
Molbrief => Nee
`;

const RIJEN: ExecutieRij[] = [
  { speler: "Tiamo", rang: 1 },
  { speler: "Noor", rang: 2 },
  { speler: "Bram", rang: 3 },
  { speler: "Raf", rang: 4 },
];

function maak() {
  return maakSessie({
    id: "sessie-executie",
    naam: "Executieavond",
    pakketNaam: "Executieavond",
    pakketTekst: PAKKET,
    spelers: ["Tiamo", "Noor", "Bram", "Raf"],
    mol: "Noor",
    thema: "basis",
    kamer: "4F7K2M",
    nu: "2026-12-06T19:00:00.000Z",
  });
}

describe("executie in de sessie", () => {
  test("de executie uit het pakket komt terug in de sessie", () => {
    const executies = executiesVanSessie(maak());
    expect(executies.length).toBe(1);
    expect(executies[0]?.naam).toBe("De executie");
    expect(executieSessieVanSessie(maak())).toBeUndefined();
  });

  test("starten bewaart de stand en schrijft een logregel", () => {
    const sessie = maak();
    const definitie = executiesVanSessie(sessie)[0]!;
    const plan = bepaalExecutiePlan(definitie, RIJEN, { mol: "Noor" });
    const gestart = startExecutieSessie(sessie, definitie.toolId, plan);
    const stand = executieSessieVanSessie(gestart);
    expect(stand).toBeDefined();
    expect(stand!.toolId).toBe(definitie.toolId);
    expect(stand!.state.stap).toBe("intro");
    expect(stand!.state.volgorde).toEqual(plan.volgorde);
    expect(stand!.state.afvallers).toEqual(["Raf"]);
    expect(gestart.log.at(-1)?.regel).toContain("Executie");
    expect(gestart.log.at(-1)?.regel).toContain("gestart");
  });

  test("de stand overleeft een export en een herlaad", () => {
    const sessie = maak();
    const definitie = executiesVanSessie(sessie)[0]!;
    const plan = bepaalExecutiePlan(definitie, RIJEN, { mol: "Noor" });
    let bijgewerkt = startExecutieSessie(sessie, definitie.toolId, plan);
    const state = beginExecutie(definitie, plan, 1000);
    const lopend = volgendeStap(
      definitie,
      volgendeStap(definitie, volgendeStap(definitie, state, 100), 200),
      300,
    );
    bijgewerkt = bewaarExecutieState(bijgewerkt, lopend);

    const tekst = serialiseerSessieBestand(bijgewerkt);
    expect(tekst).toContain("executie");
    const terug = parseSessieBestand(tekst).sessie;
    const stand = executieSessieVanSessie(terug);
    expect(stand).toBeDefined();
    expect(isExecutieState(stand!.state)).toBe(true);
    expect(stand!.state.stap).toBe("kandidaat");
    expect(stand!.state.index).toBe(0);
  });

  test("afronden schrijft de uitslag naar het log en houdt de stand", () => {
    const sessie = maak();
    const definitie = executiesVanSessie(sessie)[0]!;
    const plan = bepaalExecutiePlan(definitie, RIJEN, { mol: "Noor" });
    const gestart = startExecutieSessie(sessie, definitie.toolId, plan);
    const klaar = rondExecutieAf(gestart);
    expect(klaar.log.at(-1)?.regel).toContain("Raf");
    expect(klaar.log.length).toBe(gestart.log.length + 1);
    const samenvatting = executieSamenvatting(klaar);
    expect(samenvatting?.afvallers).toEqual(["Raf"]);
    expect(samenvatting?.overgebleven).toEqual(["Tiamo", "Noor", "Bram"]);
  });

  test("stoppen laat de uitslag in het log staan", () => {
    const sessie = maak();
    const definitie = executiesVanSessie(sessie)[0]!;
    const plan = bepaalExecutiePlan(definitie, RIJEN, { mol: "Noor" });
    const gestart = startExecutieSessie(sessie, definitie.toolId, plan);
    const gestopt = stopExecutieSessie(gestart);
    expect(executieSessieVanSessie(gestopt)).toBeUndefined();
    expect(gestopt.log.at(-1)?.regel).toContain("gestopt");
    expect(executieSamenvatting(gestopt)).toBeUndefined();
  });

  test("starten zonder executie in het pakket verandert niets", () => {
    const sessie = maak();
    expect(startExecutieSessie(sessie, "bestaat-niet", {
      volgorde: [],
      afvallers: [],
      kandidaten: [],
      gedeeld: false,
      vrijstelling: "geen",
    })).toBe(sessie);
  });
});
