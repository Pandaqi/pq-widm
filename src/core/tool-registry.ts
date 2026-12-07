import { isGeldigId } from "./ids";
import type {
  GeladenPakket,
  GestartePakketTool,
} from "./package-runtime";
import { PakketRegistratieError } from "./registratie-app";
import type {
  PakketToolBridge,
  Sessie,
  ToolContext,
  ToolInstance,
  ToolMeta,
  ToolModule,
  ToolSchema,
} from "./types";

export interface PakketSamenvatting {
  id: string;
  naam: string;
  bestand: string;
  codeHash: string;
  tools: ToolMeta[];
  screens: { id: string; naam: string }[];
  overrides: string[];
}

/**
 * De registry is de enige plek die weet welke tools bestaan. Hij kent geen
 * UI en geen Svelte; de app kan hem later reactief spiegelen.
 */
export class ToolRegistry {
  private readonly builtIns = new Map<string, ToolModule>();
  private readonly pakketten = new Map<string, GeladenPakket>();

  registerBuiltin(module: ToolModule): void {
    if (!module || typeof module !== "object") {
      throw new PakketRegistratieError("registerBuiltin verwacht een module.");
    }
    if (!module.meta || typeof module.meta !== "object") {
      throw new PakketRegistratieError(
        "registerBuiltin verwacht metadata op de module.",
      );
    }
    if (!isGeldigId(module.meta.id)) {
      throw new PakketRegistratieError(
        `Ongeldige tool-id "${String(module.meta.id)}".`,
      );
    }
    if (!module.meta.naam?.trim()) {
      throw new PakketRegistratieError(
        `Tool "${module.meta.id}" heeft geen naam.`,
      );
    }
    if (typeof module.create !== "function") {
      throw new PakketRegistratieError(
        `Tool "${module.meta.id}" heeft geen create().`,
      );
    }
    if (this.builtIns.has(module.meta.id)) {
      throw new PakketRegistratieError(
        `Tool "${module.meta.id}" is al ingebouwd.`,
      );
    }
    this.builtIns.set(module.meta.id, module);
  }

  getBuiltin(id: string): ToolModule | undefined {
    return this.builtIns.get(id);
  }

  listBuiltins(): ToolMeta[] {
    return [...this.builtIns.values()].map((module) => ({
      ...module.meta,
      tags: [...module.meta.tags],
      rollen: [...module.meta.rollen],
    }));
  }

  createBuiltin(
    id: string,
    ctx: ToolContext,
    waarden: Record<string, unknown>,
  ): ToolInstance {
    const module = this.builtIns.get(id);
    if (!module) {
      throw new PakketRegistratieError(`Tool "${id}" is niet ingebouwd.`);
    }
    return module.create(ctx, waarden);
  }

  getSchema(id: string): ToolSchema | undefined {
    const builtIn = this.builtIns.get(id)?.schema;
    if (builtIn) return builtIn;
    for (const pakket of this.pakketten.values()) {
      if (pakket.heeftTool(id)) return pakket.schemaFor(id);
    }
    return undefined;
  }

  /**
   * Voegt een geladen pakket pas toe als alle ids vrij zijn en alle overrides
   * een bestaande ingebouwde tool raken. Bij een fout wordt het pakket gestopt
   * en verandert de registry niet.
   */
  addPackage(pakket: GeladenPakket): void {
    if (this.pakketten.has(pakket.packageId)) {
      throw new PakketRegistratieError(
        `Pakket "${pakket.packageId}" is al geladen.`,
      );
    }

    const nieuweToolIds = new Set<string>();
    for (const id of pakket.toolIds) {
      if (this.builtIns.has(id) || this.findPackageTool(id)) {
        pakket.stop();
        throw new PakketRegistratieError(
          `Tool-id "${id}" is al in gebruik; kies een unieke id.`,
        );
      }
      if (nieuweToolIds.has(id)) {
        pakket.stop();
        throw new PakketRegistratieError(`Dubbele tool-id "${id}".`);
      }
      nieuweToolIds.add(id);
    }

    for (const id of pakket.overrideIds) {
      if (!this.builtIns.has(id)) {
        pakket.stop();
        throw new PakketRegistratieError(
          `Override "${id}" verwijst niet naar een ingebouwde tool.`,
        );
      }
    }

    this.pakketten.set(pakket.packageId, pakket);
  }

  getPackage(id: string): GeladenPakket | undefined {
    return this.pakketten.get(id);
  }

  removePackage(id: string): void {
    const pakket = this.pakketten.get(id);
    if (!pakket) return;
    pakket.stop();
    this.pakketten.delete(id);
  }

  listPackages(): PakketSamenvatting[] {
    return [...this.pakketten.values()].map((pakket) => ({
      id: pakket.packageId,
      naam: pakket.packageName,
      bestand: pakket.bestand,
      codeHash: pakket.codeHash,
      tools: pakket.toolIds.map((id) => pakket.metaFor(id)),
      screens: pakket.screenIds.map((id) => ({
        id,
        naam: pakket.screenNaam(id),
      })),
      overrides: [...pakket.overrideIds],
    }));
  }

  allMeta(): ToolMeta[] {
    const meta = this.listBuiltins();
    for (const pakket of this.pakketten.values()) {
      for (const id of pakket.toolIds) {
        meta.push(pakket.metaFor(id));
      }
    }
    return meta;
  }

  /**
   * Start een tool uit een pakket met de waarden uit het `.widm`-bestand.
   * De bridge voor overrides gebruikt dezelfde instantie, zodat een view-
   * wrapper nooit een tweede state-machine maakt.
   */
  startPackageTool(
    packageId: string,
    toolId: string,
    sessie: Sessie | null,
    waarden: Record<string, unknown> = {},
    root?: HTMLElement,
  ): GestartePakketTool {
    return this.vereisPakket(packageId).startTool(toolId, {
      sessie,
      waarden,
      ...(root ? { root } : {}),
    });
  }

  startPackageScreen(
    packageId: string,
    screenId: string,
    sessie: Sessie | null,
    waarden: Record<string, unknown> = {},
  ): void {
    this.vereisPakket(packageId).startScreen(screenId, { sessie, waarden });
  }

  startPackageOverride(
    packageId: string,
    overrideId: string,
    bridge: PakketToolBridge,
    sessie: Sessie | null,
    waarden: Record<string, unknown> = {},
    root?: HTMLElement,
  ): void {
    this.vereisPakket(packageId).startOverride(overrideId, bridge, {
      sessie,
      waarden,
      ...(root ? { root } : {}),
    });
  }

  stopPackageTool(packageId: string, toolId: string): void {
    this.vereisPakket(packageId).stopTool(toolId);
  }

  stopPackageScreen(packageId: string, screenId: string): void {
    this.vereisPakket(packageId).stopScreen(screenId);
  }

  stopPackageOverride(packageId: string, overrideId: string): void {
    this.vereisPakket(packageId).stopOverride(overrideId);
  }

  private vereisPakket(packageId: string): GeladenPakket {
    const pakket = this.pakketten.get(packageId);
    if (!pakket) {
      throw new PakketRegistratieError(
        `Pakket "${packageId}" is niet geladen.`,
      );
    }
    return pakket;
  }

  maakBridge(instance: ToolInstance): PakketToolBridge {
    return {
      summary: () => instance.summary(),
      state: () => instance.state(),
      command: (naam, arg) => {
        const command = instance.commands?.[naam];
        if (!command) {
          throw new PakketRegistratieError(`Commando "${naam}" bestaat niet.`);
        }
        command(arg);
      },
    };
  }

  private findPackageTool(id: string): GeladenPakket | undefined {
    for (const pakket of this.pakketten.values()) {
      if (pakket.heeftTool(id)) return pakket;
    }
    return undefined;
  }
}
