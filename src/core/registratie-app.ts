import { leesFout } from "./fouten";
import { isGeldigId } from "./ids";
import type {
  Opslag,
  PakketApp,
  PakketEvent,
  PakketOverride,
  PakketScreen,
  PakketTool,
  PakketUi,
  Sessie,
} from "./types";

export class PakketRegistratieError extends Error {
  constructor(bericht: string) {
    super(bericht);
    this.name = "PakketRegistratieError";
  }
}

/**
 * Tijdens de registratiefase is dit de enige `app` die pakketcode ziet.
 * De app is vergrendeld zodra `main.js` klaar is: later registreren kan niet
 * meer, zodat de sessie niet halverwege een avond van vorm verandert.
 */
export class RegistratieApp implements PakketApp {
  readonly tools = new Map<string, PakketTool>();
  readonly screens = new Map<string, PakketScreen>();
  readonly overrides = new Map<string, PakketOverride>();
  readonly cssBlokken: string[] = [];
  readonly loads: string[] = [];
  sessie: Sessie | null = null;

  private gesloten = false;
  private events = new Map<PakketEvent, (() => void)[]>();

  constructor(
    readonly opslag: Opslag,
    readonly ui: PakketUi,
    private readonly log: (tekst: string, data?: unknown) => void,
  ) {}

  addTool(tool: PakketTool): void {
    this.assertOpen();
    if (!tool || typeof tool !== "object") {
      throw new PakketRegistratieError("addTool verwacht een tool-object.");
    }
    this.assertId(tool.id, "tool");
    if (!tool.naam || !tool.naam.trim()) {
      throw new PakketRegistratieError(`Tool "${tool.id}" heeft geen naam.`);
    }
    if (typeof tool.start !== "function") {
      throw new PakketRegistratieError(`Tool "${tool.id}" heeft geen start().`);
    }
    if (this.tools.has(tool.id)) {
      throw new PakketRegistratieError(`Tool "${tool.id}" is al geregistreerd.`);
    }
    if (tool.schema && (!tool.schema.sleutels || !tool.schema.records)) {
      throw new PakketRegistratieError(
        `Schema van "${tool.id}" mist sleutels of records.`,
      );
    }
    this.tools.set(tool.id, tool);
  }

  addScreen(screen: PakketScreen): void {
    this.assertOpen();
    if (!screen || typeof screen !== "object") {
      throw new PakketRegistratieError("addScreen verwacht een scherm-object.");
    }
    this.assertId(screen.id, "scherm");
    if (!screen.naam || !screen.naam.trim()) {
      throw new PakketRegistratieError(`Scherm "${screen.id}" heeft geen naam.`);
    }
    if (typeof screen.toon !== "function") {
      throw new PakketRegistratieError(`Scherm "${screen.id}" heeft geen toon().`);
    }
    if (this.screens.has(screen.id)) {
      throw new PakketRegistratieError(
        `Scherm "${screen.id}" is al geregistreerd.`,
      );
    }
    this.screens.set(screen.id, screen);
  }

  removeTool(id: string): void {
    this.assertOpen();
    if (!this.tools.delete(id)) {
      throw new PakketRegistratieError(`Tool "${id}" is niet van dit pakket.`);
    }
  }

  removeScreen(id: string): void {
    this.assertOpen();
    if (!this.screens.delete(id)) {
      throw new PakketRegistratieError(`Scherm "${id}" is niet van dit pakket.`);
    }
  }

  override(id: string, vervanging: PakketOverride): void {
    this.assertOpen();
    this.assertId(id, "override");
    if (!vervanging || typeof vervanging.start !== "function") {
      throw new PakketRegistratieError(
        `Override voor "${id}" heeft geen start().`,
      );
    }
    if (this.overrides.has(id)) {
      throw new PakketRegistratieError(`Override voor "${id}" bestaat al.`);
    }
    this.overrides.set(id, vervanging);
  }

  restore(id: string): void {
    this.assertOpen();
    if (!this.overrides.delete(id)) {
      throw new PakketRegistratieError(`Override voor "${id}" bestaat niet.`);
    }
  }

  on(event: PakketEvent, cb: () => void): void {
    this.assertOpen();
    if (!["start", "stop"].includes(event)) {
      throw new PakketRegistratieError(`Onbekend pakketevent "${event}".`);
    }
    if (typeof cb !== "function") {
      throw new PakketRegistratieError("on verwacht een functie.");
    }
    const lijst = this.events.get(event) ?? [];
    lijst.push(cb);
    this.events.set(event, lijst);
  }

  css(css: string): void {
    this.assertOpen();
    if (typeof css !== "string") {
      throw new PakketRegistratieError("css verwacht een string.");
    }
    this.cssBlokken.push(css);
  }

  load(pad: string): void {
    this.assertOpen();
    if (!pad || typeof pad !== "string") {
      throw new PakketRegistratieError("load verwacht een pad.");
    }
    this.loads.push(pad);
  }

  sluit(sessie: Sessie | null): void {
    this.sessie = sessie;
    this.gesloten = true;
  }

  emit(event: PakketEvent): void {
    for (const cb of this.events.get(event) ?? []) {
      try {
        cb();
      } catch (fout) {
        this.log(`Pakket-event "${event}" mislukte: ${leesFout(fout)}`);
      }
    }
  }

  private assertOpen(): void {
    if (this.gesloten) {
      throw new PakketRegistratieError(
        "De pakketregistratie is gesloten; wijzig de app niet meer tijdens een sessie.",
      );
    }
  }

  private assertId(id: string, soort: string): void {
    if (!isGeldigId(id)) {
      throw new PakketRegistratieError(
        `Ongeldige ${soort}-id "${String(id)}"; gebruik kleine letters, cijfers en koppelstreepjes.`,
      );
    }
  }
}
