import {
  maakSessieBestand,
  SESSIE_VERSIE,
  type SessieStatus,
  type WidmSessieBestand,
} from "../formaten/sessie";
import { maakKamerId } from "../verbinding/protocol";
import { normaliseer } from "../widm/normaliseer";

/**
 * De levenscyclus van één avond. Deze functies zijn puur: ze krijgen een
 * sessie en geven een kopie terug. De app bewaart het resultaat; de opslag
 * zelf staat in `src/app/sessie-opslag.ts`.
 */

export interface NieuweSessie {
  pakketNaam: string;
  pakketTekst: string;
  spelers: readonly string[];
  mol?: string;
  thema?: string;
  installatieId?: string;
  codeHash?: string;
  kamer?: string;
  naam?: string;
  id?: string;
  nu?: string;
}

export function maakSessieId(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID();
  return `sessie-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function nuIso(nu?: string): string {
  return nu ?? new Date().toISOString();
}

/** Start een nieuwe sessie. De wizard levert de gekozen spelers en mol. */
export function maakSessie(invoer: NieuweSessie): WidmSessieBestand {
  const nu = nuIso(invoer.nu);
  const spelers = invoer.spelers.map((naam) => naam.trim()).filter(Boolean);
  const sessie = maakSessieBestand({
    id: invoer.id ?? maakSessieId(),
    naam: invoer.naam?.trim() || invoer.pakketNaam,
    pakketNaam: invoer.pakketNaam,
    pakketTekst: invoer.pakketTekst,
    spelers,
    mol: invoer.mol,
    thema: invoer.thema,
    installatieId: invoer.installatieId,
    codeHash: invoer.codeHash,
    ...(invoer.kamer ? { kamer: invoer.kamer } : {}),
    nu,
  });
  sessie.status = "actief";
  return sessie;
}

function metStatus(
  sessie: WidmSessieBestand,
  status: SessieStatus,
  nu: string,
  logregel?: string,
): WidmSessieBestand {
  return {
    ...sessie,
    status,
    bijgewerkt: nu,
    log: logregel
      ? [...sessie.log, { tijd: nu, regel: logregel }]
      : sessie.log,
  };
}

export function startSessie(
  sessie: WidmSessieBestand,
  nu?: string,
): WidmSessieBestand {
  return metStatus(sessie, "actief", nuIso(nu));
}

export function pauzeerSessie(
  sessie: WidmSessieBestand,
  nu?: string,
): WidmSessieBestand {
  if (sessie.status !== "actief") return sessie;
  return metStatus(sessie, "gepauzeerd", nuIso(nu));
}

/**
 * Start er een nieuwe avond, dan pauzeren de andere lopende avonden. Zo kan
 * één apparaat nooit twee sessies tegelijk als actief hosten.
 */
export function pauzeerAndereActieve(
  sessies: readonly WidmSessieBestand[],
  behalve: string,
  nu: string,
): WidmSessieBestand[] {
  return sessies.map((sessie) =>
    sessie.id !== behalve &&
    (sessie.status === "actief" || sessie.status === "lobby")
      ? pauzeerSessie(sessie, nu)
      : sessie,
  );
}

export function hervatSessie(
  sessie: WidmSessieBestand,
  nu?: string,
): WidmSessieBestand {
  if (sessie.status !== "gepauzeerd" && sessie.status !== "lobby") {
    return sessie;
  }
  return metStatus(sessie, "actief", nuIso(nu));
}

export function rondSessieAf(
  sessie: WidmSessieBestand,
  nu?: string,
): WidmSessieBestand {
  return metStatus(sessie, "afgerond", nuIso(nu));
}

export function heropenSessie(
  sessie: WidmSessieBestand,
  nu?: string,
): WidmSessieBestand {
  if (sessie.status !== "afgerond") return sessie;
  return metStatus(sessie, "actief", nuIso(nu));
}

export function archiveerSessie(
  sessie: WidmSessieBestand,
  nu?: string,
): WidmSessieBestand {
  return metStatus(sessie, "gearchiveerd", nuIso(nu));
}

export function kanSessieWijzigen(sessie: WidmSessieBestand): boolean {
  return sessie.status !== "afgerond" && sessie.status !== "gearchiveerd";
}

/** Een kopie om te testen; resultaten en log blijven leeg. */
export function dupliceerSessie(
  sessie: WidmSessieBestand,
  nu?: string,
  id?: string,
): WidmSessieBestand {
  const tijd = nuIso(nu);
  return {
    ...sessie,
    versie: SESSIE_VERSIE,
    id: id ?? maakSessieId(),
    naam: `${sessie.naam} (kopie)`,
    status: "nieuw",
    kamer: maakKamerId(),
    aangemaakt: tijd,
    bijgewerkt: tijd,
    pot: 0,
    resultaten: [],
    log: [],
    spelers: sessie.spelers.map((speler) => ({ ...speler })),
    extra: { ...sessie.extra },
  };
}

/** Dezelfde avond opnieuw, met dezelfde spelers en een lege uitslag. */
export function opnieuwSpelen(
  sessie: WidmSessieBestand,
  nu?: string,
  id?: string,
): WidmSessieBestand {
  const tijd = nuIso(nu);
  return {
    ...sessie,
    versie: SESSIE_VERSIE,
    id: id ?? maakSessieId(),
    naam: `${sessie.naam} (opnieuw)`,
    status: "actief",
    kamer: maakKamerId(),
    aangemaakt: tijd,
    bijgewerkt: tijd,
    pot: 0,
    resultaten: [],
    log: [],
    spelers: sessie.spelers.map((speler) => ({ ...speler })),
    extra: { ...sessie.extra },
  };
}

/** Werkt één sessie bij en zet de wijzigingstijd goed. */
export function werkSessieBij(
  sessie: WidmSessieBestand,
  wijziging: Partial<WidmSessieBestand>,
  nu?: string,
): WidmSessieBestand {
  return {
    ...sessie,
    ...wijziging,
    bijgewerkt: nuIso(nu),
  };
}

/** Is deze naam al in gebruik, ongeacht hoofdletters en spaties? */
export function heeftDubbeleSpeler(
  namen: readonly string[],
  naam: string,
): boolean {
  const doel = normaliseer(naam);
  return namen.some((item) => normaliseer(item) === doel);
}

/** Kiest willekeurig een speler; handig voor de molstap. */
export function kiesWillekeurigeSpeler(
  spelers: readonly string[],
  willekeurig: () => number = Math.random,
): string | undefined {
  if (spelers.length === 0) return undefined;
  const index = Math.min(
    spelers.length - 1,
    Math.floor(willekeurig() * spelers.length),
  );
  return spelers[index];
}
