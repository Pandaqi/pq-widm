import { describe, expect, test } from "bun:test";
import { spelleiderToolplan } from "../src/app/spelleider-sessie";
import type {
  SpelleiderDefinitie,
  SpelleiderTool,
} from "../src/core/spelleider";

function tool(id: string, type: string): SpelleiderTool {
  return { id, type, naam: id };
}

function proefdefinitie(): SpelleiderDefinitie {
  return {
    toolId: "spelleider-1",
    toolNaam: "Spelleider",
    naam: "Regie",
    thema: null,
    potDoel: 5000,
    potStap: 100,
    geluid: true,
    noodknop: "bevestigen",
    problemen: [],
    draaiboek: [
      {
        id: "opening",
        naam: "Opening",
        intro: "",
        duurMs: null,
        pot: null,
        tools: [tool("timer-1", "timer")],
      },
      {
        id: "de-kluis",
        naam: "De kluis",
        intro: "",
        duurMs: null,
        pot: null,
        tools: [tool("code-1", "code"), tool("timer-2", "timer")],
      },
      {
        id: "leeg",
        naam: "Leeg",
        intro: "",
        duurMs: null,
        pot: null,
        tools: [],
      },
      {
        id: "de-test",
        naam: "De test",
        intro: "",
        duurMs: null,
        pot: null,
        tools: [tool("test-1", "test")],
      },
    ],
  };
}

describe("toolplan van het draaiboek", () => {
  test("Start opent de eerste tool van de opdracht", () => {
    const plan = spelleiderToolplan(
      proefdefinitie(),
      null,
      { soort: "startopdracht", id: "de-kluis" },
      "de-kluis",
    );
    expect(plan.stoppen).toEqual([]);
    expect(plan.starten).toBe("code-1");
  });

  test("Start op een andere opdracht sluit eerst de oude tools", () => {
    const plan = spelleiderToolplan(
      proefdefinitie(),
      "opening",
      { soort: "startopdracht", id: "de-test" },
      "de-test",
    );
    expect(plan.stoppen).toEqual(["timer-1"]);
    expect(plan.starten).toBe("test-1");
  });

  test("Start op dezelfde opdracht start niets dubbel en sluit niets", () => {
    const plan = spelleiderToolplan(
      proefdefinitie(),
      "de-test",
      { soort: "startopdracht", id: "de-test" },
      "de-test",
    );
    expect(plan.stoppen).toEqual([]);
    expect(plan.starten).toBe("test-1");
  });

  test("Stop sluit alle tools van die opdracht", () => {
    const plan = spelleiderToolplan(
      proefdefinitie(),
      "de-kluis",
      { soort: "stopopdracht", id: "de-kluis" },
      null,
    );
    expect(plan.stoppen).toEqual(["code-1", "timer-2"]);
    expect(plan.starten).toBeNull();
  });

  test("Volgende sluit de oude tools en opent de eerste tool van de volgende", () => {
    const plan = spelleiderToolplan(
      proefdefinitie(),
      "opening",
      { soort: "volgende" },
      "de-kluis",
    );
    expect(plan.stoppen).toEqual(["timer-1"]);
    expect(plan.starten).toBe("code-1");
  });

  test("Volgende zonder volgende opdracht sluit alleen", () => {
    const plan = spelleiderToolplan(
      proefdefinitie(),
      "de-test",
      { soort: "volgende" },
      null,
    );
    expect(plan.stoppen).toEqual(["test-1"]);
    expect(plan.starten).toBeNull();
  });

  test("Overslaan van de actieve opdracht sluit zijn tools", () => {
    const plan = spelleiderToolplan(
      proefdefinitie(),
      "opening",
      { soort: "overslaan", id: "opening", reden: "Tijd" },
      null,
    );
    expect(plan.stoppen).toEqual(["timer-1"]);
    expect(plan.starten).toBeNull();
  });

  test("Overslaan van een andere opdracht raakt de lopende tool niet", () => {
    const plan = spelleiderToolplan(
      proefdefinitie(),
      "opening",
      { soort: "overslaan", id: "de-kluis", reden: "Tijd" },
      null,
    );
    expect(plan.stoppen).toEqual([]);
    expect(plan.starten).toBeNull();
  });

  test("De spelleider stoppen sluit de actieve tools", () => {
    const plan = spelleiderToolplan(
      proefdefinitie(),
      "de-kluis",
      { soort: "stop" },
      null,
    );
    expect(plan.stoppen).toEqual(["code-1", "timer-2"]);
    expect(plan.starten).toBeNull();
  });

  test("Een opdracht zonder tools start niets", () => {
    const plan = spelleiderToolplan(
      proefdefinitie(),
      null,
      { soort: "startopdracht", id: "leeg" },
      "leeg",
    );
    expect(plan.stoppen).toEqual([]);
    expect(plan.starten).toBeNull();
  });

  test("Een potactie verandert geen tool", () => {
    const plan = spelleiderToolplan(
      proefdefinitie(),
      "opening",
      { soort: "pot", bedrag: 100 },
      null,
    );
    expect(plan.stoppen).toEqual([]);
    expect(plan.starten).toBeNull();
  });

  test("Zonder definitie doet het plan niets", () => {
    const plan = spelleiderToolplan(
      undefined,
      "opening",
      { soort: "startopdracht", id: "de-kluis" },
      "de-kluis",
    );
    expect(plan.stoppen).toEqual([]);
    expect(plan.starten).toBeNull();
  });
});
