import { describe, expect, test } from "bun:test";
import {
  RESULTAAT_JSON_SCHEMA,
  maakSessieBestand,
  naarResultaatJson,
  parseResultaatBestand,
  resultaatNaarJson,
  resultaatVanJson,
  serialiseerResultaatBestand,
  voegResultaatToe,
  type WidmResultaatBestand,
} from "../src/core/formaten";

function maakResultaat(): WidmResultaatBestand {
  return {
    versie: 1,
    sessieId: "sessie-1",
    pakketNaam: "De Verdwenen Burgemeester",
    speler: "Noor",
    tool: "test",
    onderdeel: "De test van aflevering 1",
    ingediend: "2026-12-06T20:15:00.000Z",
    tijd: 252_000,
    score: 8,
    pot: 0,
    antwoorden: [
      {
        nummer: "Vraag 1",
        vraag: "Wie verliet als eerste de kamer?",
        antwoord: "Noor",
        correct: true,
        punten: 1,
        extra: {},
      },
      {
        nummer: "Vraag 2",
        vraag: "Hoeveel jaar staat de kluis open?",
        antwoord: "1932",
        correct: false,
        punten: 0,
        troef: "Joker",
        extra: {},
      },
    ],
    extra: {},
    extraSecties: [],
  };
}

function maakSessie() {
  return maakSessieBestand({
    id: "sessie-1",
    naam: "De avond",
    pakketNaam: "De Verdwenen Burgemeester",
    pakketTekst: "# Pakket\nNaam => De Verdwenen Burgemeester\n",
    spelers: ["Tiamo", "Noor"],
    mol: "Noor",
    thema: "widm",
    nu: "2026-12-06T19:00:00.000Z",
  });
}

describe("resultaatbestand", () => {
  test("schrijft en leest de tekstvorm waarden-gelijk", () => {
    const origineel = maakResultaat();
    const tekst = serialiseerResultaatBestand(origineel);
    const { resultaat, diagnoses } = parseResultaatBestand(tekst);

    expect(diagnoses.filter((item) => item.ernst === "fout")).toEqual([]);
    expect(resultaat).toEqual(origineel);
    expect(tekst).toContain("Tijd => 4m12s");
    expect(tekst).toContain("Correct => Ja");
    expect(tekst).toContain("Correct => Nee");
  });

  test("meldt ontbrekende verplichte velden en een toekomstige versie", () => {
    const ontbrekend = parseResultaatBestand("# Resultaat\nVersie => 1\n");
    expect(
      ontbrekend.diagnoses.filter((item) => item.ernst === "fout"),
    ).toHaveLength(3);

    const toekomst = parseResultaatBestand(
      "# Resultaat\nVersie => 2\nSessie => s\nSpeler => A\nTool => test\n",
    );
    expect(
      toekomst.diagnoses.some(
        (item) => item.code === "RESULTAAT_TOEKOMSTIGE_VERSIE",
      ),
    ).toBe(true);
  });

  test("bewaart onbekende sleutels en antwoordvelden", () => {
    const tekst = `# Resultaat
Versie => 1
Sessie => s
Speler => Noor
Tool => test
Onbekend => bewaard

# Antwoorden
## Vraag 1
Antwoord => Noor
EigenVeld => ook bewaard
`;
    const { resultaat } = parseResultaatBestand(tekst);
    expect(resultaat.extra["Onbekend"]).toBe("bewaard");
    expect(resultaat.antwoorden[0]?.extra["EigenVeld"]).toBe("ook bewaard");
    expect(serialiseerResultaatBestand(resultaat)).toContain(
      "Onbekend => bewaard",
    );
  });

  test("JSON is een export van dezelfde waarden", () => {
    const origineel = maakResultaat();
    const json = resultaatNaarJson(origineel);
    const { resultaat, diagnoses } = resultaatVanJson(json);

    expect(diagnoses.filter((item) => item.ernst === "fout")).toEqual([]);
    expect(resultaat).toEqual(origineel);
    expect(naarResultaatJson(resultaat)).toEqual(naarResultaatJson(origineel));
  });

  test("een onbekende JSON-versie waarschuwt maar blijft leesbaar", () => {
    const json = JSON.parse(resultaatNaarJson(maakResultaat())) as Record<
      string,
      unknown
    >;
    json.versie = 2;
    const { resultaat, diagnoses } = resultaatVanJson(JSON.stringify(json));

    expect(resultaat.speler).toBe("Noor");
    expect(
      diagnoses.some(
        (item) => item.code === "RESULTAAT_JSON_TOEKOMSTIGE_VERSIE",
      ),
    ).toBe(true);
  });

  test("het gepubliceerde JSON-schema noemt de verplichte velden", () => {
    expect(RESULTAAT_JSON_SCHEMA.required).toContain("formaat");
    expect(RESULTAAT_JSON_SCHEMA.required).toContain("versie");
    expect(RESULTAAT_JSON_SCHEMA.required).toContain("sessie");
    expect(RESULTAAT_JSON_SCHEMA.required).toContain("speler");
    expect(RESULTAAT_JSON_SCHEMA.required).toContain("tool");
    expect(RESULTAAT_JSON_SCHEMA.required).toContain("antwoorden");
  });
});

describe("resultaat samenvoegen", () => {
  test("voegt toe zonder de hostsessie of het pakket te wijzigen", () => {
    const sessie = maakSessie();
    const pakketTekst = sessie.pakket.tekst;
    const uitkomst = voegResultaatToe(sessie, maakResultaat());

    expect(uitkomst.ok).toBe(true);
    if (!uitkomst.ok) throw new Error(uitkomst.bericht);
    expect(uitkomst.sessie.resultaten).toHaveLength(1);
    expect(uitkomst.sessie.resultaten[0]?.speler).toBe("Noor");
    expect(uitkomst.sessie.pakket.tekst).toBe(pakketTekst);
    expect(sessie.resultaten).toHaveLength(0);
  });

  test("weigert een resultaat van een andere sessie of onbekende speler", () => {
    const sessie = maakSessie();
    const verkeerd = voegResultaatToe(sessie, {
      ...maakResultaat(),
      sessieId: "andere-sessie",
    });
    expect(verkeerd.ok).toBe(false);
    if (!verkeerd.ok) expect(verkeerd.code).toBe("VERKEERDE_SESSIE");

    const onbekend = voegResultaatToe(sessie, {
      ...maakResultaat(),
      speler: "Bram",
    });
    expect(onbekend.ok).toBe(false);
    if (!onbekend.ok) {
      expect(onbekend.code).toBe("SPELER_NIET_GEVONDEN");
      expect(onbekend.bericht).toContain("Bram");
    }
  });

  test("een dubbele inzending wordt nooit stil overschreven", () => {
    const sessie = maakSessie();
    const eerste = voegResultaatToe(sessie, maakResultaat());
    if (!eerste.ok) throw new Error(eerste.bericht);

    const dubbel = voegResultaatToe(eerste.sessie, maakResultaat());
    expect(dubbel.ok).toBe(false);
    if (!dubbel.ok) expect(dubbel.code).toBe("DUBBEL_RESULTAAT");

    const vervangen = voegResultaatToe(eerste.sessie, maakResultaat(), {
      vervang: true,
    });
    expect(vervangen.ok).toBe(true);
    if (vervangen.ok) {
      expect(vervangen.toegevoegd).toBe(false);
      expect(vervangen.sessie.resultaten).toHaveLength(1);
    }
  });
});
