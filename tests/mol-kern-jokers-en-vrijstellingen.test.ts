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

describe("jokers en vrijstellingen", () => {
  test("elke mutatie is een regel met reden en tijd", () => {
    const mol = pasMolTellerToe(
      state(),
      "Noor",
      "joker",
      2,
      "Twee jokers aan het begin",
      1000,
    );
    expect(molTeller(mol, "Noor").jokers).toBe(2);
    expect(mol.grootboek.length).toBe(1);
    expect(mol.grootboek[0]?.reden).toContain("begin");
    expect(mol.grootboek[0]?.tijd).toBe(1000);
  });

  test("een vrijstelling is een eigen teller", () => {
    const mol = pasMolTellerToe(
      state(),
      "Tiamo",
      "vrijstelling",
      1,
      "Gewonnen",
      1000,
    );
    expect(molTeller(mol, "Tiamo")).toEqual({
      jokers: 0,
      vrijstellingen: 1,
    });
  });

  test("de teller gaat nooit onder nul", () => {
    const mol = pasMolTellerToe(
      pasMolTellerToe(state(), "Bram", "joker", 1, "Een", 1000),
      "Bram",
      "joker",
      -3,
      "Te veel",
      2000,
    );
    expect(molTeller(mol, "Bram").jokers).toBe(0);
  });

  test("de projectie toont alleen de eigen jokers", () => {
    const definitie1 = definitie();
    const mol = pasMolTellerToe(state(), "Noor", "joker", 2, "Bonus", 1000);
    expect(molProjectie(definitie1, mol, "Noor")?.jokers).toBe(2);
    expect(molProjectie(definitie1, mol, "Bram")?.jokers).toBe(0);
  });
});
