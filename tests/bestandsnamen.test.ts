import { describe, expect, test } from "bun:test";
import {
  IMPORT_ACCEPT,
  bestandsnaamVoor,
  extensieVoor,
  herkenBestand,
  isZipSoort,
} from "../src/core/bestandsnamen";

describe("bestandsnamen", () => {
  test("herkent de canonieke gestreepte extensies", () => {
    expect(herkenBestand("avond.widm")).toBe("tekst");
    expect(herkenBestand("avond.widm-pakket")).toBe("pakket");
    expect(herkenBestand("avond.widm-thema")).toBe("thema");
    expect(herkenBestand("avond.widm-sessie")).toBe("sessie");
    expect(herkenBestand("avond.widm-resultaat")).toBe("resultaat");
    expect(herkenBestand("avond.widm-rol")).toBe("rol");
  });

  test("herkent de oude aaneengeschreven namen als alias", () => {
    expect(herkenBestand("avond.widmpakket")).toBe("pakket");
    expect(herkenBestand("avond.widmthema")).toBe("thema");
    expect(herkenBestand("avond.widmsessie")).toBe("sessie");
    expect(herkenBestand("avond.widmresult")).toBe("resultaat");
    expect(herkenBestand("avond.widmrol")).toBe("rol");
  });

  test("herkent een zip als pakket en laat onbekende namen eerlijk staan", () => {
    expect(herkenBestand("mijn-avond.zip")).toBe("pakket");
    expect(herkenBestand("foto.png")).toBe("onbekend");
    expect(herkenBestand("")).toBe("onbekend");
  });

  test("exporteert altijd de canonieke naam", () => {
    expect(extensieVoor("thema")).toBe(".widm-thema");
    expect(bestandsnaamVoor("Mijn Avond.widmpakket", "pakket")).toBe(
      "Mijn-Avond.widm-pakket",
    );
    expect(bestandsnaamVoor("demo.widm", "tekst")).toBe("demo.widm");
    expect(bestandsnaamVoor("", "tekst")).toBe("pakket.widm");
  });

  test("de bestandskiezer accepteert oud en nieuw", () => {
    expect(IMPORT_ACCEPT).toContain(".widm");
    expect(IMPORT_ACCEPT).toContain(".widm-pakket");
    expect(IMPORT_ACCEPT).toContain(".widmpakket");
    expect(IMPORT_ACCEPT).toContain(".widm-thema");
    expect(IMPORT_ACCEPT).toContain("application/zip");
  });

  test("alleen pakket en thema zijn zips", () => {
    expect(isZipSoort("pakket")).toBe(true);
    expect(isZipSoort("thema")).toBe(true);
    expect(isZipSoort("tekst")).toBe(false);
    expect(isZipSoort("resultaat")).toBe(false);
  });
});
