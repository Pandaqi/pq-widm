import { describe, expect, test } from "bun:test";
import {
  archiveerSessie,
  dupliceerSessie,
  heeftDubbeleSpeler,
  hervatSessie,
  kanSessieWijzigen,
  kiesWillekeurigeSpeler,
  maakSessie,
  opnieuwSpelen,
  pauzeerSessie,
  rondSessieAf,
} from "../src/core/sessie/cyclus";

function maak() {
  return maakSessie({
    id: "sessie-1",
    naam: "De avond",
    pakketNaam: "De Verdunnen Burgemeester",
    pakketTekst: "# Pakket\nNaam => De Verdwenen Burgemeester\n",
    spelers: ["Tiamo", "Noor", "Bram", "Jada"],
    mol: "Noor",
    thema: "widm",
    kamer: "4F7K2M",
    nu: "2026-12-06T19:00:00.000Z",
  });
}

describe("sessielevenscyclus", () => {
  test("een nieuwe sessie is meteen actief en bewaart het pakket", () => {
    const sessie = maak();
    expect(sessie.status).toBe("actief");
    expect(sessie.pakket.tekst).toContain("Naam =>");
    expect(sessie.mol).toBe("Noor");
    expect(sessie.spelers.map((speler) => speler.naam)).toEqual([
      "Tiamo",
      "Noor",
      "Bram",
      "Jada",
    ]);
  });

  test("pauzeren, hervatten en afronden volgen de status", () => {
    const gepauzeerd = pauzeerSessie(maak(), "2026-12-06T20:00:00.000Z");
    expect(gepauzeerd.status).toBe("gepauzeerd");
    expect(hervatSessie(gepauzeerd).status).toBe("actief");
    const afgerond = rondSessieAf(gepauzeerd);
    expect(afgerond.status).toBe("afgerond");
    expect(kanSessieWijzigen(afgerond)).toBe(false);
    expect(archiveerSessie(afgerond).status).toBe("gearchiveerd");
  });

  test("dupliceren en opnieuw spelen maken een nieuwe id en lege resultaten", () => {
    const sessie = maak();
    sessie.extra = {
      test: { status: "actief", antwoorden: {} },
      timer: { state: 1 },
    };
    sessie.resultaten.push({
      versie: 1,
      sessieId: sessie.id,
      speler: "Tiamo",
      tool: "test",
      antwoorden: [],
      extra: {},
      extraSecties: [],
    });
    const kopie = dupliceerSessie(sessie, undefined, "kopie-1");
    expect(kopie.id).toBe("kopie-1");
    expect(kopie.status).toBe("nieuw");
    expect(kopie.resultaten).toEqual([]);
    expect(kopie.extra).toEqual({});
    expect(kopie.naam).toContain("kopie");
    expect(kopie.kamer).not.toBe(sessie.kamer);
    expect(kopie.kamer).toMatch(/^[2-9A-HJ-NP-Z]{6}$/);

    const opnieuw = opnieuwSpelen(sessie, undefined, "opnieuw-1");
    expect(opnieuw.id).toBe("opnieuw-1");
    expect(opnieuw.status).toBe("actief");
    expect(opnieuw.resultaten).toEqual([]);
    expect(opnieuw.extra).toEqual({});
    expect(opnieuw.spelers).toHaveLength(4);
    expect(opnieuw.kamer).not.toBe(sessie.kamer);
  });

  test("spelers en de mol blijven binnen de sessie", () => {
    expect(heeftDubbeleSpeler(["Noor"], " noor ")).toBe(true);
    expect(heeftDubbeleSpeler(["Noor"], "Bram")).toBe(false);
    expect(kiesWillekeurigeSpeler(["A", "B"], () => 0.99)).toBe("B");
    expect(kiesWillekeurigeSpeler([], () => 0.5)).toBeUndefined();
  });
});
