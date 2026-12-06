import type { WidmThemaBestand } from "../formaten/thema";
import { t } from "../i18n";
import { pasThemaToe, type ThemaToepassing } from "./motor";
import {
  bewaarActiefThemaId,
  bewaarThema,
  leesActiefThemaId,
  leesThema,
  ThemaOpslagFout,
  verwijderThema,
} from "./opslag";
import {
  isStandaardThema,
  laadStandaardThema,
  STANDAARD_THEMA_ID,
} from "./standaard-lader";

/**
 * Eén actief thema per app. Deze winkel regelt het starten, wisselen en
 * verwijderen, zodat de app en de thema-editor dezelfde regels volgen.
 */

let toepassing: ThemaToepassing | null = null;
let actief: { id: string; thema: WidmThemaBestand } | null = null;
let startMelding: string | undefined;

export function huidigThema(): { id: string; thema: WidmThemaBestand } | null {
  return actief;
}

/** Een melding als het bewaarde thema bij het starten ontbrak of stuk was. */
export function themaStartMelding(): string | undefined {
  return startMelding;
}

function pasToe(id: string, thema: WidmThemaBestand): void {
  toepassing?.stop();
  toepassing = pasThemaToe(thema);
  actief = { id, thema };
  bewaarActiefThemaId(id);
}

/** Terug naar het thema dat deze build als standaard meebrengt. */
function pasStandaardToe(): void {
  pasToe(STANDAARD_THEMA_ID, laadStandaardThema());
}

/** Past een thema toe zonder het te bewaren; voor een voorbeeld. */
export function toonThema(id: string, thema: WidmThemaBestand): ThemaToepassing {
  toepassing?.stop();
  toepassing = pasThemaToe(thema);
  actief = { id, thema };
  return toepassing;
}

export async function startThema(): Promise<void> {
  const id = leesActiefThemaId();

  if (isStandaardThema(id)) {
    pasToe(id, laadStandaardThema(id));
    return;
  }

  try {
    const opgeslagen = await leesThema(id);
    if (opgeslagen) {
      pasToe(id, opgeslagen);
      return;
    }
    startMelding = t("thema.motor.ontbreekt", { naam: id });
  } catch {
    startMelding = t("thema.motor.fout");
  }

  pasStandaardToe();
}

export async function kiesThema(id: string): Promise<WidmThemaBestand> {
  if (isStandaardThema(id)) {
    const thema = laadStandaardThema(id);
    pasToe(id, thema);
    return thema;
  }

  try {
    const opgeslagen = await leesThema(id);
    if (!opgeslagen) throw new ThemaOpslagFout(t("thema.motor.ontbreekt", { naam: id }));
    pasToe(id, opgeslagen);
    return opgeslagen;
  } catch (fout) {
    if (fout instanceof ThemaOpslagFout) throw fout;
    throw new ThemaOpslagFout();
  }
}

export async function bewaarEnActiveerThema(
  id: string,
  thema: WidmThemaBestand,
): Promise<void> {
  await bewaarThema(id, thema);
  pasToe(id, thema);
}

export async function verwijderEigenThema(id: string): Promise<void> {
  await verwijderThema(id);
  if (actief?.id === id) {
    pasStandaardToe();
  }
}
