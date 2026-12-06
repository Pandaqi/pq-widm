import { describe, expect, test } from "bun:test";
import { FORMAAT_TOOLS } from "../src/core/widm/schemas";
import {
  TOOL_VOORBEELDEN,
  leegPakket,
  maakOpdracht,
  maakRecord,
  maakReferentie,
  maakSpeler,
  maakTool,
  normaliseerVerschillen,
  parseWidm,
  schrijfReferentieMarkdown,
  serialiseerWidm,
  veldWaarde,
} from "../src/core/widm";

function bouwPakket() {
  const pakket = leegPakket();
  pakket.naam = "Vormtest";
  pakket.spelers = [maakSpeler("Tiamo"), maakSpeler("Noor")];
  pakket.mol = "Noor";
  const opdracht = maakOpdracht("Het gemeentehuis");
  const timer = maakTool("timer");
  if (!timer) throw new Error("De timer moet een schema hebben.");
  opdracht.tools.push(timer);
  pakket.opdrachten.push(opdracht);
  return pakket;
}

describe("vormmodel", () => {
  test("bouwt een pakket dat zonder fouten parseert", () => {
    const tekst = serialiseerWidm(bouwPakket());
    const resultaat = parseWidm(tekst);

    expect(resultaat.diagnoses.filter((item) => item.ernst === "fout")).toEqual(
      [],
    );
    expect(resultaat.pakket.naam).toBe("Vormtest");
    expect(resultaat.pakket.spelers.map((speler) => speler.naam)).toEqual([
      "Tiamo",
      "Noor",
    ]);
    expect(resultaat.pakket.opdrachten[0]?.tools[0]?.waarden.duur).toBe(300000);
  });

  test("maakt unieke tool-ids en records met standaardwaarden", () => {
    const eerste = maakTool("timer");
    expect(eerste?.id).toBe("timer");
    const tweede = maakTool("timer", new Set(["timer"]));
    expect(tweede?.id).toBe("timer-2");

    const test = maakTool("test");
    if (!test) throw new Error("De test moet een schema hebben.");
    const vraag = maakRecord(test, "vraag");
    expect(vraag?.soort).toBe("vraag");
    expect(vraag?.waarden.type).toBe("Meerkeuze");
    expect(maakRecord(test, "bestaat-niet")).toBeUndefined();
  });

  test("leest en weigert formulierwaarden", () => {
    expect(veldWaarde({ type: "duur", label: "Duur" }, "20m")).toEqual({
      ok: true,
      waarde: 1_200_000,
    });
    expect(veldWaarde({ type: "duur", label: "Duur" }, "twintig").ok).toBe(
      false,
    );
    expect(veldWaarde({ type: "getal", label: "Pot" }, "2,5")).toEqual({
      ok: true,
      waarde: 2.5,
    });
    expect(veldWaarde({ type: "lijst", label: "Antwoorden" }, "A | B")).toEqual({
      ok: true,
      waarde: ["A", "B"],
    });
    expect(veldWaarde({ type: "kleur", label: "Kleur" }, "paars")).toEqual({
      ok: true,
      waarde: "paars",
    });
    expect(veldWaarde({ type: "kleur", label: "Kleur" }, "kobalt").ok).toBe(
      false,
    );
  });

  test("meldt commentaar en een andere schrijfwijze", () => {
    const origineel = `// Proefpakket
# Pakket
Naam => Test

# Spelers
## A

# Opdrachten
## Opdracht
### Timer
Duur => 20
`;
    const canoniek = serialiseerWidm(parseWidm(origineel).pakket);
    const verschillen = normaliseerVerschillen(origineel, canoniek);
    const soorten = verschillen.map((verschil) => verschil.soort);

    expect(soorten).toContain("commentaar");
    expect(soorten).toContain("notatie");
    expect(
      verschillen.some((verschil) =>
        verschil.voorbeelden.some((regel) => regel.includes("20m")),
      ),
    ).toBe(true);
  });

  test("een canonieke tekst levert geen wijzigingen op", () => {
    const canoniek = serialiseerWidm(bouwPakket());
    expect(normaliseerVerschillen(canoniek, canoniek)).toEqual([]);
  });
});

describe("toolreferentie", () => {
  test("dekt elk veld van elk schema", () => {
    const markdown = schrijfReferentieMarkdown();
    const referentie = maakReferentie();

    for (const tool of referentie.tools) {
      expect(markdown).toContain(`### ${tool.naam}`);
      for (const veld of tool.velden) {
        expect(markdown).toContain(`\`${veld.sleutel}\``);
      }
      for (const record of tool.records) {
        for (const veld of record.velden) {
          expect(markdown).toContain(`\`${veld.sleutel}\``);
        }
      }
    }
  });

  test("elk voorbeeld parseert in een geldig pakket", () => {
    for (const tool of FORMAAT_TOOLS) {
      const voorbeeld = TOOL_VOORBEELDEN[tool.id];
      expect(voorbeeld).toBeTruthy();
      const tekst = `# Pakket
Naam => Test

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## Opdracht
${voorbeeld ?? ""}
`;
      const resultaat = parseWidm(tekst);
      expect(
        resultaat.diagnoses.filter((item) => item.ernst === "fout"),
      ).toEqual([]);
    }
  });
});
