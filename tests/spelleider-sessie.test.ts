import { describe, expect, test } from "bun:test";
import { maakSessieBestand } from "../src/core/formaten/sessie";
import {
  parseSessieBestand,
  serialiseerSessieBestand,
} from "../src/core/formaten";
import type { TestUitslag } from "../src/core/test";
import {
  spelleiderActieSessie,
  spelleiderDefinitiesVanSessie,
  spelleiderLogTekst,
  spelleiderProjectieVanSessie,
  spelleiderSessieVanSessie,
  standVanUitslag,
  startSpelleiderSessie,
  stopSpelleiderSessie,
} from "../src/app/spelleider-sessie";

const PAKKET = `# Pakket
Naam => Avond
Thema => widm

# Spelers
## Noor
## Bram
## Raf

# Mol
## Noor

# Opdrachten
## Opening
### Timer
Naam => opening
Duur => 5m

## Het gemeentehuis
Pot => 500
Intro => Zoek de kluis.

### Spelleider
Naam => Regie
PotDoel => 3000
PotStap => 100
Geluid => Ja
Noodknop => Bevestigen
Draaiboek => Opening | Het gemeentehuis

## De test
### Test
Naam => De test
`;

const T0 = new Date(2026, 11, 8, 19, 0, 0, 0).getTime();

function sessie() {
  return maakSessieBestand({
    id: "sessie-1",
    naam: "De avond",
    pakketNaam: "Avond",
    pakketTekst: PAKKET,
    spelers: ["Noor", "Bram", "Raf"],
    mol: "Noor",
    thema: "widm",
    nu: new Date(T0).toISOString(),
  });
}

function gestart() {
  return startSpelleiderSessie(sessie(), "spelleider", T0);
}

const uitslag: TestUitslag = {
  testId: "test-1",
  naam: "De test",
  regels: [
    {
      speler: "Noor",
      rang: 1,
      score: 3,
      goed: 3,
      fout: 0,
      leeg: 0,
      tijd: 61_000,
      troeven: 0,
      klaar: true,
      mol: true,
    },
    {
      speler: "Bram",
      rang: 2,
      score: 2,
      goed: 2,
      fout: 1,
      leeg: 0,
      tijd: 66_000,
      troeven: 0,
      klaar: true,
      mol: false,
    },
  ],
  perVraag: [],
  kandidaten: ["Bram"],
  gedeeld: false,
  onthuld: true,
};

function actie(
  huidig: ReturnType<typeof sessie>,
  soort: Parameters<typeof spelleiderActieSessie>[1],
  nu = T0,
) {
  return spelleiderActieSessie(huidig, soort, nu);
}

describe("spelleidersessie", () => {
  test("de definities komen uit het pakket in de sessie", () => {
    const lijst = spelleiderDefinitiesVanSessie(sessie());
    expect(lijst.length).toBe(1);
    expect(lijst[0]!.naam).toBe("Regie");
    expect(lijst[0]!.draaiboek.length).toBe(2);
    expect(spelleiderDefinitiesVanSessie(null)).toEqual([]);
  });

  test("starten bewaart de stand in de sessie en in het log", () => {
    const na = gestart();
    const spelleider = spelleiderSessieVanSessie(na)!;
    expect(spelleider.toolId).toBe("spelleider");
    expect(spelleider.state.sessieId).toBe("sessie-1");
    expect(spelleider.state.pot).toBe(0);
    expect(na.log.at(-1)!.regel).toContain("Regie");
  });

  test("een onbekende tool start niets", () => {
    const bron = sessie();
    expect(startSpelleiderSessie(bron, "bestaat-niet", T0)).toBe(bron);
  });

  test("de pot blijft in de sessie gelijk aan de pot van de spelleider", () => {
    const na = actie(gestart(), {
      soort: "pot",
      bedrag: 100,
      reden: "De kluis",
    });
    expect(na.uitslag).toBe("ok");
    expect(na.sessie.pot).toBe(100);
    expect(spelleiderSessieVanSessie(na.sessie)!.state.pot).toBe(100);
    expect(na.sessie.log.at(-1)!.regel).toContain("De kluis");
    expect(
      spelleiderSessieVanSessie(na.sessie)!.state.log.at(-1)!.tekst,
    ).toContain("De kluis");
  });

  test("boven het doel wordt geweigerd zonder toestemming", () => {
    const na = actie(gestart(), {
      soort: "pot",
      bedrag: 4000,
      reden: "Te veel",
    });
    expect(na.uitslag).toBe("bovenDoel");
    expect(na.sessie.pot).toBe(0);
  });

  test("een correctie met reden komt in het log", () => {
    const leeg = actie(gestart(), {
      soort: "corrigeer",
      bedrag: -100,
      reden: "   ",
    });
    expect(leeg.uitslag).toBe("leeg");
    const goed = actie(gestart(), {
      soort: "corrigeer",
      bedrag: 250,
      reden: "Briefje gevonden",
    });
    expect(goed.uitslag).toBe("ok");
    expect(goed.sessie.pot).toBe(250);
  });

  test("opdrachten starten, stoppen en overslaan werkt en wordt gelogd", () => {
    const start = actie(gestart(), { soort: "startopdracht", id: "opening" });
    expect(start.uitslag).toBe("ok");
    expect(spelleiderSessieVanSessie(start.sessie)!.state.actief).toBe("opening");
    expect(start.sessie.log.at(-1)!.regel).toContain("Opening");

    const over = actie(start.sessie, {
      soort: "overslaan",
      id: "het-gemeentehuis",
      reden: "Geen tijd",
    });
    expect(over.uitslag).toBe("ok");
    expect(
      spelleiderSessieVanSessie(over.sessie)!.state.draaiboek[
        "het-gemeentehuis"
      ]!.reden,
    ).toBe("Geen tijd");

    const volgende = actie(over.sessie, { soort: "volgende" });
    expect(volgende.uitslag).toBe("ok");
    expect(volgende.volgende).toBeNull();
    expect(
      spelleiderSessieVanSessie(volgende.sessie)!.state.draaiboek.opening!.status,
    ).toBe("klaar");
  });

  test("een notitie wordt in de sessie bewaard", () => {
    const na = actie(gestart(), {
      soort: "notitie",
      id: "opening",
      tekst: "Deur dicht.",
    });
    expect(
      spelleiderSessieVanSessie(na.sessie)!.state.draaiboek.opening!.notitie,
    ).toBe("Deur dicht.");
    const tekst = serialiseerSessieBestand(na.sessie);
    const terug = parseSessieBestand(tekst).sessie;
    expect(
      spelleiderSessieVanSessie(terug)!.state.draaiboek.opening!.notitie,
    ).toBe("Deur dicht.");
  });

  test("de noodknop mute en herstel zet alles terug", () => {
    const vorige = {
      zwart: false,
      pauze: false,
      geluidAan: true,
      timerLoopt: true,
      projectie: "pot" as const,
    };
    const na = actie(gestart(), { soort: "noodstop", vorige });
    const stand = spelleiderSessieVanSessie(na.sessie)!;
    expect(stand.state.noodstop!.actief).toBe(true);
    expect(stand.state.geluidAan).toBe(false);
    expect(spelleiderProjectieVanSessie(na.sessie)!.soort).toBe("pauze");
    expect(na.sessie.log.at(-1)!.regel.toLowerCase()).toContain("noodknop");

    const herstel = actie(na.sessie, { soort: "herstel" });
    expect(spelleiderSessieVanSessie(herstel.sessie)!.state.noodstop!.actief).toBe(
      false,
    );
    expect(spelleiderSessieVanSessie(herstel.sessie)!.state.geluidAan).toBe(true);
  });

  test("zonder spelleider doet een actie niets", () => {
    const bron = sessie();
    const na = actie(bron, { soort: "pot", bedrag: 100, reden: "x" });
    expect(na.uitslag).toBe("onbekend");
    expect(na.sessie).toBe(bron);
  });
});

describe("spelleiderprojectie", () => {
  test("de pot is te tonen en weer te verbergen", () => {
    const aan = actie(
      actie(gestart(), { soort: "pot", bedrag: 500, reden: "De kluis" }).sessie,
      { soort: "projectie", projectie: "pot" },
    );
    const projectie = spelleiderProjectieVanSessie(aan.sessie)!;
    expect(projectie.soort).toBe("pot");
    expect(projectie.pot).toEqual({ bedrag: 500, doel: 3000 });

    const uit = actie(aan.sessie, { soort: "projectie", projectie: null });
    expect(spelleiderProjectieVanSessie(uit.sessie)).toBeNull();
  });

  test("de stand strijkt de mol uit de regels", () => {
    const stand = standVanUitslag(uitslag, ["Raf"]);
    expect(stand.naam).toBe("De test");
    expect(stand.afvallers).toEqual(["Raf"]);
    expect(JSON.stringify(stand)).not.toContain('"mol"');

    const na = actie(gestart(), { soort: "projectie", projectie: "stand" });
    const projectie = spelleiderProjectieVanSessie(na.sessie, stand)!;
    expect(projectie.soort).toBe("stand");
    expect(projectie.stand!.regels.map((regel) => regel.speler)).toEqual([
      "Noor",
      "Bram",
    ]);
    expect(JSON.stringify(projectie)).not.toContain('"mol"');
  });

  test("geluid aan en uit gaat mee met de momentopname", () => {
    const uit = actie(gestart(), { soort: "geluid", aan: false });
    expect(spelleiderSessieVanSessie(uit.sessie)!.state.geluidAan).toBe(false);
  });

  test("de preflight en de avondstart staan in de sessie", () => {
    const pre = actie(gestart(), {
      soort: "preflight",
      id: "thema",
      aan: true,
    });
    expect(
      spelleiderSessieVanSessie(pre.sessie)!.state.preflight,
    ).toContain("thema");
    const start = actie(pre.sessie, { soort: "avondstart" });
    expect(spelleiderSessieVanSessie(start.sessie)!.state.avondGestartOp).toBe(T0);
  });
});

describe("logboek en levensduur", () => {
  test("het log is per soort te filteren en als tekst te exporteren", () => {
    const na = actie(
      actie(gestart(), { soort: "startopdracht", id: "opening" }).sessie,
      { soort: "pot", bedrag: 100, reden: "De kluis" },
    );
    const alles = spelleiderLogTekst(na.sessie, null);
    expect(alles).toContain("Opening");
    expect(alles).toContain("De kluis");
    const alleenPot = spelleiderLogTekst(na.sessie, "pot");
    expect(alleenPot).toContain("De kluis");
    expect(alleenPot).not.toContain("Opening");
  });

  test("een herlaad herstelt de stand uit het sessiebestand", () => {
    const na = actie(
      actie(gestart(), { soort: "startopdracht", id: "opening" }).sessie,
      { soort: "pot", bedrag: 250, reden: "De kluis" },
    );
    const terug = parseSessieBestand(serialiseerSessieBestand(na.sessie)).sessie;
    const stand = spelleiderSessieVanSessie(terug)!;
    expect(stand.state.actief).toBe("opening");
    expect(stand.state.pot).toBe(250);
    expect(terug.pot).toBe(250);
  });

  test("stoppen haalt de spelleider uit de sessie maar laat de pot staan", () => {
    const na = actie(gestart(), { soort: "pot", bedrag: 300, reden: "De kluis" });
    const stop = stopSpelleiderSessie(na.sessie);
    expect(spelleiderSessieVanSessie(stop)).toBeUndefined();
    expect(stop.pot).toBe(300);
    expect(stop.log.at(-1)!.regel).toContain("gestopt");
  });
});
