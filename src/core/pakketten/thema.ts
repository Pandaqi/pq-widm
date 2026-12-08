import { leesWidmThema, type ThemaResultaat } from "../formaten/thema";
import { leesZipBestanden } from "../widmpakket";
import { schrijfZip, type ZipItem } from "../zip-schrijven";

const THEMA_PREFIX = "thema/";

function zonderPrefix(pad: string): string {
  return pad.slice(THEMA_PREFIX.length);
}

/**
 * Leest een thema uit losse bestanden die al van hun `thema/`-prefix af zijn.
 * Zo werkt dezelfde functie voor een zip en voor de editor.
 */
export async function themaUitPakket(
  bestanden: Readonly<Record<string, Uint8Array>>,
): Promise<ThemaResultaat | undefined> {
  if (!bestanden["thema.txt"]) return undefined;
  const items: ZipItem[] = Object.entries(bestanden).map(([naam, data]) => ({
    naam,
    data,
  }));
  return leesWidmThema(schrijfZip(items));
}

/**
 * Leest `thema/thema.txt` en alle bijbehorende bestanden uit een
 * `.widm-pakket`. Een pakket zonder thema geeft `undefined`; een kapot thema
 * geeft diagnostiek, zodat de import kan uitleggen wat er mis is.
 */
export async function pakketThema(
  pakketBytes: Uint8Array,
): Promise<ThemaResultaat | undefined> {
  const alle = await leesZipBestanden(pakketBytes);
  const themaBestanden: Record<string, Uint8Array> = {};
  for (const [pad, data] of Object.entries(alle)) {
    if (!pad.startsWith(THEMA_PREFIX) || pad.endsWith("/")) continue;
    themaBestanden[zonderPrefix(pad)] = data;
  }
  return themaUitPakket(themaBestanden);
}

/** Waar het thema in de zip hoort te staan. */
export function themaPad(pad: string): string {
  return `${THEMA_PREFIX}${pad}`;
}
