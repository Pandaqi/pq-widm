/**
 * De regels voor joins en de veilige momentopname die een speler of scherm
 * mag zien. Geen mol, geen antwoorden en geen volledige sessie.
 */
import { isCodeProjectie, type CodeProjectie } from "../code";
import {
  isHoofdkwartierProjectie,
  type HoofdkwartierProjectie,
} from "../hoofdkwartier";
import {
  isExecutieProjectie,
  type ExecutieProjectie,
} from "../executie";
import type { WidmSessieBestand } from "../formaten/sessie";
import { isMediaProjectie, type MediaProjectie } from "../media";
import { isMolProjectie, type MolProjectie } from "../mol";
import {
  isPortofoonProjectie,
  type PortofoonProjectie,
} from "../portofoon";
import { isShowSnapshot, type ShowSnapshot } from "../schermen";
import {
  isSpelleiderProjectie,
  type SpelleiderProjectie,
} from "../spelleider";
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
  /** De code van M10, zonder het juiste antwoord. */
  code?: CodeProjectie;
  /** De scène die bij het actieve codeslot hoort, zonder notities. */
  codeScherm?: ShowSnapshot;
  /** De portofoon van M11, met alleen wat deze kijker mag zien. */
  portofoon?: PortofoonProjectie;
  /** De controlekamers van M12, met alleen wat deze kijker mag zien. */
  hoofdkwartier?: HoofdkwartierProjectie[];
  /** De mol van M13. Alleen de eigen rol en de eigen geheimen. */
  mol?: MolProjectie;
  /** De pot of de stand van M14. Nooit de mol of een notitie. */
  spelleider?: SpelleiderProjectie;
  /** De presentatie van M22. De beelden laadt het scherm lokaal. */
  media?: MediaProjectie;
}

/**
 * Welke peer hoort bij een apparaat? Een herlaad maakt een nieuwe peer en de
 * oude kan nog even in de deelnemerslijst staan. De huidige peer wint als hij
 * er nog is. Anders wint de peer met het laatste bericht.
 */
export interface PeerKandidaat {
  peerId: string;
  apparaat: string;
  rol?: KamerRol;
  transport: Transport;
  sinds: number;
  laatste: number;
}

function nieuwstePeer(
  kandidaten: readonly PeerKandidaat[],
): PeerKandidaat | undefined {
  const hoogsteSinds = Math.max(...kandidaten.map((item) => item.sinds));
  return [...kandidaten]
    .filter((item) => item.sinds === hoogsteSinds)
    .sort((a, b) => b.laatste - a.laatste)[0];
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
  if (huidig) {
    // Een scherm dat herlaadt, krijgt een nieuwe peer. Die pagina is later
    // begonnen en moet meteen de stand overnemen. Anders blijft de oude peer
    // nog seconden de zwarte stand ontvangen terwijl het scherm al weg is.
    const nieuwste = nieuwstePeer(kandidaten);
    if (
      huidig.rol === "scherm" &&
      nieuwste &&
      nieuwste.sinds > huidig.sinds
    ) {
      return nieuwste;
    }
    return huidig;
  }
  const gesorteerd = [...kandidaten].sort(
    (a, b) => b.laatste - a.laatste || b.sinds - a.sinds,
  );
  return gesorteerd[0];
}

/**
 * Kiest de peer voor een deelnemer. Een goedgekeurde voorkeurpeer houdt
 * voorrang, ook als hij nog niet in de deelnemerslijst staat. Dan blijft de
 * bestaande koppeling staan en kaapt een oude peer de stand niet.
 */
export function koppelPeer(
  lijst: readonly PeerKandidaat[],
  apparaat: string,
  huidigePeerId = "",
  voorkeurPeerId = "",
): PeerKandidaat | null {
  if (voorkeurPeerId) {
    const voorkeur = lijst.find(
      (item) =>
        item.apparaat === apparaat && item.peerId === voorkeurPeerId,
    );
    if (!voorkeur) return null;
    if (voorkeur.rol === "scherm") {
      const nieuwer = nieuwstePeer(
        lijst.filter(
          (item) =>
            item.apparaat === apparaat && item.sinds > voorkeur.sinds,
        ),
      );
      if (nieuwer) return nieuwer;
    }
    return voorkeur;
  }
  return kiesPeer(lijst, apparaat, huidigePeerId) ?? null;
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

/** De onderdelen die per momentopname meegaan. Alles is optioneel. */
export interface KamerSnapshotDelen {
  test?: TestProjectie;
  uitslag?: TestUitslagProjectie;
  testKlaar?: number;
  testExecutie?: boolean;
  show?: ShowSnapshot;
  executie?: ExecutieProjectie;
  timer?: TimerProjectie;
  code?: CodeProjectie;
  codeScherm?: ShowSnapshot;
  portofoon?: PortofoonProjectie;
  hoofdkwartier?: HoofdkwartierProjectie[];
  mol?: MolProjectie;
  spelleider?: SpelleiderProjectie;
  media?: MediaProjectie;
}

/**
 * Alleen wat een speler of scherm nodig heeft. De mol, de pakkettekst en de
 * antwoorden blijven op het spelleiderapparaat.
 */
export function kamerSnapshot(
  sessie: WidmSessieBestand,
  delen: KamerSnapshotDelen = {},
): KamerSnapshot {
  return {
    sessieId: sessie.id,
    naam: sessie.naam,
    pakketNaam: sessie.pakket.naam,
    status: sessie.status,
    thema: sessie.thema,
    spelers: sessie.spelers.map((speler) => speler.naam),
    resultaten: sessie.resultaten.length,
    ...(delen.test ? { test: delen.test } : {}),
    ...(delen.uitslag ? { uitslag: delen.uitslag } : {}),
    ...(typeof delen.testKlaar === "number"
      ? { testKlaar: delen.testKlaar }
      : {}),
    ...(delen.testExecutie ? { testExecutie: true } : {}),
    ...(delen.show ? { show: delen.show } : {}),
    ...(delen.executie ? { executie: delen.executie } : {}),
    ...(delen.timer ? { timer: delen.timer } : {}),
    ...(delen.code ? { code: delen.code } : {}),
    ...(delen.codeScherm ? { codeScherm: delen.codeScherm } : {}),
    ...(delen.portofoon ? { portofoon: delen.portofoon } : {}),
    ...(delen.hoofdkwartier && delen.hoofdkwartier.length > 0
      ? { hoofdkwartier: delen.hoofdkwartier }
      : {}),
    ...(delen.mol ? { mol: delen.mol } : {}),
    ...(delen.spelleider ? { spelleider: delen.spelleider } : {}),
    ...(delen.media ? { media: delen.media } : {}),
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
    (object.code === undefined || isCodeProjectie(object.code)) &&
    (object.codeScherm === undefined ||
      isShowSnapshot(object.codeScherm)) &&
    (object.portofoon === undefined ||
      isPortofoonProjectie(object.portofoon)) &&
    (object.hoofdkwartier === undefined ||
      (Array.isArray(object.hoofdkwartier) &&
        object.hoofdkwartier.every(isHoofdkwartierProjectie))) &&
    (object.mol === undefined || isMolProjectie(object.mol)) &&
    (object.spelleider === undefined ||
      isSpelleiderProjectie(object.spelleider)) &&
    (object.media === undefined || isMediaProjectie(object.media)) &&
    (sessieId === undefined || object.sessieId === sessieId)
  );
}
