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

describe("het Mol-blok", () => {
  test("leest de schakelaars en de standaardwaarden", () => {
    const leeg = molDefinitieVanWaarden({}, [], {
      toolId: "mol",
      toolNaam: "Mol",
      naam: "Mol",
    });
    expect(leeg.naam).toBe("Mol");
    expect(leeg.rolcheck).toBe(true);
    expect(leeg.molpost).toBe(true);
    expect(leeg.hints).toBe(true);
    expect(leeg.hulpmiddelen).toBe(true);
    expect(leeg.codes).toBe(1);
    expect(leeg.molpostLimiet).toBe(3);
    expect(leeg.hintLijst).toEqual([]);
    expect(leeg.geheimen).toEqual([]);
  });

  test("leest de hints en geheimen uit de records", () => {
    const mol = definitie();
    expect(mol.naam).toBe("Geheimen");
    expect(mol.hintLijst.length).toBe(3);
    expect(mol.hintLijst[0]?.tekst).toContain("jaartallen");
    expect(mol.hintLijst[0]?.voor).toBe("Noor");
    expect(mol.hintLijst[0]?.naMs).toBe(600_000);
    expect(mol.hintLijst[2]?.kosten).toBe(1);
    expect(mol.hintLijst[2]?.onthul).toBe("automatisch");
    expect(mol.geheimen.length).toBe(2);
    expect(mol.geheimen[0]?.naam).toBe("De klok terugdraaien");
    expect(mol.geheimen[0]?.voor).toBe("Noor");
    expect(mol.geheimen[1]?.onthul).toBe("bijstart");
    expect(mol.problemen).toEqual([]);
  });

  test("waarschuwt als een geheim geen speler heeft", () => {
    const mol = molDefinitieVanWaarden(
      {},
      [
        {
          soort: "geheim",
          naam: "leeg",
          waarden: { geheim: "Iets", tekst: "Doe iets" },
          extra: {},
        },
      ],
      { toolId: "mol", toolNaam: "Mol", naam: "Mol" },
    );
    expect(mol.problemen.length).toBeGreaterThan(0);
  });
});
