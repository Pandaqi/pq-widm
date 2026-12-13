import type { BerichtSleutel } from "../core/i18n";
import { standaardOpslag } from "./opslag-lagen";

/**
 * Instellingen horen bij dit apparaat, niet bij een pakket of sessie. Ze
 * staan daarom onder dezelfde prefix als de rest van de lokale opslag.
 */

const PREFIX = "pqwidm:v1:";
const SLEUTEL = `${PREFIX}instellingen`;
const ONBOARDING = `${PREFIX}onboarding-gezien`;

export type Beweging = "systeem" | "aan" | "uit";

export interface AppInstellingen {
  groteTekst: boolean;
  beweging: Beweging;
  geluid: boolean;
  volume: number;
  wakeLock: boolean;
  projectorVeilig: boolean;
  alleenLokaal: boolean;
  /** Toont de kamercode en de QR-code voor spelers op eigen apparaten. */
  toonKamercode: boolean;
  mediaVanSpelers: boolean;
  /** `systeem` volgt de apparaattaal. Anders een taalcode zoals `nl` of `en`. */
  taal: string;
  /** Extra hulpmiddelen die altijd in de header staan, in volgorde. */
  quickAccess: string[];
  /** Toont korte meldingen als een zwevend bericht. */
  notificaties: boolean;
  /** Opent de uitleg bij een nieuwe pagina meteen. Standaard uit. */
  uitlegOpen: boolean;
  /** Toont uitleg bij velden en knoppen als je eroverheen gaat. */
  tooltips: boolean;
}

export const STANDAARD_INSTELLINGEN: AppInstellingen = {
  groteTekst: false,
  beweging: "systeem",
  geluid: true,
  volume: 0.7,
  wakeLock: false,
  projectorVeilig: false,
  alleenLokaal: false,
  toonKamercode: true,
  mediaVanSpelers: false,
  // Een nieuwe installatie opent in het Nederlands, ook op een Engelstalig
  // apparaat. Wie Engels wil, kiest dat in de instellingen.
  taal: "nl",
  quickAccess: [],
  notificaties: true,
  uitlegOpen: false,
  tooltips: true,
};

const TAAL_PATROON = /^[a-z]{2,3}$/;

function isTaal(waarde: unknown): waarde is string {
  return (
    typeof waarde === "string" &&
    (waarde === "systeem" || TAAL_PATROON.test(waarde))
  );
}

function isBeweging(waarde: unknown): waarde is Beweging {
  return waarde === "systeem" || waarde === "aan" || waarde === "uit";
}

const SNEL_ID = /^[a-z0-9][a-z0-9-]{0,39}$/;
const MAX_SNELKOPPELINGEN = 8;

/** Leest de snelkoppelingen uit opslag of uit een losse lijst. */
export function leesSnelkoppelingen(waarde: unknown): string[] {
  if (!Array.isArray(waarde)) return [];
  const uit: string[] = [];
  for (const item of waarde) {
    if (typeof item !== "string" || !SNEL_ID.test(item)) continue;
    if (uit.includes(item)) continue;
    uit.push(item);
    if (uit.length >= MAX_SNELKOPPELINGEN) break;
  }
  return uit;
}

/** Leest de instellingen; onbekende of kapotte waarden vallen terug op de standaard. */
export function leesInstellingen(): AppInstellingen {
  try {
    const ruw = standaardOpslag().lees(SLEUTEL);
    if (!ruw) return { ...STANDAARD_INSTELLINGEN };
    const gelezen: unknown = JSON.parse(ruw);
    if (!gelezen || typeof gelezen !== "object") {
      return { ...STANDAARD_INSTELLINGEN };
    }
    const object = gelezen as Record<string, unknown>;
    return {
      groteTekst:
        typeof object.groteTekst === "boolean"
          ? object.groteTekst
          : STANDAARD_INSTELLINGEN.groteTekst,
      beweging: isBeweging(object.beweging)
        ? object.beweging
        : STANDAARD_INSTELLINGEN.beweging,
      geluid:
        typeof object.geluid === "boolean"
          ? object.geluid
          : STANDAARD_INSTELLINGEN.geluid,
      volume:
        typeof object.volume === "number" &&
        Number.isFinite(object.volume) &&
        object.volume >= 0 &&
        object.volume <= 1
          ? object.volume
          : STANDAARD_INSTELLINGEN.volume,
      wakeLock:
        typeof object.wakeLock === "boolean"
          ? object.wakeLock
          : STANDAARD_INSTELLINGEN.wakeLock,
      projectorVeilig:
        typeof object.projectorVeilig === "boolean"
          ? object.projectorVeilig
          : STANDAARD_INSTELLINGEN.projectorVeilig,
      alleenLokaal:
        typeof object.alleenLokaal === "boolean"
          ? object.alleenLokaal
          : STANDAARD_INSTELLINGEN.alleenLokaal,
      toonKamercode:
        typeof object.toonKamercode === "boolean"
          ? object.toonKamercode
          : STANDAARD_INSTELLINGEN.toonKamercode,
      mediaVanSpelers:
        typeof object.mediaVanSpelers === "boolean"
          ? object.mediaVanSpelers
          : STANDAARD_INSTELLINGEN.mediaVanSpelers,
      taal: isTaal(object.taal)
        ? object.taal
        : STANDAARD_INSTELLINGEN.taal,
      quickAccess: leesSnelkoppelingen(object.quickAccess),
      notificaties:
        typeof object.notificaties === "boolean"
          ? object.notificaties
          : STANDAARD_INSTELLINGEN.notificaties,
      uitlegOpen:
        typeof object.uitlegOpen === "boolean"
          ? object.uitlegOpen
          : STANDAARD_INSTELLINGEN.uitlegOpen,
      tooltips:
        typeof object.tooltips === "boolean"
          ? object.tooltips
          : STANDAARD_INSTELLINGEN.tooltips,
    };
  } catch {
    return { ...STANDAARD_INSTELLINGEN };
  }
}

export function bewaarInstellingen(instellingen: AppInstellingen): boolean {
  return standaardOpslag().schrijf(SLEUTEL, JSON.stringify(instellingen));
}

/** Zet de instellingen op het document, zodat CSS ze kan gebruiken. */
export function pasInstellingenToe(instellingen: AppInstellingen): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.groteTekst = instellingen.groteTekst ? "aan" : "uit";
  root.dataset.beweging = instellingen.beweging;
  root.dataset.projectorVeilig = instellingen.projectorVeilig ? "aan" : "uit";
  root.style.setProperty(
    "--thema-geluid-volume",
    String(instellingen.volume),
  );
}

export function heeftOnboardingGezien(): boolean {
  return standaardOpslag().lees(ONBOARDING) === "1";
}

export function markeerOnboardingGezien(): void {
  standaardOpslag().schrijf(ONBOARDING, "1");
}

export function wisOnboardingVlag(): void {
  standaardOpslag().verwijder(ONBOARDING);
}

/** Leestbaar formaat voor het opslaggebruik. */
export function formatteerBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} kB`;
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

/** Alleen voor de zelftest: welke browserfuncties zijn er? */
export interface ZelftestRegel {
  naam: BerichtSleutel;
  ok: boolean;
  detail: BerichtSleutel;
}

export function zelftest(): ZelftestRegel[] {
  // De waarden zijn sleutels. De UI vertaalt ze, zodat de zelftest in elke
  // taal hetzelfde meet en alleen de woorden verschillen.
  const regels: ZelftestRegel[] = [];
  const actieveLaag = standaardOpslag().laag;
  regels.push({
    naam: "zelftest.opslag.naam",
    ok: actieveLaag !== "geheugen",
    detail:
      actieveLaag === "lokaal"
        ? "zelftest.opslag.vast"
        : actieveLaag === "tabblad"
          ? "zelftest.opslag.tabblad"
          : "zelftest.opslag.geheugen",
  });
  try {
    localStorage.setItem("pqwidm:zelftest", "1");
    localStorage.removeItem("pqwidm:zelftest");
    regels.push({ naam: "zelftest.lokaal.naam", ok: true, detail: "zelftest.ok" });
  } catch {
    regels.push({
      naam: "zelftest.lokaal.naam",
      ok: false,
      detail: "zelftest.lokaal.geblokkeerd",
    });
  }
  try {
    sessionStorage.setItem("pqwidm:zelftest", "1");
    sessionStorage.removeItem("pqwidm:zelftest");
    regels.push({ naam: "zelftest.tabblad.naam", ok: true, detail: "zelftest.ok" });
  } catch {
    regels.push({
      naam: "zelftest.tabblad.naam",
      ok: false,
      detail: "zelftest.tabblad.geblokkeerd",
    });
  }
  regels.push({
    naam: "zelftest.indexeddb.naam",
    ok: typeof indexedDB !== "undefined",
    detail:
      typeof indexedDB === "undefined"
        ? "zelftest.indexeddb.geen"
        : "zelftest.ok",
  });
  regels.push({
    naam: "zelftest.crypto.naam",
    ok: typeof crypto !== "undefined" && "randomUUID" in crypto,
    detail:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? "zelftest.ok"
        : "zelftest.crypto.geen",
  });
  regels.push({
    naam: "zelftest.wakker.naam",
    ok: "wakeLock" in navigator,
    detail:
      "wakeLock" in navigator
        ? "zelftest.ok"
        : "zelftest.wakker.geen",
  });
  return regels;
}
