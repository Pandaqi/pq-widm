import { describe, expect, test } from "bun:test";
import type { WidmSessieBestand } from "../src/core/formaten/sessie";
import {
  bouwTijdlijn,
  kiesAfterparty,
  tijdlijnTekst,
} from "../src/core/herinneringen";
import {
  maakPortofoonState,
  portofoonDefinitieVanWaarden,
  stuurPortofoonBericht,
  type PortofoonSessie,
} from "../src/core/portofoon";

function sessie(): WidmSessieBestand {
  return {
    formaat: "widm-sessie",
    versie: 1,
    id: "herinnering-sessie",
    naam: "De Avond",
    status: "afgerond",
    aangemaakt: "2026-12-07T19:00:00.000Z",
    bijgewerkt: "2026-12-07T22:00:00.000Z",
    appVersie: "0.1.0",
    pakket: { naam: "Avond", tekst: "# Pakket\nNaam => Avond\n", thema: "basis" },
    spelers: [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }],
    mol: "Noor",
    thema: "basis",
    pot: 250,
    resultaten: [
      {
        versie: 1,
        sessieId: "herinnering-sessie",
        speler: "Tiamo",
        tool: "Test",
        score: 3,
        pot: 100,
        ingediend: "2026-12-07T20:00:00.000Z",
        antwoorden: [
          { nummer: "Vraag 1", antwoord: "A", correct: true, extra: {} },
          { nummer: "Vraag 2", antwoord: "B", correct: false, extra: {} },
        ],
        extra: {},
        extraSecties: [],
      },
    ],
    log: [
      { tijd: "2026-12-07T19:05:00.000Z", regel: "Sessie gestart." },
      { tijd: "2026-12-07T19:06:00.000Z", regel: "Portofoon \"Noord\" gestart." },
      { tijd: "2026-12-07T21:00:00.000Z", regel: "Test afgerond." },
    ],
    extra: {},
  };
}

function chat(): PortofoonSessie {
  const definitie = portofoonDefinitieVanWaarden(
    {},
    { toolId: "portofoon", toolNaam: "Portofoon", naam: "Noord" },
  );
  let state = maakPortofoonState(
    definitie,
    ["Tiamo", "Noor"],
    Date.parse("2026-12-07T19:10:00.000Z"),
  );
  state = stuurPortofoonBericht(
    definitie,
    state,
    "Tiamo",
    "Ik heb de sleutel!",
    Date.parse("2026-12-07T19:15:00.000Z"),
  ).state;
  return { versie: 1, toolId: "portofoon", state };
}

describe("herinneringentijdlijn", () => {
  test("chat, log en resultaat komen chronologisch samen", () => {
    const items = bouwTijdlijn(sessie(), { portofoons: [chat()] });
    expect(items.length).toBe(5);
    expect(items.map((item) => item.tijd)).toEqual(
      [...items.map((item) => item.tijd)].sort((a, b) => a - b),
    );
    expect(items[0]?.tekst).toBe("Sessie gestart.");
    expect(items.some((item) => item.tekst === "Ik heb de sleutel!")).toBe(true);
    expect(items.some((item) => item.titel === "Tiamo · Test")).toBe(true);
  });

  test("chatregels uit het logboek worden niet dubbel getoond", () => {
    const items = bouwTijdlijn(sessie(), { portofoons: [chat()] });
    expect(
      items.filter((item) => item.tekst.includes("Portofoon \"Noord\" gestart")),
    ).toHaveLength(0);
    expect(items.some((item) => item.titel === "Portofoon gestart")).toBe(true);
  });

  test("een resultaat vat score, pot en antwoorden samen", () => {
    const items = bouwTijdlijn(sessie());
    const resultaat = items.find((item) => item.soort === "resultaat");
    expect(resultaat?.tekst).toContain("Score: 3");
    expect(resultaat?.tekst).toContain("Pot: 100");
    expect(resultaat?.tekst).toContain("2 antwoorden");
  });

  test("de afterparty kiest highlights en bewaart begin en eind", () => {
    const items = bouwTijdlijn(sessie(), { portofoons: [chat()] });
    const selectie = kiesAfterparty(items, 3);
    expect(selectie.length).toBe(3);
    expect(selectie[0]).toBe(items.filter((item) => item.belangrijk)[0]!);
    const belangrijk = items.filter((item) => item.belangrijk);
    expect(selectie.at(-1)).toBe(belangrijk.at(-1)!);
  });

  test("de tekstexport bevat de titel en de berichten", () => {
    const tekst = tijdlijnTekst(
      bouwTijdlijn(sessie(), { portofoons: [chat()] }),
    );
    expect(tekst).toContain("Herinneringen");
    expect(tekst).toContain("Ik heb de sleutel!");
    expect(tekst).toContain("Tiamo · Test");
  });

  test("een lege sessie levert een lege tijdlijn", () => {
    expect(bouwTijdlijn(null)).toEqual([]);
    const leeg = sessie();
    leeg.log = [];
    leeg.resultaten = [];
    expect(bouwTijdlijn(leeg)).toEqual([]);
  });
});
