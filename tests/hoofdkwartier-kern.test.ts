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
