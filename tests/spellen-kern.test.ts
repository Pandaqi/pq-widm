import { describe, expect, test } from "bun:test";
import {
  betaalVanKas,
  brengJuryStemUit,
  draaiTerug,
  gebruikPasvraag,
  gebruikVrijstelling,
  kenJokerToe,
  kenPasvraagToe,
  kenVerdubbelaarToe,
  neemJokerAf,
  neemPasvraagAf,
  neemVerdubbelaarAf,
  kenVrijstellingToe,
  kiesDilemma,
  kiesKoffer,
  kanFinale,
  leesSpellenState,
  losJokerUit,
  maakBom,
  maakDilemma,
  maakJury,
  maakKoffers,
  maakSpellenState,
  maakVeiling,
  migreerKasNaarPot,
  noteerVerdachte,
  openKoffer,
  pasGeldToe,
  plaatsBod,
  plaatsInzet,
  keerInzetUit,
  controleerSpellen,
  ruilJoker,
  ruilKoffers,
  sluitVeiling,
  startBom,
  steelKoffer,
  telGeld,
  tikBom,
  veiligBijExecutie,
  verdubbelScore,
  vervalVrijstellingen,
  verplaatsGeld,
  zetJokerIn,
  zetVerdubbelaarIn,
  juryUitslag,
  type SpellenDefinitie,
} from "../src/core/spellen";

function definitie(
  wijziging: Partial<SpellenDefinitie> = {},
): SpellenDefinitie {
  return {
    toolId: "spellen",
    naam: "Spellen",
    munteenheid: "euro",
    kas: "groep",
    potDoel: 5000,
    jokers: true,
    vrijstellingen: ["groen", "zwart", "groep"],
    pasvragen: true,
    verdubbelaars: true,
    inzet: 0,
    veiling: true,
    koffers: true,
    bommen: true,
    dilemmas: true,
    penningmeester: "Noor",
    jury: "afgevallen",
    finale: true,
    spelers: ["Noor", "Bram", "Jada"],
    teams: ["rood", "blauw"],
    afgevallen: ["Jada"],
    testPunten: 1,
    records: {
      jokers: [
        { naam: "Joker", aantal: 1, waarde: "1 punt", verhandelbaar: true },
      ],
      vrijstellingen: [
        { naam: "Groen", soort: "groen", verloopt: true },
        { naam: "Zwart", soort: "zwart", verloopt: true },
      ],
      koffers: [
        { naam: "Koffer 1", bedrag: 500, open: false },
        { naam: "Koffer 2", bedrag: 1000, open: false },
      ],
      veilingen: [
        {
          naam: "Kavel 1",
          kavel: "Joker",
          startbod: 100,
          stap: 50,
          gesloten: false,
        },
      ],
      bommen: [
        { naam: "Bom 1", tijd: 60_000, geld: 250, zichtbaar: false },
      ],
      dilemmas: [
        {
          naam: "De twee deuren",
          optieA: "Deur links",
          optieB: "Deur rechts",
          gevolgA: "De groep verliest 100 euro.",
          gevolgB: "De groep wint 100 euro.",
        },
      ],
      schulden: [{ naam: "Bram", speler: "Bram", bedrag: 100 }],
    },
    ...wijziging,
  };
}

function basis(wijziging: Partial<SpellenDefinitie> = {}) {
  return maakSpellenState(definitie(wijziging), { kas: 1000, nu: 1000 });
}

describe("de spellenstand", () => {
  test("begint met spelers, kas, koffers, een veiling en een schuld", () => {
    const state = basis();
    expect(state.pot).toBe(0);
    expect(state.kas).toBe(1000);
    expect(Object.keys(state.bezit)).toEqual(["Noor", "Bram", "Jada"]);
    expect(state.bezit.Bram!.geld).toBe(-100);
    expect(state.bezit.Bram!.schuld).toBe(100);
    expect(state.koffers).toHaveLength(2);
    expect(state.veilingen).toHaveLength(1);
    expect(state.bommen).toHaveLength(1);
    expect(state.dilemmas).toHaveLength(1);
    expect(state.transacties).toHaveLength(0);
  });

  test("maakt oud kasgeld zichtbaar in de pot", () => {
    const state = basis();
    const migratie = migreerKasNaarPot(state);
    expect(migratie.pot).toBe(1000);
    expect(migratie.kas).toBe(0);
    expect(state.kas).toBe(1000);
  });

  test("voegt geld toe aan de pot en houdt een transactie en log bij", () => {
    const uitkomst = pasGeldToe(basis(), "pot", 250, "Opdracht 1", "Noor", 2000);
    expect(uitkomst.ok).toBe(true);
    expect(uitkomst.state.pot).toBe(250);
    expect(uitkomst.state.transacties).toHaveLength(1);
    expect(uitkomst.state.transacties[0]!.bedrag).toBe(250);
    expect(uitkomst.state.log.at(-1)?.tekst).toContain("Opdracht 1");
  });

  test("weigert een kas onder nul zonder de stand te wijzigen", () => {
    const voor = basis();
    const uitkomst = betaalVanKas(
      voor,
      1200,
      "speler:Noor",
      "Te veel",
      "Noor",
      2000,
    );
    expect(uitkomst.ok).toBe(false);
    expect(uitkomst.state).toBe(voor);
    expect(uitkomst.bericht).toContain("kas");
  });

  test("wisselt geld tussen kas en speler", () => {
    const uitkomst = verplaatsGeld(
      basis(),
      "kas",
      "speler:Noor",
      300,
      "Voorschot",
      "Noor",
      2000,
    );
    expect(uitkomst.ok).toBe(true);
    expect(uitkomst.state.kas).toBe(700);
    expect(uitkomst.state.bezit.Noor!.geld).toBe(300);
  });

  test("telt pot, kas, teamkassen en schulden", () => {
    const state = basis();
    const telling = telGeld(state);
    expect(telling.pot).toBe(0);
    expect(telling.kas).toBe(1000);
    expect(telling.schulden).toBe(100);
    expect(telling.spelers.Noor!.geld).toBe(0);
  });
});

describe("jokers", () => {
  test("geeft een joker en zet hem in op een beantwoorde vraag", () => {
    const metJoker = kenJokerToe(basis(), "Noor", 1, "Verdiend", "Noor", 2000);
    expect(metJoker.state.bezit.Noor!.jokers).toBe(1);
    const ingezet = zetJokerIn(
      metJoker.state,
      "Noor",
      "vraag-1",
      "Antwoord",
      3000,
    );
    expect(ingezet.ok).toBe(true);
    expect(ingezet.state.bezit.Noor!.jokers).toBe(0);
    expect(ingezet.state.inzetten.at(-1)?.soort).toBe("joker");
  });

  test("neemt een joker af en weigert een stand onder nul", () => {
    const metJoker = kenJokerToe(basis(), "Noor", 2, "Verdiend", "Noor", 2000);
    const af = neemJokerAf(metJoker.state, "Noor", 1, "Noor", 3000);
    expect(af.ok).toBe(true);
    expect(af.state.bezit.Noor!.jokers).toBe(1);
    const teVeel = neemJokerAf(af.state, "Noor", 3, "Noor", 4000);
    expect(teVeel.ok).toBe(false);
    expect(teVeel.state.bezit.Noor!.jokers).toBe(1);
  });

  test("houdt een joker bij een leeg antwoord", () => {
    const metJoker = kenJokerToe(basis(), "Noor", 1, "Verdiend", "Noor", 2000);
    const uitkomst = zetJokerIn(metJoker.state, "Noor", "vraag-1", "   ", 3000);
    expect(uitkomst.ok).toBe(false);
    expect(uitkomst.state.bezit.Noor!.jokers).toBe(1);
    expect(uitkomst.bericht).toContain("behouden");
  });

  test("weigert inzetten zonder joker", () => {
    const uitkomst = zetJokerIn(basis(), "Noor", "vraag-1", "Antwoord", 3000);
    expect(uitkomst.ok).toBe(false);
  });

  test("ruilt een joker tegen geld en weigert een lege beurs", () => {
    const metJoker = kenJokerToe(basis(), "Noor", 1, "Verdiend", "Noor", 2000);
    const arm = ruilJoker(metJoker.state, "Noor", "Bram", 1, 100, "Noor", 3000);
    expect(arm.ok).toBe(false);
    expect(arm.state.bezit.Noor!.jokers).toBe(1);

    const rijk = pasGeldToe(
      metJoker.state,
      "speler:Bram",
      200,
      "Startgeld",
      "Noor",
      2500,
    );
    const ruil = ruilJoker(rijk.state, "Noor", "Bram", 1, 100, "Noor", 3000);
    expect(ruil.ok).toBe(true);
    expect(ruil.state.bezit.Noor!.jokers).toBe(0);
    expect(ruil.state.bezit.Bram!.jokers).toBe(1);
    expect(ruil.state.bezit.Noor!.geld).toBe(100);
  });

  test("betaalt een joker uit aan de pot", () => {
    const metJoker = kenJokerToe(basis(), "Noor", 1, "Verdiend", "Noor", 2000);
    const uitkomst = losJokerUit(metJoker.state, "Noor", 250, "Noor", 3000);
    expect(uitkomst.ok).toBe(true);
    expect(uitkomst.state.bezit.Noor!.jokers).toBe(0);
    expect(uitkomst.state.pot).toBe(250);
  });
});

describe("vrijstellingen", () => {
  test("een groene vrijstelling maakt de eigenaar veilig", () => {
    const met = kenVrijstellingToe(basis(), "Noor", "groen", "Noor", 2000);
    const gebruikt = gebruikVrijstelling(
      met.state,
      "Noor",
      "groen",
      undefined,
      "Noor",
      3000,
    );
    expect(gebruikt.ok).toBe(true);
    expect(veiligBijExecutie(gebruikt.state)).toContain("Noor");
  });

  test("een zwarte vrijstelling vraagt om een doelwit", () => {
    const met = kenVrijstellingToe(basis(), "Noor", "zwart", "Noor", 2000);
    const zonder = gebruikVrijstelling(
      met.state,
      "Noor",
      "zwart",
      undefined,
      "Noor",
      3000,
    );
    expect(zonder.ok).toBe(false);
    const metDoel = gebruikVrijstelling(
      met.state,
      "Noor",
      "zwart",
      "Bram",
      "Noor",
      3000,
    );
    expect(metDoel.ok).toBe(true);
    expect(metDoel.state.vrijstellingenIngezet.at(-1)?.doelwit).toBe("Bram");
  });

  test("een groepsvrijstelling maakt een team veilig", () => {
    const met = kenVrijstellingToe(basis(), "Noor", "groep", "Noor", 2000);
    const gebruikt = gebruikVrijstelling(
      met.state,
      "Noor",
      "groep",
      "rood",
      "Noor",
      3000,
    );
    expect(gebruikt.ok).toBe(true);
    expect(gebruikt.state.vrijstellingenIngezet.at(-1)?.doelwit).toBe("rood");
    expect(veiligBijExecutie(gebruikt.state)).toContain("Noor");
    expect(veiligBijExecutie(gebruikt.state)).not.toContain("rood");
  });

  test("onbenutte vrijstellingen verlopen aan het eind", () => {
    const met = kenVrijstellingToe(basis(), "Noor", "groen", "Noor", 2000);
    const verlopen = vervalVrijstellingen(met.state, "Noor", 3000);
    expect(verlopen.state.bezit.Noor!.vrijstellingen.groen).toBe(0);
  });
});

describe("pasvragen en verdubbelaars", () => {
  test("neemt een pasvraag af en weigert een stand onder nul", () => {
    const met = kenPasvraagToe(basis(), "Noor", 2, "Noor", 2000);
    const af = neemPasvraagAf(met.state, "Noor", 1, "Noor", 3000);
    expect(af.ok).toBe(true);
    expect(af.state.bezit.Noor!.pasvragen).toBe(1);
    const teVeel = neemPasvraagAf(af.state, "Noor", 2, "Noor", 4000);
    expect(teVeel.ok).toBe(false);
    expect(teVeel.state.bezit.Noor!.pasvragen).toBe(1);
  });

  test("neemt een verdubbelaar af en weigert een stand onder nul", () => {
    const met = kenVerdubbelaarToe(basis(), "Noor", 2, "Noor", 2000);
    const af = neemVerdubbelaarAf(met.state, "Noor", 1, "Noor", 3000);
    expect(af.ok).toBe(true);
    expect(af.state.bezit.Noor!.verdubbelaars).toBe(1);
    const teVeel = neemVerdubbelaarAf(af.state, "Noor", 2, "Noor", 4000);
    expect(teVeel.ok).toBe(false);
    expect(teVeel.state.bezit.Noor!.verdubbelaars).toBe(1);
  });

  test("een pasvraag wordt gebruikt en onthouden", () => {
    const met = kenPasvraagToe(basis(), "Noor", 1, "Noor", 2000);
    const gebruikt = gebruikPasvraag(met.state, "Noor", "vraag-2", "Noor", 3000);
    expect(gebruikt.ok).toBe(true);
    expect(gebruikt.state.bezit.Noor!.pasvragen).toBe(0);
    expect(gebruikt.state.pasvragenGebruikt).toContain("vraag-2");
  });

  test("een verdubbelaar verdubbelt alleen een goed antwoord", () => {
    const met = kenVerdubbelaarToe(basis(), "Noor", 1, "Noor", 2000);
    const ingezet = zetVerdubbelaarIn(
      met.state,
      "Noor",
      "vraag-3",
      "Noor",
      3000,
    );
    expect(ingezet.ok).toBe(true);
    expect(verdubbelScore(ingezet.state, "Noor", "vraag-3", 1, true)).toBe(2);
    expect(verdubbelScore(ingezet.state, "Noor", "vraag-3", 1, false)).toBe(1);
  });

  test("een verdubbelaar zonder inzet doet niets", () => {
    expect(verdubbelScore(basis(), "Noor", "vraag-1", 1, true)).toBe(1);
  });
});

describe("inzet", () => {
  test("zet geld in en keert het dubbel uit bij winst", () => {
    const metGeld = pasGeldToe(
      basis(),
      "speler:Noor",
      100,
      "Startgeld",
      "Noor",
      2000,
    );
    const inzet = plaatsInzet(
      metGeld.state,
      "Noor",
      50,
      "vraag-1",
      "Noor",
      3000,
    );
    expect(inzet.ok).toBe(true);
    expect(inzet.state.bezit.Noor!.geld).toBe(50);
    expect(inzet.state.pot).toBe(50);
    const winst = keerInzetUit(inzet.state, "Noor", "vraag-1", true, "Noor", 4000);
    expect(winst.ok).toBe(true);
    expect(winst.state.bezit.Noor!.geld).toBe(150);
    expect(winst.state.pot).toBe(0);
  });
});

describe("veiling", () => {
  test("weigert een bod onder het startbod of boven de kas", () => {
    const state = basis();
    const veiling = state.veilingen[0]!;
    expect(plaatsBod(state, veiling.id, "Noor", 50, 2000).ok).toBe(false);
    expect(plaatsBod(state, veiling.id, "Noor", 1500, 2000).ok).toBe(false);
  });

  test("een bod mag uit de pot komen als de kas leeg is", () => {
    const state = maakSpellenState(definitie(), { kas: 0, pot: 500, nu: 1000 });
    const veiling = state.veilingen[0]!;
    const bod = plaatsBod(state, veiling.id, "Noor", 150, 2000);
    expect(bod.ok).toBe(true);
    const gesloten = sluitVeiling(bod.state, veiling.id, "Noor", 3000);
    expect(gesloten.ok).toBe(true);
    expect(gesloten.state.pot).toBe(500);
  });

  test("de hoogste bieder krijgt het kavel en de pot het geld", () => {
    const state = basis();
    const veiling = state.veilingen[0]!;
    const eerste = plaatsBod(state, veiling.id, "Noor", 100, 2000);
    expect(eerste.ok).toBe(true);
    const tweede = plaatsBod(eerste.state, veiling.id, "Bram", 150, 3000);
    expect(tweede.ok).toBe(true);
    const gesloten = sluitVeiling(tweede.state, veiling.id, "Noor", 4000);
    expect(gesloten.ok).toBe(true);
    expect(gesloten.state.pot).toBe(150);
    expect(gesloten.state.bezit.Bram!.jokers).toBe(1);
    expect(gesloten.state.veilingen[0]!.status).toBe("gesloten");
  });

  test("een veiling zonder bieders gaat terug naar de bank", () => {
    const state = basis();
    const gesloten = sluitVeiling(state, state.veilingen[0]!.id, "Noor", 2000);
    expect(gesloten.ok).toBe(true);
    expect(gesloten.state.pot).toBe(0);
    expect(gesloten.state.veilingen[0]!.status).toBe("geenBieders");
  });

  test("kan een nieuwe veiling aanmaken", () => {
    const state = maakVeiling(basis(), {
      naam: "Kavel 2",
      kavel: "Vrijstelling",
      startbod: 200,
      stap: 25,
      gesloten: true,
    });
    expect(state.veilingen).toHaveLength(2);
    expect(state.veilingen[1]!.gesloten).toBe(true);
  });
});

describe("koffers", () => {
  test("de eerste keuze wint en de tweede moet opnieuw kiezen", () => {
    const state = basis();
    const koffer = state.koffers[0]!;
    const eerste = kiesKoffer(state, "Noor", koffer.id, 2000);
    expect(eerste.ok).toBe(true);
    const tweede = kiesKoffer(eerste.state, "Bram", koffer.id, 3000);
    expect(tweede.ok).toBe(false);
    expect(tweede.state.koffers[0]!.gekozenDoor).toBe("Noor");
  });

  test("ruilen, openen en stelen werken", () => {
    const state = basis();
    const [een, twee] = state.koffers;
    const gekozen = kiesKoffer(
      kiesKoffer(state, "Noor", een!.id, 2000).state,
      "Bram",
      twee!.id,
      2500,
    );
    expect(gekozen.ok).toBe(true);
    const geruild = ruilKoffers(gekozen.state, "Noor", "Bram", 3000);
    expect(geruild.ok).toBe(true);
    expect(geruild.state.koffers[0]!.gekozenDoor).toBe("Bram");
    expect(geruild.state.koffers[1]!.gekozenDoor).toBe("Noor");

    const gestolen = steelKoffer(
      geruild.state,
      "Bram",
      "Noor",
      een!.id,
      4000,
    );
    expect(gestolen.ok).toBe(true);
    expect(gestolen.state.koffers[0]!.gekozenDoor).toBe("Noor");

    const geopend = openKoffer(gestolen.state, een!.id, "Noor", 5000);
    expect(geopend.ok).toBe(true);
    expect(geopend.state.koffers[0]!.open).toBe(true);
    expect(geopend.state.pot).toBe(500);
  });
});

describe("bommen en dilemma's", () => {
  test("een bom tikt alleen als hij loopt en kost geld bij ontploffen", () => {
    const state = basis();
    const bom = state.bommen[0]!;
    expect(tikBom(state, bom.id, 10_000, 2000).ok).toBe(false);
    const gestart = startBom(state, bom.id, "Noor", 2000);
    expect(gestart.ok).toBe(true);
    const getikt = tikBom(gestart.state, bom.id, 30_000, 3000);
    expect(getikt.state.bommen[0]!.resteert).toBe(30_000);
    const ontploft = tikBom(getikt.state, bom.id, 30_000, 4000);
    expect(ontploft.state.bommen[0]!.status).toBe("ontploft");
    expect(ontploft.state.kas).toBe(750);
    expect(ontploft.state.bommen[0]!.zichtbaar).toBe(false);
  });

  test("een dilemma legt de keuze en het gevolg vast", () => {
    const state = basis();
    const dilemma = state.dilemmas[0]!;
    const gekozen = kiesDilemma(state, dilemma.id, "Noor", "B", 2000);
    expect(gekozen.ok).toBe(true);
    expect(gekozen.state.dilemmas[0]!.keuze).toBe("B");
    expect(gekozen.state.dilemmas[0]!.gevolg).toContain("wint");
  });

  test("kan een nieuwe bom en een nieuw dilemma aanmaken", () => {
    const metBom = maakBom(basis(), {
      naam: "Bom 2",
      tijd: 5000,
      geld: 50,
      zichtbaar: true,
    });
    expect(metBom.bommen).toHaveLength(2);
    expect(metBom.bommen[1]!.zichtbaar).toBe(true);
    const metDilemma = maakDilemma(basis(), {
      naam: "Nieuwe keuze",
      optieA: "A",
      optieB: "B",
      gevolgA: "Gevolg A",
      gevolgB: "Gevolg B",
    });
    expect(metDilemma.dilemmas).toHaveLength(2);
  });
});

describe("jury en molboekje", () => {
  test("alleen afgevallen spelers stemmen en de stem blijft geheim", () => {
    const state = basis();
    const eerste = brengJuryStemUit(state, "Jada", "Noor", 2000);
    expect(eerste.ok).toBe(true);
    const log = eerste.state.log.at(-1)?.tekst ?? "";
    expect(log).toContain("Jada");
    expect(log).not.toContain("Noor");

    const dubbel = brengJuryStemUit(eerste.state, "Jada", "Bram", 3000);
    expect(dubbel.ok).toBe(false);
    const nietAfgevallen = brengJuryStemUit(
      eerste.state,
      "Bram",
      "Noor",
      4000,
    );
    expect(nietAfgevallen.ok).toBe(false);
  });

  test("de uitslag telt de stemmen en de finale kan starten", () => {
    const state = basis();
    const gestemd = brengJuryStemUit(state, "Jada", "Noor", 2000);
    const uitslag = juryUitslag(gestemd.state);
    expect(uitslag[0]!).toEqual({ naam: "Noor", stemmen: 1 });
    expect(kanFinale(gestemd.state)).toBe(true);
  });

  test("zonder afgevallen spelers is de jury uit en de finale open", () => {
    const zonder = basis({ jury: "nee", afgevallen: [] });
    expect(kanFinale(zonder)).toBe(true);
    const leeg = basis({ afgevallen: [] });
    expect(kanFinale(leeg)).toBe(false);
  });

  test("het molboekje weigert de eigen naam", () => {
    const state = basis();
    expect(noteerVerdachte(state, "Noor", "Noor", 1, 2000).ok).toBe(false);
    const genoteerd = noteerVerdachte(state, "Noor", "Bram", 1, 2000);
    expect(genoteerd.ok).toBe(true);
    expect(genoteerd.state.bezit.Noor!.molboekje.at(-1)?.verdachte).toBe("Bram");
  });

  test("een jury kan opnieuw worden ingesteld", () => {
    const state = maakJury(basis(), "tienMollen");
    expect(state.jury.modus).toBe("tienMollen");
    expect(state.jury.stemmen).toHaveLength(0);
  });
});

describe("undo, opslag en validatie", () => {
  test("draait de laatste mutatie terug", () => {
    const state = basis();
    const metJoker = kenJokerToe(state, "Noor", 1, "Verdiend", "Noor", 2000);
    expect(metJoker.state.bezit.Noor!.jokers).toBe(1);
    const terug = draaiTerug(metJoker.state, 3000);
    expect(terug.ok).toBe(true);
    expect(terug.state.bezit.Noor!.jokers).toBe(0);
    expect(terug.state.log.at(-1)?.tekst).toContain("Ongedaan");
  });

  test("leest een kapotte stand veilig in", () => {
    const state = leesSpellenState(basis(), {
      pot: "veel",
      kas: -5,
      bezit: { Noor: { jokers: -2, pasvragen: "x" } },
      koffers: "geen",
    });
    expect(state.pot).toBe(0);
    expect(state.kas).toBe(0);
    expect(state.bezit.Noor!.jokers).toBe(0);
    expect(state.koffers).toEqual([]);
  });

  test("vindt ongeldige combinaties", () => {
    const fouten = controleerSpellen(
      definitie({ verdubbelaars: true, testPunten: 0, afgevallen: [] }),
    );
    const tekst = fouten.join(" ");
    expect(tekst).toContain("Verdubbelaars");
    expect(tekst).toContain("jury");
  });
});
