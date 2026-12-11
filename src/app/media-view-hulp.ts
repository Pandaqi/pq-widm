import {
  MEDIA_LEESMIJ,
  isExterneMedia,
  leesMediaLeesmij,
  mediaLicentieWaarschuwingen,
  type MediaDefinitie,
  type MediaSfeer,
} from "../core/media";
import { leesPakketBeeld, pakketMediaUrl } from "./pakket-assets";

export function mediaKlok(ms: number): string {
  const totaal = Math.max(0, Math.floor(ms / 1000));
  const minuten = Math.floor(totaal / 60);
  const seconden = totaal % 60;
  return `${String(minuten).padStart(2, "0")}:${String(seconden).padStart(2, "0")}`;
}

export function mediaAdres(
  pad: string,
  adressen: Record<string, string>,
): string | undefined {
  if (!pad) return undefined;
  if (isExterneMedia(pad)) return pad;
  return adressen[pad];
}

export function fotomuurAdres(
  item: { id: string; bron: string },
  adressen: Record<string, string>,
  inzendingAdressen: Record<string, string>,
): string | undefined {
  if (item.bron === "inzending") return inzendingAdressen[item.id];
  return adressen[item.bron];
}

export function mediaUrl(
  pad: string,
  adressen: Record<string, string>,
): string | undefined {
  return mediaAdres(pad, adressen);
}

export function fotomuurUrl(
  item: { id: string; bron: string },
  adressen: Record<string, string>,
  inzendingAdressen: Record<string, string>,
): string | undefined {
  return fotomuurAdres(item, adressen, inzendingAdressen);
}

export interface MediaBestanden {
  adressen: Record<string, string>;
  vttTekst: string;
  licentie: string[];
}

export async function laadMediaBestanden(
  id: string,
  definitie: MediaDefinitie,
): Promise<MediaBestanden> {
  const paden = [
    definitie.leader,
    definitie.muziek,
    definitie.geluid,
    definitie.ondertitels,
    ...definitie.momenten.flatMap((moment) => [moment.beeld, moment.video]),
  ].filter((pad) => pad && !isExterneMedia(pad));
  const adressen: Record<string, string> = {};
  for (const pad of paden) {
    const url = await pakketMediaUrl(id, pad);
    if (url) adressen[pad] = url;
  }

  let vttTekst = "";
  if (definitie.ondertitels && !isExterneMedia(definitie.ondertitels)) {
    const bytes = await leesPakketBeeld(id, definitie.ondertitels).catch(
      () => null,
    );
    if (bytes) vttTekst = new TextDecoder("utf-8").decode(bytes);
  }

  const leesmijBytes = await leesPakketBeeld(id, MEDIA_LEESMIJ).catch(
    () => null,
  );
  const leesmij = leesmijBytes
    ? leesMediaLeesmij(new TextDecoder("utf-8").decode(leesmijBytes))
    : undefined;
  return {
    adressen,
    vttTekst,
    licentie: mediaLicentieWaarschuwingen(paden, leesmij),
  };
}

interface ToetsOpties {
  alsScherm: boolean;
  volledig: () => Promise<void>;
  pauze: () => void;
  zwart: () => void;
  herhaal: () => void;
  kiesSfeer: (sfeer: MediaSfeer) => void;
  volgende: () => void;
}

export function maakMediaToets(opties: ToetsOpties) {
  return (event: KeyboardEvent): void => {
    if (opties.alsScherm) {
      if (event.key === "f" || event.key === "F") {
        event.preventDefault();
        void opties.volledig();
      }
      return;
    }
    const doel = event.target;
    const opBesturing =
      doel instanceof Element &&
      Boolean(
        doel.closest(
          "button, a, summary, input, select, textarea, [contenteditable='true']",
        ),
      );
    if (opBesturing && (event.key === " " || event.key === "Enter")) return;
    if (event.key === " ") {
      event.preventDefault();
      opties.pauze();
    } else if (event.key === "b" || event.key === "B") {
      event.preventDefault();
      opties.zwart();
    } else if (event.key === "f" || event.key === "F") {
      event.preventDefault();
      void opties.volledig();
    } else if (event.key === "r" || event.key === "R") {
      event.preventDefault();
      opties.herhaal();
    } else if (event.key === "1") {
      event.preventDefault();
      opties.kiesSfeer("rood");
    } else if (event.key === "2") {
      event.preventDefault();
      opties.kiesSfeer("groen");
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      opties.volgende();
    }
  };
}
