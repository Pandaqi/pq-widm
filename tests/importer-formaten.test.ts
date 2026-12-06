import { describe, expect, test } from "bun:test";
import { importeerBestand } from "../src/app/importer";
import {
  maakSessieBestand,
  parseResultaatBestand,
  schrijfWidmThema,
  serialiseerResultaatBestand,
  serialiseerSessieBestand,
  THEMA_DEFAULTS,
  type WidmResultaatBestand,
} from "../src/core/formaten";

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

describe("import van de uitwisselingsformaten", () => {
  test("een thema-zip wordt gelezen en samengevat", async () => {
    const bytes = schrijfWidmThema({
      naam: "Testthema",
      versie: 1,
      waarden: { ...THEMA_DEFAULTS },
      extra: {},
      bestanden: {},
    });
    	    const { meldingen, toonMelding, bevestig } = maakMeldingen();
	    const kopie = new Uint8Array(bytes.byteLength);
	    kopie.set(bytes);
	    const uitkomst = await importeerBestand({
	      file: new File([kopie.buffer], "test.widm-thema"),
	      toonMelding,
	      bevestig,
	    });

    expect(uitkomst?.record).toBeUndefined();
    expect(uitkomst?.soort).toBe("thema");
    expect(meldingen[0]).toContain("Testthema");
  });

  test("een sessiebestand wordt gelezen en samengevat", async () => {
    const sessie = maakSessieBestand({
      id: "sessie-1",
      naam: "De avond",
      pakketNaam: "Demo",
      pakketTekst: "# Pakket\nNaam => Demo\n",
      spelers: ["Tiamo", "Noor"],
    });
    const { meldingen, toonMelding, bevestig } = maakMeldingen();
    const uitkomst = await importeerBestand({
      file: new File([serialiseerSessieBestand(sessie)], "avond.widm-sessie"),
      toonMelding,
      bevestig,
    });

    expect(uitkomst?.soort).toBe("sessie");
    expect(meldingen[0]).toContain("De avond");
    expect(meldingen[0]).toContain("2 spelers");
  });

  test("een resultaat wordt als tekst en als JSON gelezen", async () => {
    const tekst = serialiseerResultaatBestand(resultaat);
    const eerste = maakMeldingen();
    await importeerBestand({
      file: new File([tekst], "resultaat.widm-resultaat"),
      toonMelding: eerste.toonMelding,
      bevestig: eerste.bevestig,
    });
    expect(eerste.meldingen[0]).toContain("Noor");

    const json = JSON.stringify({
      formaat: "widm-resultaat",
      versie: 1,
      sessie: "sessie-1",
      speler: "Noor",
      tool: "test",
      antwoorden: [],
    });
    const tweede = maakMeldingen();
    await importeerBestand({
      file: new File([json], "resultaat.widm-resultaat"),
      toonMelding: tweede.toonMelding,
      bevestig: tweede.bevestig,
    });
    expect(tweede.meldingen[0]).toContain("Noor");
  });

  test("een rolbestand wordt gelezen zonder alle rollen te tonen", async () => {
    const { meldingen, toonMelding, bevestig } = maakMeldingen();
    const uitkomst = await importeerBestand({
      file: new File(
        [
          "# Rol\nVersie => 1\nSessie => sessie-1\nSpeler => Noor\nRol => Mol\n",
        ],
        "noor.widm-rol",
      ),
      toonMelding,
      bevestig,
    });

    expect(uitkomst?.soort).toBe("rol");
    expect(meldingen[0]).toContain("Noor");
    expect(meldingen[0]).toContain("Mol");
  });

  test("een kapot rolbestand toont de eerste fout met regelnummer", async () => {
    const { meldingen, toonMelding, bevestig } = maakMeldingen();
    await importeerBestand({
      file: new File(["# Rol\nSpeler => Noor\n"], "kapot.widm-rol"),
      toonMelding,
      bevestig,
    });
    expect(meldingen[0]).toContain("regel");
    expect(meldingen[0]).toContain("Sessie");
  });
});
