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
