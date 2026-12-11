import { describe, expect, test } from "bun:test";
import { bouwThemaKeuzes } from "../src/app/thema-keuzes";

const STANDAARD = [
  { id: "basis", naam: "Basis" },
  { id: "widm", naam: "WIDM" },
];

describe("bouwThemaKeuzes", () => {
  test("zet de standaardthema's vooraan", () => {
    expect(bouwThemaKeuzes(STANDAARD)).toEqual([
      { id: "basis", naam: "Basis", soort: "standaard" },
      { id: "widm", naam: "WIDM", soort: "standaard" },
    ]);
  });

  test("voegt eigen thema's toe na de standaardthema's", () => {
    expect(
      bouwThemaKeuzes(STANDAARD, [
        { id: "eigen-avond", naam: "Avondrood" },
      ]),
    ).toEqual([
      { id: "basis", naam: "Basis", soort: "standaard" },
      { id: "widm", naam: "WIDM", soort: "standaard" },
      { id: "eigen-avond", naam: "Avondrood", soort: "eigen" },
    ]);
  });

  test("houdt één keuze per id en laat de standaardversie winnen", () => {
    const keuzes = bouwThemaKeuzes(STANDAARD, [
      { id: "widm", naam: "Dubbel" },
    ]);
    expect(keuzes.filter((keuze) => keuze.id === "widm")).toEqual([
      { id: "widm", naam: "WIDM", soort: "standaard" },
    ]);
  });

  test("zet een actief eigen thema erbij als de opslag het mist", () => {
    const keuzes = bouwThemaKeuzes(STANDAARD, [], {
      id: "eigen-nacht",
      naam: "Nacht",
    });
    expect(keuzes.at(-1)).toEqual({
      id: "eigen-nacht",
      naam: "Nacht",
      soort: "eigen",
    });
  });

  test("slaat lege ids over en valt terug op de id als naam leeg is", () => {
    const keuzes = bouwThemaKeuzes(
      [
        { id: " ", naam: "Leeg" },
        { id: "basis", naam: "  " },
      ],
      [{ id: "eigen-x", naam: "" }],
    );
    expect(keuzes).toEqual([
      { id: "basis", naam: "basis", soort: "standaard" },
      { id: "eigen-x", naam: "eigen-x", soort: "eigen" },
    ]);
  });
});
