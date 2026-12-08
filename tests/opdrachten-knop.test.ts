import { describe, expect, test } from "bun:test";
import {
  beslisKnop,
  drukKnop,
  isKnopState,
  knopDefinitieVanWaarden,
  leesKnopState,
  maakKnopState,
  sluitKnopRonde,
  startKnopRonde,
  type KnopDefinitie,
} from "../src/core/knop";
import type { WidmRecord } from "../src/core/widm";

const records: WidmRecord[] = [
  {
    soort: "ronde",
    naam: "ronde 1",
    waarden: { vraag: "Wie drukt eerst?", beloning: "1 punt" },
    extra: {},
  },
  {
    soort: "ronde",
    naam: "ronde 2",
    waarden: { vraag: "Wie drukt weer?", straf: "10 euro" },
    extra: {},
  },
];

function definitie(wijziging: Partial<KnopDefinitie> = {}): KnopDefinitie {
  return {
    ...knopDefinitieVanWaarden(
      {
        naam: "De knop",
        venster: 50,
        onthul: "NaAfloop",
        toetsen: "1 | 2 | 3",
        geluid: true,
      },
      records,
      {
        toolId: "knop",
        naam: "Knop",
        spelers: ["Noor", "Bram", "Jada"],
      },
    ),
    ...wijziging,
  };
}

function gestart(nu = 1000) {
  return startKnopRonde(maakKnopState(definitie(), 500), definitie(), "ronde-1", nu);
}

describe("de knopdefinitie", () => {
  test("leest het venster, de rondes en de toetsen", () => {
    const basis = definitie();
    expect(basis.venster).toBe(50);
    expect(basis.rondes).toHaveLength(2);
    expect(basis.rondes[0]!.vraag).toBe("Wie drukt eerst?");
    expect(basis.toetsen).toEqual(["1", "2", "3"]);
  });

  test("een ontbrekend venster wordt 50 ms", () => {
    const basis = knopDefinitieVanWaarden({}, [], {
      toolId: "knop",
      naam: "Knop",
      spelers: [],
    });
    expect(basis.venster).toBe(50);
  });
});

describe("drukken en winnen", () => {
  test("de eerste drukker wint als de volgende buiten het venster valt", () => {
    const eerste = drukKnop(gestart().state, "Noor", 1000);
    expect(eerste.ok).toBe(true);
    const tweede = drukKnop(eerste.state, "Bram", 1100);
    expect(tweede.ok).toBe(true);
    const gesloten = sluitKnopRonde(tweede.state, 1200);
    expect(gesloten.ok).toBe(true);
    expect(gesloten.state.rondes[0]!.winnaar).toBe("Noor");
    expect(gesloten.state.actief).toBeNull();
  });

  test("drukken binnen 50 ms zijn gelijk en de host beslist", () => {
    const eerste = drukKnop(gestart().state, "Noor", 1000);
    const tweede = drukKnop(eerste.state, "Bram", 1020);
    const derde = drukKnop(tweede.state, "Jada", 1100);
    expect(derde.ok).toBe(true);
    const gesloten = sluitKnopRonde(derde.state, 1200);
    expect(gesloten.state.rondes[0]!.winnaar).toBeNull();
    expect(gesloten.state.rondes[0]!.gelijk.sort()).toEqual(["Bram", "Noor"]);

    const beslissing = beslisKnop(gesloten.state, "Bram", 1300);
    expect(beslissing.ok).toBe(true);
    expect(beslissing.state.rondes[0]!.winnaar).toBe("Bram");
    expect(beslissing.state.rondes[0]!.beslist).toBe(true);
  });

  test("twee keer drukken, drukken zonder ronde en een onbekende speler falen", () => {
    const zonderRonde = drukKnop(maakKnopState(definitie(), 500), "Noor", 1000);
    expect(zonderRonde.ok).toBe(false);

    const eerste = drukKnop(gestart().state, "Noor", 1000);
    expect(drukKnop(eerste.state, "Noor", 1010).ok).toBe(false);
    expect(drukKnop(eerste.state, "Onbekend", 1010).ok).toBe(false);
  });

  test("na sluiten telt een nieuwe druk niet meer mee", () => {
    const eerste = drukKnop(gestart().state, "Noor", 1000);
    const gesloten = sluitKnopRonde(eerste.state, 1200);
    expect(drukKnop(gesloten.state, "Bram", 1300).ok).toBe(false);
  });

  test("de host kan alleen een gelijke drukker aanwijzen", () => {
    const eerste = drukKnop(gestart().state, "Noor", 1000);
    const gesloten = sluitKnopRonde(eerste.state, 1200);
    expect(beslisKnop(gesloten.state, "Bram", 1300).ok).toBe(false);
  });

  test("een nieuwe ronde begint leeg en telt door", () => {
    const eerste = drukKnop(gestart().state, "Noor", 1000);
    const gesloten = sluitKnopRonde(eerste.state, 1200);
    const volgende = startKnopRonde(
      gesloten.state,
      definitie(),
      "ronde-2",
      2000,
    );
    expect(volgende.ok).toBe(true);
    expect(volgende.state.rondes[1]!.drukken).toEqual([]);
    expect(volgende.state.rondes[1]!.gestart).toBe(2000);
  });

  test("leest een kapotte stand veilig in", () => {
    const gelezen = leesKnopState(maakKnopState(definitie(), 500), {
      rondes: "geen",
      actief: 42,
      log: {},
    });
    expect(isKnopState(gelezen)).toBe(true);
    expect(gelezen.rondes).toEqual([]);
    expect(gelezen.log).toEqual([]);
  });
});
