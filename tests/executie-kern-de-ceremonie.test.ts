import { describe, expect, test } from "bun:test";
import { parseWidm } from "../src/core/widm";
import {
  bepaalExecutiePlan,
  beginExecutie,
  eigenUitslag,
  executieDefinitieVanTool,
  executiesUitPakket,
  executieProjectie,
  isExecutieProjectie,
  isExecutieState,
  kleurLabel,
  laatTerugkomen,
  ongedaan,
  onthulKandidaat,
  onthulMol,
  onthullingenVan,
  rijenVanUitslag,
  schakelPauze,
  slaOver,
  stemJury,
  tikExecutie,
  volgendeStap,
  vrijstellingMogelijk,
  type ExecutieRij,
} from "../src/core/executie";
import { berekenUitslag, testenUitPakket } from "../src/core/test";

const SPELERS = [
  "Tiamo",
  "Noor",
  "Bram",
  "Jada",
  "Sam",
  "Floor",
  "Raf",
  "Loïs",
] as const;

/** Rang 1 is de beste, rang 8 de slechtste. */
const RIJEN: ExecutieRij[] = [
  { speler: "Tiamo", rang: 1 },
  { speler: "Noor", rang: 2 },
  { speler: "Bram", rang: 3 },
  { speler: "Jada", rang: 4 },
  { speler: "Sam", rang: 5 },
  { speler: "Floor", rang: 6 },
  { speler: "Raf", rang: 7 },
  { speler: "Loïs", rang: 8 },
];

const MOL = "Loïs";

function pakketTekst(executie: string): string {
  return `# Pakket
Naam => Executietest

# Spelers
${SPELERS.map((naam) => `## ${naam}`).join("\n")}

# Mol
## ${MOL}

# Opdrachten
## De avond
${executie}
`;
}

const BASIS = `### Executie
Naam => De executie
Weergave => Projector
Timing => Handmatig
Afvallers => 1
MolRegel => Ja
Volgorde => Ranglijst
OnthulMol => AanHetEind
TijdPerSpeler => 3s
TijdOnthulling => 2s
Geluid => Ja
Bron => Test
TieBreak => Spelleider
Vrijstelling => Geen
Comeback => Nee
Finale => Nee
Jury => Nee
Molbrief => Nee`;

function lees(wijziging?: (tekst: string) => string) {
  const tekst = pakketTekst(wijziging ? wijziging(BASIS) : BASIS);
  const { pakket, diagnoses } = parseWidm(tekst);
  return { definitie: executiesUitPakket(pakket)[0]!, pakket, diagnoses };
}

function vervang(zoek: string, door: string): (tekst: string) => string {
  return (tekst) => tekst.replace(zoek, door);
}

function planVoor(
  wijziging?: (tekst: string) => string,
  opties: Parameters<typeof bepaalExecutiePlan>[2] = {},
  rijen: ExecutieRij[] = RIJEN,
) {
  const { definitie } = lees(wijziging);
  return {
    definitie,
    plan: bepaalExecutiePlan(definitie, rijen, { mol: MOL, ...opties }),
  };
}

describe("de ceremonie", () => {
  function start(wijziging?: (tekst: string) => string) {
    const { definitie, plan } = planVoor(wijziging);
    return { definitie, state: beginExecutie(definitie, plan, 1000) };
  }

  test("loopt van intro naar opstelling en dan langs elke kandidaat", () => {
    const { definitie, state } = start();
    expect(state.stap).toBe("intro");
    expect(state.index).toBe(-1);

    const opstelling = volgendeStap(definitie, state, 1100);
    expect(opstelling.stap).toBe("opstelling");

    const eerste = volgendeStap(definitie, opstelling, 1200);
    expect(eerste.stap).toBe("kandidaat");
    expect(eerste.index).toBe(0);
    expect(eerste.volgorde[0]).toBe("Loïs");
    expect(eerste.onthuld).toBe(false);

    const onthuld = volgendeStap(definitie, eerste, 1300);
    expect(onthuld.onthuld).toBe(true);
    expect(onthuld.kleuren.Loïs).toBe("groen");
  });

  test("de afvaller is rood, de rest groen en de mol nooit rood", () => {
    const { definitie, state } = start();
    let lopend = volgendeStap(definitie, volgendeStap(definitie, state, 100), 200);
    for (let stap = 0; stap < state.volgorde.length; stap += 1) {
      lopend = volgendeStap(definitie, lopend, 300 + stap * 10);
      expect(lopend.onthuld).toBe(true);
      lopend = volgendeStap(definitie, lopend, 400 + stap * 10);
    }
    expect(lopend.kleuren.Raf).toBe("rood");
    expect(lopend.kleuren.Loïs).toBe("groen");
    expect(lopend.kleuren.Tiamo).toBe("groen");
    expect(lopend.stap).toBe("afvaller");
    expect(
      onthullingenVan(lopend)
        .filter((item) => item.kleur === "rood")
        .map((item) => item.naam),
    ).toEqual(["Raf"]);
  });

  test("de mol onthullen gebeurt nooit vanzelf", () => {
    const { definitie, state } = start();
    let lopend = state;
    for (let stap = 0; stap < 30; stap += 1) {
      lopend = volgendeStap(definitie, lopend, 1000 + stap * 100);
    }
    expect(lopend.stap).toBe("terugblik");
    expect(lopend.molOnthuld).toBe(false);

    const metMol = onthulMol(definitie, lopend, 9000);
    expect(metMol.stap).toBe("mol");
    expect(metMol.molOnthuld).toBe(true);
    expect(metMol.mol).toBe(MOL);
  });

  test("met OnthulMol => Nooit bestaat er geen onthulknop", () => {
    const { definitie, state } = start(
      vervang("OnthulMol => AanHetEind", "OnthulMol => Nooit"),
    );
    expect(definitie.onthulMol).toBe("nooit");
    const na = onthulMol(definitie, { ...state, stap: "terugblik" }, 2000);
    expect(na.molOnthuld).toBe(false);
    expect(na.stap).toBe("terugblik");
  });

  test("ongedaan maken werkt tot de volgende kandidaat start", () => {
    const { definitie, state } = start();
    const bijKandidaat = volgendeStap(
      definitie,
      volgendeStap(definitie, state, 100),
      200,
    );
    const onthuld = onthulKandidaat(definitie, bijKandidaat, 300);
    expect(onthuld.onthuld).toBe(true);
    expect(onthuld.undo).not.toBeNull();

    const terug = ongedaan(definitie, onthuld, 400);
    expect(terug.onthuld).toBe(false);
    expect(terug.kleuren.Loïs).toBeUndefined();

    const verder = volgendeStap(definitie, ongedaan(definitie, onthuld, 400), 500);
    const volgendeKandidaat = volgendeStap(definitie, verder, 600);
    expect(volgendeKandidaat.index).toBe(1);
    expect(volgendeKandidaat.undo).toBeNull();
    expect(ongedaan(definitie, volgendeKandidaat, 700)).toBe(volgendeKandidaat);
  });

  test("overslaan onthult niets en gaat door", () => {
    const { definitie, state } = start();
    const bijKandidaat = volgendeStap(
      definitie,
      volgendeStap(definitie, state, 100),
      200,
    );
    const overgeslagen = slaOver(definitie, bijKandidaat, 300);
    expect(overgeslagen.kleuren.Loïs).toBe("passeer");
    expect(overgeslagen.index).toBe(1);
    expect(overgeslagen.onthuld).toBe(false);
  });

  test("pauze stopt de automatische klok", () => {
    const { definitie, state } = start(vervang("Timing => Handmatig", "Timing => Automatisch"));
    const pauze = schakelPauze(definitie, state, 1200);
    expect(pauze.pauze).toBe(true);
    expect(tikExecutie(definitie, pauze, 60_000)).toBe(pauze);
    expect(schakelPauze(definitie, pauze, 61_000).pauze).toBe(false);
  });

  test("automatisch loopt met de ingestelde tijden en wacht bij de afvaller", () => {
    const { definitie, state } = start(
      vervang("Timing => Handmatig", "Timing => Automatisch"),
    );
    let lopend = state;
    let nu = 1000;
    for (let stap = 0; stap < 120; stap += 1) {
      nu += 500;
      lopend = tikExecutie(definitie, lopend, nu);
    }
    expect(lopend.stap).toBe("afvaller");
    expect(onthullingenVan(lopend).length).toBe(state.volgorde.length);
    expect(lopend.molOnthuld).toBe(false);

    const nogSteeds = tikExecutie(definitie, lopend, nu + 60_000);
    expect(nogSteeds.stap).toBe("afvaller");
  });

  test("handmatige timing laat de klok niets doen", () => {
    const { definitie, state } = start();
    expect(tikExecutie(definitie, state, 60_000)).toBe(state);
  });

  test("elke combinatie van weergave en timing start zonder fout", () => {
    const weergaven = ["Projector", "EigenScherm", "Handmatig"];
    const timings = ["Handmatig", "Automatisch"];
    for (const weergave of weergaven) {
      for (const timing of timings) {
        const { definitie, plan } = planVoor((tekst) =>
          tekst
            .replace("Weergave => Projector", `Weergave => ${weergave}`)
            .replace("Timing => Handmatig", `Timing => ${timing}`),
        );
        const state = beginExecutie(definitie, plan, 5000);
        expect(state.stap).toBe("intro");
        expect(state.revisie).toBe(0);
        expect(volgendeStap(definitie, state, 5100).stap).toBe("opstelling");
      }
    }
  });

  test("een herlaad hervat op dezelfde stap", () => {
    const { definitie, state } = start();
    const lopend = volgendeStap(
      definitie,
      volgendeStap(definitie, volgendeStap(definitie, state, 100), 200),
      300,
    );
    const bewaard = JSON.parse(JSON.stringify(lopend));
    expect(isExecutieState(bewaard)).toBe(true);
    expect(bewaard.stap).toBe("kandidaat");
    expect(bewaard.index).toBe(0);
    expect(bewaard.onthuld).toBe(true);
    expect(volgendeStap(definitie, bewaard, 400).index).toBe(1);
  });

  test("een comeback zet een afgevallen speler terug", () => {
    const { definitie, state } = start(
      vervang("Comeback => Nee", "Comeback => Ja"),
    );
    const terugblik = { ...state, stap: "terugblik" as const, afvallers: ["Raf"] };
    const terug = laatTerugkomen(definitie, terugblik, "Raf", 2000);
    expect(terug.afvallers).toEqual([]);
    expect(terug.terugkomers).toEqual(["Raf"]);

    const zonder = laatTerugkomen(
      lees().definitie,
      terugblik,
      "Raf",
      2000,
    );
    expect(zonder.afvallers).toEqual(["Raf"]);
  });

  test("de jury stemt op het spelleiderapparaat", () => {
    const { definitie, state } = start(
      vervang("Jury => Nee", "Jury => TienMollen"),
    );
    const metStem = stemJury(definitie, state, "Floor", "Tiamo");
    expect(metStem.juryStemmen).toEqual({ Floor: "Tiamo" });
    expect(JSON.stringify(executieProjectie(definitie, metStem))).not.toContain(
      "Tiamo",
    );
  });
});
