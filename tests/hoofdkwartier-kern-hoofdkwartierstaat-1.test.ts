import { describe, expect, test } from "bun:test";
import { parseWidm } from "../src/core/widm";
import {
  hoofdkwartierContext,
  hoofdkwartierDefinitieVanWaarden,
  hoofdkwartierProjectie,
  hoofdkwartierTranscript,
  hoofdkwartierenUitPakket,
  isHoofdkwartierSessie,
  isHoofdkwartierState,
  isHoofdkwartierOpnameVerlopen,
  kwaliteitAfmetingen,
  maakHoofdkwartierState,
  meldHoofdkwartierApparaat,
  meldHoofdkwartierApparaatWeg,
  meldHoofdkwartierPeerWeg,
  verplaatsHoofdkwartierApparaat,
  herschikHoofdkwartierKanalen,
  sluitHoofdkwartier,
  startHoofdkwartierOpname,
  stuurHoofdkwartierBericht,
  verwijderHoofdkwartierBericht,
  verwijderHoofdkwartierKanaal,
  verwijderHoofdkwartierOpname,
  voegHoofdkwartierKanaalToe,
  wijzigHoofdkwartierKanaal,
  wisHoofdkwartier,
  ALGEMEEN_KANAAL,
  zetHoofdkwartierApparaatStatus,
  zetHoofdkwartierKanaalNotitie,
  zetHoofdkwartierKanaalStatus,
  stopHoofdkwartierOpname,
  type HoofdkwartierDefinitie,
} from "../src/core/hoofdkwartier";

function definitie(
  waarden: Record<string, unknown> = {},
): HoofdkwartierDefinitie {
  return hoofdkwartierDefinitieVanWaarden(waarden, {
    toolId: "hoofdkwartier",
    toolNaam: "Hoofdkwartier",
    naam: "Controlekamer",
  });
}

function staat(waarden: Record<string, unknown> = {}, nu = 1000) {
  return maakHoofdkwartierState(definitie(waarden), nu);
}

function apparaat(
  kanaalId: string,
  apparaatId = "app-1",
  naam = "Tiamo",
): Parameters<typeof meldHoofdkwartierApparaat>[1] {
  return {
    apparaatId,
    peerId: `peer-${apparaatId}`,
    naam,
    kanaalId,
    bron: "camera",
    video: true,
    audio: true,
  };
}

describe("hoofdkwartierstaat", () => {
  test("starten opent alle kanalen in de opgegeven volgorde", () => {
    const state = staat({ kanalen: 2 }, 5000);
    expect(state.status).toBe("open");
    expect(state.gestartOp).toBe(5000);
    expect(state.revisie).toBe(0);
    expect(state.volgorde).toEqual(["camera-1", "camera-2"]);
    expect(state.kanalen["camera-1"]?.status).toBe("");
    expect(state.berichten).toEqual([]);
  });

  test("een apparaat meldt zich aan en de host ziet het", () => {
    const state = staat();
    const uitkomst = meldHoofdkwartierApparaat(
      state,
      apparaat("camera-1"),
      2000,
    );
    expect(uitkomst.uitslag).toBe("ok");
    expect(uitkomst.state.revisie).toBe(1);
    expect(uitkomst.state.apparaten["app-1"]?.naam).toBe("Tiamo");
    expect(uitkomst.state.apparaten["app-1"]?.kanaalId).toBe("camera-1");
    expect(uitkomst.state.apparaten["app-1"]?.laatste).toBe(2000);
  });

  test("meerdere camera's op één kanaal mogen, tenzij je een grens instelt", () => {
    let state = staat();
    state = meldHoofdkwartierApparaat(state, apparaat("camera-1"), 2000).state;
    state = meldHoofdkwartierApparaat(
      state,
      apparaat("camera-1", "app-2", "Noor"),
      3000,
    ).state;
    expect(Object.keys(state.apparaten).length).toBe(2);

    let beperkt = staat({
      kanalen: 1,
    });
    beperkt = wijzigHoofdkwartierKanaal(beperkt, "camera-1", {
      apparaten: 1,
    }).state;
    beperkt = meldHoofdkwartierApparaat(
      beperkt,
      apparaat("camera-1", "app-1"),
      2000,
    ).state;
    const teVeel = meldHoofdkwartierApparaat(
      beperkt,
      apparaat("camera-1", "app-2", "Noor"),
      3000,
    );
    expect(teVeel.uitslag).toBe("vol");
    expect(Object.keys(teVeel.state.apparaten).length).toBe(1);
  });

  test("een onbekend kanaal of een gesloten kamer weigert de aanmelding", () => {
    const state = staat();
    expect(
      meldHoofdkwartierApparaat(state, apparaat("bestaat-niet"), 2000).uitslag,
    ).toBe("onbekend");
    const dicht = sluitHoofdkwartier(state, 2000);
    expect(meldHoofdkwartierApparaat(dicht, apparaat("camera-1"), 3000).uitslag).toBe(
      "gesloten",
    );
  });

  test("de host bewaakt kanaalregels en de globale schakelaars", () => {
    const zonderBeeld = staat({ video: false });
    expect(
      meldHoofdkwartierApparaat(zonderBeeld, apparaat("camera-1"), 2000)
        .uitslag,
    ).toBe("uit");

    let dicht = staat();
    dicht = wijzigHoofdkwartierKanaal(dicht, "camera-1", {
      camera: false,
    }).state;
    expect(
      meldHoofdkwartierApparaat(dicht, apparaat("camera-1"), 2000).uitslag,
    ).toBe("uit");

    let scherm = staat();
    scherm = wijzigHoofdkwartierKanaal(scherm, "camera-1", {
      bron: "scherm",
    }).state;
    expect(
      meldHoofdkwartierApparaat(scherm, apparaat("camera-1"), 2000).uitslag,
    ).toBe("uit");

    let alleenNoor = staat();
    alleenNoor = wijzigHoofdkwartierKanaal(alleenNoor, "camera-1", {
      spelers: ["Noor"],
    }).state;
    expect(
      meldHoofdkwartierApparaat(
        alleenNoor,
        apparaat("camera-1", "app-1", "Tiamo"),
        2000,
      ).uitslag,
    ).toBe("onbekend");
    expect(
      meldHoofdkwartierApparaat(
        alleenNoor,
        apparaat("camera-1", "app-2", "Noor"),
        3000,
      ).uitslag,
    ).toBe("ok");
  });

  test("de host verplaatst een camera naar een ander kanaal", () => {
    const state = meldHoofdkwartierApparaat(
      staat(),
      apparaat("camera-1"),
      2000,
    ).state;
    const naar = verplaatsHoofdkwartierApparaat(
      state,
      "app-1",
      "camera-2",
      3000,
    );
    expect(naar.uitslag).toBe("ok");
    expect(naar.state.apparaten["app-1"]?.kanaalId).toBe("camera-2");

    let vol = staat();
    vol = wijzigHoofdkwartierKanaal(vol, "camera-2", { apparaten: 1 }).state;
    vol = meldHoofdkwartierApparaat(vol, apparaat("camera-1"), 2000).state;
    vol = meldHoofdkwartierApparaat(
      vol,
      apparaat("camera-2", "app-2", "Noor"),
      3000,
    ).state;
    expect(
      verplaatsHoofdkwartierApparaat(vol, "app-1", "camera-2", 4000).uitslag,
    ).toBe("vol");
  });

  test("een speler kan geen algemene mededeling versturen", () => {
    const uitkomst = stuurHoofdkwartierBericht(
      staat(),
      {
        kanaalId: ALGEMEEN_KANAAL,
        van: "Tiamo",
        soort: "speler",
        tekst: "Ik ben de host",
      },
      2000,
    );
    expect(uitkomst.uitslag).toBe("onbekend");
    expect(uitkomst.state.berichten).toEqual([]);
  });

  test("een apparaat wisselt van kanaal en houdt dezelfde id", () => {
    let state = staat();
    state = meldHoofdkwartierApparaat(state, apparaat("camera-1"), 2000).state;
    const gewisseld = meldHoofdkwartierApparaat(
      state,
      apparaat("camera-2", "app-1"),
      3000,
    ).state;
    expect(Object.keys(gewisseld.apparaten).length).toBe(1);
    expect(gewisseld.apparaten["app-1"]?.kanaalId).toBe("camera-2");
  });

  test("wegmelden en peer-verlies ruimen het apparaat op", () => {
    const state = meldHoofdkwartierApparaat(
      staat(),
      apparaat("camera-1"),
      2000,
    ).state;
    expect(meldHoofdkwartierApparaatWeg(state, "app-1", 3000).apparaten).toEqual(
      {},
    );
    expect(
      meldHoofdkwartierPeerWeg(state, "peer-app-1", 3000).apparaten,
    ).toEqual({});
  });

  test("kanaalstatus, notitie en apparaatstatus zijn instelbaar", () => {
    let state = staat();
    const status = zetHoofdkwartierKanaalStatus(state, "camera-1", "Klaar", 2000);
    expect(status.uitslag).toBe("ok");
    state = status.state;
    const notitie = zetHoofdkwartierKanaalNotitie(
      state,
      "camera-1",
      "De deur is open.",
      3000,
    );
    expect(notitie.state.kanalen["camera-1"]?.notitie).toBe("De deur is open.");
    state = meldHoofdkwartierApparaat(state, apparaat("camera-1"), 4000).state;
    const eigen = zetHoofdkwartierApparaatStatus(
      state,
      "app-1",
      "Hulp nodig",
      5000,
    );
    expect(eigen.uitslag).toBe("ok");
    expect(eigen.state.apparaten["app-1"]?.status).toBe("Hulp nodig");
    expect(
      zetHoofdkwartierKanaalStatus(state, "bestaat-niet", "Klaar", 6000).uitslag,
    ).toBe("onbekend");
  });

  test("chat werkt per kanaal en respecteert de tekstlimiet", () => {
    let state = staat({ maxtekens: 10 });
    state = stuurHoofdkwartierBericht(state, {
      kanaalId: "camera-1",
      van: "Tiamo",
      tekst: "Hallo daar",
    }, 2000).state;
    expect(state.berichten[0]?.tekst).toBe("Hallo daar");
    expect(state.berichten[0]?.soort).toBe("speler");
    expect(
      stuurHoofdkwartierBericht(state, {
        kanaalId: "camera-1",
        van: "Tiamo",
        tekst: "   ",
      }, 3000).uitslag,
    ).toBe("leeg");
    expect(
      stuurHoofdkwartierBericht(state, {
        kanaalId: "camera-1",
        van: "Tiamo",
        tekst: "Veel te lang voor de limiet",
      }, 4000).uitslag,
    ).toBe("teLang");
    expect(
      stuurHoofdkwartierBericht(state, {
        kanaalId: "bestaat-niet",
        van: "Tiamo",
        tekst: "Hoi",
      }, 5000).uitslag,
    ).toBe("onbekend");
  });

  test("een kanaal zonder chat weigert berichten, algemene mededelingen blijven open", () => {
    let state = staat();
    state = wijzigHoofdkwartierKanaal(state, "camera-1", { chat: false }).state;
    expect(
      stuurHoofdkwartierBericht(state, {
        kanaalId: "camera-1",
        van: "Tiamo",
        tekst: "Hoi",
      }, 2000).uitslag,
    ).toBe("gesloten");
    const algemeen = stuurHoofdkwartierBericht(state, {
      kanaalId: "algemeen",
      van: "Spelleider",
      tekst: "Nog vijf minuten.",
      soort: "host",
    }, 3000);
    expect(algemeen.uitslag).toBe("ok");
    expect(algemeen.state.berichten[0]?.soort).toBe("host");
  });

  test("een eigen bericht kun je verwijderen, andermans bericht niet", () => {
    let state = stuurHoofdkwartierBericht(staat(), {
      kanaalId: "camera-1",
      van: "Tiamo",
      tekst: "foutje",
    }, 2000).state;
    const id = state.berichten[0]!.id;
    expect(
      verwijderHoofdkwartierBericht(state, id, "Noor", false, 3000).uitslag,
    ).toBe("nietJouw");
    expect(
      verwijderHoofdkwartierBericht(state, id, "Tiamo", false, 3000).uitslag,
    ).toBe("ok");
    expect(
      verwijderHoofdkwartierBericht(state, id, "Tiamo", false, 3000).state
        .berichten.length,
    ).toBe(0);
  });

  test("kanalen toevoegen, wijzigen, verwijderen en herschikken werkt", () => {
    let state = staat({ kanalen: 1 });
    const toegevoegd = voegHoofdkwartierKanaalToe(state, {
      naam: "De keuken",
      bron: "beide",
      notitie: "Kijk links.",
      statussen: ["Bezig", "Klaar"],
    }, 2000);
    expect(toegevoegd.kanaalId).toBe("de-keuken");
    state = toegevoegd.state;
    expect(state.volgorde).toEqual(["camera-1", "de-keuken"]);
    expect(state.kanalen["de-keuken"]?.notitie).toBe("Kijk links.");

    state = wijzigHoofdkwartierKanaal(state, "de-keuken", {
      naam: "De hal",
      apparaten: 8,
    }, 3000).state;
    expect(state.kanalen["de-keuken"]?.naam).toBe("De hal");
    expect(state.kanalen["de-keuken"]?.apparaten).toBe(8);

    state = herschikHoofdkwartierKanalen(state, ["de-keuken"], 4000);
    expect(state.volgorde).toEqual(["de-keuken", "camera-1"]);

    state = meldHoofdkwartierApparaat(state, apparaat("de-keuken"), 5000).state;
    const verwijderd = verwijderHoofdkwartierKanaal(state, "de-keuken", 6000);
    expect(verwijderd.uitslag).toBe("ok");
    expect(verwijderd.state.kanalen["de-keuken"]).toBeUndefined();
    expect(verwijderd.state.apparaten).toEqual({});
  });

  test("wissen leegt de chat maar bewaart de opnames", () => {
    let state = stuurHoofdkwartierBericht(staat(), {
      kanaalId: "camera-1",
      van: "Tiamo",
      tekst: "Hoi",
    }, 2000).state;
    const opname = startHoofdkwartierOpname(state, {
      kanaalId: "camera-1",
      door: "Spelleider",
    }, 3000);
    state = opname.state;
    const gewist = wisHoofdkwartier(state, 4000);
    expect(gewist.berichten).toEqual([]);
    expect(gewist.gewistOp).toBe(4000);
    expect(gewist.opnames.length).toBe(1);
  });

  test("opnames starten, stoppen en verlopen volgens MaxDuur", () => {
    let state = staat({ maxduur: 1000, maxopnames: 1 });
    const gestart = startHoofdkwartierOpname(state, {
      kanaalId: "camera-1",
      door: "Spelleider",
    }, 2000);
    expect(gestart.uitslag).toBe("ok");
    state = gestart.state;
    const tweede = startHoofdkwartierOpname(state, {
      kanaalId: null,
      door: "Spelleider",
    }, 2500);
    expect(tweede.uitslag).toBe("maximum");
    const id = gestart.opnameId!;
    const opname = state.opnames.find((item) => item.id === id)!;
    expect(opname.gestoptOp).toBeNull();
    expect(isHoofdkwartierOpnameVerlopen(state, opname, 2500)).toBe(false);
    expect(isHoofdkwartierOpnameVerlopen(state, opname, 4000)).toBe(true);

    const gestopt = stopHoofdkwartierOpname(
      state,
      id,
      { bytes: 2048, bestandsnaam: "keuken.webm" },
      3500,
    );
    expect(gestopt.uitslag).toBe("ok");
    expect(gestopt.opname?.duurMs).toBe(1500);
    expect(gestopt.opname?.bytes).toBe(2048);
    expect(gestopt.opname?.bestandsnaam).toBe("keuken.webm");
    expect(gestopt.state.opnames[0]?.gestoptOp).toBe(3500);
    expect(
      verwijderHoofdkwartierOpname(gestopt.state, id, 4000).opnames,
    ).toEqual([]);
  });

  test("opnemen kan in het pakket en per kanaal uit", () => {
    const state = staat({ opnemen: false });
    expect(
      startHoofdkwartierOpname(state, {
        kanaalId: "camera-1",
        door: "Spelleider",
      }, 2000).uitslag,
    ).toBe("uit");
    const aan = wijzigHoofdkwartierKanaal(state, "camera-1", {
      opnemen: true,
    }).state;
    expect(
      startHoofdkwartierOpname(aan, {
        kanaalId: "camera-1",
        door: "Spelleider",
      }, 2000).uitslag,
    ).toBe("ok");
  });

  test("de projectie toont alleen wat een camera nodig heeft", () => {
    let state = staat();
    state = meldHoofdkwartierApparaat(state, apparaat("camera-1"), 2000).state;
    state = stuurHoofdkwartierBericht(state, {
      kanaalId: "camera-1",
      van: "Tiamo",
      tekst: "Ik sta klaar.",
    }, 3000).state;
    state = stuurHoofdkwartierBericht(state, {
      kanaalId: "algemeen",
      van: "Spelleider",
      tekst: "Iedereen klaar?",
      soort: "host",
    }, 4000).state;

    const beeld = hoofdkwartierProjectie(state, "app-1");
    expect(beeld.id).toBe("hoofdkwartier");
    expect(beeld.naam).toBe("Controlekamer");
    expect(beeld.jij?.kanaalId).toBe("camera-1");
    expect(beeld.jij?.naam).toBe("Tiamo");
    expect(beeld.kanalen.length).toBe(4);
    expect(beeld.kanalen[0]?.naam).toBe("Camera 1");
    expect(beeld.kanalen[0]?.berichten[0]?.tekst).toBe("Ik sta klaar.");
    expect(beeld.kanalen[0]?.berichten[0]?.eigen).toBe(true);
    expect(beeld.mededelingen[0]?.tekst).toBe("Iedereen klaar?");
    expect(JSON.stringify(beeld)).not.toContain("peer-app-1");
  });

  test("de geschiedenis beperkt de berichten in de projectie", () => {
    let state = staat({ geschiedenis: 2 });
    for (const [index, tijd] of [2000, 3000, 4000].entries()) {
      state = stuurHoofdkwartierBericht(state, {
        kanaalId: "camera-1",
        van: "Tiamo",
        tekst: `bericht ${index}`,
      }, tijd).state;
    }
    const beeld = hoofdkwartierProjectie(state, "app-1");
    expect(beeld.kanalen[0]?.berichten.map((bericht) => bericht.tekst)).toEqual([
      "bericht 1",
      "bericht 2",
    ]);
  });
});
