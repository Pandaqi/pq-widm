import { describe, expect, test } from "bun:test";
import {
  bewaarBiecht,
  biechtenVanSessie,
  verwijderBiecht,
} from "../src/app/biecht-sessie";

const SESSIE = `test-biecht-${Date.now()}`;

describe("biechten per sessie", () => {
  test("een tekstbiecht komt terug met vraag en anonimiteit", async () => {
    const opname = await bewaarBiecht({
      sessieId: SESSIE,
      speler: "Noor",
      soort: "tekst",
      vraag: "Wie verdenk je?",
      tekst: "  Ik verdenk Bram.  ",
      anoniem: true,
    });

    expect(opname).not.toBeNull();
    expect(opname!.tekst).toBe("Ik verdenk Bram.");
    expect(opname!.anoniem).toBe(true);

    const lijst = biechtenVanSessie(SESSIE);
    expect(lijst).toHaveLength(1);
    expect(lijst[0]!.vraag).toBe("Wie verdenk je?");
  });

  test("een lege biecht wordt geweigerd", async () => {
    expect(
      await bewaarBiecht({
        sessieId: SESSIE,
        speler: "Noor",
        soort: "tekst",
        tekst: "   ",
      }),
    ).toBeNull();
  });

  test("biechten van een andere sessie blijven gescheiden", async () => {
    expect(biechtenVanSessie(`${SESSIE}-anders`)).toEqual([]);
  });

  test("verwijderen haalt de biecht uit de lijst", async () => {
    const opname = await bewaarBiecht({
      sessieId: SESSIE,
      speler: "Bram",
      soort: "tekst",
      tekst: "Ik weet het niet meer.",
    });
    expect(opname).not.toBeNull();

    expect(
      biechtenVanSessie(SESSIE).some((item) => item.id === opname!.id),
    ).toBe(true);
    expect(await verwijderBiecht(opname!.id)).toBe(true);
    expect(
      biechtenVanSessie(SESSIE).some((item) => item.id === opname!.id),
    ).toBe(false);
    expect(await verwijderBiecht(opname!.id)).toBe(false);
  });
});
