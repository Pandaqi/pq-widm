import { t } from "../core/i18n";
import type {
  HoofdkwartierInstellingen,
  HoofdkwartierKanaalStand,
  HoofdkwartierKanaalToevoer,
} from "../core/hoofdkwartier";
import {
  hoofdkwartierApparaatKanaalSessie,
  hoofdkwartierApparaatSessie,
  hoofdkwartierApparaatStatusSessie,
  hoofdkwartierBerichtSessie,
  hoofdkwartierHartslagSessie,
  hoofdkwartierInstellingenSessie,
  hoofdkwartierKanaalNotitieSessie,
  hoofdkwartierKanaalStatusSessie,
  hoofdkwartierKanaalToevoegenSessie,
  hoofdkwartierKanaalVerwijderenSessie,
  hoofdkwartierKanaalWijzigenSessie,
  hoofdkwartierKanalenHerschikkenSessie,
  hoofdkwartierOpnameStartSessie,
  hoofdkwartierOpnameStopSessie,
  hoofdkwartierOpnameVerwijderenSessie,
  hoofdkwartierTranscriptSessie,
  hoofdkwartierVerwijderBerichtSessie,
  hoofdkwartierWegSessie,
  hoofdkwartierWisSessie,
  openHoofdkwartierSessie,
  sluitHoofdkwartierSessie,
  startHoofdkwartierSessie,
  stopHoofdkwartierSessie,
} from "./hoofdkwartier-sessie";
import { downloadTekst } from "./pakket-import";
import { app } from "./app-context";

export function hqStart(toolId: string): void {
  app.wijzigHostSessie((sessie) =>
    startHoofdkwartierSessie(sessie, toolId),
  );
}

export function hqStop(toolId: string): void {
  app.wijzigHostSessie((sessie) =>
    stopHoofdkwartierSessie(sessie, toolId),
  );
}

export function hqSluit(toolId: string): void {
  app.wijzigHostSessie((sessie) =>
    sluitHoofdkwartierSessie(sessie, toolId),
  );
}

export function hqOpen(toolId: string): void {
  app.wijzigHostSessie((sessie) =>
    openHoofdkwartierSessie(sessie, toolId),
  );
}

export function hqWis(toolId: string): void {
  app.wijzigHostSessie((sessie) =>
    hoofdkwartierWisSessie(sessie, toolId),
  );
}

export function hqBericht(
  toolId: string,
  kanaalId: string,
  tekst: string,
  van = "Spelleider",
  soort: "host" | "speler" = "host",
): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  const uitkomst = hoofdkwartierBerichtSessie(
    huidig,
    toolId,
    kanaalId,
    tekst,
    Date.now(),
    van,
    soort,
  );
  if (uitkomst.uitslag === "ok") app.wijzigHostSessie(() => uitkomst.sessie);
}

export function hqVerwijderBericht(
  toolId: string,
  berichtId: string,
): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  const uitkomst = hoofdkwartierVerwijderBerichtSessie(
    huidig,
    toolId,
    berichtId,
    "Spelleider",
    true,
  );
  if (uitkomst.uitslag === "ok") app.wijzigHostSessie(() => uitkomst.sessie);
}

export function hqKanaalStatus(
  toolId: string,
  kanaalId: string,
  status: string,
): void {
  app.wijzigHostSessie((sessie) =>
    hoofdkwartierKanaalStatusSessie(sessie, toolId, kanaalId, status),
  );
}

export function hqKanaalNotitie(
  toolId: string,
  kanaalId: string,
  notitie: string,
): void {
  app.wijzigHostSessie((sessie) =>
    hoofdkwartierKanaalNotitieSessie(sessie, toolId, kanaalId, notitie),
  );
}

export function hqApparaatKanaal(
  toolId: string,
  apparaatId: string,
  kanaalId: string,
): void {
  app.wijzigHostSessie((sessie) =>
    hoofdkwartierApparaatKanaalSessie(
      sessie,
      toolId,
      apparaatId,
      kanaalId,
    ),
  );
}

export function hqApparaatStatus(
  toolId: string,
  apparaatId: string,
  status: string,
): void {
  app.wijzigHostSessie((sessie) =>
    hoofdkwartierApparaatStatusSessie(
      sessie,
      toolId,
      apparaatId,
      status,
    ),
  );
}

export function hqKanaalToevoegen(
  toolId: string,
  invoer: HoofdkwartierKanaalToevoer,
): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  const uitkomst = hoofdkwartierKanaalToevoegenSessie(
    huidig,
    toolId,
    invoer,
  );
  if (uitkomst.kanaalId) app.wijzigHostSessie(() => uitkomst.sessie);
}

export function hqKanaalWijzigen(
  toolId: string,
  kanaalId: string,
  wijziging: Partial<Omit<HoofdkwartierKanaalStand, "id">>,
): void {
  app.wijzigHostSessie((sessie) =>
    hoofdkwartierKanaalWijzigenSessie(
      sessie,
      toolId,
      kanaalId,
      wijziging,
    ),
  );
}

export function hqKanaalVerwijderen(
  toolId: string,
  kanaalId: string,
): void {
  app.wijzigHostSessie((sessie) =>
    hoofdkwartierKanaalVerwijderenSessie(sessie, toolId, kanaalId),
  );
}

export function hqKanalenHerschikken(
  toolId: string,
  volgorde: string[],
): void {
  app.wijzigHostSessie((sessie) =>
    hoofdkwartierKanalenHerschikkenSessie(sessie, toolId, volgorde),
  );
}

export function hqInstellingen(
  toolId: string,
  wijziging: Partial<HoofdkwartierInstellingen>,
): void {
  app.wijzigHostSessie((sessie) =>
    hoofdkwartierInstellingenSessie(sessie, toolId, wijziging),
  );
}

export function hqApparaat(
  toolId: string,
  apparaatId: string,
  peerId: string,
  naam: string,
  kanaalId: string,
  bron: "camera" | "scherm",
  video: boolean,
  audio: boolean,
): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  const uitkomst = hoofdkwartierApparaatSessie(huidig, toolId, {
    apparaatId,
    peerId,
    naam,
    kanaalId,
    bron,
    video,
    audio,
  });
  if (uitkomst.uitslag === "ok") app.wijzigHostSessie(() => uitkomst.sessie);
}

export function hqHartslag(toolId: string, apparaatId: string): void {
  app.wijzigHostSessie((sessie) =>
    hoofdkwartierHartslagSessie(sessie, toolId, apparaatId),
  );
}

export function hqWeg(toolId: string, apparaatId: string): void {
  app.wijzigHostSessie((sessie) =>
    hoofdkwartierWegSessie(sessie, toolId, apparaatId),
  );
}

export function hqOpnameStart(
  toolId: string,
  kanaalId: string | null,
): string | undefined {
  const huidig = app.hostSessie;
  if (!huidig) return undefined;
  const uitkomst = hoofdkwartierOpnameStartSessie(
    huidig,
    toolId,
    kanaalId,
    "Spelleider",
  );
  if (!uitkomst.opnameId) return undefined;
  app.wijzigHostSessie(() => uitkomst.sessie);
  return uitkomst.opnameId;
}

export function hqOpnameStop(
  toolId: string,
  opnameId: string,
  bytes: number,
  bestandsnaam: string,
): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  const uitkomst = hoofdkwartierOpnameStopSessie(
    huidig,
    toolId,
    opnameId,
    bytes,
    bestandsnaam,
  );
  if (uitkomst.uitslag === "ok") app.wijzigHostSessie(() => uitkomst.sessie);
}

export function hqOpnameVerwijderen(
  toolId: string,
  opnameId: string,
): void {
  app.wijzigHostSessie((sessie) =>
    hoofdkwartierOpnameVerwijderenSessie(sessie, toolId, opnameId),
  );
}

export function hqExport(toolId: string): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  const tekst = hoofdkwartierTranscriptSessie(huidig, toolId);
  if (!tekst) return;
  downloadTekst(tekst, `hoofdkwartier-${huidig.naam}`, "tekst");
  app.toonMelding(t("hoofdkwartier.paneel.exportKlaar"));
}
