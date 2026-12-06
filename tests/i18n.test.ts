import { afterEach, describe, expect, test } from "bun:test";
import {
  beschikbareTalen,
  huidigeTaal,
  laadTaal,
  registreerTaal,
  standaardTaal,
  t,
} from "../src/core/i18n";
import { nl } from "../src/core/i18n/nl";
import type { Catalogus } from "../src/core/i18n/types";
import { parseWidm } from "../src/core/widm";

const testCatalogus: Catalogus = {
  ...nl,
  "app.nav.hub": "Home",
  "eenheid.speler": { one: "{aantal} player", other: "{aantal} players" },
  "diagnose.LEGE_KOP": "This heading has no name.",
  "diagnose.HEADER_MET_PIJL": "No \"=>\" in a heading: {tekst}.",
  "diagnose.HEADER_MET_PIJL.hint": "Use a plain heading.",
  "diagnose.DUBBELE_NAAM": "{naam} is duplicate in {context}.",
};

afterEach(async () => {
  await laadTaal("nl");
});

describe("taalcatalogus", () => {
  test("de Nederlandse basis vult plaatsaanduidingen en meervouden", () => {
    expect(t("app.nav.hub")).toBe("Home");
    expect(t("eenheid.speler", { aantal: 1 })).toBe("1 speler");
    expect(t("eenheid.speler", { aantal: 3 })).toBe("3 spelers");
    expect(t("app.import.later", { bestand: "x.widm" })).toContain("x.widm");
  });

  test("een taal wordt lui geladen en kan de basis overschrijven", async () => {
    registreerTaal("xx", { naam: "Testtaal" }, async () => ({
      default: testCatalogus,
    }));

    expect(await laadTaal("xx")).toBe(true);
    expect(huidigeTaal()).toBe("xx");
    expect(t("app.nav.hub")).toBe("Home");
    expect(t("eenheid.speler", { aantal: 2 })).toBe("2 players");
    expect(beschikbareTalen().map((taal) => taal.code)).toContain("xx");
  });

  test("een onbekende taal verandert niets", async () => {
    expect(await laadTaal("bestaat-niet")).toBe(false);
    expect(huidigeTaal()).toBe("nl");
  });

  test("de standaardtaal is Nederlands zonder buildvariabele", () => {
    expect(standaardTaal()).toBe("nl");
  });

  test("parsermeldingen en hints komen uit de actieve catalogus", async () => {
    registreerTaal("xx", { naam: "Testtaal" }, async () => ({
      default: testCatalogus,
    }));
    await laadTaal("xx");

    const resultaat = parseWidm("# Pakket\nNaam => X\n# Speler => Tiamo\n");
    const fout = resultaat.diagnoses.find(
      (diagnose) => diagnose.code === "HEADER_MET_PIJL",
    );

    expect(fout?.bericht).toBe('No "=>" in a heading: Speler => Tiamo.');
    expect(fout?.hint).toBe("Use a plain heading.");

    const dubbel = parseWidm(
      "# Pakket\nNaam => X\n# Spelers\n## Tiamo\n## Tiamo\n",
    ).diagnoses.find((diagnose) => diagnose.code === "DUBBELE_NAAM");
    expect(dubbel?.bericht).toBe("Tiamo is duplicate in de spelers.");
  });
});