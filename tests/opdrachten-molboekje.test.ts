import { describe, expect, test } from "bun:test";
import {
  exporteerMolboekje,
  finaleSamenvatting,
  heeftMolboekjePin,
  isMolboekjeState,
  leesMolboekjeState,
  maakMolboekjeState,
  mijnBoekje,
  molboekjeDefinitieVanWaarden,
  molboekjePinKlopt,
  molboekjeSamenvatting,
  noteerVerdachte,
  resetMolboekjePin,
  stelMolboekjePinIn,
  type MolboekjeDefinitie,
} from "../src/core/molboekje";
import type { WidmRecord } from "../src/core/widm";

const records: WidmRecord[] = [
  { soort: "ronde", naam: "ronde 1", waarden: { vraag: "Wie verdenk je?" }, extra: {} },
  { soort: "ronde", naam: "ronde 2", waarden: { vraag: "En nu?" }, extra: {} },
  { soort: "ronde", naam: "ronde 3", waarden: {}, extra: {} },
];

const spelers = ["Noor", "Bram", "Jada"];

function definitie(
  wijziging: Partial<MolboekjeDefinitie> = {},
): MolboekjeDefinitie {
  return {
    ...molboekjeDefinitieVanWaarden(
      { naam: "Molboekje", reden: true, export: true, finale: true },
      records,
      { toolId: "molboekje", naam: "Molboekje", spelers },
    ),
    ...wijziging,
  };
}

function basis() {
  return maakMolboekjeState(definitie(), spelers, 1000);
}

describe("het molboekje", () => {
  test("elke speler krijgt een leeg boekje en de rondes hebben namen", () => {
    const state = basis();
    expect(Object.keys(state.boekjes)).toEqual(spelers);
    expect(state.boekjes.Noor).toEqual([]);
    expect(definitie().rondes.map((ronde) => ronde.naam)).toEqual([
      "ronde 1",
      "ronde 2",
      "ronde 3",
    ]);
  });

  test("een speler noteert één verdachte per ronde met een reden", () => {
    const eerste = noteerVerdachte(
      basis(),
      definitie(),
      "Noor",
      "Bram",
      1,
      "Hij liep weg bij de kist.",
      2000,
    );
    expect(eerste.ok).toBe(true);
    expect(mijnBoekje(eerste.state, "Noor")).toHaveLength(1);
    expect(mijnBoekje(eerste.state, "Noor")[0]!.verdachte).toBe("Bram");

    const vervangen = noteerVerdachte(
      eerste.state,
      definitie(),
      "Noor",
      "Jada",
      1,
      "Zij keek naar de klok.",
      3000,
    );
    expect(vervangen.ok).toBe(true);
    expect(mijnBoekje(vervangen.state, "Noor")).toHaveLength(1);
    expect(mijnBoekje(vervangen.state, "Noor")[0]!.verdachte).toBe("Jada");
  });

  test("jezelf of een onbekende noteren faalt", () => {
    expect(
      noteerVerdachte(basis(), definitie(), "Noor", "Noor", 1, "", 2000).ok,
    ).toBe(false);
    expect(
      noteerVerdachte(basis(), definitie(), "Noor", "Onbekend", 1, "", 2000).ok,
    ).toBe(false);
  });

  test("een ronde buiten de lijst faalt", () => {
    expect(
      noteerVerdachte(basis(), definitie(), "Noor", "Bram", 4, "", 2000).ok,
    ).toBe(false);
  });

  test("de boekjes zijn privé en de samenvatting noemt geen redenen", () => {
    const noor = noteerVerdachte(
      basis(),
      definitie(),
      "Noor",
      "Bram",
      1,
      "Hij was als eerste bij de deur.",
      2000,
    ).state;
    const bram = noteerVerdachte(
      noor,
      definitie(),
      "Bram",
      "Jada",
      1,
      "Zij had de sleutel.",
      3000,
    ).state;
    expect(mijnBoekje(bram, "Noor")).toHaveLength(1);
    expect(mijnBoekje(bram, "Bram")).toHaveLength(1);
    const samenvatting = molboekjeSamenvatting(bram);
    expect(samenvatting.notities).toBe(2);
    expect(samenvatting.verdachten.map((item) => item.naam).sort()).toEqual([
      "Bram",
      "Jada",
    ]);
    expect(JSON.stringify(samenvatting)).not.toContain("deur");
    expect(JSON.stringify(samenvatting)).not.toContain("sleutel");
  });

  test("de eigen export bevat de eigen notities en niet die van een ander", () => {
    const noor = noteerVerdachte(
      basis(),
      definitie(),
      "Noor",
      "Bram",
      1,
      "Hij was als eerste bij de deur.",
      2000,
    ).state;
    const bram = noteerVerdachte(
      noor,
      definitie(),
      "Bram",
      "Jada",
      1,
      "Zij had de sleutel.",
      3000,
    ).state;
    const exportNoor = exporteerMolboekje(bram, "Noor");
    expect(exportNoor).toContain("Bram");
    expect(exportNoor).toContain("deur");
    expect(exportNoor).not.toContain("Jada");
    expect(exportNoor).not.toContain("sleutel");
  });

  test("de finale leest de laatste notities als samenvatting", () => {
    const noor = noteerVerdachte(
      basis(),
      definitie(),
      "Noor",
      "Bram",
      1,
      "",
      2000,
    ).state;
    const bram = noteerVerdachte(
      noor,
      definitie(),
      "Bram",
      "Bram",
      1,
      "",
      2500,
    );
    expect(bram.ok).toBe(false);
    const jada = noteerVerdachte(
      noor,
      definitie(),
      "Jada",
      "Bram",
      2,
      "",
      3000,
    ).state;
    const finale = finaleSamenvatting(jada);
    expect(finale.klaar).toBe(true);
    expect(finale.verdachten[0]).toEqual({ naam: "Bram", aantal: 2 });
    expect(finale.notities).toBe(2);
  });

  test("leest een kapotte stand veilig in", () => {
    const gelezen = leesMolboekjeState(basis(), {
      boekjes: "geen",
      log: 42,
      toolId: 7,
    });
    expect(isMolboekjeState(gelezen)).toBe(true);
    expect(gelezen.boekjes.Noor).toEqual([]);
    expect(gelezen.log).toEqual([]);
  });

  test("een speler zet een pincode en een ander kan hem niet raden", () => {
    const leeg = basis();
    expect(heeftMolboekjePin(leeg, "Noor")).toBe(false);
    const gezet = stelMolboekjePinIn(leeg, "Noor", "4711", 2000);
    expect(gezet.ok).toBe(true);
    expect(heeftMolboekjePin(gezet.state, "Noor")).toBe(true);
    expect(molboekjePinKlopt(gezet.state, "Noor", "4711")).toBe(true);
    expect(molboekjePinKlopt(gezet.state, "Noor", "0000")).toBe(false);
    expect(molboekjePinKlopt(gezet.state, "Bram", "4711")).toBe(false);
  });

  test("een pincode is vier cijfers en staat na een herlaad nog", () => {
    expect(stelMolboekjePinIn(basis(), "Noor", "12", 2000).ok).toBe(false);
    expect(stelMolboekjePinIn(basis(), "Noor", "abcd", 2000).ok).toBe(false);
    const gezet = stelMolboekjePinIn(basis(), "Noor", "4711", 2000);
    const gelezen = leesMolboekjeState(basis(), gezet.state);
    expect(molboekjePinKlopt(gelezen, "Noor", "4711")).toBe(true);
    const rommel = leesMolboekjeState(basis(), {
      ...gezet.state,
      pins: { Noor: "geheim", Bram: 42 },
    });
    expect(heeftMolboekjePin(rommel, "Noor")).toBe(false);
    expect(heeftMolboekjePin(rommel, "Bram")).toBe(false);
  });

  test("de host reset een vergeten pincode", () => {
    const gezet = stelMolboekjePinIn(basis(), "Noor", "4711", 2000).state;
    const gereset = resetMolboekjePin(gezet, "Noor", 3000);
    expect(gereset.ok).toBe(true);
    expect(heeftMolboekjePin(gereset.state, "Noor")).toBe(false);
    expect(resetMolboekjePin(basis(), "Noor", 3000).ok).toBe(false);
  });
});
