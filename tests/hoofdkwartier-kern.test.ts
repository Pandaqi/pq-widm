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

describe("hoofdkwartierdefinitie", () => {
  test("de standaardwaarden zijn ruim en volledig instelbaar", () => {
    const def = definitie();
    expect(def.naam).toBe("Controlekamer");
    expect(def.video).toBe(true);
    expect(def.audio).toBe(true);
    expect(def.opnemen).toBe(true);
    expect(def.indicator).toBe(false);
    expect(def.maxDuur).toBe(0);
    expect(def.kwaliteit).toBe("480p");
    expect(def.breedte).toBe(640);
    expect(def.hoogte).toBe(480);
    expect(def.fps).toBe(15);
    expect(def.kolommen).toBe(0);
    expect(def.tegel).toBe("normaal");
    expect(def.toonLabels).toBe(true);
    expect(def.toonKlok).toBe(true);
    expect(def.toonStatus).toBe(true);
    expect(def.chat).toBe(true);
    expect(def.notities).toBe(true);
    expect(def.zelfkiezen).toBe(true);
    expect(def.opslag).toBe(true);
    expect(def.raster).toBe(true);
    expect(def.maxTekens).toBe(500);
    expect(def.geschiedenis).toBe(0);
    expect(def.maxOpnames).toBe(0);
    expect(def.problemen).toEqual([]);
    expect(def.kanalen.length).toBe(4);
    expect(def.kanalen.map((kanaal) => kanaal.naam)).toEqual([
      "Camera 1",
      "Camera 2",
      "Camera 3",
      "Camera 4",
    ]);
    expect(def.kanalen[0]?.id).toBe("camera-1");
    expect(def.kanalen[0]?.camera).toBe(true);
    expect(def.kanalen[0]?.chat).toBe(true);
    expect(def.kanalen[0]?.apparaten).toBe(0);
  });

  test("de sleutels uit het formaat worden gelezen", () => {
    const def = definitie({
      naam: "De keuken",
      video: false,
      audio: false,
      opnemen: false,
      maxduur: 1_800_000,
      indicator: true,
      kwaliteit: "720p",
      fps: 30,
      kolommen: 3,
      tegel: "groot",
      toonlabels: false,
      toonklok: false,
      toonstatus: false,
      chat: false,
      notities: false,
      zelfkiezen: false,
      opslag: false,
      raster: false,
      maxtekens: 120,
      geschiedenis: 0,
      maxopnames: 12,
      welkom: "Leg je telefoon neer.",
    });
    expect(def.naam).toBe("De keuken");
    expect(def.video).toBe(false);
    expect(def.audio).toBe(false);
    expect(def.opnemen).toBe(false);
    expect(def.maxDuur).toBe(1_800_000);
    expect(def.indicator).toBe(true);
    expect(def.kwaliteit).toBe("720p");
    expect(def.breedte).toBe(1280);
    expect(def.hoogte).toBe(720);
    expect(def.fps).toBe(30);
    expect(def.kolommen).toBe(3);
    expect(def.tegel).toBe("groot");
    expect(def.toonLabels).toBe(false);
    expect(def.toonKlok).toBe(false);
    expect(def.toonStatus).toBe(false);
    expect(def.chat).toBe(false);
    expect(def.notities).toBe(false);
    expect(def.zelfkiezen).toBe(false);
    expect(def.opslag).toBe(false);
    expect(def.raster).toBe(false);
    expect(def.maxTekens).toBe(120);
    expect(def.geschiedenis).toBe(0);
    expect(def.maxOpnames).toBe(12);
    expect(def.welkom).toBe("Leg je telefoon neer.");
  });

  test("Kwaliteit eigen gebruikt Breedte, Hoogte en Fps", () => {
    const def = definitie({
      kwaliteit: "eigen",
      breedte: 960,
      hoogte: 540,
      fps: 24,
    });
    expect(def.kwaliteit).toBe("eigen");
    expect(def.breedte).toBe(960);
    expect(def.hoogte).toBe(540);
    expect(def.fps).toBe(24);
  });

  test("Kanalen heeft geen harde bovengrens", () => {
    expect(definitie({ kanalen: 40 }).kanalen.length).toBe(40);
    expect(definitie({ kanalen: 0 }).kanalen.length).toBe(0);
    expect(definitie({ kanalen: 120 }).kanalen.length).toBe(120);
  });

  test("kanalen komen uit Kanaal-records en houden hun eigen instellingen", () => {
    const { pakket } = parseWidm(`# Pakket
Naam => Avond

# Spelers
## Tiamo
## Noor

# Opdrachten
## De avond
### Hoofdkwartier
Naam => De keuken
Video => Ja
Audio => Ja
Opnemen => Ja
Kanalen => 4
Volgorde => rechts | links

#### Kanaal: Links
Bron => Scherm
Camera => Nee
Audio => Nee
Chat => Nee
Notitie => Kijk naar de deur.
Status => Bezig | Klaar | Hulp nodig
Spelers => Tiamo | Noor
Opnemen => Ja
Kleur => #e4572e
Apparaten => 3

#### Kanaal: Rechts
Bron => Beide
`);
    const lijst = hoofdkwartierenUitPakket(pakket);
    expect(lijst.length).toBe(1);
    const def = lijst[0]!;
    expect(def.kanalen.map((kanaal) => kanaal.naam)).toEqual([
      "Rechts",
      "Links",
    ]);
    const links = def.kanalen.find((kanaal) => kanaal.naam === "Links")!;
    expect(links.id).toBe("links");
    expect(links.bron).toBe("scherm");
    expect(links.camera).toBe(false);
    expect(links.audio).toBe(false);
    expect(links.chat).toBe(false);
    expect(links.notitie).toBe("Kijk naar de deur.");
    expect(links.statussen).toEqual(["Bezig", "Klaar", "Hulp nodig"]);
    expect(links.spelers).toEqual(["Tiamo", "Noor"]);
    expect(links.opnemen).toBe(true);
    expect(links.kleur).toBe("#e4572e");
    expect(links.apparaten).toBe(3);
    expect(def.kanalen.find((kanaal) => kanaal.naam === "Rechts")?.bron).toBe(
      "beide",
    );
    expect(def.problemen).toEqual([]);
  });

  test("twee Hoofdkwartier-blokken leveren twee losse controlekamers", () => {
    const { pakket } = parseWidm(`# Pakket
Naam => Avond

# Spelers
## Tiamo

# Opdrachten
## De avond
### Hoofdkwartier: Noord
Naam => Noord
Kanalen => 1

### Hoofdkwartier: Zuid
Naam => Zuid
Kanalen => 2
`);
    const lijst = hoofdkwartierenUitPakket(pakket);
    expect(lijst.map((def) => def.naam)).toEqual(["Noord", "Zuid"]);
    expect(lijst.map((def) => def.kanalen.length)).toEqual([1, 2]);
  });

  test("kwaliteitAfmetingen kent de vaste maten en valt terug op de basis", () => {
    expect(kwaliteitAfmetingen("360p", 0, 0)).toEqual({
      width: 640,
      height: 360,
    });
    expect(kwaliteitAfmetingen("1080p", 0, 0)).toEqual({
      width: 1920,
      height: 1080,
    });
    expect(kwaliteitAfmetingen("eigen", 800, 600)).toEqual({
      width: 800,
      height: 600,
    });
    expect(kwaliteitAfmetingen("onbekend", 0, 0)).toEqual({
      width: 640,
      height: 480,
    });
  });

  test("de camera-context is eerlijk maar niet belerend", () => {
    expect(
      hoofdkwartierContext({
        protocol: "https:",
        hostname: "widm.example.com",
        heeftMediaDevices: true,
      }),
    ).toBe("ok");
    expect(
      hoofdkwartierContext({
        protocol: "http:",
        hostname: "localhost",
        heeftMediaDevices: true,
      }),
    ).toBe("ok");
    expect(
      hoofdkwartierContext({
        protocol: "http:",
        hostname: "192.168.1.5",
        heeftMediaDevices: true,
      }),
    ).toBe("geenBeveiligdeContext");
    expect(
      hoofdkwartierContext({
        protocol: "file:",
        hostname: "",
        heeftMediaDevices: true,
      }),
    ).toBe("geenBeveiligdeContext");
    expect(
      hoofdkwartierContext({
        protocol: "https:",
        hostname: "widm.example.com",
        heeftMediaDevices: false,
      }),
    ).toBe("geenMedia");
  });
});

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

  test("de live-projectie blijft klein genoeg voor het netwerk", () => {
    let state = staat();
    for (let index = 0; index < 300; index += 1) {
      state = stuurHoofdkwartierBericht(
        state,
        {
          kanaalId: "camera-1",
          van: "Tiamo",
          tekst: `Bericht ${index} ${"x".repeat(480)}`,
        },
        2000 + index,
      ).state;
    }
    const beeld = hoofdkwartierProjectie(state, "app-1");
    expect(JSON.stringify(beeld).length).toBeLessThan(64000);
    const berichten = beeld.kanalen[0]?.berichten ?? [];
    expect(berichten.length).toBeGreaterThan(0);
    expect(berichten.at(-1)?.tekst).toContain("Bericht 299");
  });

  test("de projectie van een kijker zonder camera is leeg maar bruikbaar", () => {
    const beeld = hoofdkwartierProjectie(staat(), "app-1");
    expect(beeld.jij).toBeNull();
    expect(beeld.kanalen.length).toBe(4);
    expect(beeld.zelfkiezen).toBe(true);
    expect(beeld.opnamesActief).toEqual([]);
  });

  test("de projectie weet welke kanalen op dit moment worden opgenomen", () => {
    const gestart = startHoofdkwartierOpname(
      staat(),
      { kanaalId: "camera-1", door: "Spelleider" },
      2000,
    );
    expect(hoofdkwartierProjectie(gestart.state, "app-1").opnamesActief).toEqual([
      "camera-1",
    ]);
    const gestopt = stopHoofdkwartierOpname(
      gestart.state,
      gestart.opnameId!,
      { bytes: 10, bestandsnaam: "camera.webm" },
      3000,
    );
    expect(hoofdkwartierProjectie(gestopt.state, "app-1").opnamesActief).toEqual(
      [],
    );
  });

  test("het transcript bevat de chat en geen vermanende waarschuwing", () => {
    let state = staat();
    state = stuurHoofdkwartierBericht(state, {
      kanaalId: "camera-1",
      van: "Tiamo",
      tekst: "Hallo vanuit de keuken",
    }, 2000).state;
    const tekst = hoofdkwartierTranscript(state);
    expect(tekst).toContain("Hallo vanuit de keuken");
    expect(tekst).toContain("Camera 1");
    expect(tekst.toLowerCase()).not.toContain("let op");
    expect(tekst.toLowerCase()).not.toContain("toestemming");
  });

  test("de staat en de sessie overleven een JSON-rondje", () => {
    let state = staat();
    state = meldHoofdkwartierApparaat(state, apparaat("camera-1"), 2000).state;
    state = stuurHoofdkwartierBericht(state, {
      kanaalId: "camera-1",
      van: "Tiamo",
      tekst: "Hoi",
    }, 3000).state;
    const gelezen = JSON.parse(JSON.stringify(state));
    expect(isHoofdkwartierState(gelezen)).toBe(true);
    expect(
      isHoofdkwartierSessie({
        versie: 1,
        toolId: "hoofdkwartier",
        state: gelezen,
      }),
    ).toBe(true);
    expect(isHoofdkwartierState({ ...gelezen, versie: 2 })).toBe(false);
  });

  test("sluiten en heropenen laat de staat intact", () => {
    const open = staat();
    const dicht = sluitHoofdkwartier(open, 2000);
    expect(dicht.status).toBe("gesloten");
    expect(dicht.revisie).toBe(1);
    expect(sluitHoofdkwartier(dicht, 3000)).toBe(dicht);
  });
});
