import { describe, expect, test } from "bun:test";
import {
  PRODUCTIE_PRINT_SOORTEN,
  maakProductiePrintHtml,
} from "../src/core/productie";
import { parseWidm } from "../src/core/widm";

const TEKST = `# Pakket
Naam => Printavond
Thema => klassiek

# Spelers
## Tiamo
## Noor
## Bram
## Jada

# Mol
## Noor

# Opdrachten
## Het gemeentehuis
Tijd => 20m
Materiaal => 4 enveloppen | 1 kluis
Crew => Tiamo (spelleider) | Noor (camera)
Opzet => >
  Zet de kluis in de hal.
Reserve => >
  Bij regen: gebruik de gang.
Binnen => Nee

### Test
#### Wie was er als eerste?
Antwoorden => Tiamo | Noor
Correct => Noor

### Productie
Locatie => Buurthuis De Brug
Budget => 150
Print => briefgeld | jokers | molboekjes
Checklist => kluis testen | enveloppen vullen

#### Taak: kluis testen
Wie => Bram
Wanneer => 18:00
Status => Open

#### Materiaal: enveloppen
Aantal => 4
Waar => balie

#### Crew: Tiamo
Rol => Spelleider
Telefoon => 0612345678

#### Checklist: geluid testen
Klaar => Nee
Wie => Noor

#### Budgetpost: briefgeld
Bedrag => 25
Soort => Kost
`;

const pakket = parseWidm(TEKST).pakket;
const THEMA = {
  accent: "#1f5c40",
  accentTekst: "#ffffff",
  achtergrond: "#fffdf7",
  tekst: "#141414",
};

function html(soort: (typeof PRODUCTIE_PRINT_SOORTEN)[number], opties = {}) {
  return maakProductiePrintHtml(pakket, soort, { thema: THEMA, ...opties });
}

describe("het printcentrum", () => {
  test("alle soorten zijn beschikbaar en maken een printbaar document", () => {
    expect(PRODUCTIE_PRINT_SOORTEN).toEqual([
      "draaiboek",
      "pocket",
      "briefgeld",
      "jokers",
      "vrijstellingen",
      "enveloppen",
      "molboekjes",
      "testformulieren",
      "naamkaartjes",
      "bordjes",
      "checklist",
    ]);
    for (const soort of PRODUCTIE_PRINT_SOORTEN) {
      const pagina = html(soort);
      expect(pagina).toContain("<!doctype html>");
      expect(pagina).toContain('lang="nl"');
      expect(pagina).toContain("@page");
      expect(pagina).toContain("@media print");
      expect(pagina).not.toContain("<script");
      expect(pagina).toContain("Printavond");
    }
  });

  test("elke print gebruikt het thema en heeft snij- of vouwhints", () => {
    for (const soort of PRODUCTIE_PRINT_SOORTEN) {
      const pagina = html(soort);
      expect(pagina).toContain("#1f5c40");
      expect(pagina).toMatch(/snijlijn|vouw/);
    }
  });

  test("het draaiboek toont tijd, materiaal, crew en opzet", () => {
    const pagina = html("draaiboek");
    expect(pagina).toContain("Het gemeentehuis");
    expect(pagina).toContain("20 min");
    expect(pagina).toContain("4 enveloppen");
    expect(pagina).toContain("Tiamo (spelleider)");
    expect(pagina).toContain("Zet de kluis in de hal.");
    expect(pagina).toContain("Binnenalternatief");
  });

  test("de pocketversie is compacter dan het volledige draaiboek", () => {
    const volledig = html("draaiboek");
    const pocket = html("pocket");
    expect(volledig).toContain("font-size: 11pt");
    expect(pocket).toContain("font-size: 9pt");
    expect(pocket).toContain("Het gemeentehuis");
  });

  test("briefgeld heeft vier briefjes met snijlijnen", () => {
    const pagina = html("briefgeld");
    for (const bedrag of ["50", "100", "250", "500"]) {
      expect(pagina).toContain(`€ ${bedrag}`);
    }
    expect(pagina).toContain("snijlijn");
    expect(pagina).toContain("Knip");
  });

  test("jokers staan acht per vel met een unieke code", () => {
    const pagina = html("jokers");
    const codes = [...pagina.matchAll(/J-\d{2}/g)].map((match) => match[0]);
    expect(new Set(codes).size).toBe(8);
    expect(pagina).toContain("Joker");
  });

  test("vrijstellingen zijn groen, zwart en groep", () => {
    const pagina = html("vrijstellingen");
    expect(pagina).toContain("Groen");
    expect(pagina).toContain("Zwart");
    expect(pagina).toContain("Groep");
  });

  test("enveloppen hebben een vouwhint en een doel", () => {
    const pagina = html("enveloppen");
    expect(pagina).toContain("Vouw");
    expect(pagina).toContain("Molbrief");
    expect(pagina).toContain("Hint");
  });

  test("molboekjes zijn A5 en tonen naam en ronde", () => {
    const pagina = html("molboekjes");
    expect(pagina).toContain("size: A5");
    expect(pagina).toContain("Tiamo");
    expect(pagina).toContain("Ronde");
  });

  test("zonder namen blijven de molboekjes privé", () => {
    const pagina = html("molboekjes", { namen: false });
    expect(pagina).not.toContain("Tiamo");
    expect(pagina).toContain("Speler 1");
  });

  test("de testformulieren komen uit de testtool", () => {
    const pagina = html("testformulieren");
    expect(pagina).toContain("Wie was er als eerste?");
    expect(pagina).toContain("Tiamo");
    expect(pagina).toContain("Correctiesleutel");
  });

  test("naamkaartjes en bordjes hebben de juiste tekst", () => {
    const kaartjes = html("naamkaartjes");
    for (const naam of ["Tiamo", "Noor", "Bram", "Jada"]) {
      expect(kaartjes).toContain(naam);
    }
    expect(kaartjes).toContain("Vouw");

    const bordjes = html("bordjes");
    expect(bordjes).toContain("De test");
    expect(bordjes).toContain("De executie");
    expect(bordjes).toContain("Volg de pijl");
  });

  test("de checklist bevat taken, materiaal en afvinklijnen", () => {
    const pagina = html("checklist");
    expect(pagina).toContain("kluis testen");
    expect(pagina).toContain("4 enveloppen");
    expect(pagina).toContain("18:00");
    expect(pagina).toContain("afvinken");
  });

  test("HTML uit het pakket wordt ontsmet", () => {
    const gevaarlijk = parseWidm(`# Pakket
Naam => <img src=x onerror=alert(1)>
# Spelers
## Aap
## Noot
## Mies
## Teun
# Opdrachten
## <b>Kop</b>
Tijd => 5m
### Timer
`).pakket;
    const pagina = maakProductiePrintHtml(gevaarlijk, "draaiboek");
    expect(pagina).not.toContain("<img src=x");
    expect(pagina).toContain("&lt;img");
  });
});
