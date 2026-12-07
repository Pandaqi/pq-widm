import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FORMAAT_SCHEMAS, parseWidm } from "../src/core/widm";
import {
  schermenDefinitieVanTool,
  schermenUitPakket,
  type SchermenDefinitie,
} from "../src/core/schermen";

const WIDM = `# Pakket
Naam => Schermtest
Thema => widm

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Schermen
Naam => Avondscherm
Volgorde => welkom | opdracht1 | timer | uitslag | executie | einde
Automatisch => Ja
Loop => Nee
TijdVertraging => 1s
TijdZichtbaar => 2s
Overgang => Hard

#### welkom
Soort => Tekst
Boodschap => Welkom bij de avond.
Geluid => Gong
Notitie => Groeten doen en de deur dicht.

#### opdracht1
Soort => Beeld
Beeld => beelden/opdracht.webp
Alt => De opdracht op een groot bord
Geluid => Spanning

#### timer
Soort => Timer
Boodschap => Nog tien minuten
TijdZichtbaar => 5s

#### uitslag
Soort => Testuitslag

#### executie
Soort => Executie

#### einde
Soort => Vrij
Boodschap => Tot de volgende keer.

#### pauze
Soort => Kleur
Kleur => #000000
Boodschap => Even pauze.

#### zonderalt
Soort => Beeld
Beeld => beelden/zonder-alt.webp
`;

function lees(tekst = WIDM): SchermenDefinitie {
  const { pakket, diagnoses } = parseWidm(tekst);
  expect(
    diagnoses.filter((diagnose) => diagnose.ernst === "fout"),
    "het voorbeeld is geldig",
  ).toEqual([]);
  const schermen = schermenUitPakket(pakket);
  expect(schermen.length).toBe(1);
  return schermen[0]!;
}

describe("schermen uit een pakket", () => {
  test("leest de naam, de volgorde en de algemene instellingen", () => {
    const definitie = lees();
    expect(definitie.toolId).toBe("schermen");
    expect(definitie.naam).toBe("Avondscherm");
    expect(definitie.volgorde).toEqual([
      "welkom",
      "opdracht1",
      "timer",
      "uitslag",
      "executie",
      "einde",
    ]);
    expect(definitie.automatisch).toBe(true);
    expect(definitie.loop).toBe(false);
    expect(definitie.automatischDoor).toBe(false);
    expect(definitie.tijdvertraging).toBe(1000);
    expect(definitie.tijdzichtbaar).toBe(2000);
    expect(definitie.overgang).toBe("hard");
  });

  test("leest elke scène met zijn eigen velden", () => {
    const definitie = lees();
    expect(definitie.scenes.map((scene) => scene.naam)).toEqual([
      "welkom",
      "opdracht1",
      "timer",
      "uitslag",
      "executie",
      "einde",
      "pauze",
      "zonderalt",
    ]);

    const welkom = definitie.scenes[0]!;
    expect(welkom.soort).toBe("tekst");
    expect(welkom.boodschap).toBe("Welkom bij de avond.");
    expect(welkom.geluid).toBe("gong");
    expect(welkom.notitie).toBe("Groeten doen en de deur dicht.");
    expect(welkom.tijdvertraging).toBe(1000);
    expect(welkom.tijdzichtbaar).toBe(2000);
    expect(welkom.overgang).toBe("hard");
    expect(welkom.inShow).toBe(true);

    const beeld = definitie.scenes[1]!;
    expect(beeld.soort).toBe("beeld");
    expect(beeld.beeld).toBe("beelden/opdracht.webp");
    expect(beeld.alt).toBe("De opdracht op een groot bord");
    expect(beeld.geluid).toBe("spanning");

    const timer = definitie.scenes[2]!;
    expect(timer.soort).toBe("timer");
    expect(timer.tijdzichtbaar).toBe(5000);
    expect(timer.tijdvertraging).toBe(1000);

    expect(definitie.scenes.map((scene) => scene.soort)).toEqual([
      "tekst",
      "beeld",
      "timer",
      "testuitslag",
      "executie",
      "vrij",
      "kleur",
      "beeld",
    ]);

    const pauze = definitie.scenes[6]!;
    expect(pauze.kleur).toBe("#000000");
    expect(pauze.inShow).toBe(false);
  });

  test("een scène buiten de volgorde is alleen met de hand te openen", () => {
    const definitie = lees();
    const handmatig = definitie.scenes.filter((scene) => !scene.inShow);
    expect(handmatig.map((scene) => scene.naam)).toEqual(["pauze", "zonderalt"]);
  });

  test("een ontbrekende alt is een probleem dat de presentator ziet", () => {
    const definitie = lees();
    expect(
      definitie.problemen.some((probleem) =>
        probleem.toLowerCase().includes("zonderalt"),
      ),
    ).toBe(true);
    expect(
      definitie.problemen.some((probleem) =>
        probleem.toLowerCase().includes("alt"),
      ),
    ).toBe(true);
  });

  test("zonder volgorde speelt de show de scènes in bestandsorde", () => {
    const definitie = lees(
      WIDM.replace(
        "Volgorde => welkom | opdracht1 | timer | uitslag | executie | einde",
        "",
      ),
    );
    expect(definitie.volgorde).toEqual(definitie.scenes.map((scene) => scene.id));
    expect(definitie.scenes.every((scene) => scene.inShow)).toBe(true);
  });

  test("een onbekende naam in de volgorde wordt gemeld en overgeslagen", () => {
    const definitie = lees(
      WIDM.replace(
        "Volgorde => welkom | opdracht1 | timer | uitslag | executie | einde",
        "Volgorde => welkom | bestaatniet | einde",
      ),
    );
    expect(definitie.volgorde).toEqual(["welkom", "einde"]);
    expect(
      definitie.problemen.some((probleem) =>
        probleem.toLowerCase().includes("bestaatniet"),
      ),
    ).toBe(true);
  });

  test("een testuitslag en een executie vragen om een automatische stop", () => {
    const definitie = lees(
      WIDM.replace("Overgang => Hard", "Overgang => Hard\nAutomatischDoor => Nee"),
    );
    expect(definitie.automatischDoor).toBe(false);
    expect(lees().automatischDoor).toBe(false);
  });

  test("de tool kan ook los uit een toolrecord worden gelezen", () => {
    const { pakket } = parseWidm(WIDM);
    const tool = pakket.opdrachten[0]!.tools[0]!;
    expect(schermenDefinitieVanTool(tool).scenes.length).toBe(8);
  });

  test("het formaat kent alle schermsleutels", () => {
    const schema = FORMAAT_SCHEMAS.schermen;
    expect(Object.keys(schema.sleutels)).toEqual(
      expect.arrayContaining([
        "naam",
        "volgorde",
        "automatisch",
        "loop",
        "tijdvertraging",
        "tijdzichtbaar",
        "overgang",
        "thema",
        "automatischdoor",
      ]),
    );
    expect(Object.keys(schema.records.scherm!.velden)).toEqual(
      expect.arrayContaining([
        "soort",
        "kleur",
        "boodschap",
        "beeld",
        "alt",
        "geluid",
        "tijdvertraging",
        "tijdzichtbaar",
        "overgang",
        "notitie",
      ]),
    );
  });
});

describe("documentatie van schermen", () => {
  const pad = join(import.meta.dir, "..", "docs", "tools", "schermen.md");

  test("de pagina noemt elke sleutel en elk soort", () => {
    const tekst = readFileSync(pad, "utf8").toLowerCase();
    for (const sleutel of [
      "naam",
      "volgorde",
      "automatisch",
      "loop",
      "tijdvertraging",
      "tijdzichtbaar",
      "overgang",
      "thema",
      "automatischdoor",
      "soort",
      "kleur",
      "boodschap",
      "beeld",
      "alt",
      "geluid",
      "notitie",
    ]) {
      expect(tekst, `de pagina noemt ${sleutel}`).toContain(sleutel);
    }
    for (const soort of [
      "kleur",
      "tekst",
      "beeld",
      "timer",
      "testuitslag",
      "executie",
      "vrij",
    ]) {
      expect(tekst, `de pagina noemt soort ${soort}`).toContain(soort);
    }
    expect(tekst).toContain("### schermen");
  });
});
