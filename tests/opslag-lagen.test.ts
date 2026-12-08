import { describe, expect, test } from "bun:test";
import {
  maakOpslagLagen,
  type OpslagBron,
} from "../src/app/opslag-lagen";
import {
  bewaarSessieOpslag,
  leesSessieOpslag,
  legeSessieOpslag,
} from "../src/app/sessie-opslag";
import type { WidmSessieBestand } from "../src/core/formaten/sessie";

interface ProefBron extends OpslagBron {
  readonly waarden: Map<string, string>;
  geblokkeerd: boolean;
  vol: boolean;
}

function proefBron(begin: Record<string, string> = {}): ProefBron {
  const waarden = new Map(Object.entries(begin));
  return {
    waarden,
    geblokkeerd: false,
    vol: false,
    getItem(sleutel) {
      if (this.geblokkeerd) throw new Error("geblokkeerd");
      return waarden.get(sleutel) ?? null;
    },
    setItem(sleutel, waarde) {
      if (this.geblokkeerd) throw new Error("geblokkeerd");
      if (this.vol) throw new Error("QuotaExceededError");
      waarden.set(sleutel, waarde);
    },
    removeItem(sleutel) {
      if (this.geblokkeerd) throw new Error("geblokkeerd");
      waarden.delete(sleutel);
    },
  };
}

function proefSessie(id = "sessie-1"): WidmSessieBestand {
  return {
    formaat: "widm-sessie",
    versie: 1,
    id,
    naam: "Proefavond",
    status: "actief",
    aangemaakt: "2026-12-08T19:00:00.000Z",
    bijgewerkt: "2026-12-08T19:00:00.000Z",
    appVersie: "0.1.0",
    pakket: { naam: "Proef", tekst: "# Proef\nNaam => Proef\n", thema: "basis" },
    spelers: [{ naam: "Tiamo" }],
    mol: "Tiamo",
    thema: "basis",
    pot: 0,
    kamer: "4F7K2M",
    resultaten: [],
    log: [],
    extra: {},
  };
}

describe("de opslagketen", () => {
  test("kiest localStorage als die werkt", () => {
    const lokaal = proefBron();
    const tabblad = proefBron();
    const lagen = maakOpslagLagen({ lokaal, tabblad });

    expect(lagen.laag).toBe("lokaal");
    expect(lagen.schrijf("proef", "waarde")).toBe(true);
    expect(lokaal.waarden.get("proef")).toBe("waarde");
    expect(tabblad.waarden.size).toBe(0);
  });

  test("valt terug op het tabblad als localStorage weigert", () => {
    const lokaal = proefBron();
    lokaal.geblokkeerd = true;
    const tabblad = proefBron();
    const lagen = maakOpslagLagen({ lokaal, tabblad });

    expect(lagen.laag).toBe("tabblad");
    expect(lagen.schrijf("proef", "waarde")).toBe(true);
    expect(tabblad.waarden.get("proef")).toBe("waarde");
  });

  test("valt terug op geheugen als beide weigeren", () => {
    const lokaal = proefBron();
    lokaal.geblokkeerd = true;
    const tabblad = proefBron();
    tabblad.geblokkeerd = true;
    const lagen = maakOpslagLagen({ lokaal, tabblad });

    expect(lagen.laag).toBe("geheugen");
    expect(lagen.schrijf("proef", "waarde")).toBe(true);
    expect(lagen.lees("proef")).toBe("waarde");
  });

  test("een mislukte schrijfactie houdt de oude waarde", () => {
    const lokaal = proefBron();
    const lagen = maakOpslagLagen({ lokaal });
    expect(lagen.schrijf("proef", "eerste")).toBe(true);

    lokaal.vol = true;
    expect(lagen.schrijf("proef", "tweede")).toBe(false);
    expect(lagen.lees("proef")).toBe("eerste");
  });

  test("een volle opslag valt bij de start terug op het tabblad", () => {
    const lokaal = proefBron();
    lokaal.vol = true;
    const tabblad = proefBron();
    const lagen = maakOpslagLagen({ lokaal, tabblad });

    expect(lagen.laag).toBe("tabblad");
    expect(lagen.schrijf("proef", "waarde")).toBe(true);
    expect(tabblad.waarden.get("proef")).toBe("waarde");
  });

  test("een leesbare maar volle opslag houdt bestaande waarden zichtbaar", () => {
    const lokaal = proefBron({ bestaand: "oude avond" });
    lokaal.vol = true;
    const tabblad = proefBron();
    const lagen = maakOpslagLagen({ lokaal, tabblad });

    expect(lagen.laag).toBe("tabblad");
    expect(lagen.lees("bestaand")).toBe("oude avond");
  });

  test("na een nieuwe schrijfactie wint de schrijflaag en blijft de oude sleutel leesbaar", () => {
    const lokaal = proefBron({ bestaand: "oude avond" });
    lokaal.vol = true;
    const tabblad = proefBron();
    const lagen = maakOpslagLagen({ lokaal, tabblad });

    expect(lagen.schrijf("nieuw", "nieuwe avond")).toBe(true);
    expect(lagen.lees("nieuw")).toBe("nieuwe avond");
    expect(lagen.lees("bestaand")).toBe("oude avond");
  });
});

describe("sessies op de gekozen laag", () => {
  test("bewaren en lezen gaat door dezelfde laag", () => {
    const lokaal = proefBron();
    lokaal.geblokkeerd = true;
    const tabblad = proefBron();
    const lagen = maakOpslagLagen({ lokaal, tabblad });

    const opslag = legeSessieOpslag();
    opslag.sessies = [proefSessie()];
    opslag.actief = "sessie-1";

    expect(bewaarSessieOpslag(opslag, lagen)).toBe(true);
    const terug = leesSessieOpslag(lagen);
    expect(terug.sessies.map((sessie) => sessie.id)).toEqual(["sessie-1"]);
    expect(terug.actief).toBe("sessie-1");
  });

  test("een volle laag geeft false en laat de oude sessie staan", () => {
    const lokaal = proefBron();
    const lagen = maakOpslagLagen({ lokaal });

    const eerste = legeSessieOpslag();
    eerste.sessies = [proefSessie("sessie-1")];
    expect(bewaarSessieOpslag(eerste, lagen)).toBe(true);

    lokaal.vol = true;
    const tweede = legeSessieOpslag();
    tweede.sessies = [proefSessie("sessie-2")];
    expect(bewaarSessieOpslag(tweede, lagen)).toBe(false);

    const terug = leesSessieOpslag(lagen);
    expect(terug.sessies.map((sessie) => sessie.id)).toEqual(["sessie-1"]);
  });

  test("kapotte of onvolledige opslag wordt genegeerd", () => {
    const lokaal = proefBron({
      "pqwidm:v1:sessies": JSON.stringify({
        versie: 1,
        sessies: [{ id: "geen-formaat" }, proefSessie("goed")],
        actief: "bestaat-niet",
      }),
    });
    const lagen = maakOpslagLagen({ lokaal });

    const terug = leesSessieOpslag(lagen);
    expect(terug.sessies.map((sessie) => sessie.id)).toEqual(["goed"]);
    expect(terug.actief).toBeNull();
  });

  test("een bestaande sessie blijft zichtbaar als de opslag vol zit", () => {
    const lokaal = proefBron({
      "pqwidm:v1:sessies": JSON.stringify({
        versie: 1,
        sessies: [proefSessie("bestaande-avond")],
        actief: "bestaande-avond",
      }),
    });
    lokaal.vol = true;
    const tabblad = proefBron();
    const lagen = maakOpslagLagen({ lokaal, tabblad });

    const terug = leesSessieOpslag(lagen);
    expect(terug.sessies.map((sessie) => sessie.id)).toEqual([
      "bestaande-avond",
    ]);
    expect(terug.actief).toBe("bestaande-avond");
  });

  test("zonder opslag blijft de sessie in geheugen leesbaar", () => {
    const lokaal = proefBron();
    lokaal.geblokkeerd = true;
    const tabblad = proefBron();
    tabblad.geblokkeerd = true;
    const lagen = maakOpslagLagen({ lokaal, tabblad });

    const opslag = legeSessieOpslag();
    opslag.sessies = [proefSessie("geheugen-1")];
    opslag.actief = "geheugen-1";
    expect(bewaarSessieOpslag(opslag, lagen)).toBe(true);

    expect(leesSessieOpslag(lagen).sessies[0]?.id).toBe("geheugen-1");
    expect(leesSessieOpslag(lagen).actief).toBe("geheugen-1");
  });
});
