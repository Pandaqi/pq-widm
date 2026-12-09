import { describe, expect, test } from "bun:test";
import {
  filterPakketten,
  kiesGebundeldVoorTaal,
  sorteerPakketten,
  uniekeTags,
  uniekeTools,
  type GalerijFilter,
} from "../src/core/pakketten/galerij";
import { pakketKaart, pakketStatus } from "../src/core/pakketten/meta";
import { GEBUNDELDE_PAKKETTEN } from "../src/core/pakketten/pakketten.generated";
import { laadPakket } from "../src/core/package-runtime";
import { bouwPakketOpties } from "../src/app/pakket-import";
import { parseWidm } from "../src/core/widm";
import { maakOpslag, maakUi } from "./helpers";

function kaarten() {
  return kiesGebundeldVoorTaal(GEBUNDELDE_PAKKETTEN, "nl").map((pakket) =>
    pakketKaart(pakket.tekst, {
      id: pakket.id,
      heeftCode: Boolean(pakket.code),
      codeBestanden: pakket.code ? ["code/main.js"] : [],
      tags: pakket.tags,
      licentie: pakket.licentie,
      bron: "meegeleverd",
    }),
  );
}

function kaart(tekst: string, id = "eigen") {
  return pakketKaart(tekst, {
    id,
    heeftCode: false,
    bron: "import",
  });
}

const KORT = `# Pakket
Naam => Korte avond
Thema => basis
Duur => 30m
# Spelers
## A
## B
## C
## D
# Opdrachten
## Snel
### Timer
Duur => 10m
`;

const LANG = `# Pakket
Naam => Lange avond
Thema => widm
Duur => 3u
# Spelers
## A
## B
## C
## D
## E
## F
## G
## H
## I
# Opdrachten
## Eerste
### Test
#### Vraag een
Antwoorden => A | B
Correct => A
## Tweede
### Code
#### Slot een
Code => 1234
`;

describe("pakketkaart", () => {
  test("leidt naam, versie, duur, spelers, thema en tools af uit de tekst", () => {
    const tekst = `# Pakket
Naam => Mijn avond
Versie => 1
Bijgewerkt => 2026-12-01
Thema => widm
Duur => 90m
# Spelers
## Tiamo
## Noor
## Bram
## Jada
# Opdrachten
## De start
### Timer
Duur => 10m
### Test
#### Vraag
Antwoorden => Ja | Nee
Correct => Ja
`;
    const resultaat = kaart(tekst);
    expect(resultaat.naam).toBe("Mijn avond");
    expect(resultaat.versie).toBe(1);
    expect(resultaat.bijgewerkt).toBe("2026-12-01");
    expect(resultaat.duur).toBe(90 * 60 * 1000);
    expect(resultaat.spelers).toBe(4);
    expect(resultaat.thema).toBe("widm");
    expect(resultaat.tools).toContain("timer");
    expect(resultaat.tools).toContain("test");
    expect(resultaat.toolNamen).toContain("Timer");
    expect(resultaat.heeftCode).toBe(false);
    expect(resultaat.bron).toBe("import");
  });

  test("een kapotte tekst levert toch een kaart zonder crash", () => {
    const resultaat = kaart("geen pakket", "kapot");
    expect(resultaat.id).toBe("kapot");
    expect(resultaat.naam.length).toBeGreaterThan(0);
    expect(resultaat.spelers).toBe(0);
    expect(resultaat.tools).toEqual([]);
  });
});

describe("gebundelde pakketten", () => {
  test("er zijn drie pakketten: demo, klassiek en leeg", () => {
    expect(new Set(GEBUNDELDE_PAKKETTEN.map((pakket) => pakket.groep))).toEqual(
      new Set(["demo", "klassiek", "leeg"]),
    );
    expect(GEBUNDELDE_PAKKETTEN).toHaveLength(6);
    const alle = kaarten();
    expect(alle).toHaveLength(3);
    expect(alle.every((item) => item.bron === "meegeleverd")).toBe(true);
  });

  test("de demo dekt timer, code, schermen, test en executie", () => {
    const demo = kaarten().find((item) => item.id === "demo");
    expect(demo).toBeDefined();
    expect(demo?.spelers).toBe(4);
    expect(demo?.opdrachten).toBeGreaterThanOrEqual(2);
    expect(demo?.tools).toEqual(
      expect.arrayContaining([
        "timer",
        "code",
        "schermen",
        "test",
        "executie",
        "spelleider",
        "hallo-hulpmiddel",
      ]),
    );
    expect(demo?.heeftCode).toBe(true);
    expect(demo?.codeBestanden).toEqual(["code/main.js"]);
  });

  test("de klassieke avond heeft acht spelers en drie opdrachten", () => {
    const klassiek = kaarten().find((item) => item.id === "klassiek");
    expect(klassiek?.spelers).toBe(8);
    expect(klassiek?.opdrachten).toBe(3);
    expect(klassiek?.beschrijving?.toLowerCase()).not.toContain(
      "wie is de mol",
    );
    expect(klassiek?.heeftCode).toBe(false);
  });

  test("het lege pakket is een geldig startpunt", () => {
    const leeg = GEBUNDELDE_PAKKETTEN.find((item) => item.id === "leeg");
    expect(leeg).toBeDefined();
    const resultaat = parseWidm(leeg?.tekst ?? "");
    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.opdrachten).toHaveLength(1);
    expect(resultaat.pakket.spelers).toHaveLength(4);
  });

  test("elk gebundeld pakket parseert zonder meldingen", () => {
    for (const pakket of GEBUNDELDE_PAKKETTEN) {
      let opties;
      if (pakket.code) {
        const geladen = laadPakket({
          packageId: `galerij-${pakket.id}`,
          packageName: pakket.naam,
          code: pakket.code,
          trusted: true,
          root: {} as HTMLElement,
          opslag: maakOpslag(),
          ui: maakUi(true),
        });
        opties = bouwPakketOpties(geladen);
        geladen.stop();
      }
      const resultaat = parseWidm(pakket.tekst, opties);
      expect({
        id: pakket.id,
        diagnoses: resultaat.diagnoses,
      }).toEqual({ id: pakket.id, diagnoses: [] });
    }
  });
});

describe("filteren en zoeken", () => {
  test("zoeken kijkt naar naam, beschrijving, thema, tools en tags", () => {
    const alle = kaarten();
    expect(filterPakketten(alle, { zoek: "burgemeester" }).map((item) => item.id)).toEqual([
      "demo",
    ]);
    expect(filterPakketten(alle, { zoek: "klassiek" }).map((item) => item.id)).toEqual([
      "klassiek",
    ]);
    expect(filterPakketten(alle, { zoek: "timer" }).map((item) => item.id)).toEqual(
      expect.arrayContaining(["demo", "klassiek", "leeg"]),
    );
  });

  test("filtert op duur, spelers, tool, tag en code", () => {
    const alle = [...kaarten(), kaart(KORT, "kort"), kaart(LANG, "lang")];
    expect(filterPakketten(alle, { duur: "kort" }).map((item) => item.id)).toEqual([
      "leeg",
      "kort",
    ]);
    expect(filterPakketten(alle, { duur: "lang" }).map((item) => item.id)).toEqual([
      "klassiek",
      "lang",
    ]);
    expect(filterPakketten(alle, { spelers: "normaal" }).map((item) => item.id)).toEqual([
      "klassiek",
    ]);
    expect(filterPakketten(alle, { spelers: "groot" }).map((item) => item.id)).toEqual([
      "lang",
    ]);
    expect(filterPakketten(alle, { tool: "executie" }).map((item) => item.id)).toEqual([
      "demo",
      "klassiek",
    ]);
    expect(filterPakketten(alle, { tag: "demo" }).map((item) => item.id)).toEqual([
      "demo",
    ]);
    expect(filterPakketten(alle, { alleenCode: true }).map((item) => item.id)).toEqual([
      "demo",
    ]);
  });

  test("een leeg filter geeft alles en een onbekende tool niets", () => {
    const alle = kaarten();
    expect(filterPakketten(alle, {})).toHaveLength(3);
    expect(filterPakketten(alle, { tool: "bestaat-niet" })).toEqual([]);
    expect(filterPakketten(alle, { zoek: "   " })).toHaveLength(3);
  });

  test("sorteert op naam en levert unieke tools en tags", () => {
    const alle = [...kaarten(), kaart(KORT, "kort")];
    expect(sorteerPakketten(alle).map((item) => item.naam)).toEqual([
      "De Klassieke Molavond",
      "De Verdwenen Burgemeester",
      "Korte avond",
      "Startpakket",
    ]);
    expect(uniekeTools(alle)).toContain("timer");
    expect(uniekeTools(alle)).toContain("hallo-hulpmiddel");
    expect(uniekeTags(alle)).toEqual(expect.arrayContaining(["demo", "klassiek"]));
  });
});

describe("nieuw en bijgewerkt", () => {
  test("versie 1 zonder datum is nieuw, versie 2 is bijgewerkt", () => {
    const basis = kaart(KORT, "basis");
    expect(pakketStatus({ ...basis, versie: 1 }, "2026-12-08")).toEqual({
      nieuw: true,
      bijgewerkt: false,
    });
    expect(
      pakketStatus(
        { ...basis, versie: 2, bijgewerkt: "2026-12-01" },
        "2026-12-08",
      ),
    ).toEqual({ nieuw: true, bijgewerkt: true });
    expect(
      pakketStatus(
        { ...basis, versie: 2, bijgewerkt: "2025-01-01" },
        "2026-12-08",
      ),
    ).toEqual({ nieuw: false, bijgewerkt: true });
  });
});
