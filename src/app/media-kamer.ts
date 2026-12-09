/**
 * De media van de spelleider naar een scherm. De bytes komen uit het pakket of
 * uit de inzendingen op dit apparaat. De kamer draagt ze in kleine delen.
 */
import type { WidmSessieBestand } from "../core/formaten/sessie";
import type { Kamer } from "../core/verbinding";
import {
  deelMediaBestand,
  fotomuurItems,
  isExterneMedia,
  mediaBestandSleutel,
  mediaMime,
  onverzondenBestanden,
  type FotomuurItem,
  type MediaBestand,
  type MediaDefinitie,
  type MediaProjectie,
} from "../core/media";
import { isInzendingState } from "../core/inzending";
import { leesInzendingBytes } from "./inzending-opslag";
import { leesOpdrachtSessie } from "./opdrachten-sessie";
import { leesPakketBeeld, lijstPakketBestanden } from "./pakket-assets";

export interface MediaPayload {
  fotomuur: FotomuurItem[];
  bestanden: MediaBestand[];
}

interface MediaInzending {
  id: string;
  speler: string;
  bestandsnaam: string;
  type: string;
  bytes: number;
}

function leesMediaInzendingen(
  vers: WidmSessieBestand,
): MediaInzending[] {
  const uit: MediaInzending[] = [];
  for (const slot of ["foto", "video"]) {
    const opgeslagen = leesOpdrachtSessie(vers, slot, isInzendingState);
    if (!opgeslagen) continue;
    for (const item of opgeslagen.state.inzendingen) {
      uit.push({
        id: item.id,
        speler: item.speler,
        bestandsnaam: item.bestandsnaam,
        type: item.type,
        bytes: item.bytes,
      });
    }
  }
  return uit;
}

function maakMediaBestanden(
  definitie: MediaDefinitie,
  pakketBestanden: ReadonlyArray<{ pad: string; bytes: number }>,
  inzendingen: readonly MediaInzending[],
): MediaBestand[] {
  const paden = new Set<string>();
  for (const pad of [
    definitie.leader,
    definitie.muziek,
    definitie.geluid,
    definitie.ondertitels,
  ]) {
    if (pad && !isExterneMedia(pad)) paden.add(pad);
  }
  for (const moment of definitie.momenten) {
    if (moment.beeld) paden.add(moment.beeld);
    if (moment.video) paden.add(moment.video);
  }
  for (const item of pakketBestanden) {
    if (item.pad.startsWith("media/foto/")) paden.add(item.pad);
  }

  const uit: MediaBestand[] = [];
  for (const pad of paden) {
    const gevonden = pakketBestanden.find((item) => item.pad === pad);
    const mime = mediaMime(pad);
    if (!gevonden || gevonden.bytes <= 0 || !mime) continue;
    uit.push({
      id: `pakket:${pad}`,
      naam: pad.split("/").pop() ?? pad,
      mime,
      bytes: gevonden.bytes,
    });
  }
  for (const item of inzendingen) {
    if (item.bytes <= 0) continue;
    if (!item.type.startsWith("image/") && !item.type.startsWith("video/")) {
      continue;
    }
    uit.push({
      id: `inzending:${item.id}`,
      naam: item.bestandsnaam,
      mime: item.type,
      bytes: item.bytes,
    });
  }
  return uit;
}

export async function bouwMediaPayload(
  vers: WidmSessieBestand,
  definitie: MediaDefinitie,
): Promise<MediaPayload> {
  const installatieId = vers.pakket.installatieId;
  const pakketBestanden = installatieId
    ? await lijstPakketBestanden(installatieId).catch(() => [])
    : [];
  const fotoPaden = pakketBestanden
    .map((item) => item.pad)
    .filter((pad) => pad.startsWith("media/foto/"));
  const inzendingen = leesMediaInzendingen(vers);
  return {
    fotomuur: fotomuurItems(inzendingen, fotoPaden),
    bestanden: maakMediaBestanden(definitie, pakketBestanden, inzendingen),
  };
}

async function leesMediaBestandBytes(
  bestand: MediaBestand,
  installatieId?: string,
): Promise<Uint8Array | undefined> {
  if (bestand.id.startsWith("inzending:")) {
    const blob = await leesInzendingBytes(
      bestand.id.slice("inzending:".length),
    ).catch(() => undefined);
    return blob ? new Uint8Array(await blob.arrayBuffer()) : undefined;
  }
  if (bestand.id.startsWith("pakket:") && installatieId) {
    const bytes = await leesPakketBeeld(
      installatieId,
      bestand.id.slice("pakket:".length),
    ).catch(() => null);
    return bytes ?? undefined;
  }
  return undefined;
}

/** Stuurt alleen wat dit scherm nog niet heeft. */
export async function stuurMediaBestanden(
  kamer: Kamer,
  projectie: MediaProjectie,
  peerId: string,
  gedaan: Set<string>,
): Promise<void> {
  for (const bestand of onverzondenBestanden(
    projectie.bestanden ?? [],
    gedaan,
  )) {
    const sleutel = mediaBestandSleutel(bestand);
    gedaan.add(sleutel);
    const bytes = await leesMediaBestandBytes(
      bestand,
      projectie.installatieId,
    );
    if (!bytes) {
      gedaan.delete(sleutel);
      continue;
    }
    for (const deel of deelMediaBestand(bestand, bytes)) {
      let gelukt = false;
      for (let poging = 0; poging < 3 && !gelukt; poging += 1) {
        gelukt = kamer.stuur(
          "gebeurtenis",
          { actie: "media:bestand", ...deel },
          peerId,
        );
        if (!gelukt) await new Promise((r) => setTimeout(r, 40));
      }
      if (!gelukt) {
        gedaan.delete(sleutel);
        return;
      }
      await new Promise((r) => setTimeout(r, 8));
    }
  }
}
