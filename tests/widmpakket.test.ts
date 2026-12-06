import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { strToU8, zipSync } from "fflate";
import { leesMiniPakket } from "../src/app/pakket-import";
import { laadPakketMetVraag } from "../src/core/package-runtime";
import { ToolRegistry } from "../src/core/tool-registry";
import {
  leesWidmpakket,
  PakketZipError,
} from "../src/core/widmpakket";
import { maakOpslag, maakUi } from "./helpers";

const fixture = new URL("../pakketten/demo/demo.widmpakket", import.meta.url);

describe("echte .widmpakket-fixture", () => {
  test("leest pakket.widm en code/main.js uit de zip", () => {
    const inhoud = leesWidmpakket(readFileSync(fixture));
    expect(inhoud.tekst).toContain("# Pakket => Demo met code");
    expect(inhoud.code).toContain("app.addTool");
    expect(inhoud.bestanden["code/main.js"]).toBeDefined();
  });

  test("de minimale metadata leest de pakkettool en zijn waarde", () => {
    const inhoud = leesWidmpakket(readFileSync(fixture));
    const mini = leesMiniPakket(inhoud.tekst);
    expect(mini.naam).toBe("Demo met code");
    expect(mini.thema).toBe("basis");
    expect(mini.tools["hallo-tool"]?.Tekst).toBe(
      "Hallo vanaf de pakketcode.",
    );
  });

  test("leest een datapakket zonder code/main.js", () => {
    const bytes = zipSync({
      "pakket.widm": strToU8("# Pakket => Alleen data\nThema => basis\n"),
    });
    const inhoud = leesWidmpakket(bytes);
    expect(inhoud.code).toBeUndefined();
    expect(inhoud.bestanden["pakket.widm"]).toBeDefined();
  });

  test("weigert een lege of kapotte zip", () => {
    expect(() => leesWidmpakket(new Uint8Array())).toThrow(PakketZipError);
    expect(() => leesWidmpakket(new Uint8Array([1, 2, 3]))).toThrow(
      PakketZipError,
    );
  });
});

describe("fixture end-to-end door de trustloader", () => {
  test("vraagt toestemming, registreert de tool en start met .widm-waarden", async () => {
    const inhoud = leesWidmpakket(readFileSync(fixture));
    const mini = leesMiniPakket(inhoud.tekst);
    const root = { textContent: "", classList: { add() {} } } as unknown as HTMLElement;
    const ui = maakUi(true);
    const registry = new ToolRegistry();

    const pakket = await laadPakketMetVraag({
      packageId: "demo-fixture",
      packageName: mini.naam,
      bestand: "demo.widmpakket",
      code: inhoud.code ?? "",
      root,
      opslag: maakOpslag(),
      ui,
    });

    expect(ui.vragen).toEqual(["Dit pakket laadt code. Vertrouw je het?"]);
    registry.addPackage(pakket);
    expect(registry.getSchema("hallo-tool")?.sleutels.Tekst?.type).toBe("tekst");

    const started = registry.startPackageTool(
      "demo-fixture",
      "hallo-tool",
      null,
      mini.tools["hallo-tool"],
    );
    expect(started.summary()).toBe("Hallo-tool uit code");
    expect(root.textContent).toBe("Hallo vanaf de pakketcode.");
    expect(pakket.css[0]).toContain(".hallo-tool");

    started.stop();
    registry.removePackage("demo-fixture");
  });

  test("annuleren voert geen code uit", async () => {
    const inhoud = leesWidmpakket(readFileSync(fixture));
    const ui = maakUi(false);

    await expect(
      laadPakketMetVraag({
        packageId: "demo-geannuleerd",
        code: inhoud.code ?? "",
        root: {} as HTMLElement,
        opslag: maakOpslag(),
        ui,
      }),
    ).rejects.toThrow("Dit pakket laadt code. Vertrouw je het?");
  });
});
