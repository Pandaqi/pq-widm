import { describe, expect, test } from "bun:test";
import { importeerBestand } from "../src/app/importer";
import {
  IMPORT_ACCEPT,
  herkenBestand,
  raadBestandssoort,
} from "../src/core/bestandsnamen";
import {
  maakSessieBestand,
  serialiseerSessieBestand,
  type WidmResultaatBestand,
} from "../src/core/formaten";
import { resultaatNaarJson } from "../src/core/formaten/resultaat";
import { schrijfWidmpakket } from "../src/core/widmpakket-schrijven";

const encoder = new TextEncoder();

const WIDM_TEKST = `# Pakket
Naam => Tekstavond
Thema => basis

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Timer
Duur => 5m
`;

function bytes(tekst: string): Uint8Array {
  return encoder.encode(tekst);
}

function maakMeldingen() {
  const meldingen: string[] = [];
  return {
    meldingen,
    toonMelding: (tekst: string) => meldingen.push(tekst),
    bevestig: async () => false,
  };
}

const resultaat: WidmResultaatBestand = {
  versie: 1,
  sessieId: "sessie-1",
  speler: "Noor",
  tool: "test",
  antwoorden: [],
  extra: {},
  extraSecties: [],
};

describe("bestandssoort raden uit inhoud", () => {
  test("een expliciete extensie wint van de inhoud", () => {
    const zip = schrijfWidmpakket({ tekst: WIDM_TEKST });

    expect(herkenBestand("avond.widm")).toBe("tekst");
    expect(raadBestandssoort("avond.widm", zip)).toBe("tekst");
    expect(raadBestandssoort("avond.widm-pakket", bytes(WIDM_TEKST))).toBe(
      "pakket",
    );
  });

  test("herkent een WIDM-pakket als tekst, ook met .txt of zonder extensie", () => {
    expect(raadBestandssoort("avond.txt", bytes(WIDM_TEKST))).toBe("tekst");
    expect(raadBestandssoort("avond", bytes(WIDM_TEKST))).toBe("tekst");
    expect(raadBestandssoort("avond.json", bytes(WIDM_TEKST))).toBe("tekst");
  });

  test("herkent een zip aan de PK-magic of pakketstructuur", () => {
    const zip = schrijfWidmpakket({ tekst: WIDM_TEKST });

    expect(raadBestandssoort("avond.bin", zip)).toBe("pakket");
    expect(raadBestandssoort("avond", zip)).toBe("pakket");
    expect(
      raadBestandssoort(
        "map",
        bytes("PK\u0003\u0004pakket.widm# Pakket\nNaam => Test\n"),
      ),
    ).toBe("pakket");
  });

  test("herkent sessie, resultaat en rol uit JSON zonder onze extensie", () => {
    const sessie = maakSessieBestand({
      id: "sessie-1",
      naam: "De avond",
      pakketNaam: "Demo",
      pakketTekst: "# Pakket\nNaam => Demo\n",
      spelers: ["Tiamo", "Noor"],
    });

    expect(
      raadBestandssoort(
        "avond.data",
        bytes(serialiseerSessieBestand(sessie)),
      ),
    ).toBe("sessie");
    expect(
      raadBestandssoort("resultaat.data", bytes(resultaatNaarJson(resultaat))),
    ).toBe("resultaat");
    expect(
      raadBestandssoort(
        "noor.data",
        bytes(
          JSON.stringify({
            formaat: "widm-rol",
            versie: 1,
            sessie: "sessie-1",
            speler: "Noor",
            rol: "Mol",
          }),
        ),
      ),
    ).toBe("rol");
  });

  test("onbekende tekst en binaire onzin blijven onbekend", () => {
    expect(raadBestandssoort("notitie.txt", bytes("Hallo wereld"))).toBe(
      "onbekend",
    );
    expect(
      raadBestandssoort("ruis.bin", Uint8Array.from([0, 255, 1, 2, 3, 0])),
    ).toBe("onbekend");
  });

  test("de bestandskiezer toont elk bestand", () => {
    expect(IMPORT_ACCEPT).toBe("*/*");
  });
});

describe("import met een willekeurige extensie", () => {
  test("een .txt-bestand met WIDM-syntax wordt een pakket", async () => {
    const { meldingen, toonMelding, bevestig } = maakMeldingen();

    const uitkomst = await importeerBestand({
      file: new File([WIDM_TEKST], "tekstavond.txt", { type: "text/plain" }),
      toonMelding,
      bevestig,
    });

    expect(uitkomst?.soort).toBe("tekst");
    expect(uitkomst?.record?.naam).toBe("Tekstavond");
    expect(uitkomst?.record?.pakket.spelers.length).toBe(2);
    expect(meldingen[0]).toContain("Tekstavond");
  });

  test("een zip met een andere naam wordt als pakket gelezen", async () => {
    const zip = schrijfWidmpakket({ tekst: WIDM_TEKST });
    const { meldingen, toonMelding, bevestig } = maakMeldingen();

    const kopie = new Uint8Array(zip.byteLength);
    kopie.set(zip);
    const uitkomst = await importeerBestand({
      file: new File([kopie.buffer], "mijn-avond.bestand", {
        type: "application/octet-stream",
      }),
      toonMelding,
      bevestig,
    });

    expect(uitkomst?.soort).toBe("pakket");
    expect(uitkomst?.record?.naam).toBe("Tekstavond");
    expect(meldingen[0]).toContain("Tekstavond");
  });

  test("een sessie met een rare extensie wordt als sessie gelezen", async () => {
    const sessie = maakSessieBestand({
      id: "sessie-1",
      naam: "De avond",
      pakketNaam: "Demo",
      pakketTekst: "# Pakket\nNaam => Demo\n",
      spelers: ["Tiamo", "Noor"],
    });
    const { meldingen, toonMelding, bevestig } = maakMeldingen();

    const uitkomst = await importeerBestand({
      file: new File([serialiseerSessieBestand(sessie)], "avond.gegevens"),
      toonMelding,
      bevestig,
    });

    expect(uitkomst?.soort).toBe("sessie");
    expect(meldingen[0]).toContain("De avond");
  });

  test("binaire onzin geeft een nette fout", async () => {
    const { toonMelding, bevestig } = maakMeldingen();

    await expect(
      importeerBestand({
        file: new File([Uint8Array.from([0, 255, 0, 1, 2])], "ruis.bin"),
        toonMelding,
        bevestig,
      }),
    ).rejects.toThrow(/geen leesbaar tekstbestand|binaire/i);
  });
});
