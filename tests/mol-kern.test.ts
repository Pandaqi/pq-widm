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
    expect(weer).toEqual(eerste);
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

describe("de projectie", () => {
  test("bevat nooit de molnaam of andermans geheimen", () => {
    const definitie1 = definitie();
    let mol = state();
    mol = onthulGeheim(mol, definitie1.geheimen[0]!.id, 1000);
    const tekst = JSON.stringify(molProjectie(definitie1, mol, "Bram"));
    expect(tekst).not.toContain("De klok terugdraaien");
    expect(tekst).not.toContain("timer minstens");
  });

  test("een onbekende kijker krijgt geen projectie", () => {
    expect(molProjectie(definitie(), state(), "Iemand")).toBeNull();
  });

  test("de eigen rol staat alleen in de eigen projectie", () => {
    const definitie1 = definitie();
    const mol = state();
    expect(molProjectie(definitie1, mol, "Noor")?.rol).toBe("mol");
    expect(molProjectie(definitie1, mol, "Bram")?.rol).toBe("kandidaat");
    const uit = molDefinitieVanWaarden(
      { rolcheck: false },
      [],
      { toolId: "mol", toolNaam: "Mol", naam: "Mol" },
    );
    expect(molProjectie(uit, mol, "Noor")?.rol).toBeNull();
  });
});
