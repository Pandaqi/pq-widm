import { describe, expect, test } from "bun:test";
import { maakSessieBestand } from "../src/core/formaten/sessie";
import { maakSpellenState, kenJokerToe, pasGeldToe, type SpellenDefinitie } from "../src/core/spellen";
import { maakSpeurtochtState, type SpeurtochtDefinitie } from "../src/core/speurtocht";
import { maakMolboekjeState, type MolboekjeDefinitie } from "../src/core/molboekje";
import {
  bewaarOpdrachtState,
  leesOpdrachtSessie,
  startOpdrachtSessie,
} from "../src/app/opdrachten-sessie";
import {
  betaalHintTerugSessie,
  geefHintGratisSessie,
  hintsDefinitieVanSessie,
  hintsSessieVanSessie,
  koopHintSessie,
  puntenVanSpeler,
  startHintsSessie,
} from "../src/app/hints-sessie";
import {
  bewaarMolboekjeState,
  finaleVanSessie,
  molboekjeDefinitieVanSessie,
  molboekjeSessieVanSessie,
  noteerMolboekjeSessie,
  startMolboekjeSessie,
} from "../src/app/molboekje-sessie";
import {
  pasSpellenToe,
  spellenSessieVanSessie,
  startSpellenSessie,
} from "../src/app/spellen-sessie";

const PAKKET = `# Pakket
Naam => Opdrachtenavond

# Spelers
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De avond
### Hints
Naam => Hints
Munteenheid => euro
Puntennaam => punten

#### Hint: geld
Tekst => De sleutel hangt achter de deur.
Prijs => 100
Betaal => Geld

#### Hint: punten
Tekst => De code begint met 4.
Prijs => 2
Betaal => Punten

#### Hint: joker
Tekst => De mol zit in het midden.
Prijs => 0
Betaal => Joker

### Molboekje
Naam => Molboekje
Finale => Ja

#### Ronde: ronde 1
Vraag => Wie verdenk je?

### Spellen
Kas => groep
Jokers => Ja
`;

function sessie() {
  return maakSessieBestand({
    id: "sessie-1",
    naam: "Opdrachtenavond",
    pakketNaam: "Opdrachtenavond",
    pakketTekst: PAKKET,
    spelers: ["Noor", "Bram"],
    mol: "Noor",
    thema: "basis",
    nu: "2026-12-08T19:00:00.000Z",
  });
}

function spellenDefinitie(): SpellenDefinitie {
  return {
    toolId: "spellen",
    naam: "Spellen",
    munteenheid: "euro",
    kas: "groep",
    potDoel: 0,
    jokers: true,
    vrijstellingen: [],
    pasvragen: false,
    verdubbelaars: false,
    inzet: 0,
    veiling: false,
    koffers: false,
    bommen: false,
    dilemmas: false,
    penningmeester: "",
    jury: "nee",
    finale: false,
    spelers: ["Noor", "Bram"],
    teams: [],
    afgevallen: [],
    testPunten: 1,
    records: {
      jokers: [],
      vrijstellingen: [],
      koffers: [],
      veilingen: [],
      bommen: [],
      dilemmas: [],
      schulden: [],
    },
  };
}

function metSpellen() {
  const basis = sessie();
  const met = startSpellenSessie(basis, spellenDefinitie());
  const spellen = spellenSessieVanSessie(met)!;
  const geld = pasGeldToe(
    spellen.state,
    "speler:Noor",
    500,
    "Startgeld",
    "Test",
    1000,
  );
  const joker = kenJokerToe(geld.state, "Noor", 1, "Test", "Test", 1100);
  return pasSpellenToe(met, joker);
}

describe("de generieke opdrachtopslag", () => {
  test("start, leest en bewaart een stand in de sessie", () => {
    const definitie: SpeurtochtDefinitie = {
      toolId: "speurtocht",
      naam: "Zoektocht",
      radius: 25,
      volgorde: ["start"],
      modus: "Code",
      hintKosten: 0,
      timer: 0,
      kaart: false,
      checkpoints: [
        {
          id: "start",
          naam: "start",
          code: "4711",
          tekst: "",
          hint: "",
          hintKosten: 0,
          foto: false,
        },
      ],
    };
    const state = maakSpeurtochtState(definitie, { nu: 1000 });
    const gestart = startOpdrachtSessie(
      sessie(),
      "speurtocht",
      "speurtocht",
      state,
    );
    const gelezen = leesOpdrachtSessie(
      gestart,
      "speurtocht",
      (waarde): waarde is typeof state =>
        Boolean(waarde) &&
        typeof waarde === "object" &&
        (waarde as { versie?: number }).versie === 1,
    );
    expect(gelezen?.toolId).toBe("speurtocht");
    expect(gelezen?.state).toEqual(state);

    const bijgewerkt = bewaarOpdrachtState(
      gestart,
      "speurtocht",
      "speurtocht",
      { ...state, revisie: 2 },
    );
    expect(
      leesOpdrachtSessie(
        bijgewerkt,
        "speurtocht",
        (waarde): waarde is typeof state =>
          Boolean(waarde) &&
          typeof waarde === "object" &&
          (waarde as { versie?: number }).versie === 1,
      )?.state.revisie,
    ).toBe(2);
  });
});

describe("hints kopen in de sessie", () => {
  test("de definitie komt uit het pakket en punten komen uit de resultaten", () => {
    const basis = sessie();
    const definitie = hintsDefinitieVanSessie(basis);
    expect(definitie?.hints.map((hint) => hint.id)).toEqual([
      "geld",
      "punten",
      "joker",
    ]);
    const metPunten = {
      ...basis,
      resultaten: [
        {
          versie: 1,
          sessieId: basis.id,
          speler: "Noor",
          tool: "test",
          score: 3,
          antwoorden: [],
          extra: {},
          extraSecties: [],
        },
      ],
    };
    expect(puntenVanSpeler(metPunten, "Noor")).toBe(3);
  });

  test("geld, punten en een joker worden uit de sessie afgeboekt", () => {
    const basis = metSpellen();
    const definitie = hintsDefinitieVanSessie(basis)!;
    const gestart = startHintsSessie(basis, definitie);
    expect(hintsSessieVanSessie(gestart)?.state.gekocht).toEqual([]);

    const geld = koopHintSessie(gestart, definitie, "geld", "Noor", 2000);
    expect(geld.ok).toBe(true);
    expect(
      spellenSessieVanSessie(geld.sessie)?.state.bezit.Noor!.geld,
    ).toBe(400);
    expect(hintsSessieVanSessie(geld.sessie)?.state.gekocht).toHaveLength(1);

    const joker = koopHintSessie(geld.sessie, definitie, "joker", "Noor", 3000);
    expect(joker.ok).toBe(true);
    expect(
      spellenSessieVanSessie(joker.sessie)?.state.bezit.Noor!.jokers,
    ).toBe(0);
  });

  test("te weinig geld of punten geeft een melding en verandert niets", () => {
    const basis = metSpellen();
    const definitie = hintsDefinitieVanSessie(basis)!;
    const gestart = startHintsSessie(basis, definitie);
    const teDuur = koopHintSessie(gestart, definitie, "geld", "Bram", 2000);
    expect(teDuur.ok).toBe(false);
    expect(teDuur.sessie).toBe(gestart);

    const geenPunten = koopHintSessie(gestart, definitie, "punten", "Noor", 2000);
    expect(geenPunten.ok).toBe(false);
  });

  test("terugbetalen zet het geld terug", () => {
    const basis = metSpellen();
    const definitie = hintsDefinitieVanSessie(basis)!;
    const gestart = startHintsSessie(basis, definitie);
    const geld = koopHintSessie(gestart, definitie, "geld", "Noor", 2000);
    const aankoop = hintsSessieVanSessie(geld.sessie)!.state.gekocht[0]!;
    const terug = betaalHintTerugSessie(geld.sessie, aankoop.id, 3000);
    expect(terug.ok).toBe(true);
    expect(
      spellenSessieVanSessie(terug.sessie)?.state.bezit.Noor!.geld,
    ).toBe(500);
  });

  test("de spelleider geeft een betaalde hint gratis weg", () => {
    const basis = metSpellen();
    const definitie = hintsDefinitieVanSessie(basis)!;
    const gestart = startHintsSessie(basis, definitie);
    const gratis = geefHintGratisSessie(
      gestart,
      definitie,
      "geld",
      "Noor",
      2000,
    );
    expect(gratis.ok).toBe(true);
    expect(
      spellenSessieVanSessie(gratis.sessie)?.state.bezit.Noor!.geld,
    ).toBe(500);
    expect(
      hintsSessieVanSessie(gratis.sessie)?.state.gekocht[0]?.betaal,
    ).toBe("Gratis");
    expect(
      hintsSessieVanSessie(gratis.sessie)?.state.gekocht[0]?.prijs,
    ).toBe(0);
  });
});

describe("het molboekje in de sessie", () => {
  test("notities blijven privé en de finale leest de samenvatting", () => {
    const basis = sessie();
    const definitie = molboekjeDefinitieVanSessie(basis)!;
    const gestart = startMolboekjeSessie(basis, definitie);
    const noor = noteerMolboekjeSessie(
      gestart,
      definitie,
      "Noor",
      "Bram",
      1,
      "Hij liep weg.",
      2000,
    );
    expect(noor.ok).toBe(true);
    expect(
      molboekjeSessieVanSessie(noor.sessie)?.state.boekjes.Noor,
    ).toHaveLength(1);
    const finale = finaleVanSessie(noor.sessie);
    expect(finale?.verdachten[0]?.naam).toBe("Bram");
    expect(JSON.stringify(finale)).not.toContain("liep weg");
  });

  test("een lege sessie heeft geen molboekje", () => {
    expect(molboekjeSessieVanSessie(sessie())).toBeUndefined();
    expect(finaleVanSessie(sessie())).toBeUndefined();
  });

  test("bewaren maakt de molboekjeslaag als die nog niet bestaat", () => {
    const basis = sessie();
    const definitie = molboekjeDefinitieVanSessie(basis)!;
    const state = maakMolboekjeState(
      definitie,
      basis.spelers.map((speler) => speler.naam),
      2000,
    );
    const bewaard = bewaarMolboekjeState(basis, state);
    expect(molboekjeSessieVanSessie(bewaard)?.state.boekjes.Noor).toEqual([]);
  });
});
