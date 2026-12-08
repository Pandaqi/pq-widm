import { describe, expect, test } from "bun:test";
import type { WidmSessieBestand } from "../src/core/formaten/sessie";
import {
  parseSessieBestand,
  serialiseerSessieBestand,
} from "../src/core/formaten/sessie";
import { parseRolBestand } from "../src/core/formaten";
import {
  molAutomatischSessie,
  molDefinitiesVanSessie,
  molGeheimMeldenSessie,
  molGeheimOnthulSessie,
  molGeheimStatusSessie,
  molHintAccepteerSessie,
  molHintOverslaanSessie,
  molHintSessie,
  molJokerSessie,
  molOpdrachtSessie,
  molOpdrachtenVanSessie,
  molPostSessie,
  molPrintSessie,
  molRolBestandSessie,
  molRolcheckSessie,
  molSessieVanSessie,
  molTestJokerSessie,
  molVoorKijker,
  molVrijstellingSessie,
  molpostAntwoordSessie,
  molpostVraagSessie,
  molpostVerwijderSessie,
  startMolSessie,
  stopMolSessie,
  vernieuwMolCodesSessie,
} from "../src/app/mol-sessie";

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
MolpostLimiet => 2

#### Hint: poster
Hint => Kijk naar de jaartallen op de poster.
Opdracht => Het gemeentehuis
Na => 10m
Voor => Noor
Kosten => 0
Onthul => Automatisch
Geluid => Nee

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

## De kluis
### Timer
Naam => kluisklok
Duur => 5m
`;

function proefSessie(tekst = MOL_WIDM): WidmSessieBestand {
  const nu = "2026-12-07T19:00:00.000Z";
  return {
    formaat: "widm-sessie",
    versie: 1,
    id: "mol-sessie",
    naam: "Geheimenavond",
    status: "actief",
    aangemaakt: nu,
    bijgewerkt: nu,
    appVersie: "0.1.0",
    pakket: { naam: "Geheimenavond", tekst, thema: "basis" },
    spelers: [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }],
    mol: "Noor",
    thema: "basis",
    pot: 0,
    resultaten: [],
    log: [],
    extra: {},
  };
}

function gestart(nu = 0): WidmSessieBestand {
  return startMolSessie(proefSessie(), "mol", nu, "proefzout");
}

function metTestSessie(
  sessie: WidmSessieBestand,
  status: "actief" | "gesloten" | "onthuld" = "actief",
): WidmSessieBestand {
  return {
    ...sessie,
    extra: {
      ...sessie.extra,
      test: {
        versie: 1,
        id: "test-1",
        toolId: "test",
        toolNaam: "Test",
        naam: "De test",
        status,
        gestartOp: new Date(0).toISOString(),
        antwoorden: {},
      },
    },
  };
}

function codeVoor(sessie: WidmSessieBestand, speler: string): string {
  const state = molSessieVanSessie(sessie)!.state;
  return state.codes.find((item) => item.speler === speler)!.code;
}

describe("de mol in de sessie", () => {
  test("leest het Mol-blok uit de pakkettekst", () => {
    const lijst = molDefinitiesVanSessie(proefSessie());
    expect(lijst.length).toBe(1);
    expect(lijst[0]?.naam).toBe("Geheimen");
    expect(lijst[0]?.hintLijst.length).toBe(2);
  });

  test("starten kiest de eerste opdracht voor de molpost", () => {
    const sessie = gestart();
    expect(molSessieVanSessie(sessie)!.state.opdracht).toBe(
      "Het gemeentehuis",
    );
  });

  test("starten maakt per speler een code en schrijft in het log", () => {
    const sessie = gestart();
    const mol = molSessieVanSessie(sessie);
    expect(mol).toBeDefined();
    expect(mol!.state.codes.map((item) => item.speler).sort()).toEqual([
      "Bram",
      "Noor",
      "Tiamo",
    ]);
    expect(new Set(mol!.state.codes.map((item) => item.code)).size).toBe(3);
    expect(sessie.log.at(-1)?.regel.toLowerCase()).toContain("mol");
  });

  test("een onbekende tool of een stop zonder mol doet niets", () => {
    const voor = proefSessie();
    expect(startMolSessie(voor, "bestaat-niet", 0, "zout")).toBe(voor);
    expect(stopMolSessie(voor)).toBe(voor);
  });

  test("de rolcheck geeft alleen de eigen rol", () => {
    const sessie = gestart();
    const goed = molRolcheckSessie(sessie, codeVoor(sessie, "Noor"));
    expect(goed.ok).toBe(true);
    expect(goed.rol).toBe("mol");
    const kandidaat = molRolcheckSessie(sessie, codeVoor(sessie, "Bram"));
    expect(kandidaat.rol).toBe("kandidaat");
    const fout = molRolcheckSessie(sessie, "ABCDEF");
    expect(fout.ok).toBe(false);
    expect(fout.bericht?.toLowerCase()).not.toContain("noor");
    expect(JSON.stringify(goed)).not.toContain("Noor");
  });

  test("opnieuw genereren laat oude codes vervallen", () => {
    const eerste = gestart();
    const oud = codeVoor(eerste, "Noor");
    const tweede = vernieuwMolCodesSessie(eerste, 1000, "nieuw-zout");
    const nieuw = codeVoor(tweede, "Noor");
    expect(nieuw).not.toBe(oud);
    expect(molRolcheckSessie(tweede, oud).ok).toBe(false);
    expect(molRolcheckSessie(tweede, nieuw).ok).toBe(true);
    expect(tweede.log.at(-1)?.regel.toLowerCase()).toContain("code");
  });

  test("de molpost gaat heen en terug zonder de mol te noemen", () => {
    let sessie = gestart();
    sessie = molpostVraagSessie(sessie, "Noor", "Wie is de mol?", 1000);
    const vraag = molSessieVanSessie(sessie)!.state.vragen[0]!;
    expect(vraag.van).toBe("Noor");
    const beeldBram = molVoorKijker(sessie, "Bram")!;
    expect(beeldBram.vragen).toEqual([]);
    sessie = molpostAntwoordSessie(
      sessie,
      vraag.id,
      "Dat blijft geheim.",
      2000,
      "mol",
    );
    const beeld = molVoorKijker(sessie, "Noor")!;
    expect(beeld.vragen[0]?.antwoord).toBe("Dat blijft geheim.");
    const ruw = beeld.vragen[0] as unknown as Record<string, unknown>;
    expect(ruw.door).toBeUndefined();
    expect(ruw.van).toBeUndefined();
    const verwijderd = molpostVerwijderSessie(sessie, vraag.id);
    expect(molSessieVanSessie(verwijderd)!.state.vragen).toEqual([]);
  });

  test("de molpostlimiet uit het pakket geldt", () => {
    let sessie = gestart();
    sessie = molpostVraagSessie(sessie, "Noor", "een", 1000);
    sessie = molpostVraagSessie(sessie, "Noor", "twee", 2000);
    const voor = molPostSessie(sessie, "Noor", "drie", 3000);
    expect(voor.uitslag).toBe("maximum");
    expect(voor.sessie).toBe(sessie);
  });

  test("de host wisselt van opdracht en de limiet begint opnieuw", () => {
    let sessie = gestart(0);
    sessie = molpostVraagSessie(sessie, "Noor", "een", 1000);
    sessie = molpostVraagSessie(sessie, "Noor", "twee", 2000);
    expect(molPostSessie(sessie, "Noor", "drie", 3000).uitslag).toBe(
      "maximum",
    );
    expect(molOpdrachtenVanSessie(sessie)).toEqual([
      "Het gemeentehuis",
      "De kluis",
    ]);
    sessie = molOpdrachtSessie(sessie, "De kluis", 3000);
    expect(molSessieVanSessie(sessie)!.state.opdracht).toBe("De kluis");
    expect(sessie.log.at(-1)?.regel).toContain("De kluis");
    expect(molVoorKijker(sessie, "Noor")!.opdracht).toBe("De kluis");
    expect(molVoorKijker(sessie, "Noor")!.vragenNog).toBe(2);
    expect(molPostSessie(sessie, "Noor", "drie", 4000).uitslag).toBe("ok");
  });

  test("een testjoker zonder actieve test kost niets", () => {
    const sessie = molJokerSessie(
      gestart(),
      "Noor",
      "joker",
      1,
      "Start",
      1000,
    );
    const zonder = molTestJokerSessie(sessie, "Noor", 2000);
    expect(zonder.ok).toBe(false);
    expect(zonder.sessie).toBe(sessie);
    const dicht = molTestJokerSessie(
      metTestSessie(sessie, "gesloten"),
      "Noor",
      3000,
    );
    expect(dicht.ok).toBe(false);
    expect(molVoorKijker(sessie, "Noor")!.jokers).toBe(1);
  });

  test("een testjoker tijdens een actieve test kost een joker en stopt bij nul", () => {
    let sessie = metTestSessie(
      molJokerSessie(gestart(), "Noor", "joker", 1, "Start", 1000),
    );
    const gelukt = molTestJokerSessie(sessie, "Noor", 2000);
    expect(gelukt.ok).toBe(true);
    expect(molVoorKijker(gelukt.sessie, "Noor")!.jokers).toBe(0);
    expect(gelukt.sessie.log.at(-1)?.regel.toLowerCase()).toContain("test");
    const arm = molTestJokerSessie(gelukt.sessie, "Noor", 3000);
    expect(arm.ok).toBe(false);
    expect(arm.sessie).toBe(gelukt.sessie);
  });

  test("een vrijstelling bij de executie kost een vrijstelling", () => {
    let sessie = molJokerSessie(
      gestart(),
      "Tiamo",
      "vrijstelling",
      1,
      "Gewonnen",
      1000,
    );
    const gelukt = molVrijstellingSessie(sessie, "Tiamo", 2000);
    expect(gelukt.ok).toBe(true);
    expect(molVoorKijker(gelukt.sessie, "Tiamo")!.vrijstellingen).toBe(0);
    expect(gelukt.sessie.log.at(-1)?.regel.toLowerCase()).toContain(
      "executie",
    );
    const arm = molVrijstellingSessie(gelukt.sessie, "Tiamo", 3000);
    expect(arm.ok).toBe(false);
    expect(arm.sessie).toBe(gelukt.sessie);
  });

  test("joker- en vrijstellingskaarten printen per token", () => {
    let sessie = molJokerSessie(gestart(), "Noor", "joker", 2, "Bonus", 1000);
    sessie = molJokerSessie(
      sessie,
      "Noor",
      "vrijstelling",
      1,
      "Gewonnen",
      2000,
    );
    const jokers = molPrintSessie(sessie, "joker")!;
    expect(jokers.match(/class="kaart"/g)?.length).toBe(2);
    expect(jokers).toContain("Noor");
    expect(jokers).toContain("Joker");
    expect(jokers).not.toContain("Jij bent de mol");
    const vrijstellingen = molPrintSessie(sessie, "vrijstelling")!;
    expect(vrijstellingen.match(/class="kaart"/g)?.length).toBe(1);
    expect(vrijstellingen).toContain("Noor");
    expect(vrijstellingen).toContain("Vrijstelling");
    expect(vrijstellingen).not.toContain("Jij bent de mol");
    const leeg = molPrintSessie(gestart(), "joker")!;
    expect(leeg).not.toContain('class="kaart"');
  });

  test("hints komen automatisch vrij op de hostklok", () => {
    let sessie = gestart(0);
    expect(molVoorKijker(sessie, "Noor")!.hints).toEqual([]);
    sessie = molAutomatischSessie(sessie, 600_000);
    expect(molVoorKijker(sessie, "Noor")!.hints.length).toBe(1);
    expect(molVoorKijker(sessie, "Tiamo")!.hints).toEqual([]);
    expect(molAutomatischSessie(sessie, 600_000)).toBe(sessie);
  });

  test("een hint met kosten wordt pas na bevestiging vrijgegeven", () => {
    let sessie = molAutomatischSessie(gestart(0), 1_200_000);
    const echteHint = molDefinitiesVanSessie(sessie)[0]!.hintLijst[1]!;
    expect(echteHint.kosten).toBe(1);
    const beeld = molVoorKijker(sessie, "Bram")!;
    const duur = beeld.hints.find((hint) => hint.beschikbaar)!;
    expect(duur).toBeDefined();
    const arm = molHintAccepteerSessie(sessie, "Bram", duur.id, 1_300_000);
    expect(arm.uitslag).toBe("kosten");
    sessie = molJokerSessie(sessie, "Bram", "joker", 1, "Startjoker", 1_300_000);
    const gelukt = molHintAccepteerSessie(sessie, "Bram", duur.id, 1_400_000);
    expect(gelukt.uitslag).toBe("ok");
    expect(molVoorKijker(gelukt.sessie, "Bram")!.jokers).toBe(0);
  });

  test("de spelleider geeft een hint vrij en slaat er een over", () => {
    let sessie = gestart(0);
    const definitie = molDefinitiesVanSessie(sessie)[0]!;
    const poster = definitie.hintLijst[0]!;
    sessie = molHintSessie(sessie, poster.id, undefined, 1000).sessie;
    expect(molVoorKijker(sessie, "Noor")!.hints.length).toBe(1);
    sessie = molHintOverslaanSessie(
      sessie,
      definitie.hintLijst[1]!.id,
      2000,
    );
    expect(
      molSessieVanSessie(sessie)!.state.hintStanden[definitie.hintLijst[1]!.id]
        ?.overgeslagen,
    ).toBe(true);
  });

  test("geheimen zijn alleen voor de juiste speler en hebben een status", () => {
    let sessie = gestart();
    expect(molVoorKijker(sessie, "Bram")!.geheimen.length).toBe(1);
    expect(molVoorKijker(sessie, "Noor")!.geheimen).toEqual([]);
    const noorsGeheim = molDefinitiesVanSessie(sessie)[0]!.geheimen.find(
      (geheim) => geheim.voor === "Noor",
    )!;
    sessie = molGeheimOnthulSessie(sessie, noorsGeheim.id, 1000);
    expect(molVoorKijker(sessie, "Noor")!.geheimen.length).toBe(1);
    sessie = molGeheimMeldenSessie(sessie, "Noor", noorsGeheim.id, 2000);
    expect(molVoorKijker(sessie, "Noor")!.geheimen[0]!.gemeld).toBe(true);
    sessie = molGeheimStatusSessie(sessie, noorsGeheim.id, "geslaagd", 3000);
    expect(molVoorKijker(sessie, "Noor")!.geheimen[0]!.status).toBe("geslaagd");
  });

  test("jokers muteren met een logregel", () => {
    const sessie = molJokerSessie(gestart(), "Noor", "joker", 2, "Bonus", 1000);
    expect(molVoorKijker(sessie, "Noor")!.jokers).toBe(2);
    expect(sessie.log.at(-1)?.regel).toContain("Bonus");
    const vrij = molJokerSessie(
      sessie,
      "Tiamo",
      "vrijstelling",
      1,
      "Gewonnen",
      2000,
    );
    expect(molVoorKijker(vrij, "Tiamo")!.vrijstellingen).toBe(1);
  });

  test("een onbekende speler of een uitgeschakelde tool doet niets", () => {
    const sessie = gestart();
    expect(molpostVraagSessie(sessie, "Iemand", "hoi", 1000)).toBe(sessie);
    expect(molJokerSessie(sessie, "Iemand", "joker", 1, "x", 1000)).toBe(sessie);
    expect(molVoorKijker(sessie, "Iemand")).toBeNull();
    expect(molVoorKijker(proefSessie(), "Noor")).toBeNull();
  });

  test("stoppen haalt de codes en de stand weg", () => {
    const sessie = stopMolSessie(gestart());
    expect(molSessieVanSessie(sessie)).toBeUndefined();
    expect(sessie.log.at(-1)?.regel.toLowerCase()).toContain("stop");
  });
});

describe("de export en de rolbestanden", () => {
  test("de sessie-export bevat standaard geen codes of geheimen", () => {
    const sessie = gestart();
    const code = codeVoor(sessie, "Noor");
    const tekst = serialiseerSessieBestand(sessie);
    expect(tekst).not.toContain(code);
    expect(tekst).not.toContain('"codes"');
    expect(tekst).not.toContain('"vragen"');
  });

  test("met geheimen erbij blijven de codes bewaard", () => {
    const sessie = gestart();
    const code = codeVoor(sessie, "Noor");
    const tekst = serialiseerSessieBestand(sessie, { metGeheimen: true });
    expect(tekst).toContain(code);
    const gelezen = parseSessieBestand(tekst).sessie;
    expect(molSessieVanSessie(gelezen)).toBeDefined();
  });

  test("de sessie zonder geheimen houdt de rest van de extra velden", () => {
    const sessie = gestart();
    sessie.extra.portofoon = { bewaard: true };
    const gelezen = parseSessieBestand(
      serialiseerSessieBestand(sessie),
    ).sessie;
    expect(gelezen.extra.portofoon).toEqual({ bewaard: true });
    expect(gelezen.extra.molSessie).toBeUndefined();
  });

  test("een rolbestand bevat de eigen rol en heeft geen code", () => {
    const sessie = gestart();
    const rol = molRolBestandSessie(sessie, "Noor");
    expect(rol).toBeDefined();
    const gelezen = parseRolBestand(rol!.tekst);
    expect(gelezen.diagnoses.some((item) => item.ernst === "fout")).toBe(false);
    expect(gelezen.rol.speler).toBe("Noor");
    expect(gelezen.rol.rol).toBe("Mol");
    expect(gelezen.rol.sessieId).toBe("mol-sessie");
    expect(gelezen.rol.code).toBeUndefined();
    expect(rol!.bestandsnaam.endsWith(".widm-rol")).toBe(true);
  });

  test("een kandidaat krijgt een kandidaatrol", () => {
    const rol = molRolBestandSessie(gestart(), "Bram")!;
    expect(parseRolBestand(rol.tekst).rol.rol).toBe("Kandidaat");
  });

  test("de rolkaarten bevatten de rol en de joinkaarten niet", () => {
    const sessie = gestart();
    const rolHtml = molPrintSessie(sessie, "rol");
    const joinHtml = molPrintSessie(sessie, "join");
    expect(rolHtml).toContain("Jij bent de mol");
    expect(rolHtml).toContain("Jij bent kandidaat");
    expect(rolHtml).toContain("Noor");
    expect(joinHtml).toContain(codeVoor(sessie, "Noor"));
    expect(joinHtml).not.toContain("Jij bent de mol");
    expect(joinHtml).not.toContain("Jij bent kandidaat");
    expect(joinHtml).toContain("vouw");
  });
});
