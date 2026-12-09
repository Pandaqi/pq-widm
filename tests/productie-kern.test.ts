import { describe, expect, test } from "bun:test";
import {
  PRODUCTIE_PROEF_STAPPEN,
  PRODUCTIE_TAAK_STATUSSEN,
  bibliotheekVoorLeeftijd,
  formatteerProductieDuur,
  groepsadvies,
  isProductieSessie,
  leesProductieState,
  leeftijdsvariant,
  maakBudget,
  maakMateriaallijst,
  maakProductiePlanning,
  maakProductieState,
  metProductieInstellingen,
  productieDefinitieVanPakket,
  productieWaarschuwingen,
  proefKlaar,
  proefStappen,
  samenvoegPapier,
  schrijfLogboek,
  schrijfTerugblik,
  startProef,
  voegPapierGroepToe,
  zetChecklist,
  zetProductieInstelling,
  zetProefStap,
  zetTaak,
  type ProductieDefinitie,
} from "../src/core/productie";
import { BIBLIOTHEEK } from "../src/core/bibliotheek";
import { parseWidm } from "../src/core/widm";

const PAKKET = `# Pakket
Naam => Productieavond
Thema => klassiek

# Spelers
## Noor
## Bram
## Jada
## Tiamo

# Mol
## Noor

# Opdrachten
## Het gemeentehuis
Tijd => 20m
Materiaal => 4 enveloppen | 1 kluis | 2 sleutels
Crew => Tiamo (spelleider) | Noor (camera)
Opzet => >
  Zet de kluis in de hal.
  Test de code voordat de spelers binnenkomen.
Reserve => >
  Bij regen: gebruik de gang in plaats van de tuin.
Checklist => kluis testen | enveloppen vullen
Print => briefgeld | molboekjes
Binnen => Nee
### Timer
Duur => 20m
### Code
#### hek
Code => 4711

## De test
Tijd => 15m
Materiaal => 8 testformulieren
Crew => Bram (spelleider)
Binnen => Ja
### Test
#### Wie is de mol?
Antwoorden => Noor | Bram
Correct => Noor

### Productie
Locatie => Buurthuis De Brug
Binnen => Ja
Crew => Tiamo | Noor | Bram
Budget => 150
Print => briefgeld | jokers | molboekjes
Checklist => kluis testen | enveloppen vullen | geluid testen
Leeftijd => 12-16
Groep => 40
Teams => 4
Presentatoren => 2
Vergunning => Nee
EHBO => Bram
Verzekering => Ja
Weer => Droog
Bereikbaarheid => Bus 5, halte kerk
Noodplan => >
  Bel 112. Verzamel de groep bij de ingang.

#### Taak: kluis testen
Wie => Bram
Wanneer => 18:00
Status => Open

#### Materiaal: enveloppen
Aantal => 4
Waar => balie
Opdracht => Het gemeentehuis
Status => Klaar

#### Crew: Tiamo
Rol => Spelleider
Telefoon => 0612345678
Status => Klaar

#### Locatie: Buurthuis De Brug
Adres => Dorpsstraat 1
Binnen => Ja
Parkeren => Ja
OV => Bus 5
Toegankelijk => Ja
Vergunning => Nee
Status => Klaar

#### Checklist: geluid testen
Klaar => Nee
Wie => Noor

#### Budgetpost: briefgeld
Bedrag => 25
Soort => Kost
Status => Open
`;

const T0 = new Date(2026, 11, 8, 18, 0, 0, 0).getTime();

function pakket() {
  return parseWidm(PAKKET).pakket;
}

function definitie(): ProductieDefinitie {
  return productieDefinitieVanPakket(pakket());
}

describe("de productiedefinitie", () => {
  test("leest het Productie-blok en de opdrachtregels", () => {
    const def = definitie();
    expect(def.naam).toBe("Productie");
    expect(def.locatie).toBe("Buurthuis De Brug");
    expect(def.binnen).toBe(true);
    expect(def.budget).toBe(150);
    expect(def.leeftijd).toBe("12-16");
    expect(def.groep).toBe(40);
    expect(def.teams).toBe(4);
    expect(def.presentatoren).toBe(2);
    expect(def.ehbo).toBe("Bram");
    expect(def.verzekering).toBe(true);
    expect(def.weer).toBe("Droog");
    expect(def.problemen).toEqual([]);
  });

  test("elk draaiboekitem heeft tijd, materiaal, crew, opzet en reserve", () => {
    const def = definitie();
    expect(def.draaiboek).toHaveLength(2);
    const eerste = def.draaiboek[0]!;
    expect(eerste.naam).toBe("Het gemeentehuis");
    expect(eerste.tijdMs).toBe(20 * 60_000);
    expect(eerste.materiaal).toEqual([
      "4 enveloppen",
      "1 kluis",
      "2 sleutels",
    ]);
    expect(eerste.crew).toHaveLength(2);
    expect(eerste.opzet).toContain("Zet de kluis in de hal.");
    expect(eerste.reserve).toContain("Bij regen");
    expect(eerste.checklist).toContain("kluis testen");
    expect(eerste.print).toContain("briefgeld");
    expect(eerste.binnen).toBe(false);
  });

  test("zonder Productie-blok blijven de opdrachten en standaardwaarden staan", () => {
    const tekst = PAKKET.replace(/### Productie[\s\S]*$/, "### Timer\nDuur => 5m\n");
    const def = productieDefinitieVanPakket(parseWidm(tekst).pakket);
    expect(def.draaiboek).toHaveLength(2);
    expect(def.leeftijd).toBe("16+");
    expect(def.groep).toBe(0);
    expect(def.budget).toBe(0);
  });

  test("een onbekende leeftijd valt terug op 16+", () => {
    const tekst = PAKKET.replace("Leeftijd => 12-16", "Leeftijd => 99+");
    const def = productieDefinitieVanPakket(parseWidm(tekst).pakket);
    expect(def.leeftijd).toBe("16+");
  });
});

describe("planning en materiaal", () => {
  test("de planning telt de tijden op vanaf de start van de avond", () => {
    const rijen = maakProductiePlanning(definitie(), T0);
    expect(rijen).toHaveLength(2);
    expect(rijen[0]!.startMs).toBe(T0);
    expect(rijen[1]!.startMs).toBe(T0 + 20 * 60_000);
    expect(rijen[1]!.eindMs).toBe(T0 + 35 * 60_000);
    expect(formatteerProductieDuur(rijen[0]!.duurMs)).toBe("20 min");
  });

  test("de materiaallijst telt aantallen en vult de bewaarplek aan", () => {
    const lijst = maakMateriaallijst(definitie());
    const enveloppen = lijst.find((regel) => regel.naam === "enveloppen");
    expect(enveloppen).toBeDefined();
    expect(enveloppen!.aantal).toBe(4);
    expect(enveloppen!.waar).toBe("balie");
    expect(enveloppen!.opdrachten).toEqual(["Het gemeentehuis"]);
    expect(lijst.find((regel) => regel.naam === "kluis")!.aantal).toBe(1);
    expect(lijst.find((regel) => regel.naam === "testformulieren")!.aantal).toBe(
      8,
    );
  });

  test("een materiaalrecord zonder opdrachtregel komt ook in de lijst", () => {
    const tekst = PAKKET.replace(
      "#### Budgetpost: briefgeld",
      "#### Materiaal: touw\nAantal => 3\nWaar => kast\n\n#### Budgetpost: briefgeld",
    );
    const lijst = maakMateriaallijst(
      productieDefinitieVanPakket(parseWidm(tekst).pakket),
    );
    expect(lijst.find((regel) => regel.naam === "touw")!.aantal).toBe(3);
  });

  test("het budget telt kosten en dekking en toont wat overblijft", () => {
    const tekst = PAKKET.replace(
      "#### Budgetpost: briefgeld\nBedrag => 25\nSoort => Kost\nStatus => Open",
      "#### Budgetpost: briefgeld\nBedrag => 25\nSoort => Kost\nStatus => Open\n\n#### Budgetpost: pot\nBedrag => 50\nSoort => Dekking\nStatus => Klaar",
    );
    const budget = maakBudget(
      productieDefinitieVanPakket(parseWidm(tekst).pakket),
    );
    expect(budget.inkoop).toBe(25);
    expect(budget.dekking).toBe(200);
    expect(budget.rest).toBe(175);
    expect(budget.tekort).toBe(0);
  });
});

describe("groep en leeftijd", () => {
  test("het groepsadvies volgt de tabel uit de specificatie", () => {
    expect(groepsadvies(4).teams).toBe(1);
    expect(groepsadvies(4).crewNodig).toBe(false);
    expect(groepsadvies(12).teams).toBe(2);
    expect(groepsadvies(40).teams).toBe(4);
    expect(groepsadvies(40).spelleiders).toBe(2);
    expect(groepsadvies(40).waarschuwing).toBeNull();
    expect(groepsadvies(60).teams).toBe(8);
    expect(groepsadvies(60).waarschuwing).toContain("40");
    expect(groepsadvies(90).aanpak).toContain("draaiboek");
  });

  test("de leeftijdsvariant past geld, dilemma's en veiligheid aan", () => {
    expect(leeftijdsvariant("8-12").geld).toBe(false);
    expect(leeftijdsvariant("8-12").dilemmas).toBe(false);
    expect(leeftijdsvariant("8-12").korteOpdrachten).toBe(true);
    expect(leeftijdsvariant("12-16").teams).toBe(true);
    expect(leeftijdsvariant("12-16").alcohol).toBe(false);
    expect(leeftijdsvariant("16+").geld).toBe(true);
    expect(leeftijdsvariant("16+").dilemmas).toBe(true);
    expect(leeftijdsvariant("familie").uitsluiting).toBe(false);
  });

  test("de leeftijdsfilter maakt de bibliotheek kleiner en veiliger", () => {
    const klein = bibliotheekVoorLeeftijd("8-12");
    expect(klein.length).toBeLessThan(BIBLIOTHEEK.length);
    expect(klein.every((kaart) => kaart.categorie !== "Geld")).toBe(true);
    expect(
      klein.every(
        (kaart) =>
          !kaart.tags.includes("donker") &&
          !kaart.tags.includes("hoogte") &&
          !kaart.tags.includes("durven"),
      ),
    ).toBe(true);
    expect(bibliotheekVoorLeeftijd("16+")).toHaveLength(BIBLIOTHEEK.length);
  });

  test("een buitenopdracht zonder binnenalternatief geeft een waarschuwing", () => {
    const def = definitie();
    def.draaiboek[0]!.binnen = false;
    def.draaiboek[0]!.reserve = "";
    const waarschuwingen = productieWaarschuwingen(def);
    expect(
      waarschuwingen.some((tekst) =>
        tekst.includes("geen binnenalternatief"),
      ),
    ).toBe(true);
  });

  test("een grote groep en een ontbrekende EHBO geven een waarschuwing", () => {
    const def = definitie();
    def.groep = 60;
    def.teams = 4;
    def.ehbo = "";
    const waarschuwingen = productieWaarschuwingen(def).join(" ");
    expect(waarschuwingen).toContain("40");
    expect(waarschuwingen).toContain("EHBO");
  });
});

describe("de productiestand", () => {
  test("groep, teams en presentatoren beginnen bij de definitie en zijn instelbaar", () => {
    const state = maakProductieState(definitie(), { nu: T0 });
    expect(state.groep).toBe(40);
    expect(state.teams).toBe(4);
    expect(state.presentatoren).toBe(2);

    const groter = zetProductieInstelling(state, "groep", 50, T0 + 1000);
    expect(groter.groep).toBe(50);
    expect(groter.log.at(-1)!.tekst).toContain("50");

    const meerTeams = zetProductieInstelling(groter, "teams", 8, T0 + 2000);
    expect(meerTeams.teams).toBe(8);

    const meerHosts = zetProductieInstelling(
      meerTeams,
      "presentatoren",
      3,
      T0 + 3000,
    );
    expect(meerHosts.presentatoren).toBe(3);

    const geenHost = zetProductieInstelling(
      meerHosts,
      "presentatoren",
      0,
      T0 + 4000,
    );
    expect(geenHost.presentatoren).toBe(1);
    expect(
      zetProductieInstelling(geenHost, "groep", Number.NaN, T0 + 5000),
    ).toBe(geenHost);
  });

  test("de ingestelde aantallen sturen het advies en de waarschuwingen", () => {
    const basis = maakProductieState(definitie(), { nu: T0 });
    const aangepast = metProductieInstellingen(definitie(), {
      ...basis,
      groep: 50,
      teams: 8,
      presentatoren: 3,
    });
    expect(aangepast.groep).toBe(50);
    expect(aangepast.teams).toBe(8);
    expect(aangepast.presentatoren).toBe(3);
    expect(groepsadvies(aangepast.groep).teams).toBe(8);
    expect(productieWaarschuwingen(aangepast).join(" ")).toContain("40");
    expect(definitie().groep).toBe(40);
  });

  test("de checklist begint leeg en onthoudt wat is afgevinkt", () => {
    const state = maakProductieState(definitie(), { nu: T0 });
    expect(state.checklist["kluis testen"]).toBe(false);
    const na = zetChecklist(state, "kluis testen", true, T0 + 1000);
    expect(na.checklist["kluis testen"]).toBe(true);
    expect(na.log.at(-1)!.tekst).toContain("kluis testen");
    const terug = zetChecklist(na, "kluis testen", false, T0 + 2000);
    expect(terug.checklist["kluis testen"]).toBe(false);
  });

  test("de taakstanden volgen de vaste lijst en komen in het log", () => {
    expect(PRODUCTIE_TAAK_STATUSSEN).toEqual(["open", "bezig", "klaar"]);
    const state = maakProductieState(definitie(), { nu: T0 });
    expect(state.taken["kluis testen"]).toBe("open");
    const na = zetTaak(state, "kluis testen", "klaar", T0 + 1000);
    expect(na.taken["kluis testen"]).toBe("klaar");
    expect(na.log.at(-1)!.tekst).toContain("klaar");
    const fout = zetTaak(na, "kluis testen", "vergeten" as never, T0 + 2000);
    expect(fout.taken["kluis testen"]).toBe("klaar");
  });

  test("de generale repetitie heeft vaste stappen en is pas klaar als alles is gedaan", () => {
    expect(PRODUCTIE_PROEF_STAPPEN.length).toBe(5);
    const state = maakProductieState(definitie(), { nu: T0 });
    expect(proefStappen()).toHaveLength(5);
    let bezig = startProef(state, T0 + 1000);
    expect(bezig.proef.gestartOp).toBe(T0 + 1000);
    for (const stap of PRODUCTIE_PROEF_STAPPEN) {
      bezig = zetProefStap(bezig, stap.id, true, T0 + 2000);
    }
    expect(proefKlaar(bezig)).toBe(true);
  });

  test("een papieren groep wordt later samengevoegd", () => {
    const state = maakProductieState(definitie(), { nu: T0 });
    const metGroep = voegPapierGroepToe(
      state,
      { groep: "Team rood", score: 12, notitie: "Papieren test" },
      T0 + 1000,
    );
    expect(metGroep.papier).toHaveLength(1);
    const samen = samenvoegPapier(metGroep, T0 + 2000);
    expect(samen.papier).toHaveLength(0);
    expect(samen.log.at(-1)!.tekst).toContain("Team rood");
    expect(samen.log.at(-1)!.tekst).toContain("12");
  });

  test("het logboek en de terugblik zijn tekst met koppen", () => {
    const state = zetChecklist(
      maakProductieState(definitie(), { nu: T0 }),
      "geluid testen",
      true,
      T0 + 1000,
    );
    const log = schrijfLogboek(state);
    expect(log).toContain("# Logboek");
    expect(log).toContain("geluid testen");
    expect(log).toContain("Groep: 40");
    expect(log).toContain("Teams: 4");

    const terugblik = schrijfTerugblik(definitie(), {
      ...state,
      terugblik: {
        duurder: "De test duurde langer.",
        werkteNiet: "De printer.",
        volgendeKeer: "Eerder printen.",
      },
    });
    expect(terugblik).toContain("# Terugblik");
    expect(terugblik).toContain("40 spelers");
    expect(terugblik).toContain("4 teams");
    expect(terugblik).toContain("De test duurde langer.");
    expect(terugblik).toContain("De printer.");
    expect(terugblik).toContain("Eerder printen.");
  });

  test("een kapotte stand wordt veilig ingelezen", () => {
    const basis = maakProductieState(definitie(), { nu: T0 });
    const state = leesProductieState(basis, {
      checklist: "geen",
      taken: { "kluis testen": "vergeten" },
      proef: { stappen: "x" },
      papier: "x",
      log: "x",
    });
    expect(state.checklist["kluis testen"]).toBe(false);
    expect(state.taken["kluis testen"]).toBe("open");
    expect(state.papier).toEqual([]);
    expect(state.log).toEqual([]);
    expect(state.groep).toBe(40);
    expect(state.teams).toBe(4);
    expect(state.presentatoren).toBe(2);
  });

  test("een oude sessie zonder aantallen blijft leesbaar", () => {
    const basis = maakProductieState(definitie(), { nu: T0 });
    const { groep, teams, presentatoren, ...oud } = basis;
    void groep;
    void teams;
    void presentatoren;
    expect(
      isProductieSessie({ versie: 1, toolId: "productie", state: oud }),
    ).toBe(true);
    const gelezen = leesProductieState(basis, oud);
    expect(gelezen.groep).toBe(40);
    expect(gelezen.teams).toBe(4);
    expect(gelezen.presentatoren).toBe(2);
  });

  test("de ingestelde aantallen overleven een herlaad en blijven geldig", () => {
    const basis = maakProductieState(definitie(), { nu: T0 });
    const bewaard = leesProductieState(basis, {
      ...basis,
      groep: 55,
      teams: 6,
      presentatoren: 3,
    });
    expect(bewaard.groep).toBe(55);
    expect(bewaard.teams).toBe(6);
    expect(bewaard.presentatoren).toBe(3);

    const gecorrigeerd = leesProductieState(basis, {
      ...basis,
      groep: -3,
      teams: 2.8,
      presentatoren: 0,
    });
    expect(gecorrigeerd.groep).toBe(0);
    expect(gecorrigeerd.teams).toBe(2);
    expect(gecorrigeerd.presentatoren).toBe(1);
  });

  test("duren zijn leesbaar", () => {
    expect(formatteerProductieDuur(20 * 60_000)).toBe("20 min");
    expect(formatteerProductieDuur(90 * 60_000)).toBe("1 u 30 min");
    expect(formatteerProductieDuur(0)).toBe("0 min");
  });
});
