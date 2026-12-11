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

describe("hints", () => {
  test("een automatische hint komt vrij op tijd en alleen bij de juiste speler", () => {
    const definitie1 = definitie();
    let mol = state(0);
    expect(molProjectie(definitie1, mol, "Noor", { nu: 0 })?.hints).toEqual([]);
    mol = automatischeHints(definitie1, mol, 599_999);
    expect(
      molProjectie(definitie1, mol, "Noor", { nu: 599_999 })?.hints,
    ).toEqual([]);
    mol = automatischeHints(definitie1, mol, 600_000);
    expect(
      molProjectie(definitie1, mol, "Noor", { nu: 600_000 })?.hints.length,
    ).toBe(1);
    expect(
      molProjectie(definitie1, mol, "Bram", { nu: 600_000 })?.hints.length,
    ).toBe(0);
  });

  test("een hint voor iedereen komt bij alle spelers", () => {
    const definitie1 = definitie();
    const mol = automatischeHints(definitie1, state(0), 900_000);
    for (const speler of ["Tiamo", "Noor", "Bram"]) {
      const beeld = molProjectie(definitie1, mol, speler, { nu: 900_000 });
      expect(
        beeld!.hints.some((hint) => hint.tekst.includes("kluis")),
      ).toBe(true);
    }
  });

  test("een hint met kosten vraagt om bevestiging en boekt een joker af", () => {
    const definitie1 = definitie();
    let mol = automatischeHints(definitie1, state(0), 1_200_000);
    const beeldZonder = molProjectie(definitie1, mol, "Bram", { nu: 1_200_000 });
    const duur = beeldZonder!.hints.find((hint) => hint.tekst.includes("sleutel"))!;
    expect(duur.vrijgegeven).toBe(false);
    expect(duur.beschikbaar).toBe(true);

    const teArm = vrijGeefHint(definitie1, mol, duur.id, 1_300_000);
    expect(teArm.uitslag).toBe("kosten");
    expect(teArm.bericht).toBeUndefined();
    expect(teArm.state).toBe(mol);

    mol = pasMolTellerToe(mol, "Bram", "joker", 1, "Startjoker", 1_300_000);
    const gelukt = vrijGeefHint(definitie1, mol, duur.id, 1_400_000);
    expect(gelukt.uitslag).toBe("ok");
    expect(molTeller(gelukt.state, "Bram").jokers).toBe(0);
    const beeld = molProjectie(definitie1, gelukt.state, "Bram", {
      nu: 1_400_000,
    });
    expect(beeld!.hints.some((hint) => hint.vrijgegeven)).toBe(true);
  });

  test("de betaling van een hint geeft de betaler en het tekort terug", () => {
    const definitie1 = definitie();
    const mol = automatischeHints(definitie1, state(0), 1_200_000);
    const duur = definitie1.hintLijst.find((hint) => hint.kosten === 1)!;
    const arm = hintBetaling(definitie1, mol, duur.id);
    expect(arm).toEqual({
      nodig: 1,
      betaler: "Bram",
      heeft: 0,
      kan: false,
    });
    const rijk = pasMolTellerToe(mol, "Bram", "joker", 1, "Start", 1000);
    const ok = hintBetaling(definitie1, rijk, duur.id);
    expect(ok).toEqual({
      nodig: 1,
      betaler: "Bram",
      heeft: 1,
      kan: true,
    });
  });

  test("de spelleider geeft een handmatige hint vroeger vrij", () => {
    const definitie1 = molDefinitieVanWaarden(
      { hints: true },
      [
        {
          soort: "hint",
          naam: "vroeg",
          waarden: {
            hint: "Kijk achter de plant.",
            voor: "Tiamo",
            onthul: "Handmatig",
          },
          extra: {},
        },
      ],
      { toolId: "mol", toolNaam: "Mol", naam: "Mol" },
    );
    const mol = maakMolState(definitie1, {
      sessieId: "sessie-1",
      spelers: ["Tiamo", "Noor"],
      mol: "Noor",
      salt: "zout",
      nu: 0,
    });
    expect(molProjectie(definitie1, mol, "Tiamo", { nu: 0 })?.hints).toEqual([]);
    const uitkomst = vrijGeefHint(definitie1, mol, "vroeg", 1000);
    expect(uitkomst.uitslag).toBe("ok");
    expect(
      molProjectie(definitie1, uitkomst.state, "Tiamo", { nu: 1000 })!.hints[0]!
        .vrijgegeven,
    ).toBe(true);
  });

  test("een overgeslagen hint verdwijnt bij de speler en blijft in de staat", () => {
    const definitie1 = definitie();
    let mol = automatischeHints(definitie1, state(0), 900_000);
    const duur = definitie1.hintLijst[2]!;
    expect(mol.hintStanden[duur.id]).toBeDefined();
    mol = zetHintOvergeslagen(mol, duur.id, 1_000_000);
    expect(
      molProjectie(definitie1, mol, "Bram", { nu: 1_200_000 })!.hints.some(
        (hint) => hint.id === duur.id,
      ),
    ).toBe(false);
    expect(mol.hintStanden[duur.id]?.overgeslagen).toBe(true);
  });

  test("zonder de schakelaar blijven hints leeg", () => {
    const uit = molDefinitieVanWaarden(
      { hints: false },
      [],
      { toolId: "mol", toolNaam: "Mol", naam: "Mol" },
    );
    const mol = maakMolState(uit, {
      sessieId: "sessie-1",
      spelers: ["Noor"],
      mol: "Noor",
      salt: "zout",
      nu: 0,
    });
    expect(molProjectie(uit, mol, "Noor")?.hints).toEqual([]);
  });

  test("jokerBeschikbaar telt de jokers van een speler", () => {
    let mol = state();
    expect(jokerBeschikbaar(mol, "Noor", 1)).toBe(false);
    mol = pasMolTellerToe(mol, "Noor", "joker", 2, "Bonus", 1000);
    expect(jokerBeschikbaar(mol, "Noor", 1)).toBe(true);
  });
});
