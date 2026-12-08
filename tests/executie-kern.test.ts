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

describe("Executie in het pakket", () => {
  test("de catalogus kent de tool en alle sleutels met hun standaard", () => {
    const { pakket, diagnoses } = parseWidm(pakketTekst("### Executie"));
    expect(diagnoses.some((item) => item.code === "ONBEKENDE_TOOL")).toBe(false);
    const tool = pakket.opdrachten[0]?.tools.find(
      (item) => item.type === "executie",
    );
    expect(tool).toBeDefined();

    const definitie = executieDefinitieVanTool(tool!);
    expect(definitie.weergave).toBe("projector");
    expect(definitie.timing).toBe("handmatig");
    expect(definitie.afvallers).toBe(1);
    expect(definitie.molRegel).toBe(true);
    expect(definitie.volgorde).toBe("ranglijst");
    expect(definitie.onthulMol).toBe("aanHetEind");
    expect(definitie.tijdPerSpeler).toBe(3000);
    expect(definitie.tijdOnthulling).toBe(2000);
    expect(definitie.geluid).toBe(true);
    expect(definitie.bron).toBe("test");
    expect(definitie.tieBreak).toBe("spelleider");
    expect(definitie.vrijstelling).toBe("geen");
    expect(definitie.comeback).toBe(false);
    expect(definitie.finale).toBe(false);
    expect(definitie.jury).toBe("nee");
    expect(definitie.molbrief).toBe(false);
  });

  test("elke sleutel uit het voorbeeld komt terug in de definitie", () => {
    const { definitie } = lees((tekst) =>
      tekst
        .replace("Weergave => Projector", "Weergave => EigenScherm")
        .replace("Timing => Handmatig", "Timing => Automatisch")
        .replace("Afvallers => 1", "Afvallers => 2")
        .replace("MolRegel => Ja", "MolRegel => Nee")
        .replace("Volgorde => Ranglijst", "Volgorde => Willekeurig")
        .replace("OnthulMol => AanHetEind", "OnthulMol => Nooit")
        .replace("TijdPerSpeler => 3s", "TijdPerSpeler => 7s")
        .replace("TijdOnthulling => 2s", "TijdOnthulling => 4s")
        .replace("Geluid => Ja", "Geluid => Nee")
        .replace("Bron => Test", "Bron => Handmatig")
        .replace("TieBreak => Spelleider", "TieBreak => Snelste")
        .replace("Vrijstelling => Geen", "Vrijstelling => Groen")
        .replace("Comeback => Nee", "Comeback => Ja")
        .replace("Finale => Nee", "Finale => Ja")
        .replace("Jury => Nee", "Jury => TienMollen")
        .replace("Molbrief => Nee", "Molbrief => Ja"),
    );
    expect(definitie.weergave).toBe("eigenScherm");
    expect(definitie.timing).toBe("automatisch");
    expect(definitie.afvallers).toBe(2);
    expect(definitie.molRegel).toBe(false);
    expect(definitie.volgorde).toBe("willekeurig");
    expect(definitie.onthulMol).toBe("nooit");
    expect(definitie.tijdPerSpeler).toBe(7000);
    expect(definitie.tijdOnthulling).toBe(4000);
    expect(definitie.geluid).toBe(false);
    expect(definitie.bron).toBe("handmatig");
    expect(definitie.tieBreak).toBe("snelste");
    expect(definitie.vrijstelling).toBe("groen");
    expect(definitie.comeback).toBe(true);
    expect(definitie.finale).toBe(true);
    expect(definitie.jury).toBe("tienMollen");
    expect(definitie.molbrief).toBe(true);
  });

  test("een executie zonder naam heet naar zijn tool", () => {
    const { pakket } = parseWidm(pakketTekst("### Executie\nAfvallers => 0"));
    const tool = pakket.opdrachten[0]!.tools.find(
      (item) => item.type === "executie",
    )!;
    expect(executieDefinitieVanTool(tool).naam).toBe("Executie");
  });

  test("meer afvallers dan kandidaten geeft een waarschuwing", () => {
    const { plan } = planVoor(vervang("Afvallers => 1", "Afvallers => 12"));
    expect(plan.waarschuwing).toBeDefined();
    expect(plan.afvallers.length).toBe(SPELERS.length - 1);
  });
});

describe("de afvaller bepalen", () => {
  test("de mol onderaan schuift de afvaller één plek op", () => {
    const { plan } = planVoor();
    expect(plan.afvallers).toEqual(["Raf"]);
    expect(plan.afvallers).not.toContain(MOL);
    expect(plan.gedeeld).toBe(false);
    expect(plan.volgorde[0]).toBe("Loïs");
    expect(plan.volgorde.at(-1)).toBe("Tiamo");
  });

  test("zonder molregel kan de mol wel afvallen", () => {
    const { plan } = planVoor(vervang("MolRegel => Ja", "MolRegel => Nee"));
    expect(plan.afvallers).toEqual(["Loïs"]);
  });

  test("een gedeelde laatste plaats vraagt om een keuze en crasht niet", () => {
    const rijen = RIJEN.map((rij) =>
      rij.speler === "Raf" || rij.speler === "Bram" ? { ...rij, rang: 8 } : rij,
    );
    const { definitie } = lees();
    const plan = bepaalExecutiePlan(definitie, rijen, { mol: MOL });
    expect(plan.gedeeld).toBe(true);
    expect(plan.kandidaten.sort()).toEqual(["Bram", "Raf"]);
    expect(plan.afvallers).toEqual([]);

    const gekozen = bepaalExecutiePlan(definitie, rijen, {
      mol: MOL,
      gekozen: ["Raf"],
    });
    expect(gekozen.gedeeld).toBe(false);
    expect(gekozen.afvallers).toEqual(["Raf"]);
  });

  test("een tiebreak met de snelste tijd kiest de langzaamste", () => {
    const rijen = RIJEN.map((rij) =>
      rij.speler === "Raf"
        ? { ...rij, rang: 8, tijd: 40_000 }
        : rij.speler === "Bram"
          ? { ...rij, rang: 8, tijd: 90_000 }
          : rij,
    );
    const { plan } = planVoor(
      vervang("TieBreak => Spelleider", "TieBreak => Snelste"),
      {},
      rijen,
    );
    // Bram deed er langer over en valt daarom af.
    expect(plan.afvallers).toEqual(["Bram"]);
    expect(plan.gedeeld).toBe(false);
  });

  test("een tiebreak met minste fouten kiest de speler met de meeste fouten", () => {
    const rijen = RIJEN.map((rij) =>
      rij.speler === "Raf"
        ? { ...rij, rang: 8, fout: 4 }
        : rij.speler === "Jada"
          ? { ...rij, rang: 8, fout: 1 }
          : rij,
    );
    const { definitie } = lees(vervang("TieBreak => Spelleider", "TieBreak => MinsteFouten"));
    const plan = bepaalExecutiePlan(definitie, rijen, { mol: "Tiamo" });
    expect(plan.afvallers).toEqual(["Raf"]);
    expect(plan.gedeeld).toBe(false);
  });

  test("twee afvallers slaan de mol over", () => {
    const { plan } = planVoor(vervang("Afvallers => 1", "Afvallers => 2"));
    expect(plan.afvallers.sort()).toEqual(["Floor", "Raf"]);
  });

  test("een handmatige bron levert geen automatische afvaller", () => {
    const { plan } = planVoor(vervang("Bron => Test", "Bron => Handmatig"));
    expect(plan.afvallers).toEqual([]);
    expect(plan.gedeeld).toBe(false);

    const gekozen = planVoor(vervang("Bron => Test", "Bron => Handmatig"), {
      gekozen: ["Sam"],
    });
    expect(gekozen.plan.afvallers).toEqual(["Sam"]);
  });

  test("een finale kent geen afvaller", () => {
    const { definitie, plan } = planVoor(vervang("Finale => Nee", "Finale => Ja"));
    expect(definitie.finale).toBe(true);
    expect(plan.afvallers).toEqual([]);
    expect(plan.gedeeld).toBe(false);
  });

  test("niemand afvallen is een geldige uitkomst", () => {
    const { plan } = planVoor(vervang("Afvallers => 1", "Afvallers => 0"));
    expect(plan.afvallers).toEqual([]);
    expect(plan.gedeeld).toBe(false);
  });

  test("een groene vrijstelling houdt de laagste speler erin", () => {
    const { plan } = planVoor(undefined, { veilig: ["Raf"] });
    expect(plan.afvallers).toEqual(["Floor"]);
  });

  test("een zwarte vrijstelling laat de eigenaar kiezen", () => {
    const { definitie, plan } = planVoor(
      vervang("Vrijstelling => Geen", "Vrijstelling => Zwart"),
    );
    expect(definitie.vrijstelling).toBe("zwart");
    expect(plan.gedeeld).toBe(true);
    expect(plan.kandidaten).toContain("Raf");
    expect(plan.kandidaten).not.toContain(MOL);

    const gekozen = bepaalExecutiePlan(definitie, RIJEN, {
      mol: MOL,
      gekozen: ["Sam"],
    });
    expect(gekozen.afvallers).toEqual(["Sam"]);
  });

  test("een groepsvrijstelling bestaat alleen met teams", () => {
    const { definitie } = lees(
      vervang("Vrijstelling => Geen", "Vrijstelling => Groep"),
    );
    expect(vrijstellingMogelijk(definitie, false)).toBe(false);
    expect(vrijstellingMogelijk(definitie, true)).toBe(true);
    const plan = bepaalExecutiePlan(definitie, RIJEN, {
      mol: MOL,
      veilig: ["Raf", "Floor"],
    });
    expect(plan.afvallers).toEqual(["Sam"]);
  });

  test("een zwarte vrijstelling kan een doelwit vastzetten", () => {
    const { definitie } = lees(
      vervang("Vrijstelling => Geen", "Vrijstelling => Zwart"),
    );
    const plan = bepaalExecutiePlan(definitie, RIJEN, {
      mol: MOL,
      gedwongenAfvaller: "Jada",
    });
    expect(plan.afvallers).toEqual(["Jada"]);
    expect(plan.gedeeld).toBe(false);
  });

  test("een handmatige volgorde bepaalt wie eerst langskomt", () => {
    const { plan } = planVoor(vervang("Volgorde => Ranglijst", "Volgorde => Handmatig"), {
      handmatigeVolgorde: ["Noor", "Tiamo"],
    });
    expect(plan.volgorde.slice(0, 2)).toEqual(["Noor", "Tiamo"]);
    expect(plan.volgorde.length).toBe(RIJEN.length);
  });

  test("een willekeurige volgorde is met dezelfde seed gelijk", () => {
    const { definitie } = lees(vervang("Volgorde => Ranglijst", "Volgorde => Willekeurig"));
    const een = bepaalExecutiePlan(definitie, RIJEN, { mol: MOL, seed: 7 });
    const twee = bepaalExecutiePlan(definitie, RIJEN, { mol: MOL, seed: 7 });
    expect(een.volgorde).toEqual(twee.volgorde);
    expect([...een.volgorde].sort()).toEqual([...SPELERS].sort());
  });

  test("de ranglijst van de test wordt een executieplan", () => {
    const { pakket } = parseWidm(`# Pakket
Naam => Executietest

# Spelers
${SPELERS.map((naam) => `## ${naam}`).join("\n")}

# Mol
## ${MOL}

# Opdrachten
## De avond
### Test
Naam => De test
#### Wie is de mol?
Antwoorden => Tiamo | Noor | Raf | Sam
Correct => ${MOL}

${BASIS}
`);
    const test = testenUitPakket(pakket)[0]!;
    const uitslag = berekenUitslag(
      test,
      {
        versie: 1,
        id: "test-1",
        toolId: test.toolId,
        toolNaam: test.toolNaam,
        naam: test.naam,
        status: "onthuld",
        gestartOp: new Date(0).toISOString(),
        antwoorden: {},
      },
      SPELERS.map((naam) => ({ naam })),
      MOL,
    );
    const rijen = rijenVanUitslag(uitslag);
    expect(rijen.length).toBe(SPELERS.length);
    expect(rijen.every((rij) => typeof rij.rang === "number")).toBe(true);
    const { definitie } = lees();
    const plan = bepaalExecutiePlan(definitie, rijen, { mol: MOL });
    expect(plan.volgorde.length).toBe(SPELERS.length);
    expect(plan.afvallers).not.toContain(MOL);
  });
});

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

describe("projectie en privacy", () => {
  test("de projectie verraadt de mol niet voortijdig", () => {
    const { definitie, plan } = planVoor();
    const state = beginExecutie(definitie, plan, 0);
    const projectie = executieProjectie(definitie, state);
    expect(projectie.mol).toBeNull();
    expect(JSON.stringify(projectie)).not.toContain(`"mol":"${MOL}"`);
    expect(isExecutieProjectie(projectie)).toBe(true);

    const metMol = executieProjectie(
      definitie,
      onthulMol(definitie, { ...state, stap: "terugblik" }, 100),
    );
    expect(metMol.mol).toBe(MOL);
    expect(JSON.stringify(metMol)).not.toContain("juryStemmen");
  });

  test("de projectie toont één kandidaat per keer", () => {
    const { definitie, plan } = planVoor();
    let state = beginExecutie(definitie, plan, 0);
    state = volgendeStap(definitie, state, 100);
    const projectie = executieProjectie(definitie, state);
    expect(projectie.kandidaat).toBeNull();
    expect(projectie.stap).toBe("opstelling");

    state = volgendeStap(definitie, state, 200);
    const bijKandidaat = executieProjectie(definitie, state);
    expect(bijKandidaat.kandidaat).toBe(plan.volgorde[0]!);
    expect(bijKandidaat.kleur).toBe("open");
    expect(bijKandidaat.nummer).toBe(1);
    expect(bijKandidaat.totaal).toBe(plan.volgorde.length);
  });

  test("EigenScherm geeft elke speler alleen het eigen beeld", () => {
    const { definitie, plan } = planVoor(
      vervang("Weergave => Projector", "Weergave => EigenScherm"),
    );
    let state = beginExecutie(definitie, plan, 0);
    expect(eigenUitslag(definitie, state, "Raf")).toBe("wacht");

    state = volgendeStap(definitie, volgendeStap(definitie, state, 100), 200);
    // Loïs staat eerst en is nog niet onthuld.
    expect(eigenUitslag(definitie, state, "Loïs")).toBe("wacht");
    state = volgendeStap(definitie, state, 300);
    expect(eigenUitslag(definitie, state, "Loïs")).toBe("blijft");
    // Raf is nog niet geweest, dus die wacht nog.
    expect(eigenUitslag(definitie, state, "Raf")).toBe("wacht");

    while (state.stap === "kandidaat") {
      state = volgendeStap(definitie, state, 400);
    }
    expect(eigenUitslag(definitie, state, "Raf")).toBe("eruit");
    expect(eigenUitslag(definitie, state, "Tiamo")).toBe("blijft");
    expect(eigenUitslag(definitie, state, MOL)).toBe("blijft");
    expect(eigenUitslag(definitie, state, "Onbekend")).toBe("wacht");
  });

  test("kleur, icoon en tekst vertellen hetzelfde verhaal", () => {
    const groen = kleurLabel("groen");
    const rood = kleurLabel("rood");
    expect(groen.tekst).toBe("Je blijft.");
    expect(rood.tekst).toBe("Je ligt eruit.");
    expect(groen.icoon).not.toBe(rood.icoon);
    expect(kleurLabel("open").tekst).not.toBe(groen.tekst);
    expect(kleurLabel("passeer").tekst).not.toBe(rood.tekst);
  });

  test("een ongeldige stand wordt geweigerd", () => {
    const { definitie, plan } = planVoor();
    const state = beginExecutie(definitie, plan, 0);
    expect(isExecutieState(state)).toBe(true);
    expect(isExecutieState({ ...state, stap: "bestaat-niet" })).toBe(false);
    expect(isExecutieState({ ...state, versie: 2 })).toBe(false);
    expect(isExecutieState(null)).toBe(false);
    expect(isExecutieProjectie({ versie: 2 })).toBe(false);
  });
});
