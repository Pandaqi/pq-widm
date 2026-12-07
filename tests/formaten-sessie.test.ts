import { describe, expect, test } from "bun:test";
import {
  maakSessieBestand,
  parseSessieBestand,
  serialiseerSessieBestand,
  sessieSamenvatting,
  type WidmSessieBestand,
} from "../src/core/formaten";

function maakSessie(): WidmSessieBestand {
  return maakSessieBestand({
    id: "sessie-1",
    naam: "De avond",
    pakketNaam: "De Verdwenen Burgemeester",
    pakketTekst: "# Pakket\nNaam => De Verdwenen Burgemeester\n",
    spelers: ["Tiamo", "Noor", "Bram"],
    mol: "Noor",
    thema: "widm",
    installatieId: "demo-1",
    codeHash: "abc123",
    kamer: "4F7K2M",
    nu: "2026-12-06T19:00:00.000Z",
  });
}

describe("sessieformaat", () => {
  test("schrijft en leest een sessie waarden-gelijk", () => {
    const sessie = maakSessie();
    const tekst = serialiseerSessieBestand(sessie);
    const { sessie: gelezen, diagnoses } = parseSessieBestand(tekst);

    expect(diagnoses.filter((item) => item.ernst === "fout")).toEqual([]);
    expect(gelezen).toEqual(sessie);
    expect(gelezen.pakket.tekst).toContain("Naam =>");
    expect(JSON.parse(tekst)).toMatchObject({
      formaat: "widm-sessie",
      versie: 1,
      kamer: "4F7K2M",
    });
  });

  test("een ongeldige kamercode wordt niet overgenomen", () => {
    const object = JSON.parse(serialiseerSessieBestand(maakSessie())) as Record<
      string,
      unknown
    >;
    object.kamer = "0O1I23";
    const { sessie, diagnoses } = parseSessieBestand(JSON.stringify(object));

    expect(sessie.kamer).toBeUndefined();
    expect(diagnoses.some((item) => item.code === "SESSIE_KAMER")).toBe(true);
  });

  test("een onbekende status en een mol buiten de spelers waarschuwen", () => {
    const object = JSON.parse(serialiseerSessieBestand(maakSessie())) as Record<
      string,
      unknown
    >;
    object.status = "onbekend";
    object.mol = "Jada";
    const { sessie, diagnoses } = parseSessieBestand(JSON.stringify(object));

    expect(
      diagnoses.some((item) => item.code === "SESSIE_STATUS"),
    ).toBe(true);
    expect(diagnoses.some((item) => item.code === "SESSIE_MOL")).toBe(true);
    expect(sessie.mol).toBe("Jada");
  });

  test("een toekomstige versie waarschuwt maar blijft leesbaar", () => {
    const object = JSON.parse(serialiseerSessieBestand(maakSessie())) as Record<
      string,
      unknown
    >;
    object.versie = 2;
    const { sessie, diagnoses } = parseSessieBestand(JSON.stringify(object));

    expect(sessie.versie).toBe(2);
    expect(
      diagnoses.some((item) => item.code === "SESSIE_TOEKOMSTIGE_VERSIE"),
    ).toBe(true);
  });

  test("ongeldige JSON en een verkeerd formaat geven een Nederlandse fout", () => {
    expect(
      parseSessieBestand("{").diagnoses.some((item) => item.code === "SESSIE_JSON"),
    ).toBe(true);
    expect(
      parseSessieBestand('{"formaat":"iets-anders"}').diagnoses.some(
        (item) => item.code === "SESSIE_GEEN",
      ),
    ).toBe(true);
  });

  test("de samenvatting telt spelers, resultaten en logregels", () => {
    const sessie = maakSessie();
    sessie.log.push({ tijd: "2026-12-06T19:01:00.000Z", regel: "Gestart" });
    expect(sessieSamenvatting(sessie)).toEqual({
      spelers: 3,
      resultaten: 0,
      logregels: 1,
      status: "nieuw",
    });
  });
});
