import { leesFout } from "./fouten";
import { isGeldigId } from "./ids";
import {
  PakketRegistratieError,
  RegistratieApp,
} from "./registratie-app";
import {
  hashPackageCode,
  PakketTrustError,
  vraagVertrouwen,
} from "./trust";
import {
  LEEG_SCHEMA,
  type Opslag,
  type PakketContext,
  type PakketEvent,
  type PakketOverride,
  type PakketScreen,
  type PakketTool,
  type PakketToolBridge,
  type PakketUi,
  type Rol,
  type Sessie,
  type ToolInstance,
  type ToolMeta,
  type ToolSchema,
} from "./types";

export { isGeldigId } from "./ids";
export {
  PakketRegistratieError,
  RegistratieApp,
} from "./registratie-app";
export {
  hashPackageCode,
  PakketTrustError,
  VERTROUWENSVRAAG,
  vraagVertrouwen,
} from "./trust";

export class PakketCodeError extends Error {
  constructor(
    bericht: string,
    readonly oorzaak?: unknown,
  ) {
    super(bericht);
    this.name = "PakketCodeError";
  }
}

export class PakketStartError extends Error {
  constructor(
    bericht: string,
    readonly oorzaak?: unknown,
  ) {
    super(bericht);
    this.name = "PakketStartError";
  }
}

export interface PakketRuntimeOpties {
  packageId: string;
  packageName?: string;
  bestand?: string;
  code: string;
  trusted: boolean;
  root: HTMLElement;
  sessie?: Sessie | null;
  opslag: Opslag;
  ui: PakketUi;
  log?: (tekst: string, data?: unknown) => void;
}

export interface StartToolOpties {
  root?: HTMLElement;
  sessie?: Sessie | null;
  waarden?: Record<string, unknown>;
}

export interface GestartePakketTool extends ToolInstance {
  stop(): void;
}

function tekstOf(waarde: unknown, fallback: string): string {
  return typeof waarde === "string" && waarde.trim() ? waarde.trim() : fallback;
}

function isRol(waarde: unknown): waarde is Rol {
  return waarde === "spelleider" || waarde === "speler" || waarde === "scherm";
}

function normaliseerMeta(tool: PakketTool): ToolMeta {
  const meta =
    tool.meta && typeof tool.meta === "object" ? tool.meta : {};
  const naam = tekstOf(tool.naam, tool.id);
  const rollen = Array.isArray(meta.rollen)
    ? meta.rollen.filter(isRol)
    : [];
  const tags = Array.isArray(meta.tags)
    ? meta.tags.filter((tag): tag is string => typeof tag === "string")
    : [];

  return {
    id: tool.id,
    naam,
    blurb: tekstOf(meta.blurb, naam),
    familie: tekstOf(meta.familie, "pakket"),
    rollen: rollen.length > 0 ? rollen : ["spelleider", "speler", "scherm"],
    heeftWeergave:
      typeof meta.heeftWeergave === "boolean" ? meta.heeftWeergave : true,
    tags,
  };
}

/**
 * Eén geladen pakket. De runtime is eigenaar van alle registraties en kan ze
 * in één beweging stoppen; de core hoeft nooit in de pakketcode te kijken.
 */
export class GeladenPakket {
  readonly packageId: string;
  readonly packageName: string;
  readonly bestand: string;
  readonly codeHash: string;
  readonly css: readonly string[];
  readonly loads: readonly string[];

  private readonly app: RegistratieApp;
  private readonly root: HTMLElement;
  private readonly startSessie: Sessie | null;
  private readonly log: (tekst: string, data?: unknown) => void;
  private readonly actieveTools = new Map<string, GestartePakketTool>();
  private readonly actieveScreens = new Map<string, PakketScreen>();
  private readonly actieveOverrides = new Map<string, PakketOverride>();
  private gestart = false;
  private gestopt = false;

  constructor(opties: PakketRuntimeOpties, app: RegistratieApp) {
    this.packageId = opties.packageId;
    this.packageName = opties.packageName?.trim() || opties.packageId;
    this.bestand = opties.bestand ?? `${opties.packageId}.widm-pakket`;
    this.codeHash = hashPackageCode(opties.code);
    this.root = opties.root;
    this.startSessie = opties.sessie ?? null;
    this.log = opties.log ?? (() => {});
    this.app = app;
    this.css = [...app.cssBlokken];
    this.loads = [...app.loads];
  }

  get sessie(): Sessie | null {
    return this.app.sessie;
  }

  get toolIds(): string[] {
    return [...this.app.tools.keys()];
  }

  get screenIds(): string[] {
    return [...this.app.screens.keys()];
  }

  get overrideIds(): string[] {
    return [...this.app.overrides.keys()];
  }

  heeftTool(id: string): boolean {
    return this.app.tools.has(id);
  }

  metaFor(id: string): ToolMeta {
    const tool = this.app.tools.get(id);
    if (!tool) {
      throw new PakketRegistratieError(`Tool "${id}" hoort niet bij dit pakket.`);
    }
    return normaliseerMeta(tool);
  }

  schemaFor(id: string): ToolSchema {
    return this.app.tools.get(id)?.schema ?? LEEG_SCHEMA;
  }

  screenNaam(id: string): string {
    const screen = this.app.screens.get(id);
    if (!screen) {
      throw new PakketRegistratieError(`Scherm "${id}" hoort niet bij dit pakket.`);
    }
    return screen.naam;
  }

  startTool(id: string, opties: StartToolOpties = {}): GestartePakketTool {
    if (this.gestopt) {
      throw new PakketStartError("Dit pakket is al gestopt.");
    }
    const tool = this.app.tools.get(id);
    if (!tool) {
      throw new PakketStartError(`Tool "${id}" is niet geregistreerd.`);
    }
    if (this.actieveTools.has(id)) {
      throw new PakketStartError(`Tool "${id}" draait al.`);
    }

    const context = this.context(
      opties.root ?? this.root,
      this.kiesSessie(opties.sessie),
      opties.waarden ?? {},
    );

    this.startMetFoutgrens(
      `Tool "${id}"`,
      () => tool.start(context),
      () => tool.stop?.(),
    );

    const gestart: GestartePakketTool = {
      state: () => {
        try {
          return tool.state?.() ?? {};
        } catch (fout) {
          this.log(`State van "${id}" mislukte: ${leesFout(fout)}`);
          return {};
        }
      },
      load: (state: unknown) => {
        try {
          tool.load?.(state);
        } catch (fout) {
          this.log(`Laden van "${id}" mislukte: ${leesFout(fout)}`);
        }
      },
      summary: () => {
        try {
          return tool.summary?.() ?? tool.naam;
        } catch (fout) {
          this.log(`Samenvatting van "${id}" mislukte: ${leesFout(fout)}`);
          return tool.naam;
        }
      },
      commands: tool.commands,
      stop: () => {
        try {
          tool.stop?.();
        } catch (fout) {
          this.log(`Stoppen van "${id}" mislukte: ${leesFout(fout)}`);
        } finally {
          this.actieveTools.delete(id);
        }
      },
    };

    this.actieveTools.set(id, gestart);
    this.markeerGestart();
    return gestart;
  }

  stopTool(id: string): void {
    const tool = this.actieveTools.get(id);
    if (!tool) return;
    this.actieveTools.delete(id);
    tool.stop();
  }

  startScreen(id: string, opties: StartToolOpties = {}): void {
    if (this.gestopt) {
      throw new PakketStartError("Dit pakket is al gestopt.");
    }
    const screen = this.app.screens.get(id);
    if (!screen) {
      throw new PakketStartError(`Scherm "${id}" is niet geregistreerd.`);
    }
    if (this.actieveScreens.has(id)) {
      throw new PakketStartError(`Scherm "${id}" draait al.`);
    }
    this.startMetFoutgrens(
      `Scherm "${id}"`,
      () =>
        screen.toon(
          this.context(
            opties.root ?? this.root,
            this.kiesSessie(opties.sessie),
            opties.waarden ?? {},
          ),
        ),
      () => screen.stop?.(),
    );
    this.actieveScreens.set(id, screen);
    this.markeerGestart();
  }

  stopScreen(id: string): void {
    const screen = this.actieveScreens.get(id);
    if (!screen) return;
    this.actieveScreens.delete(id);
    try {
      screen.stop?.();
    } catch (fout) {
      this.log(`Stoppen van scherm "${id}" mislukte: ${leesFout(fout)}`);
    }
  }

  startOverride(
    id: string,
    bridge: PakketToolBridge,
    opties: StartToolOpties = {},
  ): void {
    if (this.gestopt) {
      throw new PakketStartError("Dit pakket is al gestopt.");
    }
    const vervanging = this.app.overrides.get(id);
    if (!vervanging) {
      throw new PakketStartError(`Override voor "${id}" is niet geregistreerd.`);
    }
    if (this.actieveOverrides.has(id)) {
      throw new PakketStartError(`Override voor "${id}" draait al.`);
    }
    const context = {
      ...this.context(
        opties.root ?? this.root,
        this.kiesSessie(opties.sessie),
        opties.waarden ?? {},
      ),
      tool: bridge,
    };
    this.startMetFoutgrens(
      `Override voor "${id}"`,
      () => vervanging.start(context),
      () => vervanging.stop?.(),
    );
    this.actieveOverrides.set(id, vervanging);
    this.markeerGestart();
  }

  stopOverride(id: string): void {
    const vervanging = this.actieveOverrides.get(id);
    if (!vervanging) return;
    this.actieveOverrides.delete(id);
    try {
      vervanging.stop?.();
    } catch (fout) {
      this.log(`Stoppen van override "${id}" mislukte: ${leesFout(fout)}`);
    }
  }

  emit(event: PakketEvent): void {
    this.app.emit(event);
  }

  stop(): void {
    if (this.gestopt) return;
    this.gestopt = true;

    for (const id of [...this.actieveTools.keys()]) {
      this.stopTool(id);
    }
    for (const id of [...this.actieveScreens.keys()]) {
      this.stopScreen(id);
    }
    for (const id of [...this.actieveOverrides.keys()]) {
      this.stopOverride(id);
    }
    this.app.emit("stop");
  }

  private startMetFoutgrens(
    naam: string,
    start: () => void,
    stop: () => void,
  ): void {
    try {
      start();
    } catch (fout) {
      try {
        stop();
      } catch (stopFout) {
        this.log(`Opruimen van ${naam} mislukte: ${leesFout(stopFout)}`);
      }
      throw new PakketStartError(
        `${naam} kon niet starten: ${leesFout(fout)}`,
        fout,
      );
    }
  }

  private markeerGestart(): void {
    if (this.gestart) return;
    this.gestart = true;
    this.app.emit("start");
  }

  private kiesSessie(sessie: Sessie | null | undefined): Sessie | null {
    const gekozen = sessie !== undefined ? sessie : this.startSessie;
    this.app.sessie = gekozen;
    return gekozen;
  }

  private context(
    root: HTMLElement,
    sessie: Sessie | null,
    waarden: Record<string, unknown>,
  ): PakketContext {
    return {
      root,
      app: this.app,
      sessie,
      waarden,
    };
  }
}

/**
 * Leest een pakket in registratiemodus. Er wordt niets aan de registry
 * toegevoegd voordat de code klaar is; een fout laat geen half pakket achter.
 * @internal gebruik in de app `laadPakketMetVraag()`; deze functie vertrouwt
 * de caller en vraagt zelf niet om bevestiging.
 */
export function laadPakket(opties: PakketRuntimeOpties): GeladenPakket {
  if (!isGeldigId(opties.packageId)) {
    throw new PakketRegistratieError(
      `Ongeldige pakket-id "${String(opties.packageId)}".`,
    );
  }
  if (typeof opties.code !== "string" || !opties.code.trim()) {
    throw new PakketRegistratieError("Een codepakket heeft code/main.js nodig.");
  }
  if (!opties.trusted) {
    throw new PakketTrustError();
  }

  const app = new RegistratieApp(
    opties.opslag,
    opties.ui,
    opties.log ?? (() => {}),
  );

  try {
    const uitvoeren = new Function("app", `"use strict";\n${opties.code}`);
    uitvoeren(app);
  } catch (fout) {
    throw new PakketCodeError(
      `De code van "${opties.packageName ?? opties.packageId}" stopte: ${leesFout(fout)}`,
      fout,
    );
  }

  app.sluit(opties.sessie ?? null);
  return new GeladenPakket(opties, app);
}

/**
 * De loader voor de app: vraagt eerst aan de gebruiker en geeft daarna pas
 * `trusted: true` door aan de low-level runtime.
 */
export async function laadPakketMetVraag(
  opties: Omit<PakketRuntimeOpties, "trusted">,
): Promise<GeladenPakket> {
  if (!(await vraagVertrouwen(opties.ui))) {
    throw new PakketTrustError();
  }
  return laadPakket({ ...opties, trusted: true });
}
