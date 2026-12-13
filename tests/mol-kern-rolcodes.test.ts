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

describe("rolcodes", () => {
  test("zijn uniek, zes tekens en zonder twijfeltekens", () => {
    const codes = maakRolcodes("sessie-1", ["Tiamo", "Noor", "Bram"], "zout");
    expect(codes.length).toBe(3);
    expect(new Set(codes.map((item) => item.code)).size).toBe(3);
    for (const item of codes) {
      expect(item.code.length).toBe(6);
      expect(item.code).toMatch(/^[2-9A-HJ-NP-Z]{6}$/);
    }
  });

  test("zijn hetzelfde voor hetzelfde zout en anders bij een nieuw zout", () => {
    const eerste = maakRolcodes("sessie-1", ["Tiamo", "Noor"], "zout");
    const weer = maakRolcodes("sessie-1", ["Tiamo", "Noor"], "zout");
    const nieuw = maakRolcodes("sessie-1", ["Tiamo", "Noor"], "ander-zout");
    // De tijd waarop de code is gemaakt telt niet mee: alleen de code zelf.
    expect(weer.map((item) => item.code)).toEqual(
      eerste.map((item) => item.code),
    );
    expect(nieuw.map((item) => item.code)).not.toEqual(
      eerste.map((item) => item.code),
    );
  });

  test("een code geeft alleen de eigen rol en nooit een andere naam", () => {
    const mol = state();
    const code = mol.codes.find((item) => item.speler === "Noor")!.code;
    const goed = controleerRolcode(mol, code.toLowerCase());
    expect(goed.ok).toBe(true);
    expect(goed.rol).toBe("mol");
    expect(goed.speler).toBe("Noor");

    const fout = controleerRolcode(mol, "ABCDEF");
    expect(fout.ok).toBe(false);
    expect(fout.rol).toBeUndefined();
    expect(fout.speler).toBeUndefined();
    expect(fout.bericht?.toLowerCase()).not.toContain("noor");
  });

  test("een code van een andere sessie wordt geweigerd", () => {
    const mol = state();
    const code = mol.codes[0]!.code;
    const uitslag = controleerRolcode(mol, code, "andere-sessie");
    expect(uitslag.ok).toBe(false);
    expect(uitslag.code).toBe("sessie");
  });

  test("normaliseren negeert spaties, streepjes en hoofdletters", () => {
    expect(normaliseerRolcode(" ab-12 cd ")).toBe("AB12CD");
  });
});
