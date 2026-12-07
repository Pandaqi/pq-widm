import { describe, expect, test } from "bun:test";
import { isKamerSnapshot, kamerSnapshot } from "../src/core/verbinding";
import { maakSessie } from "../src/core/sessie/cyclus";
import { parseWidm } from "../src/core/widm";
import {
  beginShow,
  huidigScherm,
  isSchermenSessie,
  isShowSnapshot,
  kiesScherm,
  maakCuePlan,
  schakelPauze,
  schakelZwart,
  schermenUitPakket,
  showSnapshot,
  tik,
  volgendeScherm,
  volgendScherm,
  vorigeScherm,
  wisselingenPerSeconde,
  zetGeluid,
  type SchermGeluid,
  type SchermenDefinitie,
  type ShowState,
} from "../src/core/schermen";

const WIDM = `# Pakket
Naam => Schermtest

# Opdrachten
## De avond
### Schermen
Naam => Avondscherm
Volgorde => welkom | opdracht1 | timer | uitslag | executie | einde
Automatisch => Ja
Loop => Nee
TijdVertraging => 1s
TijdZichtbaar => 2s
Overgang => Zacht

#### welkom
Soort => Tekst
Boodschap => Welkom bij de avond.
Geluid => Gong
Notitie => Groeten doen en de deur dicht.

#### opdracht1
Soort => Beeld
Beeld => beelden/opdracht.webp
Alt => De opdracht op een groot bord

#### timer
Soort => Timer
Boodschap => Nog tien minuten
TijdZichtbaar => 5s

#### uitslag
Soort => Testuitslag

#### executie
Soort => Executie

#### einde
Soort => Vrij

#### pauze
Soort => Kleur
Kleur => #000000
`;

function lees(wijziging = ""): SchermenDefinitie {
  const { pakket } = parseWidm(wijziging ? `${WIDM}${wijziging}` : WIDM);
  return schermenUitPakket(pakket)[0]!;
}

function loopDefinitie(): SchermenDefinitie {
  const { pakket } = parseWidm(WIDM.replace("Loop => Nee", "Loop => Ja"));
  return schermenUitPakket(pakket)[0]!;
}

function laatste(definitie: SchermenDefinitie, nu: number): ShowState {
  return kiesScherm(definitie, beginShow(definitie, 0), "einde", nu);
}

describe("show-bediening", () => {
  test("begint bij de eerste scène en kent de volgende", () => {
    const definitie = lees();
    const state = beginShow(definitie, 1000);
    expect(state.actief).toBe("welkom");
    expect(state.sinds).toBe(1000);
    expect(state.wachtTot).toBe(2000);
    expect(state.zwart).toBe(false);
    expect(state.pauze).toBe(false);
    expect(huidigScherm(definitie, state)?.naam).toBe("welkom");
    expect(volgendScherm(definitie, state)?.naam).toBe("opdracht1");
  });

  test("volgende en vorige wisselen van scène met de tijd erbij", () => {
    const definitie = lees();
    const start = beginShow(definitie, 1000);
    const tweede = volgendeScherm(definitie, start, 2500);
    expect(tweede.actief).toBe("opdracht1");
    expect(tweede.sinds).toBe(2500);
    expect(tweede.wachtTot).toBe(3500);
    expect(vorigeScherm(definitie, tweede, 4000).actief).toBe("welkom");
  });

  test("zwart is één klik en dezelfde knop herstelt het beeld", () => {
    const definitie = lees();
    const start = beginShow(definitie, 0);
    const zwart = schakelZwart(definitie, start, 100);
    expect(zwart.zwart).toBe(true);
    expect(zwart.actief).toBe("welkom");
    expect(schakelZwart(definitie, zwart, 200).zwart).toBe(false);
  });

  test("volgende herstelt het beeld na een blackout", () => {
    const definitie = lees();
    const zwart = schakelZwart(definitie, beginShow(definitie, 0), 100);
    const daarna = volgendeScherm(definitie, zwart, 200);
    expect(daarna.zwart).toBe(false);
    expect(daarna.actief).toBe("opdracht1");
  });

  test("pauze stopt de automatische reeks", () => {
    const definitie = lees();
    const start = beginShow(definitie, 0);
    const pauze = schakelPauze(definitie, start, 100);
    expect(pauze.pauze).toBe(true);
    expect(tik(definitie, pauze, 20_000).actief).toBe("welkom");
    expect(schakelPauze(definitie, pauze, 20_100).pauze).toBe(false);
  });

  test("een scène buiten de volgorde is met de hand te kiezen", () => {
    const definitie = lees();
    const state = kiesScherm(definitie, beginShow(definitie, 0), "pauze", 500);
    expect(state.actief).toBe("pauze");
    expect(volgendScherm(definitie, state)?.naam).toBe("welkom");
    expect(volgendeScherm(definitie, state, 600).actief).toBe("welkom");
  });

  test("de laatste scène blijft staan zonder loop, en loopt met loop", () => {
    const definitie = lees();
    const state = laatste(definitie, 0);
    expect(state.actief).toBe("einde");
    expect(volgendeScherm(definitie, state, 100).actief).toBe("einde");

    const metLoop = loopDefinitie();
    const looping = laatste(metLoop, 0);
    expect(volgendeScherm(metLoop, looping, 100).actief).toBe("welkom");
  });

  test("geluid is één schakelaar", () => {
    const start = beginShow(lees(), 0);
    expect(start.geluidAan).toBe(true);
    expect(zetGeluid(start, false).geluidAan).toBe(false);
  });
});

describe("automatische reeks", () => {
  test("wacht op de vertraging en de zichtbare tijd", () => {
    const definitie = lees();
    const start = beginShow(definitie, 0);
    expect(tik(definitie, start, 2999).actief).toBe("welkom");
    const na = tik(definitie, start, 3000);
    expect(na.actief).toBe("opdracht1");
    expect(na.wachtTot).toBe(4000);
  });

  test("stopt bij een testuitslag tot de presentator verder gaat", () => {
    const definitie = lees();
    const state = kiesScherm(definitie, beginShow(definitie, 0), "timer", 0);
    expect(tik(definitie, state, 6000).actief).toBe("uitslag");
    const bijUitslag = kiesScherm(definitie, state, "uitslag", 0);
    expect(tik(definitie, bijUitslag, 60_000).actief).toBe("uitslag");
  });

  test("automatisch door gaat wel langs een uitslag en een executie", () => {
    const definitie = lees();
    const bijUitslag: ShowState = {
      ...kiesScherm(definitie, beginShow(definitie, 0), "uitslag", 0),
      automatischDoor: true,
    };
    expect(tik(definitie, bijUitslag, 3000).actief).toBe("executie");
    const bijExecutie = kiesScherm(definitie, bijUitslag, "executie", 0);
    expect(tik(definitie, bijExecutie, 3000).actief).toBe("einde");
  });

  test("de presentator houdt de regie tijdens een automatische reeks", () => {
    const definitie = lees();
    const start = beginShow(definitie, 0);
    expect(volgendeScherm(definitie, start, 100).actief).toBe("opdracht1");
    expect(vorigeScherm(definitie, start, 100).actief).toBe("welkom");
  });
});

describe("veilige projectie", () => {
  test("de momentopname bevat de scène en de volgende, zonder notities", () => {
    const definitie = lees();
    const snapshot = showSnapshot(definitie, beginShow(definitie, 0), 0.6);
    expect(snapshot.scene?.naam).toBe("welkom");
    expect(snapshot.scene?.boodschap).toBe("Welkom bij de avond.");
    expect(snapshot.scene?.geluid).toBe("gong");
    expect(snapshot.volgende).toBe("opdracht1");
    expect(snapshot.volume).toBe(0.6);
    expect(JSON.stringify(snapshot)).not.toContain("Groeten doen");
    expect(isShowSnapshot(snapshot)).toBe(true);
  });

  test("een zwart beeld houdt de scène klaar voor herstel", () => {
    const definitie = lees();
    const snapshot = showSnapshot(
      definitie,
      schakelZwart(definitie, beginShow(definitie, 0), 100),
      0.5,
    );
    expect(snapshot.zwart).toBe(true);
    expect(snapshot.scene?.naam).toBe("welkom");
  });

  test("de kamer accepteert een show in de momentopname", () => {
    const definitie = lees();
    const show = showSnapshot(definitie, beginShow(definitie, 0), 0.7);
    const sessie = maakSessie({
      id: "sessie-1",
      naam: "De avond",
      pakketNaam: "Schermtest",
      pakketTekst: WIDM,
      spelers: ["Tiamo", "Noor"],
      mol: "Noor",
      thema: "widm",
      kamer: "4F7K2M",
      nu: "2026-12-06T19:00:00.000Z",
    });
    const snapshot = kamerSnapshot(
      sessie,
      undefined,
      undefined,
      undefined,
      undefined,
      show,
    );
    expect(isKamerSnapshot(snapshot)).toBe(true);
    expect(snapshot.show?.scene?.naam).toBe("welkom");
    expect(JSON.stringify(snapshot)).not.toContain("\"mol\":\"Noor\"");
  });

  test("kapotte showtoestanden en momentopnames worden geweigerd", () => {
    const definitie = lees();
    const snapshot = showSnapshot(definitie, beginShow(definitie, 0), 0.5);
    expect(isShowSnapshot({ ...snapshot, versie: 2 })).toBe(false);
    expect(isShowSnapshot({ ...snapshot, scene: { naam: "x" } })).toBe(false);
    expect(isShowSnapshot(null)).toBe(false);
    expect(isSchermenSessie({ versie: 1, toolId: "schermen" })).toBe(false);
    expect(
      isSchermenSessie({
        versie: 1,
        toolId: "schermen",
        state: beginShow(definitie, 0),
      }),
    ).toBe(true);
  });
});

describe("geluidsaanwijzingen", () => {
  const cues: SchermGeluid[] = [
    "spanning",
    "goed",
    "fout",
    "alarm",
    "gong",
    "applaus",
  ];

  test("elke cue heeft een hoorbaar plan", () => {
    for (const cue of cues) {
      const plan = maakCuePlan(cue);
      expect(plan.cue).toBe(cue);
      expect(plan.duur).toBeGreaterThan(0);
      const onderdelen = plan.tonen.length + (plan.ruis ? 1 : 0);
      expect(onderdelen, `cue ${cue} heeft geluid`).toBeGreaterThan(0);
      expect(plan.tonen.every((toon) => toon.duur > 0)).toBe(true);
      expect(plan.tonen.every((toon) => toon.frequentie > 0)).toBe(true);
    }
  });

  test("geen enkele cue knippert sneller dan drie keer per seconde", () => {
    for (const cue of cues) {
      expect(wisselingenPerSeconde(maakCuePlan(cue))).toBeLessThanOrEqual(3);
    }
  });
});
