import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  VOORBEELD_WIDM,
  parseWidm,
  serialiseerWidm,
} from "../src/core/widm";

const golden = new URL("./golden/demo.widm", import.meta.url);

describe("golden file", () => {
  test("het bestand is gelijk aan het referentievoorbeeld", () => {
    expect(readFileSync(golden, "utf8")).toBe(VOORBEELD_WIDM);
  });

  test("de golden file parseert zonder meldingen", () => {
    const resultaat = parseWidm(readFileSync(golden, "utf8"));
    expect(resultaat.diagnoses).toEqual([]);
  });
});

describe("round-trip", () => {
  test("onbekende sleutels en waarden met een pijl blijven behouden", () => {
    const tekst = `# Pakket
Naam => X
Onbekend => >
  >rare waarde
  tweede regel
`;
    const een = parseWidm(tekst);
    const twee = parseWidm(serialiseerWidm(een.pakket));
    expect(twee.pakket).toEqual(een.pakket);
  });

  test("een lijst die met een pijl begint blijft heel", () => {
    const tekst = `# Pakket
Naam => X
# Opdrachten
## A
### Test
Troeven => ">joker | >vrijstelling"
`;
    const een = parseWidm(tekst);
    expect(een.diagnoses).toEqual([]);
    expect(een.pakket.opdrachten[0]?.tools[0]?.waarden.troeven).toEqual([
      ">joker",
      ">vrijstelling",
    ]);

    const twee = parseWidm(serialiseerWidm(een.pakket));
    expect(twee.pakket).toEqual(een.pakket);
  });

  test("een onbekende tool bewaart zijn records en sleutels", () => {
    const tekst = `# Pakket
Naam => X
# Opdrachten
## A
### Eigen
#### Record 1
Tekst => hallo
`;
    const een = parseWidm(tekst);
    expect(een.diagnoses.filter((item) => item.ernst === "fout")).toEqual([]);
    expect(een.diagnoses.map((item) => item.code)).toContain(
      "ONBEKENDE_TOOL",
    );

    const record = een.pakket.opdrachten[0]?.tools[0]?.records[0];
    expect(record?.naam).toBe("Record 1");
    expect(record?.extra.Tekst).toBe("hallo");

    const twee = parseWidm(serialiseerWidm(een.pakket));
    expect(twee.pakket).toEqual(een.pakket);
  });

  test("canonieke export schrijft sleutels zonder spaties", () => {
    const tekst = serialiseerWidm(parseWidm(VOORBEELD_WIDM).pakket);
    expect(tekst).toContain("AantalSpelers => 4");
    expect(tekst).toContain("TijdZichtbaar => 4s");
    expect(tekst).not.toContain("Aantal spelers =>");
  });

  test("een tekstblok met een pijl of hekje blijft heel", () => {
    const tekst = `# Pakket
Naam => X
Beschrijving => >
  #1f5c40 is groen.
  Een => pijl.
`;
    const een = parseWidm(tekst);
    const twee = parseWidm(serialiseerWidm(een.pakket));
    expect(twee.pakket).toEqual(een.pakket);
  });
});

describe("robuustheid", () => {
  test("willekeurige rommel crasht nooit", () => {
    let zaad = 123456789;
    const random = () => {
      zaad = (zaad * 1664525 + 1013904223) >>> 0;
      return zaad / 0x1_0000_0000;
    };
    const fragmenten = [
      "#",
      "##",
      "###",
      "####",
      "#####",
      " ",
      "Pakket",
      "Spelers",
      "Mol",
      "Opdrachten",
      "Timer",
      "Test",
      "Code",
      "=>",
      ">",
      "|",
      "\\",
      "//",
      ":",
      '"',
      "'",
      "é",
      "🎭",
      "0",
      "9",
      "m",
      "s",
      "\n",
      "\t",
      "-",
      "_",
    ];

    for (let document = 0; document < 500; document += 1) {
      let tekst = "";
      for (let stuk = 0; stuk < 20; stuk += 1) {
        tekst += fragmenten[Math.floor(random() * fragmenten.length)] ?? "";
      }
      try {
        parseWidm(tekst);
      } catch (fout) {
        throw new Error(
          `Fuzz-document ${document} crashte: ${fout instanceof Error ? fout.message : String(fout)}`,
        );
      }
    }
  });

  test("een niet-string of leeg bestand geeft een nette fout", () => {
    expect(() => parseWidm(null as unknown as string)).not.toThrow();
    expect(parseWidm(null as unknown as string).diagnoses[0]?.code).toBe(
      "LEEG",
    );
    expect(parseWidm("   \n\n").diagnoses[0]?.code).toBe("LEEG");
  });

  test("precies 2.000 regels met een eindnewline is geldig", () => {
    const regels = ["# Pakket", "Naam => X"];
    while (regels.length < 2_000) regels.push("// vulling");
    const resultaat = parseWidm(`${regels.join("\n")}\n`);
    expect(resultaat.samenvatting.fouten).toBe(0);
  });

  test("een 201e opdracht laat de tool niet aan de vorige hangen", () => {
    const regels = ["# Pakket", "Naam => X", "# Opdrachten"];
    for (let index = 0; index < 200; index += 1) {
      regels.push(`## Opdracht ${index}`);
    }
    regels.push("## Te veel", "### Timer", "Duur => 5m");
    const resultaat = parseWidm(regels.join("\n"));

    expect(resultaat.diagnoses.some((item) => item.code === "LIMIET")).toBe(
      true,
    );
    const laatste = resultaat.pakket.opdrachten.at(-1);
    expect(laatste?.naam).toBe("Opdracht 199");
    expect(laatste?.tools).toEqual([]);
  });

  test("meer dan 2 MB wordt in één keer geweigerd", () => {
    const resultaat = parseWidm("a".repeat(2_000_001));
    expect(resultaat.diagnoses).toHaveLength(1);
    expect(resultaat.diagnoses[0]?.code).toBe("LIMIET");
  });

  test("een bestand van 2.000 regels parseert binnen 100 ms", () => {
    const regels = ["# Pakket", "Naam => Groot", "# Spelers"];
    for (let index = 0; index < 400; index += 1) {
      regels.push(`## Speler ${index}`, "Kleur => groen");
    }
    regels.push("# Opdrachten", "## Alles", "### Test");
    for (let index = 0; index < 300; index += 1) {
      regels.push(`#### Vraag ${index}?`, "Correct => A");
    }
    while (regels.length < 2_000) regels.push("// vulling");
    const tekst = regels.join("\n");

    // Eerste parse warmt de JIT op. Daarna meten we vijf keer en nemen we de
    // snelste run: zo meet de test de parser en niet de scheduler van de host.
    parseWidm(tekst);
    let resultaat = parseWidm(tekst);
    let duur = Number.POSITIVE_INFINITY;
    for (let meting = 0; meting < 5; meting += 1) {
      const begin = performance.now();
      resultaat = parseWidm(tekst);
      duur = Math.min(duur, performance.now() - begin);
    }

    expect(resultaat.samenvatting.fouten).toBe(0);
    expect(resultaat.samenvatting.records).toBe(300);
    expect(duur).toBeLessThan(100);
  });
});
