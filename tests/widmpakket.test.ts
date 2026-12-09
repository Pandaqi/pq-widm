import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { bouwPakketOpties } from "../src/app/pakket-import";
import { laadPakketMetVraag } from "../src/core/package-runtime";
import { ToolRegistry } from "../src/core/tool-registry";
import { parseWidm, serialiseerWidm } from "../src/core/widm";
import { leesWidmpakket, PakketZipError } from "../src/core/widmpakket";
import { maakOpslag, maakUi } from "./helpers";
import { maakZip } from "../scripts/zip";

const fixture = new URL(
  "../examples/pakketten/de-verdwenen-burgemeester/demo.widm-pakket",
  import.meta.url,
);

describe("echte .widm-pakket-fixture", () => {
  test("leest pakket.widm en code/main.js uit de zip", async () => {
    const inhoud = await leesWidmpakket(readFileSync(fixture));
    expect(inhoud.tekst).toContain("# Pakket");
    expect(inhoud.tekst).toContain("Naam => De Verdwenen Burgemeester");
    expect(inhoud.code).toContain("app.addTool");
    expect(inhoud.bestanden["code/main.js"]).toBeDefined();
  });

  test("zonder pakketcode is de eigen tool onbekend maar blijft het leesbaar", async () => {
    const inhoud = await leesWidmpakket(readFileSync(fixture));
    const resultaat = parseWidm(inhoud.tekst);

    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "ONBEKENDE_TOOL",
    );
    const tool = resultaat.pakket.opdrachten
      .flatMap((opdracht) => opdracht.tools)
      .find((item) => item.typeNaam === "Hallo-hulpmiddel");
    expect(tool?.type).toBe("hallo-hulpmiddel");
    expect(tool?.extra.Tekst).toBe("Hallo vanaf de pakketcode.");
  });

  test("leest een datapakket zonder code/main.js", async () => {
    const bytes = maakZip({
      "pakket.widm": "# Pakket\nNaam => Alleen data\nThema => basis\n",
    });
    const inhoud = await leesWidmpakket(bytes);
    expect(inhoud.code).toBeUndefined();
    expect(parseWidm(inhoud.tekst).diagnoses).toEqual([]);
  });

  test("weigert een lege of kapotte zip", async () => {
    await expect(leesWidmpakket(new Uint8Array())).rejects.toThrow(
      PakketZipError,
    );
    await expect(
      leesWidmpakket(new Uint8Array([1, 2, 3])),
    ).rejects.toThrow(PakketZipError);
  });

  test("weigert een pad buiten het pakket", async () => {
    const bytes = maakZip({
      "pakket.widm": "# Pakket\nNaam => Test\n",
      "../buiten.txt": "nee",
    });
    await expect(leesWidmpakket(bytes)).rejects.toThrow(PakketZipError);
  });
});

describe("fixture end-to-end door de trustloader", () => {
  test("vraagt toestemming, registreert de tool en start met .widm-waarden", async () => {
    const inhoud = await leesWidmpakket(readFileSync(fixture));
    const root = {
      textContent: "",
      classList: { add() {} },
    } as unknown as HTMLElement;
    const ui = maakUi(true);
    const registry = new ToolRegistry();

    const pakket = await laadPakketMetVraag({
      packageId: "demo-fixture",
      packageName: "De Verdwenen Burgemeester",
      bestand: "demo.widm-pakket",
      code: inhoud.code ?? "",
      root,
      opslag: maakOpslag(),
      ui,
    });

    expect(ui.vragen).toEqual(["Dit pakket bevat code. Vertrouw je het?"]);
    registry.addPackage(pakket);
    expect(registry.getSchema("hallo-tool")?.sleutels.Tekst?.type).toBe("tekst");

    const resultaat = parseWidm(inhoud.tekst, bouwPakketOpties(pakket));
    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.spelers.map((speler) => speler.naam)).toEqual([
      "Tiamo",
      "Noor",
      "Bram",
      "Jada",
    ]);
    const hallo = resultaat.pakket.opdrachten
      .flatMap((opdracht) => opdracht.tools)
      .find((tool) => tool.type === "hallo-tool");
    const waarden = hallo?.waarden ?? {};
    expect(waarden.Tekst).toBe("Hallo vanaf de pakketcode.");

    const geexporteerd = serialiseerWidm(resultaat.pakket, {
      schemas: bouwPakketOpties(pakket).schemas,
    });
    expect(geexporteerd).toContain("Tekst => Hallo vanaf de pakketcode.");

    const started = registry.startPackageTool(
      "demo-fixture",
      "hallo-tool",
      null,
      waarden,
    );
    expect(started.summary()).toBe("Hallo-hulpmiddel uit code");
    expect(root.textContent).toBe("Hallo vanaf de pakketcode.");
    expect(pakket.css[0]).toContain(".hallo-tool");

    started.stop();
    registry.removePackage("demo-fixture");
  });

  test("annuleren voert geen code uit", async () => {
    const inhoud = await leesWidmpakket(readFileSync(fixture));
    const ui = maakUi(false);

    await expect(
      laadPakketMetVraag({
        packageId: "demo-geannuleerd",
        code: inhoud.code ?? "",
        root: {} as HTMLElement,
        opslag: maakOpslag(),
        ui,
      }),
    ).rejects.toThrow("Dit pakket bevat code. Vertrouw je het?");
  });
});
