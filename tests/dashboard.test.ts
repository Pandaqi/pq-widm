import { describe, expect, test } from "bun:test";
import { dashboardSamenvatting } from "../src/core/dashboard";
import { parseWidm } from "../src/core/widm";
import {
  maakSpelleiderState,
  pasPotToe,
  slaOpdrachtOver,
  spelleidersUitPakket,
  startOpdracht,
  stopOpdracht,
} from "../src/core/spelleider";
import { maakSessie as maakSessieBestand } from "../src/core/sessie/cyclus";
import {
  maakSpeelVoortgang,
  startVoortgang,
  stopVoortgang,
} from "../src/core/voortgang";

const WIDM = `# Pakket
Naam => Regieavond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## Opening
### Timer
Naam => opening
Duur => 5m

## Het gemeentehuis
### Code
Naam => De kluis
Volgorde => deur

#### Slot: deur
Kop => De deur
Tekst => Voer de code in.
Code => 1234

## De test
### Test
Naam => De test
Modus => Live
Punten => 1
Straf => 0
Winst => MeesteGoed
TroefPerSpeler => 0
Onthul => AanHetEind
Feedback => Nee
Terug => Nee

#### Wie is de mol?
Antwoorden => Tiamo | Noor | Bram
Correct => Noor

### Spelleider
Naam => Regie
PotDoel => 1000
PotStap => 100
Draaiboek => Opening | Het gemeentehuis | De test
`;

function sessie() {
  const basis = maakSessieBestand({
    pakketNaam: "Testpakket",
    pakketTekst: WIDM,
    spelers: ["Tiamo", "Noor", "Bram"],
    mol: "Noor",
    nu: "2026-12-11T20:00:00.000Z",
  });
  return {
    ...basis,
    naam: "Regieavond",
    pot: 250,
  };
}

function opzet() {
  const { pakket } = parseWidm(WIDM);
  const definitie = spelleidersUitPakket(pakket)[0]!;
  const state = maakSpelleiderState(definitie, {
    sessieId: "sessie-1",
    pot: 250,
    nu: 1000,
  });
  return { definitie, state };
}

describe("dashboardSamenvatting", () => {
  test("zet de opdrachten in volgorde met een nummer en status", () => {
    const { definitie, state } = opzet();
    const samenvatting = dashboardSamenvatting({
      sessie: sessie(),
      definitie,
      state,
    });

    expect(samenvatting.naam).toBe("Regieavond");
    expect(samenvatting.pakketNaam).toBe("Testpakket");
    expect(samenvatting.opdrachten.map((item) => item.nummer)).toEqual([
      1, 2, 3,
    ]);
    expect(samenvatting.opdrachten.map((item) => item.naam)).toEqual([
      "Opening",
      "Het gemeentehuis",
      "De test",
    ]);
    expect(samenvatting.opdrachten.map((item) => item.status)).toEqual([
      "teDoen",
      "teDoen",
      "teDoen",
    ]);
    expect(samenvatting.volgende?.naam).toBe("Opening");
    expect(samenvatting.actief).toBeNull();
    expect(samenvatting.totaal).toBe(3);
    expect(samenvatting.klaar).toBe(0);
  });

  test("de actieve opdracht en de volgende zijn meteen te zien", () => {
    const { definitie, state } = opzet();
    const gestart = startOpdracht(state, "opening", 2000).state;
    const samenvatting = dashboardSamenvatting({
      sessie: sessie(),
      definitie,
      state: gestart,
    });

    expect(samenvatting.actief?.naam).toBe("Opening");
    expect(samenvatting.actief?.status).toBe("bezig");
    expect(samenvatting.volgende?.naam).toBe("Het gemeentehuis");
  });

  test("pot, spelers en afvallers komen uit de sessie en de stand", () => {
    const { definitie, state } = opzet();
    const metPot = pasPotToe(state, 100, "Opening", 3000).state;
    const samenvatting = dashboardSamenvatting({
      sessie: sessie(),
      definitie,
      state: metPot,
      afvallers: ["Bram"],
    });

    expect(samenvatting.pot).toBe(350);
    expect(samenvatting.potDoel).toBe(1000);
    expect(samenvatting.spelers).toEqual([
      { naam: "Tiamo", afgevallen: false },
      { naam: "Noor", afgevallen: false },
      { naam: "Bram", afgevallen: true },
    ]);
    expect(samenvatting.afvallers).toEqual(["Bram"]);
  });

  test("afgeronde en overgeslagen opdrachten tellen als klaar", () => {
    const { definitie, state } = opzet();
    const eerste = startOpdracht(state, "opening", 2000).state;
    const klaar = stopOpdracht(eerste, "opening", 3000).state;
    const overgeslagen = slaOpdrachtOver(
      klaar,
      "het-gemeentehuis",
      "Tijd tekort",
      4000,
    ).state;
    const samenvatting = dashboardSamenvatting({
      sessie: sessie(),
      definitie,
      state: overgeslagen,
    });

    expect(samenvatting.klaar).toBe(2);
    expect(samenvatting.opdrachten[0]?.status).toBe("klaar");
    expect(samenvatting.opdrachten[1]?.status).toBe("overgeslagen");
    expect(samenvatting.opdrachten[2]?.status).toBe("teDoen");
    expect(samenvatting.volgende?.naam).toBe("De test");
  });

  test("zonder spelleiderblok start en stopt het dashboard via de voortgang", () => {
    const { pakket } = parseWidm(WIDM);
    const gestart = startVoortgang(maakSpeelVoortgang(), "opening", 1000);
    const metStart = dashboardSamenvatting({
      sessie: sessie(),
      pakket,
      voortgang: gestart,
    });

    expect(metStart.actief?.naam).toBe("Opening");
    expect(metStart.actief?.status).toBe("bezig");
    expect(metStart.volgende?.naam).toBe("Het gemeentehuis");

    const gestopt = stopVoortgang(gestart, "opening", 2000);
    const metStop = dashboardSamenvatting({
      sessie: sessie(),
      pakket,
      voortgang: gestopt,
    });

    expect(metStop.actief).toBeNull();
    expect(metStop.opdrachten[0]?.status).toBe("klaar");
    expect(metStop.klaar).toBe(1);
    expect(metStop.volgende?.naam).toBe("Het gemeentehuis");
  });

  test("de voortgang vult een draaiboek zonder gestarte spelleider", () => {
    const { definitie } = opzet();
    const gestart = startVoortgang(maakSpeelVoortgang(), "het-gemeentehuis", 1000);
    const samenvatting = dashboardSamenvatting({
      sessie: sessie(),
      definitie,
      state: null,
      voortgang: gestart,
    });

    expect(samenvatting.actief?.naam).toBe("Het gemeentehuis");
    expect(samenvatting.actief?.status).toBe("bezig");
    expect(samenvatting.opdrachten[0]?.status).toBe("teDoen");
    expect(samenvatting.opdrachten[1]?.status).toBe("bezig");
    expect(samenvatting.volgende?.naam).toBe("De test");
  });

  test("de spelleiderstand gaat voor de eenvoudige voortgang", () => {
    const { definitie, state } = opzet();
    const gestart = startOpdracht(state, "opening", 2000).state;
    const voortgang = startVoortgang(maakSpeelVoortgang(), "het-gemeentehuis", 1000);
    const samenvatting = dashboardSamenvatting({
      sessie: sessie(),
      definitie,
      state: gestart,
      voortgang,
    });

    expect(samenvatting.actief?.naam).toBe("Opening");
    expect(samenvatting.opdrachten[1]?.status).toBe("teDoen");
  });

  test("zonder spelleiderblok gebruikt het dashboard de opdrachten uit het pakket", () => {
    const { pakket } = parseWidm(WIDM);
    const samenvatting = dashboardSamenvatting({
      sessie: sessie(),
      definitie: null,
      state: null,
      pakket,
    });

    expect(samenvatting.opdrachten.map((item) => item.naam)).toEqual([
      "Opening",
      "Het gemeentehuis",
      "De test",
    ]);
    expect(samenvatting.totaal).toBe(3);
    expect(samenvatting.opdrachten[1]?.tools[0]?.naam).toBe("De kluis");
    expect(samenvatting.actief).toBeNull();
    expect(samenvatting.volgende?.naam).toBe("Opening");
    expect(samenvatting.pot).toBe(250);
    expect(samenvatting.potDoel).toBe(0);
    expect(samenvatting.spelers).toHaveLength(3);
  });
});
