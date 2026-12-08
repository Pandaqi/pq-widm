import { describe, expect, test } from "bun:test";
import {
  afstandMeters,
  gebruikSpeurtochtHint,
  isSpeurtochtState,
  keurCheckpointGoed,
  leesSpeurtochtState,
  maakSpeurtochtState,
  parseCoordinaat,
  speurtochtDefinitieVanWaarden,
  volgendeCheckpoint,
  voortgang,
  type SpeurtochtDefinitie,
} from "../src/core/speurtocht";
import type { WidmRecord } from "../src/core/widm";

function checkpoint(naam: string, waarden: Record<string, unknown>): WidmRecord {
  return { soort: "checkpoint", naam, waarden, extra: {} };
}

const records: WidmRecord[] = [
  checkpoint("start", {
    locatie: "52.0907, 5.1214",
    code: "4711",
    tekst: "Zoek het bord met de jaartallen.",
    hint: "Bij de kerk.",
    hintkosten: 1,
  }),
  checkpoint("markt", {
    locatie: "52.0912, 5.1230",
    code: "1932",
    hint: "Tel de kramen aan de noordkant.",
  }),
  checkpoint("brug", {
    locatie: "52.0931, 5.1288",
    code: "Brug-42",
    tekst: "Onder de brug hangt een kaartje.",
  }),
  checkpoint("finish", {
    locatie: "52.0931, 5.1288",
    code: "0000",
    foto: true,
  }),
];

function maakDefinitie(
  wijziging: Partial<SpeurtochtDefinitie> = {},
): SpeurtochtDefinitie {
  const basis = speurtochtDefinitieVanWaarden(
    {
      naam: "Zoektocht",
      radius: 30,
      volgorde: "start | markt | brug | finish",
      modus: "Code",
      hintkosten: 1,
      timer: 45 * 60_000,
      kaart: true,
    },
    records,
    { toolId: "speurtocht", naam: "Speurtocht" },
  );
  return { ...basis, ...wijziging };
}

function basis(): ReturnType<typeof maakSpeurtochtState> {
  return maakSpeurtochtState(maakDefinitie(), { nu: 1000 });
}

describe("coördinaten en afstand", () => {
  test("leest een coördinaat met een komma of een puntkomma", () => {
    expect(parseCoordinaat("52.0907, 5.1214")).toEqual({
      lat: 52.0907,
      lon: 5.1214,
    });
    expect(parseCoordinaat("52,0907; 5,1214")).toEqual({
      lat: 52.0907,
      lon: 5.1214,
    });
    expect(parseCoordinaat("52.0907")).toBeUndefined();
    expect(parseCoordinaat("noord, oost")).toBeUndefined();
  });

  test("rekent de afstand in meters en weigert onzin", () => {
    const a = { lat: 52.0907, lon: 5.1214 };
    const b = { lat: 52.0912, lon: 5.123 };
    expect(afstandMeters(a, b)).toBeGreaterThan(100);
    expect(afstandMeters(a, b)).toBeLessThan(200);
    expect(afstandMeters(a, a)).toBe(0);
  });
});

describe("de speurtochtdefinitie", () => {
  test("leest de sleutels en alle vier checkpoints in volgorde", () => {
    const definitie = maakDefinitie();
    expect(definitie.modus).toBe("Code");
    expect(definitie.radius).toBe(30);
    expect(definitie.timer).toBe(2_700_000);
    expect(definitie.kaart).toBe(true);
    expect(definitie.checkpoints.map((item) => item.id)).toEqual([
      "start",
      "markt",
      "brug",
      "finish",
    ]);
    expect(definitie.checkpoints[0]!.code).toBe("4711");
    expect(definitie.checkpoints[0]!.locatie).toEqual({
      lat: 52.0907,
      lon: 5.1214,
    });
    expect(definitie.checkpoints[0]!.hintKosten).toBe(1);
    expect(definitie.checkpoints[3]!.foto).toBe(true);
  });

  test("een onbekende modus valt terug op QR", () => {
    const definitie = speurtochtDefinitieVanWaarden(
      { modus: "Willekeurig" },
      records,
      { toolId: "speurtocht", naam: "Speurtocht" },
    );
    expect(definitie.modus).toBe("QR");
    expect(definitie.radius).toBe(25);
  });
});

describe("checkpoints halen", () => {
  test("de eerste stap is het eerste checkpoint en de voortgang begint op nul", () => {
    const state = basis();
    expect(volgendeCheckpoint(state, maakDefinitie())?.id).toBe("start");
    expect(voortgang(state, maakDefinitie())).toEqual({
      gehaald: 0,
      totaal: 4,
    });
  });

  test("een juiste code haalt het checkpoint en de volgende wordt actief", () => {
    const uitkomst = keurCheckpointGoed(
      basis(),
      maakDefinitie(),
      "start",
      { code: "4711" },
      2000,
    );
    expect(uitkomst.ok).toBe(true);
    expect(uitkomst.state.gehaald.start?.via).toBe("code");
    expect(volgendeCheckpoint(uitkomst.state, maakDefinitie())?.id).toBe(
      "markt",
    );
    expect(voortgang(uitkomst.state, maakDefinitie()).gehaald).toBe(1);
  });

  test("een foute code of een checkpoint buiten de volgorde verandert niets", () => {
    const state = basis();
    const fout = keurCheckpointGoed(
      state,
      maakDefinitie(),
      "start",
      { code: "0000" },
      2000,
    );
    expect(fout.ok).toBe(false);
    expect(fout.state).toBe(state);

    const teVroeg = keurCheckpointGoed(
      state,
      maakDefinitie(),
      "brug",
      { code: "Brug-42" },
      2000,
    );
    expect(teVroeg.ok).toBe(false);
    expect(teVroeg.bericht).toContain("beurt");
  });

  test("de spelleider kan een checkpoint handmatig vrijgeven", () => {
    const uitkomst = keurCheckpointGoed(
      basis(),
      maakDefinitie(),
      "start",
      { via: "host" },
      2000,
    );
    expect(uitkomst.ok).toBe(true);
    expect(uitkomst.state.gehaald.start?.via).toBe("host");
  });

  test("QR gebruikt de code van de gescande kaart", () => {
    const uitkomst = keurCheckpointGoed(
      basis(),
      maakDefinitie({ modus: "QR" }),
      "start",
      { code: "4711" },
      2000,
    );
    expect(uitkomst.ok).toBe(true);
    expect(uitkomst.state.gehaald.start?.via).toBe("qr");
  });

  test("GPS werkt met toestemming en valt zonder locatie terug op de code", () => {
    const definitie = maakDefinitie({ modus: "GPS" });
    const binnen = keurCheckpointGoed(
      basis(),
      definitie,
      "start",
      {
        code: "4711",
        locatie: { lat: 52.09072, lon: 5.12145 },
      },
      2000,
    );
    expect(binnen.ok).toBe(true);
    expect(binnen.state.gehaald.start?.via).toBe("gps");

    const buiten = keurCheckpointGoed(
      basis(),
      definitie,
      "start",
      {
        code: "4711",
        locatie: { lat: 52.2, lon: 5.3 },
      },
      2000,
    );
    expect(buiten.ok).toBe(false);
    expect(buiten.bericht?.toLowerCase()).toContain("afstand");

    const zonderLocatie = keurCheckpointGoed(
      basis(),
      definitie,
      "start",
      { code: "4711" },
      2000,
    );
    expect(zonderLocatie.ok).toBe(true);
    expect(zonderLocatie.state.gehaald.start?.via).toBe("code");
  });

  test("een fotocheckpoint vraagt om een inzending", () => {
    const totBrug = ["start", "markt", "brug"].reduce(
      (state, id) =>
        keurCheckpointGoed(
          state,
          maakDefinitie(),
          id,
          { code: maakDefinitie().checkpoints.find((item) => item.id === id)!.code },
          2000,
        ).state,
      basis(),
    );
    const zonderFoto = keurCheckpointGoed(
      totBrug,
      maakDefinitie(),
      "finish",
      { code: "0000" },
      3000,
    );
    expect(zonderFoto.ok).toBe(false);
    const metFoto = keurCheckpointGoed(
      totBrug,
      maakDefinitie(),
      "finish",
      { code: "0000", foto: "inzending-1" },
      3000,
    );
    expect(metFoto.ok).toBe(true);
    expect(metFoto.state.gehaald.finish?.via).toBe("foto");
    expect(metFoto.state.gehaald.finish?.foto).toBe("inzending-1");
  });

  test("de host geeft een fotocheckpoint vrij zonder foto", () => {
    const totBrug = ["start", "markt", "brug"].reduce(
      (state, id) =>
        keurCheckpointGoed(
          state,
          maakDefinitie(),
          id,
          { code: maakDefinitie().checkpoints.find((item) => item.id === id)!.code },
          2000,
        ).state,
      basis(),
    );
    const vrij = keurCheckpointGoed(
      totBrug,
      maakDefinitie(),
      "finish",
      { via: "host", actor: "Spelleider" },
      3000,
    );
    expect(vrij.ok).toBe(true);
    expect(vrij.state.gehaald.finish?.via).toBe("host");
    expect(vrij.state.gehaald.finish?.foto).toBeUndefined();
  });

  test("een bewaarde fotocheckpoint houdt het fotobewijs", () => {
    const metFoto = keurCheckpointGoed(
      basis(),
      maakDefinitie(),
      "start",
      { code: "4711", foto: "bewijs-1" },
      2000,
    );
    expect(metFoto.ok).toBe(true);
    const gelezen = leesSpeurtochtState(basis(), metFoto.state);
    expect(gelezen.gehaald.start?.foto).toBe("bewijs-1");
  });
});

describe("hints en opslag", () => {
  test("een hint kost punten en is daarna niet nog eens te kopen", () => {
    const eerste = gebruikSpeurtochtHint(
      basis(),
      maakDefinitie(),
      "start",
      "Noor",
      2000,
    );
    expect(eerste.ok).toBe(true);
    expect(eerste.state.hints).toHaveLength(1);
    expect(eerste.bericht).toContain("Bij de kerk.");
    const tweede = gebruikSpeurtochtHint(
      eerste.state,
      maakDefinitie(),
      "start",
      "Noor",
      3000,
    );
    expect(tweede.ok).toBe(false);
  });

  test("leest een kapotte stand veilig in", () => {
    const state = leesSpeurtochtState(basis(), {
      gehaald: "veel",
      hints: 3,
      log: "geen",
      gestart: "gisteren",
    });
    expect(isSpeurtochtState(state)).toBe(true);
    expect(Object.keys(state.gehaald)).toEqual([]);
    expect(state.hints).toEqual([]);
    expect(state.log).toEqual([]);
  });
});
