import { describe, expect, test } from "bun:test";
import { parseWidm } from "../src/core/widm";
import {
  automatischeHints,
  beantwoordMolpostVraag,
  controleerRolcode,
  hintBetaling,
  jokerBeschikbaar,
  maakMolState,
  maakRolcodes,
  meldGeheim,
  molDefinitieVanWaarden,
  molProjectie,
  molTeller,
  mollenUitPakket,
  normaliseerRolcode,
  onthulGeheim,
  pasMolTellerToe,
  rolBestandVoorSpeler,
  stelMolpostVraag,
  verwijderMolpostVraag,
  vrijGeefHint,
  zetGeheimStatus,
  zetHintOvergeslagen,
} from "../src/core/mol";

const MOL_WIDM = `# Pakket
Naam => Geheimenavond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## Het gemeentehuis
### Mol
Naam => Geheimen
Rolcheck => Ja
Molpost => Ja
Hints => Ja
Hulpmiddelen => Ja
Codes => 1
MolpostLimiet => 3

#### Hint: poster
Hint => Kijk naar de jaartallen op de poster.
Opdracht => Het gemeentehuis
Na => 10m
Voor => Noor
Kosten => 0
Onthul => Automatisch
Geluid => Nee

#### Hint: kluis
Hint => De kluis begint met 19.
Opdracht => Het gemeentehuis
Na => 15m
Voor => Iedereen
Kosten => 0
Onthul => Automatisch
Geluid => Ja

#### Hint: duur
Hint => De sleutel hangt achter de deur.
Opdracht => Het gemeentehuis
Na => 20m
Voor => Bram
Kosten => 1
Onthul => Automatisch
Geluid => Nee

#### Geheim: klok
Geheim => De klok terugdraaien
Voor => Noor
Tekst => Zorg dat de timer minstens een minuut te vroeg stopt.
Beloning => 1 joker
Straf => Geen
Onthul => Handmatig

#### Geheim: stoel
Geheim => De stoel verplaatsen
Voor => Bram
Tekst => Zet de stoel van de spelleider ergens anders neer.
Beloning => 1 punt
Straf => Geen
Onthul => BijStart
`;

function pakket() {
  return parseWidm(MOL_WIDM).pakket;
}

function definitie() {
  const lijst = mollenUitPakket(pakket());
  expect(lijst.length).toBe(1);
  return lijst[0]!;
}

function state(nu = 0) {
  return maakMolState(definitie(), {
    sessieId: "sessie-1",
    spelers: ["Tiamo", "Noor", "Bram"],
    mol: "Noor",
    salt: "proefzout",
    nu,
  });
}

describe("geheime opdrachten", () => {
  test("BijStart is meteen zichtbaar voor de juiste speler", () => {
    const definitie1 = definitie();
    const mol = state();
    const bram = molProjectie(definitie1, mol, "Bram")!;
    expect(bram.geheimen.length).toBe(1);
    expect(bram.geheimen[0]?.naam).toBe("De stoel verplaatsen");
    const noor = molProjectie(definitie1, mol, "Noor")!;
    expect(noor.geheimen).toEqual([]);
  });

  test("een handmatig geheim verschijnt pas na onthulling", () => {
    const definitie1 = definitie();
    let mol = state();
    expect(molProjectie(definitie1, mol, "Noor")!.geheimen).toEqual([]);
    mol = onthulGeheim(mol, definitie1.geheimen[0]!.id, 1000);
    const noor = molProjectie(definitie1, mol, "Noor")!;
    expect(noor.geheimen.length).toBe(1);
    expect(molProjectie(definitie1, mol, "Tiamo")!.geheimen).toEqual([]);
  });

  test("de speler meldt en de host bevestigt", () => {
    const definitie1 = definitie();
    let mol = state();
    mol = onthulGeheim(mol, definitie1.geheimen[0]!.id, 1000);
    const gemeld = meldGeheim(mol, "Noor", definitie1.geheimen[0]!.id, 2000);
    expect(gemeld.uitslag).toBe("ok");
    expect(
      molProjectie(definitie1, gemeld.state, "Noor")!.geheimen[0]!.gemeld,
    ).toBe(true);
    expect(
      molProjectie(definitie1, gemeld.state, "Noor")!.geheimen[0]!.status,
    ).toBe("open");
    const bevestigd = zetGeheimStatus(
      gemeld.state,
      definitie1.geheimen[0]!.id,
      "geslaagd",
      3000,
    );
    expect(
      molProjectie(definitie1, bevestigd, "Noor")!.geheimen[0]!.status,
    ).toBe("geslaagd");
  });

  test("een speler kan niet andermans geheim melden", () => {
    const definitie1 = definitie();
    let mol = state();
    mol = onthulGeheim(mol, definitie1.geheimen[0]!.id, 1000);
    const uitkomst = meldGeheim(mol, "Bram", definitie1.geheimen[0]!.id, 2000);
    expect(uitkomst.uitslag).toBe("nietJouw");
    expect(uitkomst.state).toBe(mol);
  });

  test("een geheim verschijnt nooit bij de verkeerde speler", () => {
    const definitie1 = definitie();
    let mol = state();
    mol = onthulGeheim(mol, definitie1.geheimen[0]!.id, 1000);
    for (const speler of ["Tiamo", "Bram"]) {
      const beeld = molProjectie(definitie1, mol, speler)!;
      expect(
        beeld.geheimen.some((geheim) =>
          geheim.tekst.includes("timer"),
        ),
      ).toBe(false);
    }
  });
});
