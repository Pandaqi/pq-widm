import { describe, expect, test } from "bun:test";
import { parseWidm } from "../src/core/widm";
import {
  actieveFase,
  bedienTimer,
  drukKnop,
  duurTekst,
  isTimerState,
  klokTekst,
  leesDuur,
  maakTimerState,
  magBedienen,
  restMs,
  strafTimer,
  tikTimer,
  timerDefinitieVanWaarden,
  timersUitPakket,
  timerProjectie,
  verlengTimer,
  verstrekenMs,
  vindTimer,
  volgendeBeurt,
  volgendeFase,
  type TimerDefinitie,
  type TimerState,
} from "../src/core/timer";

function pakket(blok: string): string {
  return `# Pakket
Naam => Timertest

# Spelers
## Tiamo
## Noor
## Bram
## Raf

# Opdrachten
## De avond
${blok}
`;
}

const BASIS = `### Timer
Naam => hoofdklok
Duur => 20m
Aftellen => Ja
Interactief => Stop
Alarm => Ja
Waarschuwing => 2m
Start => Handmatig
Geluid => Ja
Weergave => Groot
Verlengen => 1m
PerSpeler => Nee
Modus => Aftellen
BomMin => 30s
BomMax => 2m
BodStap => 50
Synchroniseer => Nee
Verborgen => Nee
TijdAlsGeld => Nee
Straf => 10s
`;

function definitieVan(blok: string = BASIS): TimerDefinitie {
  const { pakket: gelezen } = parseWidm(pakket(blok));
  return timersUitPakket(gelezen)[0]!;
}

function basisState(definitie: TimerDefinitie, nu = 1000): TimerState {
  return maakTimerState(definitie, nu, ["Tiamo", "Noor"], 7);
}

describe("duur en klok", () => {
  test("leest seconden, minuten, uren en kale getallen als minuten", () => {
    expect(leesDuur("90s")).toBe(90_000);
    expect(leesDuur("5m")).toBe(300_000);
    expect(leesDuur("2u")).toBe(7_200_000);
    expect(leesDuur("3")).toBe(180_000);
    expect(leesDuur(1500)).toBe(1500);
    expect(leesDuur("1m 30s")).toBe(90_000);
  });

  test("weigert onzin en negatieve tijd", () => {
    expect(leesDuur("morgen")).toBeNull();
    expect(leesDuur(-1)).toBeNull();
    expect(leesDuur(null)).toBeNull();
  });

  test("maakt een leesbare klok", () => {
    expect(klokTekst(0)).toBe("00:00");
    expect(klokTekst(65_000)).toBe("01:05");
    expect(klokTekst(3_665_000)).toBe("1:01:05");
    expect(klokTekst(-500)).toBe("00:00");
    expect(duurTekst(300_000)).toBe("5m");
    expect(duurTekst(90_000)).toBe("1m 30s");
  });
});

describe("de timer uit het pakket", () => {
  test("elke sleutel uit de specificatie komt in de definitie", () => {
    const definitie = definitieVan();
    expect(definitie.naam).toBe("hoofdklok");
    expect(definitie.duurMs).toBe(1_200_000);
    expect(definitie.aftellen).toBe(true);
    expect(definitie.interactief).toBe("stop");
    expect(definitie.alarm).toBe(true);
    expect(definitie.waarschuwingMs).toBe(120_000);
    expect(definitie.start).toBe("handmatig");
    expect(definitie.geluid).toBe(true);
    expect(definitie.weergave).toBe("groot");
    expect(definitie.verlengMs).toBe(60_000);
    expect(definitie.perSpeler).toBe(false);
    expect(definitie.modus).toBe("aftellen");
    expect(definitie.bomMinMs).toBe(30_000);
    expect(definitie.bomMaxMs).toBe(120_000);
    expect(definitie.bodStap).toBe(50);
    expect(definitie.synchroniseer).toBe(false);
    expect(definitie.verborgen).toBe(false);
    expect(definitie.tijdAlsGeld).toBe(false);
    expect(definitie.strafMs).toBe(10_000);
    expect(definitie.problemen).toEqual([]);
  });

  test("zonder sleutels geldt de standaard uit de specificatie", () => {
    const definitie = definitieVan("### Timer\nNaam => kaal\n");
    expect(definitie.duurMs).toBe(300_000);
    expect(definitie.interactief).toBe("stop");
    expect(definitie.modus).toBe("aftellen");
    expect(definitie.verlengMs).toBe(60_000);
    expect(definitie.weergave).toBe("groot");
    expect(definitie.problemen).toEqual([]);
  });

  test("alleen fasen bepalen de duur en de namen", () => {
    const definitie = definitieVan(`### Timer
Naam => in drieën
Fases => 5m | 10m | 5m
FaseNamen => Verkenning | Uitvoering | Eindspurt
`);
    expect(definitie.duurMs).toBe(1_200_000);
    expect(definitie.fases.map((fase) => fase.duurMs)).toEqual([
      300_000, 600_000, 300_000,
    ]);
    expect(definitie.fases.map((fase) => fase.naam)).toEqual([
      "Verkenning",
      "Uitvoering",
      "Eindspurt",
    ]);
    expect(definitie.problemen).toEqual([]);
  });

  test("een duur die niet bij de fasen past is een probleem", () => {
    const definitie = definitieVan(`### Timer
Naam => krap
Duur => 10m
Fases => 5m | 10m
`);
    expect(definitie.duurMs).toBe(600_000);
    expect(definitie.problemen.join(" ")).toContain("fasen");
  });

  test("een timer van nul seconden start niet", () => {
    const definitie = definitieVan("### Timer\nDuur => 0s\n");
    expect(definitie.problemen.join(" ")).toContain("seconde");
  });

  test("de molregel van de timer raakt de mol niet", () => {
    const { pakket: gelezen } = parseWidm(pakket(BASIS));
    expect(vindTimer(gelezen, "timer")?.naam).toBe("hoofdklok");
  });
});

describe("de klok loopt op tijdstempels", () => {
  test("starten en aftellen", () => {
    const definitie = definitieVan();
    let state = basisState(definitie);
    expect(state.status).toBe("klaar");
    expect(restMs(definitie, state, 1000)).toBe(1_200_000);

    state = bedienTimer(definitie, state, "start", 1000);
    expect(state.status).toBe("loopt");
    expect(restMs(definitie, state, 1000)).toBe(1_200_000);
    expect(restMs(definitie, state, 61_000)).toBe(1_140_000);
    expect(klokTekst(restMs(definitie, state, 61_000))).toBe("19:00");
  });

  test("pauzeren en hervatten zonder drift", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie), "start", 1000);
    state = bedienTimer(definitie, state, "pauze", 61_000);
    expect(state.status).toBe("gepauzeerd");
    expect(restMs(definitie, state, 121_000)).toBe(1_140_000);
    state = bedienTimer(definitie, state, "start", 121_000);
    expect(restMs(definitie, state, 181_000)).toBe(1_080_000);
  });

  test("een slapende tab haalt de tijd in", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie), "start", 1000);
    // Geen tik tussen 1000 en 1 201 000.
    expect(restMs(definitie, state, 1_201_000)).toBe(0);
    state = tikTimer(definitie, state, 1_201_000);
    expect(state.status).toBe("afgelopen");
    expect(state.alarmOp).toBe(1_201_000);
    const nog = tikTimer(definitie, state, 1_260_000);
    expect(nog).toBe(state);
  });

  test("het alarm gaat één keer af", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie), "start", 0);
    state = tikTimer(definitie, state, 1_200_000);
    expect(state.alarmOp).toBe(1_200_000);
    state = tikTimer(definitie, state, 1_210_000);
    expect(state.alarmOp).toBe(1_200_000);
  });

  test("zonder alarm blijft het stil", () => {
    const definitie = definitieVan(BASIS.replace("Alarm => Ja", "Alarm => Nee"));
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = tikTimer(definitie, state, 1_200_000);
    expect(state.status).toBe("afgelopen");
    expect(state.alarmOp).toBeNull();
  });

  test("reset zet alles terug", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie), "start", 0);
    state = verlengTimer(definitie, state, 30_000);
    state = bedienTimer(definitie, state, "reset", 10_000);
    expect(state.status).toBe("klaar");
    expect(restMs(definitie, state, 10_000)).toBe(1_200_000);
    expect(state.alarmOp).toBeNull();
    expect(state.correctieMs).toBe(0);
  });

  test("verlengen en verkorten", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie), "start", 0);
    state = verlengTimer(definitie, state, 60_000);
    expect(restMs(definitie, state, 0)).toBe(1_260_000);
    state = verlengTimer(definitie, state, -120_000);
    expect(restMs(definitie, state, 0)).toBe(1_140_000);
    expect(restMs(definitie, state, 10_000_000)).toBe(0);
  });
});

describe("fasen", () => {
  const DEFINITIE = definitieVan(`### Timer
Naam => in drieën
Fases => 5m | 10m | 5m
FaseNamen => Verkenning | Uitvoering | Eindspurt
`);

  test("de actieve fase volgt de verstreken tijd", () => {
    const state = bedienTimer(DEFINITIE, basisState(DEFINITIE, 0), "start", 0);
    expect(actieveFase(DEFINITIE, state, 0).naam).toBe("Verkenning");
    expect(actieveFase(DEFINITIE, state, 299_000).index).toBe(0);
    expect(actieveFase(DEFINITIE, state, 300_000).naam).toBe("Uitvoering");
    expect(actieveFase(DEFINITIE, state, 1_200_000).naam).toBe("Eindspurt");
  });

  test("een fase overslaan springt naar de volgende grens", () => {
    const state = bedienTimer(DEFINITIE, basisState(DEFINITIE, 0), "start", 0);
    const volgende = volgendeFase(DEFINITIE, state, 60_000);
    expect(volgende.status).toBe("loopt");
    expect(actieveFase(DEFINITIE, volgende, 60_000).index).toBe(1);
    expect(restMs(DEFINITIE, volgende, 60_000)).toBe(900_000);
  });

  test("de projectie toont de faseteller en de waarschuwing", () => {
    const definitie = definitieVan(`### Timer
Duur => 10m
Waarschuwing => 2m
Fases => 5m | 5m
`);
    const state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    const beeld = timerProjectie(definitie, state, 481_000);
    expect(beeld.fase).toBe(2);
    expect(beeld.faseTotaal).toBe(2);
    expect(beeld.faseNaam).toBe("Fase 2");
    expect(beeld.waarschuwing).toBe(true);
  });
});

describe("spelvormen", () => {
  test("bom heeft een geheime nul tussen min en max", () => {
    const definitie = definitieVan(
      BASIS.replace("Modus => Aftellen", "Modus => Bom").replace(
        "Duur => 20m",
        "Duur => 2m",
      ),
    );
    const state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    expect(state.bomDuurMs).not.toBeNull();
    expect(state.bomDuurMs!).toBeGreaterThanOrEqual(30_000);
    expect(state.bomDuurMs!).toBeLessThanOrEqual(120_000);
    const host = timerProjectie(definitie, state, 0);
    const speler = timerProjectie(definitie, state, 0, { voorSpeler: true });
    expect(host.restMs).not.toBeNull();
    expect(speler.restMs).toBeNull();
    expect(speler.verborgen).toBe(true);
  });

  test("de bom ontploft op zijn eigen moment", () => {
    const definitie = definitieVan(
      BASIS.replace("Modus => Aftellen", "Modus => Bom"),
    );
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    const bom = state.bomDuurMs!;
    state = tikTimer(definitie, state, bom - 1);
    expect(state.status).toBe("loopt");
    state = tikTimer(definitie, state, bom);
    expect(state.status).toBe("afgelopen");
  });

  test("push-the-button kent één winnaar", () => {
    const definitie = definitieVan(
      BASIS.replace("Modus => Aftellen", "Modus => Knop"),
    );
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = drukKnop(definitie, state, "Noor", 500);
    expect(state.winnaar).toBe("Noor");
    expect(state.status).toBe("afgelopen");
    const dubbel = drukKnop(definitie, state, "Tiamo", 600);
    expect(dubbel.winnaar).toBe("Noor");
  });

  test("een bod verlengt de veilingklok", () => {
    const definitie = definitieVan(
      BASIS.replace("Modus => Aftellen", "Modus => Veiling").replace(
        "Duur => 20m",
        "Duur => 1m",
      ),
    );
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = bedienTimer(definitie, state, "bied", 10_000);
    expect(state.bod).toBe(50);
    expect(restMs(definitie, state, 10_000)).toBe(100_000);
  });

  test("tijdstraf maakt de timer korter", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = strafTimer(definitie, state, 10_000, 30_000);
    expect(restMs(definitie, state, 0)).toBe(1_170_000);
  });

  test("opbouwen telt op in plaats van af", () => {
    const definitie = definitieVan(
      BASIS.replace("Aftellen => Ja", "Aftellen => Nee").replace(
        "Duur => 20m",
        "Duur => 1m",
      ),
    );
    expect(definitie.modus).toBe("opbouwen");
    const state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    const beeld = timerProjectie(definitie, state, 30_000);
    expect(beeld.restMs).toBe(30_000);
    expect(beeld.balk).toBeCloseTo(0.5, 2);
  });
});

describe("spelen vanaf de telefoon", () => {
  function knop(): TimerDefinitie {
    return definitieVan(BASIS.replace("Modus => Aftellen", "Modus => Knop"));
  }

  function veiling(): TimerDefinitie {
    return definitieVan(
      BASIS.replace("Modus => Aftellen", "Modus => Veiling").replace(
        "Duur => 20m",
        "Duur => 1m",
      ),
    );
  }

  test("een speler drukt de knop en wint", () => {
    const definitie = knop();
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = bedienTimer(definitie, state, "druk", 2500, "Tiamo");
    expect(state.winnaar).toBe("Tiamo");
    expect(state.status).toBe("afgelopen");
    const dubbel = bedienTimer(definitie, state, "druk", 3000, "Noor");
    expect(dubbel.winnaar).toBe("Tiamo");
  });

  test("een speler zonder naam drukt geen knop in", () => {
    const definitie = knop();
    const state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    expect(bedienTimer(definitie, state, "druk", 100, "  ")).toBe(state);
  });

  test("een speler mag bieden en de klok groeit", () => {
    const definitie = veiling();
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    expect(magBedienen(definitie, "speler", "bied")).toBe(true);
    state = bedienTimer(definitie, state, "bied", 10_000);
    state = bedienTimer(definitie, state, "bied", 11_000);
    expect(state.bod).toBe(100);
    expect(restMs(definitie, state, 11_000)).toBe(149_000);
    const beeld = timerProjectie(definitie, state, 11_000, { voorSpeler: true });
    expect(beeld.bod).toBe(100);
  });

  test("de spelknop werkt ook bij Interactief => Nee, maar niet vergrendeld", () => {
    const definitie = definitieVan(
      BASIS.replace("Modus => Aftellen", "Modus => Knop").replace(
        "Interactief => Stop",
        "Interactief => Nee",
      ),
    );
    expect(magBedienen(definitie, "speler", "druk")).toBe(true);
    expect(magBedienen(definitie, "speler", "stop")).toBe(false);
    const state = { ...basisState(definitie, 0), vergrendeld: true };
    expect(magBedienen(definitie, "speler", "druk", state)).toBe(false);
    expect(magBedienen(definitie, "speler", "bied", state)).toBe(false);
  });

  test("de knop en het bod gelden alleen in hun eigen modus", () => {
    const aftellen = definitieVan();
    expect(magBedienen(aftellen, "speler", "druk")).toBe(false);
    expect(magBedienen(aftellen, "speler", "bied")).toBe(false);
    expect(magBedienen(knop(), "speler", "bied")).toBe(false);
    expect(magBedienen(veiling(), "speler", "druk")).toBe(false);
  });
});

describe("beurten", () => {
  test("na een stop gaat de volgende speler verder", () => {
    const definitie = definitieVan(
      BASIS.replace("PerSpeler => Nee", "PerSpeler => Ja"),
    );
    let state = maakTimerState(definitie, 0, ["Tiamo", "Noor"], 3);
    expect(state.spelers).toEqual(["Tiamo", "Noor"]);
    state = bedienTimer(definitie, state, "start", 0);
    const eerste = timerProjectie(definitie, bedienTimer(definitie, state, "stop", 5000), 5000);
    expect(eerste.speler).toBe("Tiamo");
    expect(eerste.status).toBe("afgelopen");
    const na = volgendeBeurt(definitie, bedienTimer(definitie, state, "stop", 5000), 6000);
    expect(na.beurt).toBe(1);
    expect(na.status).toBe("klaar");
    const laatste = volgendeBeurt(definitie, na, 7000);
    expect(laatste.beurt).toBe(2);
  });

  test("de projectie telt de spelers die nog komen", () => {
    const definitie = definitieVan(
      BASIS.replace("PerSpeler => Nee", "PerSpeler => Ja"),
    );
    const state = maakTimerState(definitie, 0, ["Tiamo", "Noor", "Bram"], 3);
    const beeld = timerProjectie(definitie, state, 0);
    expect(beeld.speler).toBe("Tiamo");
    expect(beeld.spelersOver).toBe(2);
    expect(beeld.beurt).toBe(1);
  });
});

describe("bediening en privacy", () => {
  test("Interactief bepaalt wie wat mag", () => {
    const stop = definitieVan(BASIS.replace("Interactief => Stop", "Interactief => Stop"));
    const ja = definitieVan(BASIS.replace("Interactief => Stop", "Interactief => Ja"));
    const nee = definitieVan(BASIS.replace("Interactief => Stop", "Interactief => Nee"));
    expect(magBedienen(stop, "speler", "stop")).toBe(true);
    expect(magBedienen(stop, "speler", "reset")).toBe(false);
    expect(magBedienen(ja, "speler", "reset")).toBe(true);
    expect(magBedienen(nee, "speler", "stop")).toBe(false);
    expect(magBedienen(nee, "spelleider", "reset")).toBe(true);
  });

  test("een vergrendelde timer loopt door maar toont geen spelersknoppen", () => {
    const definitie = definitieVan(BASIS.replace("Interactief => Stop", "Interactief => Ja"));
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = bedienTimer(definitie, state, "vergrendel", 0);
    expect(state.vergrendeld).toBe(true);
    expect(magBedienen(definitie, "speler", "stop", state)).toBe(false);
    expect(restMs(definitie, state, 10_000)).toBe(1_190_000);
  });

  test("verborgen tijd blijft op de host zichtbaar", () => {
    const definitie = definitieVan(BASIS.replace("Verborgen => Nee", "Verborgen => Ja"));
    const state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    expect(timerProjectie(definitie, state, 5000).restMs).not.toBeNull();
    const speler = timerProjectie(definitie, state, 5000, { voorSpeler: true });
    expect(speler.restMs).toBeNull();
    expect(speler.verborgen).toBe(true);
  });

  test("een stand overleeft opslag en herlaad", () => {
    const definitie = definitieVan();
    const state = verlengTimer(definitie, basisState(definitie), 15_000);
    expect(isTimerState(JSON.parse(JSON.stringify(state)))).toBe(true);
    expect(isTimerState({ versie: 1, status: "loopt" })).toBe(false);
  });

  test("een herlaad hervat dezelfde rest", () => {
    const definitie = definitieVan();
    let state = bedienTimer(definitie, basisState(definitie, 0), "start", 0);
    state = JSON.parse(JSON.stringify(state)) as TimerState;
    expect(restMs(definitie, state, 120_000)).toBe(1_080_000);
    expect(verstrekenMs(state, 120_000)).toBe(120_000);
  });
});
