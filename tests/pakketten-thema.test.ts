import { describe, expect, test } from "bun:test";
import { leesWidmThema } from "../src/core/formaten/thema";
import { pakketThema, themaUitPakket } from "../src/core/pakketten/thema";
import { schrijfZip } from "../src/core/zip-schrijven";

const encoder = new TextEncoder();

const THEMA = `# Thema
Naam => Burgemeester
Versie => 1
achtergrond => #f7f4ed
accent => #14532d
`;

function zip(bestanden: Record<string, string>): Uint8Array {
  return schrijfZip(
    Object.entries(bestanden).map(([naam, tekst]) => ({
      naam,
      data: encoder.encode(tekst),
    })),
  );
}

describe("thema in een pakket", () => {
  test("maakt van thema/-bestanden een leesbaar thema", async () => {
    const pakket = zip({
      "pakket.widm": "# Pakket\nNaam => Test\n",
      "thema/thema.txt": THEMA,
      "thema/LICENTIE.txt": "CC BY-SA 4.0",
      "beelden/kaart.svg": "<svg/>",
    });

    const resultaat = await pakketThema(pakket);
    expect(resultaat).toBeDefined();
    expect(resultaat?.thema.naam).toBe("Burgemeester");
    expect(resultaat?.thema.waarden.accent).toBe("#14532d");
    expect(resultaat?.diagnoses.filter((item) => item.ernst === "fout")).toEqual(
      [],
    );

    const opnieuw = await leesWidmThema(
      zip({
        "thema.txt": THEMA,
        "LICENTIE.txt": "CC BY-SA 4.0",
      }),
    );
    expect(opnieuw.thema.naam).toBe(resultaat?.thema.naam ?? "");
  });

  test("zonder themaMap is er geen voorstel", async () => {
    expect(
      await pakketThema(zip({ "pakket.widm": "# Pakket\nNaam => Test\n" })),
    ).toBeUndefined();
  });

  test("een kapot thema wordt niet als voorstel gebruikt", async () => {
    const resultaat = await pakketThema(
      zip({
        "pakket.widm": "# Pakket\nNaam => Test\n",
        "thema/thema.txt": "geen thema",
      }),
    );
    expect(resultaat).toBeDefined();
    expect(resultaat?.diagnoses.some((item) => item.ernst === "fout")).toBe(
      true,
    );
  });

  test("themaUitPakket werkt op losse bestanden", async () => {
    const resultaat = await themaUitPakket({
      "thema.txt": encoder.encode(THEMA),
      "LICENTIE.txt": encoder.encode("CC BY-SA 4.0"),
      "fonts/Leesbaar.woff2": new Uint8Array(8),
    });
    expect(resultaat?.thema.naam).toBe("Burgemeester");
    expect(Object.keys(resultaat?.thema.bestanden ?? {})).toContain(
      "fonts/Leesbaar.woff2",
    );
  });
});
