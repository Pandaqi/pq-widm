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

const MAX_BYTES = 200 * 1024 * 1024;
const MAX_MB = 200;
const MAX_CODE_BYTES = 2 * 1024 * 1024;
const MAX_BESTANDEN = 512;

const EOCD = 0x06054b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;
const ENCRYPTED = 0x0001;

interface ZipBestand {
  naam: string;
  methode: number;
  flags: number;
  gecomprimeerd: number;
  uitgepakt: number;
  offset: number;
}

function lees16(view: DataView, offset: number): number {
  return view.getUint16(offset, true);
}

function lees32(view: DataView, offset: number): number {
  return view.getUint32(offset, true);
}

function vindEocd(view: DataView): number {
  const laatste = view.byteLength - 22;
  const eerste = Math.max(0, laatste - 0xffff);
  for (let offset = laatste; offset >= eerste; offset -= 1) {
    if (lees32(view, offset) === EOCD) return offset;
  }
  return -1;
}

function leesNaam(data: Uint8Array, start: number, lengte: number): string {
  return new TextDecoder("utf-8").decode(
    data.subarray(start, start + lengte),
  );
}

function isVeiligPad(pad: string): boolean {
  if (!pad || pad.startsWith("/") || /^[a-zA-Z]:/.test(pad)) return false;
  if (pad.includes("\0")) return false;
  return !pad.split("/").some((deel) => deel === "..");
}

function leesCentraleMap(data: Uint8Array): ZipBestand[] {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  if (data.byteLength < 22) {
    throw new PakketZipError("Dit is geen leesbare zip.");
  }

  const eocd = vindEocd(view);
  if (eocd < 0) {
    throw new PakketZipError("Dit is geen leesbare zip.");
  }

  const aantal = lees16(view, eocd + 10);
  const mapGrootte = lees32(view, eocd + 12);
  const mapOffset = lees32(view, eocd + 16);

  if (aantal > MAX_BESTANDEN) {
    throw new PakketZipError(
      `Het pakket bevat meer dan ${MAX_BESTANDEN} bestanden.`,
    );
  }
  if (mapOffset + mapGrootte > eocd) {
    throw new PakketZipError("De zip heeft een ongeldige inhoudsopgave.");
  }

  const bestanden: ZipBestand[] = [];
  let offset = mapOffset;
  for (let index = 0; index < aantal; index += 1) {
    if (offset + 46 > data.byteLength || lees32(view, offset) !== CENTRAL) {
      throw new PakketZipError("De zip heeft een ongeldige inhoudsopgave.");
    }

    const flags = lees16(view, offset + 8);
    const methode = lees16(view, offset + 10);
    const gecomprimeerd = lees32(view, offset + 20);
    const uitgepakt = lees32(view, offset + 24);
    const naamLengte = lees16(view, offset + 28);
    const extraLengte = lees16(view, offset + 30);
    const commentaarLengte = lees16(view, offset + 32);
    const lokaleOffset = lees32(view, offset + 42);
    const naamStart = offset + 46;

    if (
      gecomprimeerd === 0xffffffff ||
      uitgepakt === 0xffffffff ||
      lokaleOffset === 0xffffffff
    ) {
      throw new PakketZipError(
        "Dit pakket gebruikt ZIP64. Dat leest de app niet.",
      );
    }

    const naam = leesNaam(data, naamStart, naamLengte);
    bestanden.push({
      naam,
      methode,
      flags,
      gecomprimeerd,
      uitgepakt,
      offset: lokaleOffset,
    });

    offset = naamStart + naamLengte + extraLengte + commentaarLengte;
  }

  const uitgepakt = bestanden.reduce(
    (som, bestand) => som + bestand.uitgepakt,
    0,
  );
  if (uitgepakt > MAX_BYTES) {
    throw new PakketZipError(`Het pakket is groter dan ${MAX_MB} MB.`);
  }

  return bestanden;
}

async function pakUit(
  data: Uint8Array,
  bestand: ZipBestand,
): Promise<Uint8Array> {
  if (bestand.flags & ENCRYPTED) {
    throw new PakketZipError("Het pakket is versleuteld.");
  }
  if (bestand.uitgepakt > MAX_BYTES) {
    throw new PakketZipError(`Het pakket is groter dan ${MAX_MB} MB.`);
  }
  if (bestand.methode !== 0 && bestand.methode !== 8) {
    throw new PakketZipError(
      `Het pakket gebruikt compressiemethode ${bestand.methode}; die leest de app niet.`,
    );
  }

  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const local = bestand.offset;
  if (local + 30 > data.byteLength || lees32(view, local) !== LOCAL) {
    throw new PakketZipError(`Het bestand "${bestand.naam}" is beschadigd.`);
  }

  const naamLengte = lees16(view, local + 26);
  const extraLengte = lees16(view, local + 28);
  const start = local + 30 + naamLengte + extraLengte;
  const einde = start + bestand.gecomprimeerd;
  if (einde > data.byteLength) {
    throw new PakketZipError(`Het bestand "${bestand.naam}" is beschadigd.`);
  }

  const bytes = data.subarray(start, einde);
  if (bestand.methode === 0) {
    if (bytes.byteLength !== bestand.uitgepakt) {
      throw new PakketZipError(`Het bestand "${bestand.naam}" is beschadigd.`);
    }
    return bytes;
  }

  let uitgepakt: Uint8Array;
  try {
    const kopie = new Uint8Array(bytes.byteLength);
    kopie.set(bytes);
    const stroom = new Blob([kopie.buffer])
      .stream()
      .pipeThrough(new DecompressionStream("deflate-raw"));
    const lezer = stroom.getReader();
    const delen: Uint8Array[] = [];
    let totaal = 0;
    for (;;) {
      const { done, value } = await lezer.read();
      if (done) break;
      totaal += value.byteLength;
      if (totaal > bestand.uitgepakt) {
        await lezer.cancel();
        throw new PakketZipError(`Het bestand "${bestand.naam}" is beschadigd.`);
      }
      delen.push(value);
    }
    uitgepakt = new Uint8Array(totaal);
    let offset = 0;
    for (const deel of delen) {
      uitgepakt.set(deel, offset);
      offset += deel.byteLength;
    }
  } catch (fout) {
    if (fout instanceof PakketZipError) throw fout;
    throw new PakketZipError(`Het bestand "${bestand.naam}" is beschadigd.`);
  }

  if (uitgepakt.byteLength !== bestand.uitgepakt) {
    throw new PakketZipError(`Het bestand "${bestand.naam}" is beschadigd.`);
  }
  return uitgepakt;
}

async function leesZip(
  data: Uint8Array,
): Promise<Record<string, Uint8Array>> {
  const bestanden: Record<string, Uint8Array> = Object.create(null);
  let totaal = 0;

  for (const bestand of leesCentraleMap(data)) {
    if (!isVeiligPad(bestand.naam)) {
      throw new PakketZipError(
        `Onveilig pad in het pakket: "${bestand.naam}".`,
      );
    }
    if (bestand.naam.endsWith("/")) continue;

    const bytes = await pakUit(data, bestand);
    totaal += bytes.byteLength;
    if (totaal > MAX_BYTES) {
      throw new PakketZipError(`Het pakket is groter dan ${MAX_MB} MB.`);
    }
    bestanden[bestand.naam] = bytes;
  }

  return bestanden;
}

/**
 * Leest alle bestanden uit een zip. Dit is de gedeelde lezer voor pakketten en
 * thema's; de aanroeper bepaalt zelf welke bestanden verplicht zijn.
 */
export async function leesZipBestanden(
  data: Uint8Array,
): Promise<Record<string, Uint8Array>> {
  if (data.byteLength === 0) {
    throw new PakketZipError("Het pakket is leeg.");
  }
  if (data.byteLength > MAX_BYTES) {
    throw new PakketZipError(`Het pakket is groter dan ${MAX_MB} MB.`);
  }
  return leesZip(data);
}

/**
 * Leest `pakket.widm` en `code/main.js` uit een `.widm-pakket`. Alle andere
 * bestanden blijven beschikbaar in `bestanden`; de app interpreteert ze nog
 * niet.
 */
export async function leesWidmpakket(
  data: Uint8Array,
): Promise<WidmpakketInhoud> {
  const bestanden = await leesZipBestanden(data);
  const tekstBytes = bestanden["pakket.widm"];
  if (!tekstBytes) {
    throw new PakketZipError("Het pakket mist pakket.widm.");
  }
  if (tekstBytes.byteLength > 2 * 1024 * 1024) {
    throw new PakketZipError("pakket.widm is groter dan 2 MB.");
  }

  const codeBytes = bestanden["code/main.js"];
  if (codeBytes && codeBytes.byteLength > MAX_CODE_BYTES) {
    throw new PakketZipError("code/main.js is groter dan 2 MB.");
  }

  const decoder = new TextDecoder("utf-8");
  return {
    tekst: decoder.decode(tekstBytes).replace(/^\uFEFF/, ""),
    code: codeBytes ? decoder.decode(codeBytes) : undefined,
    bestanden,
  };
}
