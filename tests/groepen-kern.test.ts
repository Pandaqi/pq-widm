import { describe, expect, test } from "bun:test";
import {
  GROEP_KLEUREN,
  MAX_GROEPEN,
  groepenStand,
  groepVanSpeler,
  hernoemGroep,
  isGroepenState,
  kanaalVoorGroep,
  koploper,
  koppelKanaal,
  maakGroepenState,
  markeerPapier,
  normaliseerKanaal,
  schrijfGroepen,
  spelersVanGroep,
  telGroepOp,
  verwijderGroep,
  voegGroepToe,
  wijsSpelerToe,
  voegPapierSamen,
  zetGroepStand,
  type GroepenState,
} from "../src/core/groepen";

function basis(aantal = 2): GroepenState {
  return maakGroepenState(aantal, "4F7K2M");
}

describe("groepen en kanalen", () => {
  test("maakt per groep een eigen kanaal in de sessie", () => {
    const state = basis(3);
    expect(state.groepen).toHaveLength(3);
    expect(state.groepen.map((groep) => groep.naam)).toEqual([
      "Groep 1",
      "Groep 2",
      "Groep 3",
    ]);
    expect(state.groepen.map((groep) => groep.kanaal)).toEqual([
      "4f7k2m-groep-1",
      "4f7k2m-groep-2",
      "4f7k2m-groep-3",
    ]);
    expect(new Set(state.groepen.map((groep) => groep.kanaal)).size).toBe(3);
    for (const groep of state.groepen) {
      expect(state.standen[groep.id]).toBe(0);
      expect(groep.opPapier).toBe(false);
      expect(GROEP_KLEUREN as readonly string[]).toContain(groep.kleur);
    }
  });

  test("elke groep houdt zijn eigen stand", () => {
    const begin = basis(2);
    const [eerste, tweede] = begin.groepen;
    let state = zetGroepStand(begin, eerste!.id, 10);
    state = zetGroepStand(state, tweede!.id, 4);
    state = telGroepOp(state, eerste!.id, 5);
    expect(state.standen[eerste!.id]).toBe(15);
    expect(state.standen[tweede!.id]).toBe(4);
  });

  test("een onbekende groep wijzigt niets", () => {
    const state = basis(2);
    expect(zetGroepStand(state, "bestaat-niet", 99)).toBe(state);
    expect(telGroepOp(state, "bestaat-niet", 99)).toBe(state);
    expect(markeerPapier(state, "bestaat-niet", true)).toBe(state);
    expect(verwijderGroep(state, "bestaat-niet")).toBe(state);
    expect(koploper(state)?.naam).toBe("Groep 1");
  });

  test("voegt een groep toe met een eigen kanaal", () => {
    const begin = basis(2);
    const uitkomst = voegGroepToe(
      begin,
      { naam: "Team rood", kanaal: "Kanaal Noord!" },
      "4F7K2M",
    );
    expect(uitkomst.uitslag).toBe("ok");
    expect(uitkomst.groep?.id).toBe("groep-3");
    expect(uitkomst.groep?.naam).toBe("Team rood");
    expect(uitkomst.groep?.kanaal).toBe("kanaal-noord");
    expect(uitkomst.state.groepen).toHaveLength(3);
    expect(uitkomst.state.standen["groep-3"]).toBe(0);
  });

  test("een leeg kanaal krijgt de standaardnaam van de groep", () => {
    const begin = basis(2);
    const uitkomst = voegGroepToe(begin, { naam: "Team blauw" }, "4f7k2m");
    expect(uitkomst.groep?.kanaal).toBe("4f7k2m-groep-3");
  });

  test("een automatisch kanaal wijkt uit als het bezet is", () => {
    let begin = basis(2);
    begin = koppelKanaal(
      begin,
      begin.groepen[0]!.id,
      "4f7k2m-groep-3",
    ).state;
    const uitkomst = voegGroepToe(begin, { naam: "Team blauw" }, "4f7k2m");
    expect(uitkomst.uitslag).toBe("ok");
    expect(uitkomst.groep?.kanaal).toBe("4f7k2m-groep-3-2");
  });

  test("weigert een kanaal dat al van een andere groep is", () => {
    const begin = basis(2);
    const uitkomst = voegGroepToe(
      begin,
      { naam: "Dubbel", kanaal: begin.groepen[0]!.kanaal },
      "4f7k2m",
    );
    expect(uitkomst.uitslag).toBe("kanaalDubbel");
    expect(uitkomst.groep).toBeNull();
    expect(uitkomst.state.groepen).toHaveLength(2);
  });

  test("hernoemt zonder kanaal of stand te raken", () => {
    let state = basis(2);
    state = zetGroepStand(state, state.groepen[0]!.id, 8);
    const kanaal = state.groepen[0]!.kanaal;
    const uitkomst = hernoemGroep(state, state.groepen[0]!.id, "  De Vossen  ");
    expect(uitkomst.uitslag).toBe("ok");
    expect(uitkomst.groep?.naam).toBe("De Vossen");
    expect(uitkomst.groep?.kanaal).toBe(kanaal);
    expect(uitkomst.state.standen[uitkomst.groep!.id]).toBe(8);
  });

  test("een lege naam wordt geweigerd", () => {
    const state = basis(1);
    expect(hernoemGroep(state, state.groepen[0]!.id, "   ").uitslag).toBe(
      "leeg",
    );
  });

  test("koppelt een kanaal aan een bestaande groep", () => {
    const state = basis(2);
    const uitkomst = koppelKanaal(
      state,
      state.groepen[1]!.id,
      "Trol  Noord",
    );
    expect(uitkomst.uitslag).toBe("ok");
    expect(uitkomst.groep?.kanaal).toBe("trol-noord");
    expect(kanaalVoorGroep(uitkomst.state, "trol-noord")?.naam).toBe(
      "Groep 2",
    );
    expect(kanaalVoorGroep(uitkomst.state, "bestaat-niet")).toBeUndefined();
  });

  test("maakt een kanaal veilig en kort", () => {
    expect(normaliseerKanaal(" Kanaal Noord! ")).toBe("kanaal-noord");
    expect(normaliseerKanaal("A__B  C")).toBe("a-b-c");
    expect(normaliseerKanaal("--al---klaar--")).toBe("al-klaar");
    expect(normaliseerKanaal("één twee")).toBe("een-twee");
    expect(normaliseerKanaal("")).toBe("");
    expect(normaliseerKanaal("x".repeat(120)).length).toBeLessThanOrEqual(64);
  });

  test("voegt een papieren groep later samen zonder de rest te raken", () => {
    let state = basis(2);
    const [eerste, tweede] = state.groepen;
    state = zetGroepStand(state, eerste!.id, 3);
    state = zetGroepStand(state, tweede!.id, 6);
    state = markeerPapier(state, eerste!.id, true);
    expect(state.groepen[0]!.opPapier).toBe(true);
    state = voegPapierSamen(state, eerste!.id, 7);
    expect(state.standen[eerste!.id]).toBe(10);
    expect(state.standen[tweede!.id]).toBe(6);
    expect(state.groepen[0]!.opPapier).toBe(false);
  });

  test("rangschikt zonder de standen of de volgorde te wijzigen", () => {
    let state = basis(3);
    const [a, b, c] = state.groepen;
    state = zetGroepStand(state, a!.id, 2);
    state = zetGroepStand(state, b!.id, 9);
    state = zetGroepStand(state, c!.id, 5);
    const stand = groepenStand(state);
    expect(stand.map((regel) => regel.naam)).toEqual([
      "Groep 2",
      "Groep 3",
      "Groep 1",
    ]);
    expect(stand.map((regel) => regel.punten)).toEqual([9, 5, 2]);
    expect(state.groepen.map((groep) => groep.naam)).toEqual([
      "Groep 1",
      "Groep 2",
      "Groep 3",
    ]);
    expect(koploper(state)?.naam).toBe("Groep 2");
    expect(koploper(state)?.gedeeld).toBe(false);
  });

  test("een gedeelde eerste plek is zichtbaar", () => {
    let state = basis(2);
    const [a, b] = state.groepen;
    state = zetGroepStand(state, a!.id, 4);
    state = zetGroepStand(state, b!.id, 4);
    expect(koploper(state)?.gedeeld).toBe(true);
  });

  test("verwijdert een groep en zijn stand", () => {
    let state = basis(2);
    const doel = state.groepen[1]!;
    state = zetGroepStand(state, doel.id, 9);
    state = verwijderGroep(state, doel.id);
    expect(state.groepen).toHaveLength(1);
    expect(state.standen[doel.id]).toBeUndefined();
  });

  test("stopt bij het maximum aantal groepen", () => {
    const vol = maakGroepenState(MAX_GROEPEN, "kamer");
    expect(voegGroepToe(vol, { naam: "Te veel" }, "kamer").uitslag).toBe("vol");
  });

  test("leest alleen een geldige stand", () => {
    const state = basis(2);
    expect(isGroepenState(JSON.parse(JSON.stringify(state)))).toBe(true);
    expect(isGroepenState({ ...state, versie: 2 })).toBe(false);
    expect(
      isGroepenState({
        ...state,
        groepen: [{ ...state.groepen[0], kanaal: 4 }],
      }),
    ).toBe(false);
    expect(
      isGroepenState({ ...state, standen: { ...state.standen, x: "veel" } }),
    ).toBe(false);
  });

  test("schrijft een leesbare tekst voor het logboek", () => {
    let state = basis(2);
    state = zetGroepStand(state, state.groepen[0]!.id, 12);
    const tekst = schrijfGroepen(state);
    expect(tekst).toContain("Groep 1");
    expect(tekst).toContain("4f7k2m-groep-1");
    expect(tekst).toContain("12 punten");
  });
});

describe("spelers en groepen", () => {
  test("een speler krijgt een groep en de groep kent zijn spelers", () => {
    const uitkomst = wijsSpelerToe(basis(2), "Tiamo", "groep-1");
    expect(uitkomst.uitslag).toBe("ok");
    expect(uitkomst.groep?.id).toBe("groep-1");
    expect(groepVanSpeler(uitkomst.state, "Tiamo")?.naam).toBe("Groep 1");
    expect(spelersVanGroep(uitkomst.state, "groep-1")).toEqual(["Tiamo"]);
    expect(spelersVanGroep(uitkomst.state, "groep-2")).toEqual([]);
  });

  test("de naam van de speler is niet hoofdlettergevoelig", () => {
    const state = wijsSpelerToe(basis(2), "Tiamo", "groep-1").state;
    expect(groepVanSpeler(state, "tiamo")?.id).toBe("groep-1");
    expect(groepVanSpeler(state, "  TIAMO ")?.id).toBe("groep-1");
  });

  test("een speler zonder groep levert niets op", () => {
    const state = basis(2);
    expect(groepVanSpeler(state, "Tiamo")).toBeUndefined();
    expect(spelersVanGroep(state, "groep-1")).toEqual([]);
  });

  test("een lege naam of een onbekende groep wijzigt niets", () => {
    const state = basis(2);
    expect(wijsSpelerToe(state, "  ", "groep-1").uitslag).toBe("leeg");
    expect(wijsSpelerToe(state, "Tiamo", "bestaat-niet").uitslag).toBe(
      "onbekend",
    );
    expect(wijsSpelerToe(state, "Tiamo", "bestaat-niet").state).toBe(state);
  });

  test("verplaatsen laat de standen staan", () => {
    let state = basis(2);
    state = zetGroepStand(state, "groep-1", 7);
    state = wijsSpelerToe(state, "Tiamo", "groep-1").state;
    state = wijsSpelerToe(state, "Tiamo", "groep-2").state;
    expect(groepVanSpeler(state, "Tiamo")?.id).toBe("groep-2");
    expect(spelersVanGroep(state, "groep-1")).toEqual([]);
    expect(state.standen["groep-1"]).toBe(7);
  });

  test("een speler kan weer zonder groep verder", () => {
    let state = wijsSpelerToe(basis(2), "Tiamo", "groep-1").state;
    state = wijsSpelerToe(state, "Tiamo", null).state;
    expect(groepVanSpeler(state, "Tiamo")).toBeUndefined();
    expect(spelersVanGroep(state, "groep-1")).toEqual([]);
  });

  test("een verwijderde groep laat geen leden achter", () => {
    let state = wijsSpelerToe(basis(2), "Tiamo", "groep-1").state;
    state = verwijderGroep(state, "groep-1");
    expect(groepVanSpeler(state, "Tiamo")).toBeUndefined();
    expect(Object.values(state.leden ?? {})).not.toContain("groep-1");
  });

  test("de standaardstate heeft nog geen leden", () => {
    expect(basis(2).leden).toEqual({});
  });
});
