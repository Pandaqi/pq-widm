import type { SessieStatus } from "../core/formaten/sessie";
import { t } from "../core/i18n";
import type {
  Bericht,
  KamerRol,
  Transport,
  Verbindingsstatus,
} from "../core/verbinding";

const STATUS_SLEUTEL = {
  offline: "verbinding.status.offline",
  zoeken: "verbinding.status.zoeken",
  verbonden: "verbinding.status.verbonden",
  verzwakt: "verbinding.status.verzwakt",
  verbroken: "verbinding.status.verbroken",
  opnieuw: "verbinding.status.opnieuw",
} as const;

const SESSIE_SLEUTEL = {
  nieuw: "sessie.status.nieuw",
  lobby: "sessie.status.lobby",
  actief: "sessie.status.actief",
  gepauzeerd: "sessie.status.gepauzeerd",
  afgerond: "sessie.status.afgerond",
  gearchiveerd: "sessie.status.gearchiveerd",
} as const;

export function verbindingsStatusLabel(status: Verbindingsstatus): string {
  return t(STATUS_SLEUTEL[status]);
}

export function sessieStatusLabel(status: SessieStatus): string {
  return t(SESSIE_SLEUTEL[status]);
}

export function kamerRolLabel(rol: KamerRol): string {
  return rol === "scherm"
    ? t("verbinding.deelnemer.scherm")
    : t("verbinding.deelnemer.speler");
}

export function transportLabel(transport: Transport): string {
  return transport === "trystero"
    ? t("verbinding.transport.trystero")
    : t("verbinding.transport.broadcast");
}

export function berichtData(bericht: Bericht): Record<string, unknown> {
  return bericht.data &&
    typeof bericht.data === "object" &&
    !Array.isArray(bericht.data)
    ? (bericht.data as Record<string, unknown>)
    : {};
}
