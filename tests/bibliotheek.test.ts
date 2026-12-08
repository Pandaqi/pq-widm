import { describe, expect, test } from "bun:test";
import {
  BIBLIOTHEEK,
  bibliotheekCategorieen,
  bibliotheekKaart,
  bibliotheekPakket,
  bibliotheekSamenvatting,
  controleerBibliotheek,
  zoekBibliotheek,
} from "../src/core/bibliotheek";
import { parseWidm } from "../src/core/widm";

const NIEUWE_TOOLS = [
  "Speurtocht",
  "Foto",
  "Video",
  "Knop",
  "Biecht",
  "Molboekje",
  "Hints",
];

describe("de opdrachtbibliotheek", () => {
  test("bevat minstens 30 kaarten in minstens 8 categorieën", () => {
    expect(BIBLIOTHEEK.length).toBeGreaterThanOrEqual(30);
    const categorieën = bibliotheekCategorieen();
    expect(categorieën.length).toBeGreaterThanOrEqual(8);
    expect(categorieën.reduce((som, item) => som + item.aantal, 0)).toBe(
      BIBLIOTHEEK.length,
    );
  });

  test("elke kaart heeft alle verplichte velden", () => {
    for (const kaart of BIBLIOTHEEK) {
      expect(kaart.id.length).toBeGreaterThan(0);
      expect(kaart.titel.length).toBeGreaterThan(3);
      expect(kaart.uitleg.length).toBeGreaterThan(20);
      expect(kaart.voorbeeld.length).toBeGreaterThan(0);
      expect(kaart.minSpelers).toBeGreaterThanOrEqual(1);
      expect(kaart.maxSpelers).toBeGreaterThanOrEqual(kaart.minSpelers);
      expect(kaart.duur).toBeGreaterThan(0);
      expect(kaart.materiaal.length).toBeGreaterThan(0);
      expect(kaart.moeilijkheid).toBeGreaterThanOrEqual(1);
      expect(kaart.moeilijkheid).toBeLessThanOrEqual(3);
      expect(["Zelf", "Een spelleider", "Meerdere"]).toContain(
        kaart.begeleiding,
      );
      expect(kaart.licentie.length).toBeGreaterThan(0);
      expect(kaart.fragment).toContain("### ");
      expect(kaart.tags.length).toBeGreaterThan(0);
    }
  });

  test("ids en titels zijn uniek", () => {
    expect(new Set(BIBLIOTHEEK.map((kaart) => kaart.id)).size).toBe(
      BIBLIOTHEEK.length,
    );
    expect(new Set(BIBLIOTHEEK.map((kaart) => kaart.titel)).size).toBe(
      BIBLIOTHEEK.length,
    );
  });

  test("elk fragment parseert zonder fouten en zonder waarschuwingen", () => {
    const problemen = controleerBibliotheek();
    expect(problemen).toEqual([]);
    for (const kaart of BIBLIOTHEEK) {
      const resultaat = parseWidm(bibliotheekPakket(kaart));
      expect(
        resultaat.diagnoses,
        `${kaart.id}: ${resultaat.diagnoses
          .map((diagnose) => `${diagnose.code} ${diagnose.bericht}`)
          .join(" | ")}`,
      ).toEqual([]);
    }
  });

  test("de nieuwe vormen komen allemaal voor", () => {
    const alle = BIBLIOTHEEK.map((kaart) => kaart.fragment).join("\n");
    for (const tool of NIEUWE_TOOLS) {
      expect(alle).toContain(`### ${tool}`);
    }
  });

  test("zoeken en filteren werkt", () => {
    expect(zoekBibliotheek("speurtocht").length).toBeGreaterThan(0);
    const categorie = BIBLIOTHEEK[0]!.categorie;
    const gefilterd = zoekBibliotheek("", categorie);
    expect(gefilterd.length).toBeGreaterThan(0);
    expect(
      gefilterd.every((kaart) => kaart.categorie === categorie),
    ).toBe(true);
    expect(zoekBibliotheek("iets-dat-niet-bestaat")).toEqual([]);
  });

  test("een kaart is op id te vinden en de samenvatting telt", () => {
    const kaart = BIBLIOTHEEK[0]!;
    expect(bibliotheekKaart(kaart.id)).toBe(kaart);
    expect(bibliotheekKaart("bestaat-niet")).toBeUndefined();
    const samenvatting = bibliotheekSamenvatting();
    expect(samenvatting.kaarten).toBe(BIBLIOTHEEK.length);
    expect(samenvatting.categorieen).toBeGreaterThanOrEqual(8);
  });

  test("een kaartfragment is een opdrachtblok dat in een pakket past", () => {
    const pakket = bibliotheekPakket(BIBLIOTHEEK[0]!);
    expect(pakket).toContain("# Pakket");
    expect(pakket).toContain("# Opdrachten");
    expect(pakket).toContain(BIBLIOTHEEK[0]!.fragment);
  });
});
