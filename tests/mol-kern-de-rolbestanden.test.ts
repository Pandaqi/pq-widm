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

describe("de rolbestanden", () => {
  test("een rolbestand bevat alleen die speler en geen code", () => {
    const rol = rolBestandVoorSpeler(definitie(), state(), "Noor")!;
    expect(rol.speler).toBe("Noor");
    expect(rol.rol).toBe("Mol");
    expect(rol.sessieId).toBe("sessie-1");
    expect(rol.code).toBeUndefined();
    expect(rol.geheimen).toEqual([]);
  });

  test("de rol van een kandidaat is Kandidaat", () => {
    const rol = rolBestandVoorSpeler(definitie(), state(), "Bram")!;
    expect(rol.rol).toBe("Kandidaat");
  });

  test("een onbekende speler krijgt geen rolbestand", () => {
    expect(rolBestandVoorSpeler(definitie(), state(), "Iemand")).toBeUndefined();
  });
});
