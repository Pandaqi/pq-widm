import { describe, expect, test } from "bun:test";
import { GEBUNDELDE_PAKKETTEN } from "../src/core/pakketten/pakketten.generated";
import {
  groepeerGebundeld,
  kiesGebundeldVoorTaal,
  kiesGebundeldeVoorTalen,
} from "../src/core/pakketten/galerij";
import {
  groepeerPakketten,
  kiesPakketVoorTaal,
} from "../src/app/pakket-taal";
import { naarBewaard, vanBewaard } from "../src/app/pakket-opslag";
import { parseWidm } from "../src/core/widm";
import type { PakketRecord } from "../src/app/types";

function record(
  id: string,
  taal: string,
  groep: string,
  naam: string,
): PakketRecord {
  const tekst = `# Pakket\nNaam => ${naam}\nTaal => ${taal}\nGroep => ${groep}\n`;
  const gelezen = parseWidm(tekst);
  return {
    id,
    naam,
    bestand: `${naam}.${taal}.widm`,
    tekst,
    pakket: gelezen.pakket,
    diagnoses: gelezen.diagnoses,
    taal,
    groep,
  };
}

describe("taalvarianten van een pakket", () => {
  const nl = record("avond-nl", "nl", "avond", "Avond");
  const en = record("avond-en", "en", "avond", "Evening");

  test("kiest de variant van de actieve taal", () => {
    expect(kiesPakketVoorTaal(nl, [nl, en], "en").id).toBe("avond-en");
    expect(kiesPakketVoorTaal(en, [nl, en], "nl").id).toBe("avond-nl");
  });

  test("valt terug op Nederlands en daarna op een variant zonder taal", () => {
    const zonderTaal = record("avond", "", "avond", "Avond");
    expect(kiesPakketVoorTaal(zonderTaal, [zonderTaal, en], "en").id).toBe(
      "avond-en",
    );
    expect(kiesPakketVoorTaal(en, [en], "de").id).toBe("avond-en");
    expect(kiesPakketVoorTaal(zonderTaal, [zonderTaal], "en").id).toBe("avond");
  });

  test("toont één groep met alle talen", () => {
    const groepen = groepeerPakketten([nl, en], "en");
    expect(groepen).toHaveLength(1);
    expect(groepen[0]?.record.id).toBe("avond-en");
    expect(groepen[0]?.talen.sort()).toEqual(["en", "nl"]);
  });

  test("bewaart en leest taal en groep terug", () => {
    const bewaard = naarBewaard([nl, en]);
    expect(bewaard.map((item) => [item.taal, item.groep])).toEqual([
      ["nl", "avond"],
      ["en", "avond"],
    ]);

    const terug = vanBewaard(bewaard[1]!, en.pakket, en.diagnoses);
    expect(terug.taal).toBe("en");
    expect(terug.groep).toBe("avond");
    expect(terug.naam).toBe("Evening");
    expect(terug.tekst).toBe(en.tekst);
  });
});

describe("meegeleverde pakketten in twee talen", () => {
  test("elk demo-pakket heeft een Nederlandse en een Engelse variant", () => {
    const groepen = new Map<string, string[]>();
    for (const pakket of GEBUNDELDE_PAKKETTEN) {
      expect(pakket.groep).toBeTruthy();
      expect(["nl", "en"]).toContain(pakket.taal);
      const talen = groepen.get(pakket.groep) ?? [];
      talen.push(pakket.taal);
      groepen.set(pakket.groep, talen);
    }
    expect([...groepen.keys()].sort()).toEqual(["demo", "klassiek", "leeg"]);
    for (const talen of groepen.values()) {
      expect([...new Set(talen)].sort()).toEqual(["en", "nl"]);
    }
  });

  test("de Engelse variant heeft Engelse kaarttekst en leest zonder fouten", () => {
    const engels = kiesGebundeldVoorTaal(GEBUNDELDE_PAKKETTEN, "en");
    expect(engels).toHaveLength(3);
    for (const pakket of engels) {
      expect(pakket.taal).toBe("en");
      expect(pakket.naam).not.toMatch(/\b(de|het|een)\b/i);
      const gelezen = parseWidm(pakket.tekst);
      expect(
        gelezen.diagnoses.filter((diagnose) => diagnose.ernst === "fout"),
      ).toEqual([]);
    }
  });

  test("een build met alleen Nederlands laat de Engelse demo's weg", () => {
    const nl = kiesGebundeldeVoorTalen(GEBUNDELDE_PAKKETTEN, ["nl"]);
    expect(nl.map((pakket) => pakket.id)).toEqual(["demo", "klassiek", "leeg"]);
    expect(nl.some((pakket) => pakket.naam === "The Missing Mayor")).toBe(false);
    expect(nl.every((pakket) => pakket.taal === "nl")).toBe(true);
    expect(
      kiesGebundeldeVoorTalen(GEBUNDELDE_PAKKETTEN, ["nl", "en"]),
    ).toHaveLength(6);
  });

  test("kiest per groep de taal en valt terug op Nederlands", () => {
    const engels = kiesGebundeldVoorTaal(GEBUNDELDE_PAKKETTEN, "en");
    expect(engels.map((pakket) => pakket.taal)).toEqual(["en", "en", "en"]);
    const nederlands = kiesGebundeldVoorTaal(GEBUNDELDE_PAKKETTEN, "nl");
    expect(nederlands.map((pakket) => pakket.taal)).toEqual(["nl", "nl", "nl"]);
    const onbekend = kiesGebundeldVoorTaal(GEBUNDELDE_PAKKETTEN, "de");
    expect(onbekend.map((pakket) => pakket.taal)).toEqual(["nl", "nl", "nl"]);
    expect(groepeerGebundeld(GEBUNDELDE_PAKKETTEN, "en")).toHaveLength(3);
  });
});
