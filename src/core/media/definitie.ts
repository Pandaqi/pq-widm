/**
 * Leest het Media-blok uit een pakket. De show rekent alleen met deze
 * definitie. Elk probleem is een leesbare regel voor de spelleider.
 */
import { maakId, normaliseer } from "../widm/normaliseer";
import type { WidmRecord } from "../widm/types";
import {
  bestandsnaamVan,
  isExterneMedia,
  isVeiligMediaPad,
  mediaSoort,
} from "./formaten";
import type {
  MediaDefinitie,
  MediaDoel,
  MediaMoment,
  MediaMomentSoort,
  MediaSfeer,
  MediaSoort,
} from "./types";

const SFEER: Readonly<Record<string, MediaSfeer>> = {
  donker: "donker",
  neutraal: "neutraal",
  fel: "fel",
  rood: "rood",
  groen: "groen",
};

const SOORTEN: Readonly<Record<string, MediaMomentSoort>> = {
  molbrief: "Molbrief",
  fotomuur: "Fotomuur",
  roodgroen: "RoodGroen",
  countdown: "Countdown",
};

const SOORT_NAAM: Readonly<Record<MediaSoort, string>> = {
  video: "video (MP4 of WebM)",
  audio: "audio (MP3, OGG of WAV)",
  ondertitel: "ondertitel (WebVTT)",
  beeld: "beeld (WebP, JPEG of PNG)",
};

function tekst(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = "",
): string {
  const waarde = waarden[sleutel];
  return typeof waarde === "string" && waarde.trim()
    ? waarde.trim()
    : standaard;
}

function getal(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = 0,
): number {
  const waarde = waarden[sleutel];
  return typeof waarde === "number" && Number.isFinite(waarde)
    ? Math.trunc(waarde)
    : standaard;
}

function jaNee(
  waarden: Record<string, unknown>,
  sleutel: string,
  standaard = false,
): boolean {
  const waarde = waarden[sleutel];
  return typeof waarde === "boolean" ? waarde : standaard;
}

function sfeerVan(waarde: unknown, standaard: MediaSfeer): MediaSfeer {
  const schoon = typeof waarde === "string" ? normaliseer(waarde) : "";
  if (!schoon) return standaard;
  return SFEER[schoon] ?? standaard;
}

function doelVan(waarde: unknown): MediaDoel {
  const schoon = typeof waarde === "string" ? normaliseer(waarde) : "";
  if (schoon === "spelleider") return "Spelleider";
  if (schoon === "beide") return "Beide";
  return "Scherm";
}

function soortVan(waarde: unknown): MediaMomentSoort {
  const schoon = typeof waarde === "string" ? normaliseer(waarde) : "";
  return SOORTEN[schoon] ?? "Molbrief";
}

function padProbleem(
  pad: string,
  soort: MediaSoort,
  label: string,
): string | null {
  if (!pad) return null;
  if (!isVeiligMediaPad(pad)) {
    return `Het pad "${pad}" is niet veilig en valt buiten het pakket.`;
  }
  const gevonden = mediaSoort(pad);
  if (gevonden !== soort) {
    return `${label} "${pad}" is geen ${SOORT_NAAM[soort]}.`;
  }
  return null;
}

function kanMolVerraden(pad: string): boolean {
  return /\bmol\b/i.test(bestandsnaamVan(pad));
}

export interface MediaDefinitieOpties {
  toolId: string;
  naam: string;
}

export function mediaDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  records: readonly WidmRecord[],
  opties: MediaDefinitieOpties,
): MediaDefinitie {
  const problemen: string[] = [];
  const waarschuwingen: string[] = [];

  const leader = tekst(waarden, "leader");
  const muziek = tekst(waarden, "muziek");
  const geluid = tekst(waarden, "geluid");
  const ondertitels = tekst(waarden, "ondertitels");

  const leaderProbleem = padProbleem(leader, "video", "Leader");
  if (leaderProbleem) problemen.push(leaderProbleem);
  const muziekProbleem = padProbleem(muziek, "audio", "Muziek");
  if (muziekProbleem) problemen.push(muziekProbleem);
  const geluidProbleem = padProbleem(geluid, "audio", "Geluid");
  if (geluidProbleem) problemen.push(geluidProbleem);
  const ondertitelProbleem = padProbleem(
    ondertitels,
    "ondertitel",
    "Ondertitels",
  );
  if (ondertitelProbleem) problemen.push(ondertitelProbleem);

  if (leader && kanMolVerraden(leader)) {
    waarschuwingen.push(
      `De leader "${bestandsnaamVan(leader)}" kan de mol verraden. Controleer de clip voordat je hem toont.`,
    );
  }

  const gebruikt = new Set<string>();
  const momenten: MediaMoment[] = [];
  for (const record of records) {
    if (normaliseer(record.soort) !== "moment") continue;
    const naam = record.naam.trim() || `Moment ${momenten.length + 1}`;
    let id = maakId(naam) || `moment-${momenten.length + 1}`;
    let nummer = 2;
    while (gebruikt.has(id)) {
      id = `${maakId(naam)}-${nummer}`;
      nummer += 1;
    }
    gebruikt.add(id);

    const moment: MediaMoment = {
      id,
      naam,
      soort: soortVan(record.waarden.soort),
      beeld: tekst(record.waarden, "beeld"),
      video: tekst(record.waarden, "video"),
      tekst: tekst(record.waarden, "tekst"),
      alt: tekst(record.waarden, "alt"),
      op: Math.max(0, getal(record.waarden, "op", -1)),
      duur: Math.max(0, getal(record.waarden, "duur", 0)),
    };
    if (getal(record.waarden, "op", -1) < 0) moment.op = -1;

    const beeldProbleem = padProbleem(moment.beeld, "beeld", `Moment "${naam}"`);
    if (beeldProbleem) problemen.push(beeldProbleem);
    const videoProbleem = padProbleem(moment.video, "video", `Moment "${naam}"`);
    if (videoProbleem) problemen.push(videoProbleem);

    if (moment.soort === "Molbrief" && !moment.beeld && !moment.video) {
      problemen.push(
        `Moment "${naam}" (Molbrief) heeft geen Beeld of Video.`,
      );
    }
    if ((moment.beeld || moment.video) && !moment.alt) {
      problemen.push(
        `Moment "${naam}" heeft een Beeld of Video zonder Alt. Vul een korte beschrijving in.`,
      );
    }
    if (moment.video && kanMolVerraden(moment.video)) {
      waarschuwingen.push(
        `De video "${bestandsnaamVan(moment.video)}" bij "${naam}" kan de mol verraden. Controleer de clip voordat je hem toont.`,
      );
    }

    momenten.push(moment);
  }

  const extern = [leader, muziek, geluid, ondertitels]
    .concat(momenten.flatMap((moment) => [moment.beeld, moment.video]))
    .filter((pad) => isExterneMedia(pad));
  if (extern.length > 0) {
    waarschuwingen.push(
      "Externe media komt van internet. Die bestanden werken niet offline en de app haalt ze van een andere site.",
    );
  }

  return {
    toolId: opties.toolId,
    naam: tekst(waarden, "naam", opties.naam),
    leader,
    muziek,
    geluid,
    volume: Math.min(100, Math.max(0, getal(waarden, "volume", 70))),
    ondertitels,
    sfeer: sfeerVan(waarden.sfeer, "donker"),
    duur: Math.max(0, getal(waarden, "duur", 0)),
    automatisch: jaNee(waarden, "automatisch", false),
    loop: jaNee(waarden, "loop", false),
    doel: doelVan(waarden.doel),
    momenten,
    problemen,
    waarschuwingen,
  };
}
