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
  mediaVanSpelers: boolean;
}

export const STANDAARD_INSTELLINGEN: AppInstellingen = {
  groteTekst: false,
  beweging: "systeem",
  geluid: true,
  volume: 0.7,
  wakeLock: false,
  projectorVeilig: false,
  alleenLokaal: false,
  mediaVanSpelers: false,
};

function isBeweging(waarde: unknown): waarde is Beweging {
  return waarde === "systeem" || waarde === "aan" || waarde === "uit";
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
      mediaVanSpelers:
        typeof object.mediaVanSpelers === "boolean"
          ? object.mediaVanSpelers
          : STANDAARD_INSTELLINGEN.mediaVanSpelers,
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
  naam: string;
  ok: boolean;
  detail: string;
}

export function zelftest(): ZelftestRegel[] {
  const regels: ZelftestRegel[] = [];
  const actieveLaag = standaardOpslag().laag;
  regels.push({
    naam: "Actieve opslag",
    ok: actieveLaag !== "geheugen",
    detail:
      actieveLaag === "lokaal"
        ? "Vaste opslag. Je sessies blijven na een herlaad."
        : actieveLaag === "tabblad"
          ? "Alleen dit tabblad. Sluit je het tabblad, dan ben je je sessies kwijt."
          : "Alleen deze pagina. Exporteer je sessie voordat je sluit.",
  });
  try {
    localStorage.setItem("pqwidm:zelftest", "1");
    localStorage.removeItem("pqwidm:zelftest");
    regels.push({ naam: "Lokale opslag", ok: true, detail: "Werkt." });
  } catch {
    regels.push({
      naam: "Lokale opslag",
      ok: false,
      detail: "Geblokkeerd. De app valt terug op het tabblad of het geheugen.",
    });
  }
  try {
    sessionStorage.setItem("pqwidm:zelftest", "1");
    sessionStorage.removeItem("pqwidm:zelftest");
    regels.push({ naam: "Tabbladopslag", ok: true, detail: "Werkt." });
  } catch {
    regels.push({
      naam: "Tabbladopslag",
      ok: false,
      detail: "Geblokkeerd. De app valt terug op het geheugen.",
    });
  }
  regels.push({
    naam: "IndexedDB",
    ok: typeof indexedDB !== "undefined",
    detail:
      typeof indexedDB === "undefined"
        ? "Niet beschikbaar. Thema-assets worden niet bewaard."
        : "Beschikbaar.",
  });
  regels.push({
    naam: "Crypto",
    ok: typeof crypto !== "undefined" && "randomUUID" in crypto,
    detail:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? "Beschikbaar."
        : "Geen randomUUID. De app gebruikt een terugvaloptie.",
  });
  regels.push({
    naam: "Scherm wakker houden",
    ok: "wakeLock" in navigator,
    detail:
      "wakeLock" in navigator
        ? "Beschikbaar."
        : "Niet beschikbaar in deze browser.",
  });
  return regels;
}
