import { describe, expect, test } from "bun:test";
import { ToolRegistry } from "../src/core/tool-registry";
import { laadPakket } from "../src/core/package-runtime";
import { timerModule } from "../src/tools/timer";
import { maakContext, maakOpslag, maakUi } from "./helpers";

function maakPakketCode(id = "eigen-tool"): string {
  return `
    app.addTool({
      id: "${id}",
      naam: "Eigen tool",
      start() {}
    });
  `;
}

function laadTestPakket(
  packageId: string,
  code: string,
  registry: ToolRegistry,
  trusted = true,
) {
  const pakket = laadPakket({
    packageId,
    packageName: packageId,
    code,
    trusted,
    root: {} as HTMLElement,
    opslag: maakOpslag(),
    ui: maakUi(),
  });
  registry.addPackage(pakket);
  return pakket;
}

describe("ToolRegistry", () => {
  test("registreert en start een ingebouwde tool", () => {
    const registry = new ToolRegistry();
    registry.registerBuiltin(timerModule);

    expect(registry.listBuiltins().map((meta) => meta.id)).toEqual(["timer"]);
    expect(registry.getSchema("timer")).toBe(timerModule.schema);
    expect(registry.getSchema("bestaat-niet")).toBeUndefined();

    const timer = registry.createBuiltin("timer", maakContext(), { duur: "1m" });
    expect(timer.summary()).toContain("01:00");
    timer.commands?.start?.();
    expect(timer.state()).toMatchObject({ loopt: true });
  });

  test("weigert een dubbele ingebouwde id", () => {
    const registry = new ToolRegistry();
    registry.registerBuiltin(timerModule);
    expect(() => registry.registerBuiltin(timerModule)).toThrow(
      'Tool "timer" is al ingebouwd.',
    );
  });

  test("weigert ingebouwde metadata die ontbreekt", () => {
    const registry = new ToolRegistry();
    expect(() => registry.registerBuiltin({} as never)).toThrow(
      "registerBuiltin verwacht metadata op de module.",
    );
  });

  test("startPackageTool gebruikt de root van de view", () => {
    const registry = new ToolRegistry();
    const pakket = laadTestPakket(
      "pakket-root",
      `app.addTool({
        id: "root-tool",
        naam: "Root-tool",
        start(ctx) { ctx.root.textContent = "gestart"; }
      });`,
      registry,
    );
    const root = { textContent: "" } as unknown as HTMLElement;

    const gestart = registry.startPackageTool(
      pakket.packageId,
      "root-tool",
      null,
      {},
      root,
    );
    expect(root.textContent).toBe("gestart");
    gestart.stop();
  });

  test("voegt een pakket atomisch toe en ruimt het weer op", () => {
    const registry = new ToolRegistry();
    registry.registerBuiltin(timerModule);
    const pakket = laadTestPakket("pakket-1", maakPakketCode(), registry);

    expect(registry.getPackage("pakket-1")).toBe(pakket);
    expect(registry.allMeta().map((meta) => meta.id)).toContain("eigen-tool");
    expect(registry.listPackages()[0]?.tools[0]?.familie).toBe("pakket");
    expect(registry.getSchema("eigen-tool")).toEqual({
      sleutels: {},
      records: {},
    });

    registry.removePackage("pakket-1");
    expect(registry.getPackage("pakket-1")).toBeUndefined();
    expect(registry.getSchema("eigen-tool")).toBeUndefined();
  });

  test("een id-conflict met een ingebouwde tool laat niets achter", () => {
    const registry = new ToolRegistry();
    registry.registerBuiltin(timerModule);

    expect(() =>
      laadTestPakket("pakket-conflict", maakPakketCode("timer"), registry),
    ).toThrow('Tool-id "timer" is al in gebruik; kies een unieke id.');
    expect(registry.getPackage("pakket-conflict")).toBeUndefined();
  });

  test("twee pakketten kunnen niet dezelfde tool-id hebben", () => {
    const registry = new ToolRegistry();
    laadTestPakket("pakket-a", maakPakketCode("gedeeld"), registry);

    expect(() =>
      laadTestPakket("pakket-b", maakPakketCode("gedeeld"), registry),
    ).toThrow('Tool-id "gedeeld" is al in gebruik; kies een unieke id.');
    expect(registry.getPackage("pakket-b")).toBeUndefined();
  });

  test("override moet naar een ingebouwde tool wijzen", () => {
    const registry = new ToolRegistry();
    registry.registerBuiltin(timerModule);

    expect(() =>
      laadTestPakket(
        "pakket-override",
        `app.override("bestaat-niet", { start() {} });`,
        registry,
      ),
    ).toThrow('Override "bestaat-niet" verwijst niet naar een ingebouwde tool.');
    expect(registry.getPackage("pakket-override")).toBeUndefined();
  });
});
