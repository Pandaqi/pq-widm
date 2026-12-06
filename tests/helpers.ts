import type {
  Opslag,
  PakketUi,
  Sessie,
  ToolContext,
  ToolDiensten,
} from "../src/core/types";

export interface MemoryOpslag extends Opslag {
  readonly waarden: Map<string, string>;
}

export function maakOpslag(): MemoryOpslag {
  const waarden = new Map<string, string>();
  return {
    waarden,
    lees: (sleutel) => waarden.get(sleutel) ?? null,
    schrijf: (sleutel, waarde) => {
      waarden.set(sleutel, waarde);
    },
    verwijder: (sleutel) => {
      waarden.delete(sleutel);
    },
  };
}

export interface TestUi extends PakketUi {
  readonly meldingen: string[];
  readonly vragen: string[];
  antwoord: boolean;
}

export function maakUi(antwoord = true): TestUi {
  const ui: TestUi = {
    antwoord,
    meldingen: [],
    vragen: [],
    melding: (tekst) => {
      ui.meldingen.push(tekst);
    },
    bevestig: async (tekst) => {
      ui.vragen.push(tekst);
      return ui.antwoord;
    },
  };
  return ui;
}

export function maakSessie(overrides: Partial<Sessie> = {}): Sessie {
  const nu = "2026-12-06T20:00:00.000Z";
  return {
    versie: 1,
    id: "sessie-1",
    pakket: {
      id: "installatie-1",
      naam: "Testpakket",
      bestand: "test.widmpakket",
      versie: 1,
    },
    gemaakt: nu,
    bijgewerkt: nu,
    thema: "basis",
    spelers: [],
    opdrachten: [],
    tools: {},
    pot: { doel: 1000, huidig: 0 },
    resultaten: {},
    log: [],
    ...overrides,
  };
}

export function maakDiensten(): ToolDiensten {
  return {
    opslag: maakOpslag(),
    ticker: { nu: () => Date.now() },
    audio: { speel: () => {}, stop: () => {} },
    undo: {
      begin: () => {},
      commit: () => {},
      rollback: () => {},
    },
    thema: { id: "basis" },
    verbinding: { online: false },
  };
}

export function maakContext(sessie: Sessie | null = null): ToolContext {
  return {
    root: {} as HTMLElement,
    sessie,
    diensten: maakDiensten(),
    log: () => {},
  };
}
