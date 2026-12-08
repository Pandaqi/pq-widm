import { describe, expect, test } from "bun:test";
import {
  PRINT_SOORTEN,
  maakPrintHtml,
  type PrintSoort,
} from "../src/core/pakketten/print";
import { parseWidm } from "../src/core/widm";

const TEKST = `# Pakket
Naam => Printavond
Thema => basis
# Spelers
## Tiamo
Code => A1B2
## Noor
Code => C3D4
## Bram
Code => E5F6
## Jada
Code => G7H8
# Opdrachten
## Het gemeentehuis
Intro => Zoek de code van het hek.
Pot => 500
### Timer
Duur => 20m
### Code
#### hek
Code => 4711
Pogingen => 3
Hint => Tel de jaartallen op.
#### kluis
Code => 1932
### Test
#### Wie was er als eerste?
Antwoorden => Tiamo | Noor
Correct => Noor
`;

const pakket = parseWidm(TEKST).pakket;

function html(soort: PrintSoort, opties = {}): string {
  return maakPrintHtml(pakket, soort, opties);
}

describe("printmateriaal", () => {
  test("de zes soorten zijn allemaal beschikbaar", () => {
    expect(PRINT_SOORTEN).toEqual([
      "draaiboek",
      "spelers",
      "codekaarten",
      "hintkaarten",
      "qr",
      "testvel",
    ]);
    for (const soort of PRINT_SOORTEN) {
      expect(html(soort).length).toBeGreaterThan(500);
    }
  });

  test("alles is A4, zwart-wit en zonder scripts", () => {
    for (const soort of PRINT_SOORTEN) {
      const pagina = html(soort);
      expect(pagina).toContain("<!doctype html>");
      expect(pagina).toContain('lang="nl"');
      expect(pagina).toContain("@page");
      expect(pagina).toContain("size: A4");
      expect(pagina).toContain("@media print");
      expect(pagina).toContain("color: #000");
      expect(pagina).not.toContain("<script");
      expect(pagina).not.toContain("background: #111");
    }
  });

  test("het draaiboek toont opdrachten, tools en de duur", () => {
    const pagina = html("draaiboek");
    expect(pagina).toContain("Printavond");
    expect(pagina).toContain("Het gemeentehuis");
    expect(pagina).toContain("Timer");
    expect(pagina).toContain("20");
    expect(pagina).toContain("Zoek de code van het hek.");
  });

  test("de spelerslijst toont namen en rolcodes, alleen voor de spelleider", () => {
    const pagina = html("spelers");
    expect(pagina).toContain("Spelerslijst");
    expect(pagina).toContain("alleen voor de spelleider");
    for (const naam of ["Tiamo", "Noor", "Bram", "Jada"]) {
      expect(pagina).toContain(naam);
    }
    expect(pagina).toContain("A1B2");
  });

  test("codekaarten tonen slot, code, hint en pogingen", () => {
    const pagina = html("codekaarten");
    expect(pagina).toContain("hek");
    expect(pagina).toContain("4711");
    expect(pagina).toContain("Tel de jaartallen op.");
    expect(pagina).toContain("3");
    expect(pagina).toContain("Codekaart");
  });

  test("hintkaarten en het testvel bevatten de juiste inhoud", () => {
    const hints = html("hintkaarten");
    expect(hints).toContain("Hintkaart");
    expect(hints).toContain("Tel de jaartallen op.");

    const testvel = html("testvel");
    expect(testvel).toContain("Wie was er als eerste?");
    expect(testvel).toContain("Correctiesleutel");
    expect(testvel).toContain("Noor");
  });

  test("de QR-poster toont de QR, de link en een scaninstructie", () => {
    const pagina = html("qr", {
      qr: "data:image/png;base64,AAAA",
      link: "https://widm.pandaqi.com/speler?kamer=4F7K2M",
    });
    expect(pagina).toContain("data:image/png;base64,AAAA");
    expect(pagina).toContain("Scan mij");
    expect(pagina).toContain("4F7K2M");
    expect(pagina).toContain('alt="QR-code"');
  });

  test("zonder QR toont de poster een nette uitleg in plaats van een leeg vlak", () => {
    const pagina = html("qr", { link: "https://voorbeeld.nl" });
    expect(pagina).toContain("https://voorbeeld.nl");
    expect(pagina).toContain("QR");
  });

  test("HTML in het pakket wordt ontsmet", () => {
    const gevaarlijk = parseWidm(`# Pakket
Naam => <img src=x onerror=alert(1)>
# Spelers
## Aap
## Noot
## Mies
## Teun
# Opdrachten
## <b>Kop</b>
### Timer
`).pakket;
    const pagina = maakPrintHtml(gevaarlijk, "draaiboek");
    expect(pagina).not.toContain("<img src=x");
    expect(pagina).toContain("&lt;img");
  });
});
