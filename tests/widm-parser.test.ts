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
