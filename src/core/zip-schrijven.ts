export class ZipSchrijfError extends Error {
  constructor(bericht: string) {
    super(bericht);
    this.name = "ZipSchrijfError";
  }
}

export interface ZipItem {
  naam: string;
  data: Uint8Array;
}

export interface ZipOpties {
  /** Vaste datum voor herhaalbare bestanden, bijvoorbeeld in een generator. */
  datum?: Date;
}

const CRC_TABEL = (() => {
  const tabel = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let waarde = index;
    for (let bit = 0; bit < 8; bit += 1) {
      waarde = waarde & 1 ? 0xedb88320 ^ (waarde >>> 1) : waarde >>> 1;
    }
    tabel[index] = waarde >>> 0;
  }
  return tabel;
})();

function crc32(data: Uint8Array): number {
  let waarde = 0xffffffff;
  for (const byte of data) {
    waarde = (CRC_TABEL[(waarde ^ byte) & 0xff] ?? 0) ^ (waarde >>> 8);
  }
  return (waarde ^ 0xffffffff) >>> 0;
}

/** Weigert paden die buiten het pakket zouden vallen. */
export function controleerZipNaam(naam: string): string {
  const schoon = naam.replace(/\\/g, "/").replace(/^\.\/+/, "");
  if (!schoon) throw new ZipSchrijfError("Een bestand heeft geen naam.");
  if (schoon.startsWith("/") || /^[a-zA-Z]:/.test(schoon)) {
    throw new ZipSchrijfError(`Onveilig pad: "${naam}".`);
  }
  if (schoon.split("/").some((deel) => deel === ".." || deel === "")) {
    throw new ZipSchrijfError(`Onveilig pad: "${naam}".`);
  }
  return schoon;
}

/**
 * Schrijft een zip zonder compressie. De lezer ondersteunt opgeslagen en
 * gecomprimeerde bestanden, dus een round-trip blijft werken. Geen ZIP64.
 */
export function schrijfZip(
  items: readonly ZipItem[],
  opties: ZipOpties = {},
): Uint8Array {
  const encoder = new TextEncoder();
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;

  const nu = opties.datum ?? new Date();
  const tijd =
    ((nu.getUTCHours() << 11) |
      (nu.getUTCMinutes() << 5) |
      Math.floor(nu.getUTCSeconds() / 2)) &
    0xffff;
  const datum =
    (((nu.getUTCFullYear() - 1980) << 9) |
      ((nu.getUTCMonth() + 1) << 5) |
      nu.getUTCDate()) &
    0xffff;

  for (const item of items) {
    const naam = encoder.encode(controleerZipNaam(item.naam));
    if (item.data.byteLength > 0xffffffff) {
      throw new ZipSchrijfError(`Het bestand "${item.naam}" is te groot.`);
    }
    const crc = crc32(item.data);

    const local = new Uint8Array(30 + naam.byteLength + item.data.byteLength);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, tijd, true);
    lv.setUint16(12, datum, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, item.data.byteLength, true);
    lv.setUint32(22, item.data.byteLength, true);
    lv.setUint16(26, naam.byteLength, true);
    lv.setUint16(28, 0, true);
    local.set(naam, 30);
    local.set(item.data, 30 + naam.byteLength);
    locals.push(local);

    const central = new Uint8Array(46 + naam.byteLength);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, tijd, true);
    cv.setUint16(14, datum, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, item.data.byteLength, true);
    cv.setUint32(24, item.data.byteLength, true);
    cv.setUint16(28, naam.byteLength, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    central.set(naam, 46);
    centrals.push(central);

    offset += local.byteLength;
  }

  const centraalGrootte = centrals.reduce(
    (totaal, central) => totaal + central.byteLength,
    0,
  );
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, items.length, true);
  ev.setUint16(10, items.length, true);
  ev.setUint32(12, centraalGrootte, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totaal = offset + centraalGrootte + eocd.byteLength;
  const uit = new Uint8Array(totaal);
  let positie = 0;
  for (const local of locals) {
    uit.set(local, positie);
    positie += local.byteLength;
  }
  for (const central of centrals) {
    uit.set(central, positie);
    positie += central.byteLength;
  }
  uit.set(eocd, positie);
  return uit;
}
