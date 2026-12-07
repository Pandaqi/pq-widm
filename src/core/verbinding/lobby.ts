/**
 * De regels voor joins en de veilige momentopname die een speler of scherm
 * mag zien. Geen mol, geen antwoorden en geen volledige sessie.
 */
import {
  isExecutieProjectie,
  type ExecutieProjectie,
} from "../executie";
import type { WidmSessieBestand } from "../formaten/sessie";
import { isShowSnapshot, type ShowSnapshot } from "../schermen";
import {
  isTestProjectie,
  type TestProjectie,
  type TestUitslagProjectie,
} from "../test";
import { isTimerProjectie, type TimerProjectie } from "../timer";
import { normaliseer } from "../widm/normaliseer";
import { isKamerRol, type KamerRol, type Transport } from "./protocol";

export interface JoinVerzoek {
  apparaat: string;
  peerId: string;
  rol: KamerRol;
  naam?: string;
  transport: Transport;
  tijd: number;
}

export type DeelnameStatus = "wacht" | "toegelaten" | "geweigerd";

export interface LobbyDeelnemer extends JoinVerzoek {
  status: DeelnameStatus;
  reden?: JoinReden;
}

export type JoinReden =
  | "naam"
  | "bezet"
  | "afgelopen"
  | "host"
  | "scherm"
  | "geweigerd"
  | "onbekend";

export interface JoinBesluit {
  status: Exclude<DeelnameStatus, "geweigerd"> | "geweigerd";
  reden?: JoinReden;
  speler?: string;
}

export interface KamerSnapshot {
  sessieId: string;
  naam: string;
  pakketNaam: string;
  status: WidmSessieBestand["status"];
  thema: string;
  spelers: string[];
  resultaten: number;
  /** Alleen de publieke testprojectie, nooit de sleutel of de uitleg. */
  test?: TestProjectie;
  uitslag?: TestUitslagProjectie;
  testKlaar?: number;
  testExecutie?: boolean;
  /** De show van M07. Alleen scènes, nooit notities of de mol. */
  show?: ShowSnapshot;
  /** De ceremonie van M08. De mol pas na de onthulknop. */
  executie?: ExecutieProjectie;
  /** De timer van M09, met een verborgen tijd waar dat nodig is. */
  timer?: TimerProjectie;
}

/**
 * Welke peer hoort bij een apparaat? Een herlaad maakt een nieuwe peer en de
 * oude kan nog even in de deelnemerslijst staan. De huidige peer wint als hij
 * er nog is. Anders wint de peer met het laatste bericht.
 */
export interface PeerKandidaat {
  peerId: string;
  apparaat: string;
  transport: Transport;
  sinds: number;
  laatste: number;
}

export function kiesPeer(
  lijst: readonly PeerKandidaat[],
  apparaat: string,
  huidigePeerId = "",
): PeerKandidaat | undefined {
  const kandidaten = lijst.filter((item) => item.apparaat === apparaat);
  if (kandidaten.length === 0) return undefined;
  const huidig = kandidaten.find(
    (item) => huidigePeerId !== "" && item.peerId === huidigePeerId,
  );
  if (huidig) return huidig;
  const gesorteerd = [...kandidaten].sort(
    (a, b) => b.laatste - a.laatste || b.sinds - a.sinds,
  );
  return gesorteerd[0];
}

/** De canonieke spelersnaam uit de sessie, of `undefined`. */
export function spelerVoorNaam(
  sessie: WidmSessieBestand,
  naam: string | undefined,
): string | undefined {
  if (!naam || !naam.trim()) return undefined;
  return sessie.spelers.find(
    (speler) => normaliseer(speler.naam) === normaliseer(naam),
  )?.naam;
}

export function beoordeelJoin(
  verzoek: JoinVerzoek,
  sessie: WidmSessieBestand,
  bestaand: readonly LobbyDeelnemer[] = [],
): JoinBesluit {
  if (!isKamerRol(verzoek.rol)) {
    return { status: "geweigerd", reden: "onbekend" };
  }
  if (verzoek.rol === "spelleider") {
    return { status: "geweigerd", reden: "host" };
  }
  if (sessie.status === "afgerond" || sessie.status === "gearchiveerd") {
    return { status: "geweigerd", reden: "afgelopen" };
  }

  const zelfdeApparaat = bestaand.find(
    (deelnemer) => deelnemer.apparaat === verzoek.apparaat,
  );

  if (verzoek.rol === "scherm") {
    // Een scherm in hetzelfde venster is van de spelleider zelf. Een scherm op
    // een ander apparaat moet de spelleider eerst toelaten.
    if (verzoek.transport === "broadcast") {
      return { status: "toegelaten" };
    }
    if (zelfdeApparaat?.status === "toegelaten") {
      return { status: "toegelaten" };
    }
    return { status: "wacht", reden: "scherm" };
  }

  if (!verzoek.naam || !verzoek.naam.trim()) {
    return { status: "wacht", reden: "naam" };
  }

  const speler = spelerVoorNaam(sessie, verzoek.naam);
  if (!speler) {
    return { status: "geweigerd", reden: "naam" };
  }

  const bezet = bestaand.find(
    (deelnemer) =>
      deelnemer.status === "toegelaten" &&
      deelnemer.rol === "speler" &&
      deelnemer.naam !== undefined &&
      normaliseer(deelnemer.naam) === normaliseer(speler) &&
      deelnemer.apparaat !== verzoek.apparaat,
  );
  if (bezet) {
    return { status: "geweigerd", reden: "bezet" };
  }

  if (zelfdeApparaat?.status === "toegelaten") {
    return { status: "toegelaten", speler };
  }

  return { status: "wacht", speler };
}

/**
 * Alleen wat een speler of scherm nodig heeft. De mol, de pakkettekst en de
 * antwoorden blijven op het spelleiderapparaat.
 */
export function kamerSnapshot(
  sessie: WidmSessieBestand,
  test?: TestProjectie,
  uitslag?: TestUitslagProjectie,
  testKlaar?: number,
  testExecutie?: boolean,
  show?: ShowSnapshot,
  executie?: ExecutieProjectie,
  timer?: TimerProjectie,
): KamerSnapshot {
  return {
    sessieId: sessie.id,
    naam: sessie.naam,
    pakketNaam: sessie.pakket.naam,
    status: sessie.status,
    thema: sessie.thema,
    spelers: sessie.spelers.map((speler) => speler.naam),
    resultaten: sessie.resultaten.length,
    ...(test ? { test } : {}),
    ...(uitslag ? { uitslag } : {}),
    ...(typeof testKlaar === "number" ? { testKlaar } : {}),
    ...(testExecutie ? { testExecutie: true } : {}),
    ...(show ? { show } : {}),
    ...(executie ? { executie } : {}),
    ...(timer ? { timer } : {}),
  };
}

/** Is dit een momentopname die bij deze sessie hoort? */
export function isKamerSnapshot(
  waarde: unknown,
  sessieId?: string,
): waarde is KamerSnapshot {
  if (!waarde || typeof waarde !== "object" || Array.isArray(waarde)) {
    return false;
  }
  const object = waarde as Record<string, unknown>;
  return (
    typeof object.sessieId === "string" &&
    typeof object.naam === "string" &&
    typeof object.pakketNaam === "string" &&
    typeof object.status === "string" &&
    typeof object.thema === "string" &&
    Array.isArray(object.spelers) &&
    object.spelers.every((naam) => typeof naam === "string") &&
    typeof object.resultaten === "number" &&
    (object.test === undefined || isTestProjectie(object.test)) &&
    (object.show === undefined || isShowSnapshot(object.show)) &&
    (object.executie === undefined ||
      isExecutieProjectie(object.executie)) &&
    (object.timer === undefined || isTimerProjectie(object.timer)) &&
    (sessieId === undefined || object.sessieId === sessieId)
  );
}
