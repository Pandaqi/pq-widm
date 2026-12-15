import type { Component } from "svelte";
import { STANDAARD_INSTELLINGEN, type AppInstellingen } from "./instellingen";
import { STANDAARD_THEMA_ID } from "../core/thema";
import { huidigeRoute } from "./router";
import type { Route } from "./routes";
import type { PakketRecord } from "./types";
import {
  legeSessieOpslag,
  type SessieOpslag,
} from "./sessie-opslag";
import type { OpslagLaag } from "./opslag-lagen";
import type { Rol } from "./rol";
import type { WidmSessieBestand } from "../core/formaten";
import type { SessieStartConfig } from "./sessie-start";

export const ACTIEF_PAKKET_SLEUTEL = "pqwidm:v1:actief-pakket";

function leesActiefPakketId(): string | null {
  try {
    return localStorage.getItem(ACTIEF_PAKKET_SLEUTEL);
  } catch {
    return null;
  }
}

export type PakketViewComponent = Component<{
  record: PakketRecord;
  startDirect?: boolean;
  onVerwijder: (id: string) => void;
  onStartSessie: (config: SessieStartConfig) => void;
  onKopieer?: (record: PakketRecord) => void;
  onThema?: (id: string) => void;
  onDigitaleTools?: (aan: boolean) => void;
}>;

export type ToolRouteComponent = Component<{
  id: string;
  pakketten: PakketRecord[];
  builtins: import("../core/types").ToolMeta[];
  registry: import("../core/tool-registry").ToolRegistry;
  heeftPakket?: boolean;
  sessieNaam?: string | null;
  conceptId?: string | null;
  onBeginPakket?: (id: string) => void;
  onBewaarPakket?: () => void;
  conceptTekst?: string;
  onWijzigPakket?: (tekst: string) => void;
  onBewerkConcept?: () => void;
}>;

export interface AppState {
  route: Route;
  pakketten: PakketRecord[];
  pakkettenGeladen: boolean;
  sessies: WidmSessieBestand[];
  actieveSessieId: string | null;
  opslag: SessieOpslag;
  opslagLaag: OpslagLaag;
  instellingen: AppInstellingen;
  rol: Rol;
  actiefPakketId: string | null;
  onboardingGezien: boolean;
  themaId: string;
  online: boolean;
  wachtOpUpdate: boolean;
  toonOfflineTip: boolean;
  melding: string;
  opslagFoutSessies: boolean;
  opslagFoutPakketten: boolean;
  importBezig: boolean;
  importFout: { naam: string; bericht: string } | null;
  mislukteFile: File | null;
  trustVraag: string | null;
  trustResolver: ((antwoord: boolean) => void) | null;
  meldingTimer: ReturnType<typeof setTimeout> | undefined;
  schermLink: string;
  Editor: Component<{ startTekst?: string }> | null;
  PakketView: PakketViewComponent | null;
  Wizard: Component<{
    onStart: (tekst: string, naam: string) => void;
  }> | null;
  Thema: Component | null;
  Help: Component | null;
  ToolRoute: ToolRouteComponent | null;
  laadFout: string;
}

export function maakStartStaat(): AppState {
  return {
    route: huidigeRoute(),
    pakketten: [],
    pakkettenGeladen: false,
    sessies: [],
    actieveSessieId: null,
    opslag: legeSessieOpslag(),
    opslagLaag: "lokaal",
    instellingen: { ...STANDAARD_INSTELLINGEN },
    rol: "spelleider",
    actiefPakketId: leesActiefPakketId(),
    onboardingGezien: true,
    themaId: STANDAARD_THEMA_ID,
    online: true,
    wachtOpUpdate: false,
    toonOfflineTip: false,
    melding: "",
    opslagFoutSessies: false,
    opslagFoutPakketten: false,
    importBezig: false,
    importFout: null,
    mislukteFile: null,
    trustVraag: null,
    trustResolver: null,
    meldingTimer: undefined,
    schermLink: "",
    Editor: null,
    PakketView: null,
    Wizard: null,
    Thema: null,
    Help: null,
    ToolRoute: null,
    laadFout: "",
  };
}
