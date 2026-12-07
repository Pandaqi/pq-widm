import { describe, expect, test } from "bun:test";
import { laadPakket } from "../src/core/package-runtime";
import { ToolRegistry } from "../src/core/tool-registry";
import { parseWidm } from "../src/core/widm";
import { codeModule, maakCode } from "../src/tools/code";
import { maakOpslag, maakUi } from "./helpers";

const PAKKET = `# Pakket
Naam => Codeavond
Thema => basis

# Opdrachten
## De avond
### Code
Naam => De kluis
Afsluiten => Handmatig

#### Slot: hek
Kop => Het hek
Code => 4711
`;

interface CodeOverrideStart {
  samenvatting: string;
  slots: number;
  voor: string;
  na: string;
  root: string | undefined;
}

interface CodeOverrideGlobals {
  __codeOverride: CodeOverrideStart | undefined;
}

const globals = globalThis as unknown as CodeOverrideGlobals;

describe("een eigen pakketweergave voor code", () => {
  test("krijgt de codekern als brug en kan een antwoord doorgeven", () => {
    globals.__codeOverride = undefined;
    const { pakket } = parseWidm(PAKKET);
    const tool = pakket.opdrachten[0]!.tools[0]!;
    const code = maakCode(tool.waarden, tool.records);
    const registry = new ToolRegistry();
    registry.registerBuiltin(codeModule);
    const root = { dataset: { test: "ja" } } as unknown as HTMLElement;
    const geladen = laadPakket({
      packageId: "code-uitzicht",
      packageName: "Codeuitzicht",
      bestand: "code-uitzicht.widmpakket",
      code: `
        app.override("code", {
          start(ctx) {
            const voor = ctx.tool.state();
            ctx.tool.command("antwoord", "4711");
            const na = ctx.tool.state();
            globalThis.__codeOverride = {
              samenvatting: ctx.tool.summary(),
              slots: Array.isArray(ctx.waarden.records)
                ? ctx.waarden.records.length
                : 0,
              voor: voor.fase,
              na: na.fase,
              root: ctx.root.dataset.test
            };
          }
        });
      `,
      trusted: true,
      root: {} as HTMLElement,
      sessie: null,
      opslag: maakOpslag(),
      ui: maakUi(),
    });
    registry.addPackage(geladen);

    registry.startPackageOverride(
      "code-uitzicht",
      "code",
      registry.maakBridge(code),
      null,
      { ...tool.waarden, records: tool.records },
      root,
    );

    const uitkomst = globals.__codeOverride as CodeOverrideStart | undefined;
    expect(uitkomst).toEqual({
      samenvatting: "De kluis · slot 1 van 1",
      slots: 1,
      voor: "invoer",
      na: "vrijgave",
      root: "ja",
    });
    registry.removePackage("code-uitzicht");
  });
});
