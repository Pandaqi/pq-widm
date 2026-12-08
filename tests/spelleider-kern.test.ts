import { describe, expect, test } from "bun:test";
import { parseWidm } from "../src/core/widm";
import {
  PREFLIGHT_IDS,
  SPELLEIDER_CUES,
  activeerNoodstop,
  corrigeerPot,
  draaiPotRegelTerug,
  filterLog,
  formatteerBedrag,
  formatteerDuur,
  formatteerKlok,
  herstelNoodstop,
  logTekst,
  maakSpelleiderCuePlan,
  maakSpelleiderProjectie,
  maakSpelleiderState,
  opdrachtTijd,
  pasPotToe,
  planning,
  preflightSamenvatting,
  slaOpdrachtOver,
  spelleidersUitPakket,
  startAvond,
  startOpdracht,
  stopOpdracht,
  vindSpelleider,
  volgendeOpdracht,
  zetGeluidAan,
  zetNotitie,
  zetOverDeTop,
  zetPotDoel,
  zetPotStap,
  zetPreflight,
  zetProjectie,
  type SpelleiderDefinitie,
  type SpelleiderState,
} from "../src/core/spelleider";

const PAKKET = `# Pakket
Naam => Avond
Thema => widm

# Spelers
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## Opening
### Timer
Naam => opening
Duur => 5m

## Het gemeentehuis
Pot => 500
Intro => Zoek de kluis.
### Timer
Naam => huis
Duur => 20m
### Code
Naam => kluis

## De test
### Test
Naam => De test

### Spelleider
Naam => Regie
PotDoel => 3000
PotStap => 250
Geluid => Nee
Noodknop => Direct
Draaiboek => Opening | Het gemeentehuis | De test
`;

const T0 = new Date(2026, 11, 8, 18, 30, 0, 0).getTime();

function pakket() {
  return parseWidm(PAKKET).pakket;
}

function definitie(): SpelleiderDefinitie {
  const lijst = spelleidersUitPakket(pakket());
  expect(lijst.length).toBe(1);
  return lijst[0]!;
}

function state(pot = 200): SpelleiderState {
  return maakSpelleiderState(definitie(), {
    sessieId: "sessie-1",
    pot,
    nu: T0,
  });
}

describe("spelleiderdefinitie", () => {
  test("leest het Spelleider-blok en de opdrachten in de gekozen volgorde", () => {
    const def = definitie();
    expect(def.toolId).toBe("spelleider");
    expect(def.naam).toBe("Regie");
    expect(def.potDoel).toBe(3000);
    expect(def.potStap).toBe(250);
    expect(def.geluid).toBe(false);
    expect(def.noodknop).toBe("direct");
    expect(def.problemen).toEqual([]);
    expect(def.draaiboek.map((item) => item.id)).toEqual([
      "opening",
      "het-gemeentehuis",
      "de-test",
    ]);
    expect(def.draaiboek[0]!.naam).toBe("Opening");
    expect(def.draaiboek[1]!.intro).toBe("Zoek de kluis.");
    expect(def.draaiboek[1]!.pot).toBe(500);
  });

  test("de duur komt uit de timer van de opdracht", () => {
    const def = definitie();
    expect(def.draaiboek[0]!.duurMs).toBe(5 * 60_000);
    expect(def.draaiboek[1]!.duurMs).toBe(20 * 60_000);
    expect(def.draaiboek[2]!.duurMs).toBeNull();
  });

  test("de tools van een opdracht staan in het draaiboek", () => {
    const def = definitie();
    expect(def.draaiboek[1]!.tools.map((tool) => tool.type)).toEqual([
      "timer",
      "code",
    ]);
  });

  test("zonder Draaiboek-lijst blijven alle opdrachten in pakketvolgorde", () => {
    const tekst = PAKKET.replace(
      "Draaiboek => Opening | Het gemeentehuis | De test\n",
      "",
    );
    const def = spelleidersUitPakket(parseWidm(tekst).pakket)[0]!;
    expect(def.draaiboek.map((item) => item.naam)).toEqual([
      "Opening",
      "Het gemeentehuis",
      "De test",
    ]);
  });

  test("een onbekende naam in Draaiboek levert een probleem op", () => {
    const tekst = PAKKET.replace(
      "Draaiboek => Opening | Het gemeentehuis | De test",
      "Draaiboek => Opening | De verdwenen kluis",
    );
    const def = spelleidersUitPakket(parseWidm(tekst).pakket)[0]!;
    expect(def.problemen.length).toBe(1);
    expect(def.problemen[0]).toContain("De verdwenen kluis");
    expect(def.draaiboek.map((item) => item.id)).toEqual(["opening"]);
  });

  test("zonder Spelleider-blok is er geen definitie", () => {
    const tekst = PAKKET.replace(/### Spelleider[\s\S]*$/, "");
    expect(spelleidersUitPakket(parseWidm(tekst).pakket)).toEqual([]);
    expect(vindSpelleider(parseWidm(tekst).pakket, "spelleider")).toBeUndefined();
  });

  test("de standaardwaarden volgen de specificatie", () => {
    const tekst = PAKKET.replace(
      /### Spelleider[\s\S]*$/,
      "### Spelleider\nNaam => Regie\n",
    );
    const def = spelleidersUitPakket(parseWidm(tekst).pakket)[0]!;
    expect(def.potDoel).toBe(5000);
    expect(def.potStap).toBe(100);
    expect(def.geluid).toBe(true);
    expect(def.noodknop).toBe("bevestigen");
  });
});

describe("pot", () => {
  test("de pot start op de stand van de sessie met een beginsaldo", () => {
    const s = state(200);
    expect(s.pot).toBe(200);
    expect(s.potRegels.length).toBe(1);
    expect(s.potRegels[0]!.soort).toBe("start");
    expect(s.potRegels[0]!.stand).toBe(200);
  });

  test("toevoegen en aftrekken houdt de stand en de historie bij", () => {
    const eerste = pasPotToe(state(200), 100, "Opdracht", T0 + 1000);
    expect(eerste.uitslag).toBe("ok");
    expect(eerste.state.pot).toBe(300);
    expect(eerste.state.potRegels.at(-1)!.stand).toBe(300);
    expect(eerste.state.potRegels.at(-1)!.reden).toBe("Opdracht");

    const tweede = pasPotToe(eerste.state, -50, "Correctie", T0 + 2000);
    expect(tweede.state.pot).toBe(250);
  });

  test("de pot gaat nooit onder nul", () => {
    const uitkomst = pasPotToe(state(50), -500, "Te veel", T0);
    expect(uitkomst.uitslag).toBe("ok");
    expect(uitkomst.state.pot).toBe(0);
    expect(uitkomst.state.potRegels.at(-1)!.bedrag).toBe(-50);
  });

  test("boven het doel vraagt om toestemming", () => {
    const teVeel = pasPotToe(state(200), 2900, "Alles", T0);
    expect(teVeel.uitslag).toBe("bovenDoel");
    expect(teVeel.state.pot).toBe(200);

    const open = zetOverDeTop(state(200), true);
    const mag = pasPotToe(open, 2900, "Alles", T0);
    expect(mag.uitslag).toBe("ok");
    expect(mag.state.pot).toBe(3100);
  });

  test("een correctie zonder reden verandert niets", () => {
    const uitkomst = corrigeerPot(state(200), 100, "   ", T0);
    expect(uitkomst.uitslag).toBe("leeg");
    expect(uitkomst.state.pot).toBe(200);
    const goed = corrigeerPot(state(200), -100, "Briefje verkeerd geteld", T0);
    expect(goed.uitslag).toBe("ok");
    expect(goed.state.pot).toBe(100);
  });

  test("een mutatie is terug te draaien en dat staat in de historie", () => {
    const na = pasPotToe(state(200), 100, "Opdracht", T0);
    const regel = na.state.potRegels.at(-1)!;
    const terug = draaiPotRegelTerug(na.state, regel.id, T0 + 1);
    expect(terug.uitslag).toBe("ok");
    expect(terug.state.pot).toBe(200);
    expect(terug.state.potRegels.at(-1)!.soort).toBe("terug");
    expect(terug.state.potRegels.find((item) => item.id === regel.id)!.ongedaan).toBe(
      true,
    );

    const nogEens = draaiPotRegelTerug(terug.state, regel.id, T0 + 2);
    expect(nogEens.uitslag).toBe("alOngedaan");
    expect(nogEens.state.pot).toBe(200);
  });

  test("stap en doel zijn aan te passen", () => {
    const s = zetPotStap(zetPotDoel(state(200), 7500), 50);
    expect(s.potDoel).toBe(7500);
    expect(s.potStap).toBe(50);
    const fout = zetPotStap(s, 1234);
    expect(fout.potStap).toBe(100);
  });
});

describe("draaiboek", () => {
  test("starten en stoppen legt de werkelijke tijd vast", () => {
    const start = startOpdracht(state(), "opening", T0);
    expect(start.uitslag).toBe("ok");
    expect(start.state.actief).toBe("opening");
    expect(start.state.draaiboek.opening!.status).toBe("bezig");
    expect(start.state.draaiboek.opening!.gestartOp).toBe(T0);

    const stop = stopOpdracht(start.state, "opening", T0 + 60_000);
    expect(stop.state.actief).toBeNull();
    expect(stop.state.draaiboek.opening!.status).toBe("klaar");
    expect(stop.state.draaiboek.opening!.gestoptOp).toBe(T0 + 60_000);
  });

  test("een tweede opdracht starten sluit de eerste af", () => {
    const eerste = startOpdracht(state(), "opening", T0);
    const tweede = startOpdracht(eerste.state, "het-gemeentehuis", T0 + 10_000);
    expect(tweede.state.actief).toBe("het-gemeentehuis");
    expect(tweede.state.draaiboek.opening!.status).toBe("klaar");
    expect(tweede.state.draaiboek.opening!.gestoptOp).toBe(T0 + 10_000);
  });

  test("volgende maakt de huidige klaar en opent de volgende", () => {
    const eerste = startOpdracht(state(), "opening", T0);
    const volgende = volgendeOpdracht(eerste.state, T0 + 10_000);
    expect(volgende.uitslag).toBe("ok");
    expect(volgende.volgende).toBe("het-gemeentehuis");
    expect(volgende.state.draaiboek.opening!.status).toBe("klaar");
    expect(volgende.state.actief).toBe("het-gemeentehuis");
  });

  test("volgende slaat overgeslagen opdrachten over", () => {
    const eerste = startOpdracht(state(), "opening", T0);
    const over = slaOpdrachtOver(eerste.state, "het-gemeentehuis", "Regen", T0);
    const volgende = volgendeOpdracht(over.state, T0 + 1000);
    expect(volgende.volgende).toBe("de-test");
    expect(volgende.state.draaiboek["het-gemeentehuis"]!.status).toBe(
      "overgeslagen",
    );
  });

  test("overslaan vraagt om een reden en bewaart hem", () => {
    const leeg = slaOpdrachtOver(state(), "de-test", "  ", T0);
    expect(leeg.uitslag).toBe("leeg");
    expect(leeg.state.draaiboek["de-test"]!.status).toBe("teDoen");

    const goed = slaOpdrachtOver(state(), "de-test", "Geen tijd", T0);
    expect(goed.uitslag).toBe("ok");
    expect(goed.state.draaiboek["de-test"]!.status).toBe("overgeslagen");
    expect(goed.state.draaiboek["de-test"]!.reden).toBe("Geen tijd");
  });

  test("een notitie hoort bij de opdracht", () => {
    const s = zetNotitie(state(), "opening", "Deur dicht doen.");
    expect(s.draaiboek.opening!.notitie).toBe("Deur dicht doen.");
  });

  test("een opdracht die te lang duurt kleurt oranje", () => {
    const def = definitie();
    const s = startOpdracht(state(), "opening", T0).state;
    const opTijd = opdrachtTijd(def.draaiboek[0]!, s.draaiboek.opening!, T0 + 60_000);
    expect(opTijd.overschreden).toBe(false);
    expect(opTijd.verstrekenMs).toBe(60_000);
    const teLaat = opdrachtTijd(
      def.draaiboek[0]!,
      s.draaiboek.opening!,
      T0 + 6 * 60_000,
    );
    expect(teLaat.overschreden).toBe(true);
  });

  test("de planning telt de duur van de opdrachten op vanaf de start", () => {
    const def = definitie();
    const s = startAvond(state(), T0);
    const rijen = planning(def, s);
    expect(rijen.map((rij) => rij.id)).toEqual([
      "opening",
      "het-gemeentehuis",
      "de-test",
    ]);
    expect(formatteerKlok(rijen[0]!.start!)).toBe("18:30");
    expect(formatteerKlok(rijen[1]!.start!)).toBe("18:35");
    expect(formatteerKlok(rijen[2]!.start!)).toBe("18:55");
    expect(rijen[2]!.duurMs).toBeNull();
  });
});

describe("preflight en noodknop", () => {
  test("de checklist heeft tien punten en onthoudt wat is afgevinkt", () => {
    expect(PREFLIGHT_IDS.length).toBe(10);
    const s = zetPreflight(state(), PREFLIGHT_IDS[0]!, true);
    expect(preflightSamenvatting(s)).toEqual({ klaar: 1, totaal: 10 });
    const weer = zetPreflight(s, PREFLIGHT_IDS[0]!, false);
    expect(preflightSamenvatting(weer)).toEqual({ klaar: 0, totaal: 10 });
  });

  test("start avond zet de begintijd een keer", () => {
    const s = startAvond(state(), T0);
    expect(s.avondGestartOp).toBe(T0);
    const later = startAvond(s, T0 + 60_000);
    expect(later.avondGestartOp).toBe(T0);
  });

  test("de noodknop bewaart de vorige stand en mute het geluid", () => {
    const s = zetProjectie(state(), "pot");
    const actie = activeerNoodstop(
      s,
      { zwart: false, pauze: false, geluidAan: true, timerLoopt: true, projectie: "pot" },
      T0,
    );
    expect(actie.uitslag).toBe("ok");
    expect(actie.state.noodstop!.actief).toBe(true);
    expect(actie.state.geluidAan).toBe(false);
    expect(maakSpelleiderProjectie(definitie(), actie.state)!.soort).toBe("pauze");

    const nogEens = activeerNoodstop(
      actie.state,
      { zwart: false, pauze: false, geluidAan: true, timerLoopt: true, projectie: "pot" },
      T0,
    );
    expect(nogEens.uitslag).toBe("alActief");
  });

  test("herstel brengt geluid en projectie terug", () => {
    const s = zetProjectie(state(), "pot");
    const actie = activeerNoodstop(
      s,
      { zwart: false, pauze: false, geluidAan: true, timerLoopt: true, projectie: "pot" },
      T0,
    );
    const herstel = herstelNoodstop(actie.state, T0 + 1000);
    expect(herstel.uitslag).toBe("ok");
    expect(herstel.state.noodstop!.actief).toBe(false);
    expect(herstel.state.geluidAan).toBe(true);
    expect(herstel.state.projectie).toBe("pot");
    expect(maakSpelleiderProjectie(definitie(), herstel.state)!.soort).toBe("pot");

    const zonder = herstelNoodstop(state(), T0);
    expect(zonder.uitslag).toBe("nietActief");
  });

  test("geluid aan en uit is een eigen schakelaar", () => {
    expect(zetGeluidAan(state(), false).geluidAan).toBe(false);
    expect(zetGeluidAan(state(), true).geluidAan).toBe(true);
  });
});

describe("projectie", () => {
  test("zonder projectie is er niets te zien", () => {
    expect(maakSpelleiderProjectie(definitie(), state())).toBeNull();
  });

  test("de pot op het scherm bevat bedrag en doel", () => {
    const s = pasPotToe(zetProjectie(state(), "pot"), 100, "Opdracht", T0).state;
    const projectie = maakSpelleiderProjectie(definitie(), s)!;
    expect(projectie.soort).toBe("pot");
    expect(projectie.pot!.bedrag).toBe(300);
    expect(projectie.pot!.doel).toBe(3000);
  });

  test("de stand op het scherm bevat nooit de mol", () => {
    const s = zetProjectie(state(), "stand");
    const projectie = maakSpelleiderProjectie(definitie(), s, {
      naam: "De test",
      regels: [
        { speler: "Noor", rang: 1, score: 3, fout: 0, tijd: 62_000 },
        { speler: "Bram", rang: 2, score: 1, fout: 2, tijd: 71_000 },
      ],
      afvallers: ["Bram"],
    })!;
    expect(projectie.soort).toBe("stand");
    expect(projectie.stand!.naam).toBe("De test");
    expect(projectie.stand!.regels.length).toBe(2);
    expect(projectie.stand!.afvallers).toEqual(["Bram"]);
    const json = JSON.stringify(projectie);
    expect(json).not.toContain('"mol"');
    expect(json).not.toContain("Noor is de mol");
  });

  test("de projectie telt de revisie mee", () => {
    const s = zetProjectie(state(), "pot");
    expect(maakSpelleiderProjectie(definitie(), s)!.revisie).toBe(s.revisie);
  });
});

describe("logboek", () => {
  test("gebeurtenissen komen met soort en tijd in het log", () => {
    const s = startOpdracht(state(), "opening", T0).state;
    const metPot = pasPotToe(s, 100, "Opdracht", T0 + 1000).state;
    expect(metPot.log.length).toBeGreaterThanOrEqual(2);
    expect(filterLog(metPot, "opdracht").length).toBe(1);
    expect(filterLog(metPot, "pot").length).toBe(1);
    expect(filterLog(metPot, null).length).toBe(metPot.log.length);
  });

  test("de export is tekst met tijd en regel", () => {
    const s = pasPotToe(startOpdracht(state(), "opening", T0).state, 100, "Opdracht", T0)
      .state;
    const tekst = logTekst(s);
    expect(tekst).toContain("18:30");
    expect(tekst).toContain("Opening");
    expect(tekst).toContain("Opdracht");
    expect(tekst).not.toContain("mol");
  });
});

describe("geluidsbord en tekst", () => {
  test("er zijn zeven cues en elk plan maakt geluid", () => {
    expect(SPELLEIDER_CUES).toEqual([
      "spanning",
      "goed",
      "fout",
      "alarm",
      "gong",
      "applaus",
      "tik",
    ]);
    for (const cue of SPELLEIDER_CUES) {
      const plan = maakSpelleiderCuePlan(cue);
      expect(plan.cue).toBe(cue);
      expect(plan.tonen.length + (plan.ruis ? 1 : 0)).toBeGreaterThan(0);
    }
    expect(maakSpelleiderCuePlan("tik").duur).toBeLessThan(1);
  });

  test("bedragen en duren zijn leesbaar", () => {
    expect(formatteerBedrag(0)).toBe("€ 0");
    expect(formatteerBedrag(1250)).toBe("€ 1.250");
    expect(formatteerBedrag(5000)).toBe("€ 5.000");
    expect(formatteerDuur(5 * 60_000)).toBe("5 min");
    expect(formatteerDuur(90 * 60_000)).toBe("1 u 30 min");
    expect(formatteerDuur(0)).toBe("0 min");
  });
});
