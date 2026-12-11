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

describe("molpost", () => {
  test("een speler stelt een vraag en de host ziet de afzender", () => {
    const mol = state();
    const uitkomst = stelMolpostVraag(
      definitie(),
      mol,
      "noor",
      "Is de mol een man?",
      1000,
    );
    expect(uitkomst.uitslag).toBe("ok");
    expect(uitkomst.state.vragen.length).toBe(1);
    expect(uitkomst.state.vragen[0]?.van).toBe("Noor");
    expect(uitkomst.state.vragen[0]?.tekst).toBe("Is de mol een man?");
  });

  test("de vraag is nooit zichtbaar bij een andere speler", () => {
    const definitie1 = definitie();
    const na = stelMolpostVraag(
      definitie1,
      state(),
      "Noor",
      "Mijn geheime vraag",
      1000,
    ).state;
    const beeldBram = molProjectie(definitie1, na, "Bram");
    expect(beeldBram?.vragen).toEqual([]);
    const beeldNoor = molProjectie(definitie1, na, "Noor");
    expect(beeldNoor?.vragen.length).toBe(1);
  });

  test("de limiet geldt per speler per opdracht", () => {
    const definitie1 = definitie();
    let mol = state();
    for (const [index, tijd] of [1000, 2000, 3000].entries()) {
      mol = stelMolpostVraag(
        definitie1,
        mol,
        "Noor",
        `vraag ${index}`,
        tijd,
      ).state;
    }
    const teVeel = stelMolpostVraag(definitie1, mol, "Noor", "vier", 4000);
    expect(teVeel.uitslag).toBe("maximum");
    const ander = stelMolpostVraag(definitie1, teVeel.state, "Bram", "hoi", 4000);
    expect(ander.uitslag).toBe("ok");
    const nieuweOpdracht = stelMolpostVraag(
      definitie1,
      ander.state,
      "Noor",
      "nieuwe ronde",
      5000,
      "De kluis",
    );
    expect(nieuweOpdracht.uitslag).toBe("ok");
  });

  test("een lege of te lange vraag wordt geweigerd", () => {
    const definitie1 = definitie();
    expect(stelMolpostVraag(definitie1, state(), "Noor", "   ", 1000).uitslag).toBe(
      "leeg",
    );
    expect(
      stelMolpostVraag(definitie1, state(), "Noor", "x".repeat(501), 1000).uitslag,
    ).toBe("teLang");
  });

  test("de molpost kan uit staan", () => {
    const uit = molDefinitieVanWaarden(
      { molpost: false },
      [],
      { toolId: "mol", toolNaam: "Mol", naam: "Mol" },
    );
    const uitkomst = stelMolpostVraag(uit, state(), "Noor", "hoi", 1000);
    expect(uitkomst.uitslag).toBe("uit");
  });

  test("een antwoord verraadt de mol niet", () => {
    const definitie1 = definitie();
    const gevraagd = stelMolpostVraag(
      definitie1,
      state(),
      "Noor",
      "Wie ben jij?",
      1000,
    ).state;
    const id = gevraagd.vragen[0]!.id;
    const geantwoord = beantwoordMolpostVraag(
      gevraagd,
      id,
      "Dat zeg ik niet.",
      2000,
      "mol",
    ).state;
    const beeld = molProjectie(definitie1, geantwoord, "Noor");
    const vraag = beeld!.vragen[0]!;
    expect(vraag.antwoord).toBe("Dat zeg ik niet.");
    expect(JSON.stringify(vraag)).not.toContain("mol");
    expect(JSON.stringify(vraag)).not.toContain("Noor");
  });

  test("de spelleider kan een vraag verwijderen", () => {
    const definitie1 = definitie();
    const gevraagd = stelMolpostVraag(
      definitie1,
      state(),
      "Noor",
      "Weg ermee",
      1000,
    ).state;
    const id = gevraagd.vragen[0]!.id;
    const na = verwijderMolpostVraag(gevraagd, id);
    expect(na.vragen).toEqual([]);
  });
});
