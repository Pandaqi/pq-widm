import { strFromU8, unzipSync } from "fflate";

export class PakketZipError extends Error {
  constructor(bericht: string) {
    super(bericht);
    this.name = "PakketZipError";
  }
}

export interface WidmpakketInhoud {
  tekst: string;
  code?: string;
  bestanden: Record<string, Uint8Array>;
}

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_CODE_BYTES = 2 * 1024 * 1024;

function isVeiligPad(pad: string): boolean {
  if (!pad || pad.startsWith("/") || pad.startsWith("\\")) return false;
  if (pad.includes("..") || pad.includes("\0")) return false;
  return true;
}

/**
 * Leest alleen de twee bestanden die de runtime nodig heeft. Thema-assets en
 * afbeeldingen blijven beschikbaar in `bestanden`, maar worden hier niet
 * geïnterpreteerd; dat is M02/M03.
 */
export function leesWidmpakket(data: Uint8Array): WidmpakketInhoud {
  if (data.byteLength === 0) {
    throw new PakketZipError("Het pakket is leeg.");
  }
  if (data.byteLength > MAX_BYTES) {
    throw new PakketZipError("Het pakket is groter dan 8 MB.");
  }

  let bestanden: Record<string, Uint8Array>;
  try {
    bestanden = unzipSync(data);
  } catch (fout) {
    throw new PakketZipError(
      `Dit is geen leesbare .widmpakket-zip: ${
        fout instanceof Error ? fout.message : String(fout)
      }`,
    );
  }

  const tekstBytes = bestanden["pakket.widm"];
  if (!tekstBytes) {
    throw new PakketZipError("Het pakket mist pakket.widm.");
  }
  if (tekstBytes.byteLength > 2 * 1024 * 1024) {
    throw new PakketZipError("pakket.widm is groter dan 2 MB.");
  }

  for (const pad of Object.keys(bestanden)) {
    if (!isVeiligPad(pad)) {
      throw new PakketZipError(`Onveilig pad in het pakket: "${pad}".`);
    }
  }

  const codeBytes = bestanden["code/main.js"];
  if (codeBytes && codeBytes.byteLength > MAX_CODE_BYTES) {
    throw new PakketZipError("code/main.js is groter dan 2 MB.");
  }

  return {
    tekst: strFromU8(tekstBytes).replace(/^\uFEFF/, ""),
    code: codeBytes ? strFromU8(codeBytes) : undefined,
    bestanden,
  };
}
