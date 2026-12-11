import { describe, expect, test } from "bun:test";
import {
  VOORBEELD_WIDM,
  parseWidm,
  serialiseerWidm,
} from "../src/core/widm";

function codes(tekst: string): string[] {
  return parseWidm(tekst).diagnoses.map((diagnose) => diagnose.code);
}

describe("referentievoorbeeld", () => {
  test("parseert zonder fouten of waarschuwingen", () => {
    const resultaat = parseWidm(VOORBEELD_WIDM);

    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.naam).toBe("De Verdwenen Burgemeester");
    expect(resultaat.pakket.thema).toBe("widm");
    expect(resultaat.pakket.spelleider).toBe("Tiamo");
    expect(resultaat.pakket.aantalSpelers).toBe(4);
    expect(resultaat.pakket.duur).toBe(75 * 60_000);
    expect(resultaat.pakket.spelers.map((speler) => speler.naam)).toEqual([
      "Tiamo",
      "Noor",
      "Bram",
      "Jada",
    ]);
    expect(resultaat.pakket.spelers[0]?.kleur).toBe("groen");
    expect(resultaat.pakket.mol).toBe("Noor");
    expect(resultaat.pakket.opdrachten.map((opdracht) => opdracht.naam)).toEqual([
      "Het gemeentehuis",
      "De Test",
    ]);
    expect(
      resultaat.pakket.opdrachten[0]?.tools.map((tool) => tool.type),
    ).toEqual(["timer", "code", "schermen"]);
    expect(resultaat.samenvatting).toEqual({
      spelers: 4,
      opdrachten: 2,
      tools: 4,
      records: 7,
      fouten: 0,
      waarschuwingen: 0,
      tips: 0,
    });
  });

  test("houdt waarden, records en verwijzingen door een round-trip", () => {
    const eerste = parseWidm(VOORBEELD_WIDM);
    const tekst = serialiseerWidm(eerste.pakket);
    const tweede = parseWidm(tekst);

    expect(tweede.diagnoses).toEqual([]);
    expect(tweede.pakket).toEqual(eerste.pakket);
  });

  test("een tweede serialisatie is byte-gelijk", () => {
    const eerste = parseWidm(VOORBEELD_WIDM);
    const een = serialiseerWidm(eerste.pakket);
    const twee = serialiseerWidm(parseWidm(een).pakket);
    expect(twee).toBe(een);
  });
});

describe("koppen en subkoppen", () => {
  test("spelers en mol staan als gewone koppen, zonder pijl", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Kort
# Spelers
## Tiamo
Kleur => rood
## Noor
# Mol
## Noor
`);

    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.spelers.map((speler) => speler.naam)).toEqual([
      "Tiamo",
      "Noor",
    ]);
    expect(resultaat.pakket.mol).toBe("Noor");
  });

  test("spelers en mol mogen in het pakketblok staan", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Kort
Spelers => Tiamo | Noor | Bram
Mol => Noor
`);

    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.spelers.map((speler) => speler.naam)).toEqual([
      "Tiamo",
      "Noor",
      "Bram",
    ]);
    expect(resultaat.pakket.mol).toBe("Noor");
  });

  test("een speler mag met Mol => Ja de mol zijn", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Kort
Spelers => Tiamo | Noor
# Spelers
## Tiamo
Mol => Ja
## Noor
Mol => Nee
`);

    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.mol).toBe("Tiamo");
  });

  test("een pijl in een kop is een fout met een concreet voorbeeld", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Oud
# Speler => Tiamo
`);

    const fout = resultaat.diagnoses.find(
      (diagnose) => diagnose.code === "HEADER_MET_PIJL",
    );
    expect(fout?.ernst).toBe("fout");
    expect(fout?.regel).toBe(3);
    expect(fout?.voorbeeld).toContain("## Tiamo");
    expect(resultaat.pakket.spelers).toEqual([]);
  });

  test("een ongeldige kop opent geen sectie", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Speler => Tiamo
# Spelers
## Noor
`);

    const gevonden = resultaat.diagnoses.map((item) => item.code);
    expect(gevonden).toContain("HEADER_MET_PIJL");
    expect(gevonden).not.toContain("DUBBELE_SECTIE");
    expect(resultaat.pakket.spelers.map((speler) => speler.naam)).toEqual([
      "Noor",
    ]);
  });

  test("alleen hekjes is een lege kop", () => {
    expect(codes("# Pakket\nNaam => X\n#\n")).toContain("LEGE_KOP");
  });

  test("een hostcode van vier cijfers wordt bewaard en teruggeschreven", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Met hostcode
Hostcode => 1234
`);
    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.hostcode).toBe("1234");
    const terug = parseWidm(serialiseerWidm(resultaat.pakket));
    expect(terug.pakket.hostcode).toBe("1234");
  });

  test("een ongeldige hostcode is een waarschuwing", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Zonder hostcode
Hostcode => 12
`);
    expect(resultaat.pakket.hostcode).toBeUndefined();
    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "ONGELDIGE_HOSTCODE",
    );
  });

  test("een tool met een instantienaam achter de dubbele punt", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Twee klokken
# Opdrachten
## A
### Timer: hoofdklok
Duur => 20m
### Timer: reserve
Duur => 5m
`);

    expect(resultaat.diagnoses).toEqual([]);
    const tools = resultaat.pakket.opdrachten[0]?.tools ?? [];
    expect(tools.map((tool) => tool.id)).toEqual(["timer", "timer-2"]);
    expect(tools.map((tool) => tool.naam)).toEqual(["hoofdklok", "reserve"]);
    expect(tools[0]?.waarden.duur).toBe(1_200_000);
    expect(tools[1]?.waarden.duur).toBe(300_000);
  });

  test("twee keer dezelfde M21-tool is een fout", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X

# Opdrachten
## Een
### Speurtocht
Naam => Een

## Twee
### Speurtocht
Naam => Twee
`);
    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "DUBBELE_TOOL",
    );
  });

  test("een tool zonder opdracht komt in de impliciete opdracht", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Kort
# Opdrachten
### Timer
Duur => 1m
`);

    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.opdrachten[0]?.naam).toBe("Hele avond");
    expect(resultaat.pakket.opdrachten[0]?.tools[0]?.type).toBe("timer");
  });

  test("een recordkop zonder tool geeft een fout", () => {
    expect(
      codes(`# Pakket
Naam => X
# Opdrachten
#### Vraag
`),
    ).toContain("SUBHEADER_ZONDER_HEADER");
  });

  test("te diepe koppen worden gemeld en niet gelezen", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Test
#### Vraag
##### Extra
Correct => A
`);

    expect(resultaat.diagnoses.map((item) => item.code)).toContain("TE_DIEP");
  });
});

describe("sleutels en waarden", () => {
  test("onbekende sleutel geeft een waarschuwing en een hint", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
Duurr => 5
`);

    const waarschuwing = resultaat.diagnoses.find(
      (diagnose) => diagnose.code === "ONBEKENDE_SLEUTEL",
    );
    expect(waarschuwing?.ernst).toBe("waarschuwing");
    expect(waarschuwing?.hint).toContain("Duur");
    expect(resultaat.pakket.extra.Duurr).toBe("5");
  });

  test("onbekende tool geeft een waarschuwing en blijft staan", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Tijmer
Duur => 5m
`);

    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "ONBEKENDE_TOOL",
    );
    const tool = resultaat.pakket.opdrachten[0]?.tools[0];
    expect(tool?.type).toBe("tijmer");
    expect(tool?.extra.Duur).toBe("5m");
  });

  test("een ongeldig getal, duur, kleur, ja/nee en keuze geven fouten", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
AantalSpelers => veel
Duur => 5x
# Spelers
## A
Kleur => blauwgroen
# Opdrachten
## Opdracht
Pot => geen
### Timer
Aftellen => Misschien
Interactief => Deels
`);

    const gevonden = resultaat.diagnoses.map((item) => item.code);
    expect(gevonden).toContain("ONGELDIG_GETAL");
    expect(gevonden).toContain("ONGELDIGE_DUUR");
    expect(gevonden).toContain("ONGELDIGE_KLEUR");
    expect(gevonden).toContain("ONGELDIGE_JA_NEE");
    expect(gevonden).toContain("ONGELDIGE_KEUZE");
  });

  test("een getal met een Nederlandse komma werkt", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Spelers
## A
# Opdrachten
## Opdracht
Pot => 2,5
`);
    expect(resultaat.pakket.opdrachten[0]?.pot).toBe(2.5);
  });

  test("een duur accepteert ms, s, m, u, 1u30m en 2:30", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
Duur => 1u30m
# Opdrachten
## A
### Timer
Duur => 2:30
Waarschuwing => 500ms
`);
    expect(resultaat.pakket.duur).toBe(5_400_000);
    expect(resultaat.pakket.opdrachten[0]?.tools[0]?.waarden.duur).toBe(150_000);
    expect(
      resultaat.pakket.opdrachten[0]?.tools[0]?.waarden.waarschuwing,
    ).toBe(500);
  });

  test("een lijst splitst op pipe en respecteert de escape", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Test
Troeven => Joker | Antwoord\\|Weg
`);
    expect(
      resultaat.pakket.opdrachten[0]?.tools[0]?.waarden.troeven,
    ).toEqual(["Joker", "Antwoord|Weg"]);
  });

  test("een meerregige tekst behoudt inspringing en lege regels", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
Beschrijving => >
  Regel een.

    Dieper.
  Regel drie.
`);
    expect(resultaat.pakket.beschrijving).toBe(
      "Regel een.\n\n  Dieper.\nRegel drie.",
    );
  });

  test("een dubbele sleutel laat de laatste waarde winnen", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Eerste
Naam => Tweede
Duur => 1m
Duur => 2m
`);
    expect(resultaat.pakket.naam).toBe("Tweede");
    expect(resultaat.pakket.duur).toBe(120_000);
    expect(
      resultaat.diagnoses.filter((item) => item.code === "DUBBELE_SLEUTEL"),
    ).toHaveLength(2);
  });
});

describe("records en verwijzingen", () => {
  test("de eerste dubbele recordnaam blijft staan", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Code
#### hek
Code => 1
#### hek
Code => 2
`);

    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "DUBBELE_NAAM",
    );
    expect(resultaat.pakket.opdrachten[0]?.tools[0]?.records).toHaveLength(1);
    expect(
      resultaat.pakket.opdrachten[0]?.tools[0]?.records[0]?.waarden.code,
    ).toBe("1");
  });

  test("een record met een dubbele punt in de vraag houdt de vraag heel", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Test
#### Wat is de code 2:30?
Correct => 2:30
`);

    expect(resultaat.diagnoses).toEqual([]);
    expect(
      resultaat.pakket.opdrachten[0]?.tools[0]?.records[0]?.naam,
    ).toBe("Wat is de code 2:30?");
  });

  test("een verplicht veld en een onbekende verwijzing worden gemeld", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Code
Volgorde => hek | kluis
#### hek
Tekst => Zonder code
`);

    const gevonden = resultaat.diagnoses.map((item) => item.code);
    expect(gevonden).toContain("VERPLICHT_VELD");
    expect(gevonden).toContain("VERWIJZING_NIET_GEVONDEN");
  });

  test("een mol die geen speler is, is een fout", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Spelers
## Tiamo
# Mol
## Noor
`);

    const fout = resultaat.diagnoses.find(
      (diagnose) => diagnose.code === "MOL_NIET_GEVONDEN",
    );
    expect(fout?.ernst).toBe("fout");
    expect(fout?.voorbeeld).toContain("## Noor");
  });

  test("een correct antwoord dat niet in de lijst staat, is een waarschuwing", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Test
#### Wie is de mol?
Antwoorden => Tiamo | Noor
Correct => Bram
`);
    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "ANTWOORD_NIET_IN_LIJST",
    );
  });
});

describe("secties en grenzen", () => {
  test("een onbekende sectie wordt bewaard en teruggeschreven", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Toekomst
Iets => waarde
## Sub
Meer => 1
`);

    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "ONBEKENDE_SECTIE",
    );
    expect(resultaat.pakket.extraSecties).toEqual([
      {
        titel: "Toekomst",
        regels: ["Iets => waarde", "## Sub", "Meer => 1"],
      },
    ]);

    const opnieuw = parseWidm(serialiseerWidm(resultaat.pakket));
    expect(opnieuw.pakket.extraSecties).toEqual(resultaat.pakket.extraSecties);
  });

  test("een bestand zonder pakketkop en een leeg bestand geven één duidelijke fout", () => {
    expect(codes("# Spelers\n## A\n")).toContain("GEEN_PAKKET");
    expect(codes("")).toEqual(["LEEG"]);
  });

  test("te veel regels geeft één limietfout", () => {
    const tekst = `# Pakket\nNaam => X\n${"// regel\n".repeat(2100)}`;
    const resultaat = parseWidm(tekst);
    expect(resultaat.diagnoses).toHaveLength(1);
    expect(resultaat.diagnoses[0]?.code).toBe("LIMIET");
    expect(resultaat.pakket.naam).toBe("");
  });

  test("een toekomstige versie is een waarschuwing", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
Versie => 9
`);
    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "TOEKOMSTIGE_VERSIE",
    );
  });

  test("een ongeldige datum is een waarschuwing", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
Bijgewerkt => 6 december
`);
    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "ONGELDIGE_DATUM",
    );
  });
});
