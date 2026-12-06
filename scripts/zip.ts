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

function crc32(bytes: Uint8Array): number {
  let waarde = 0xffffffff;
  for (const byte of bytes) {
    waarde = CRC_TABEL[(waarde ^ byte) & 0xff]! ^ (waarde >>> 8);
  }
  return (waarde ^ 0xffffffff) >>> 0;
}

/** Een kleine, ongecomprimeerde zip voor tests. */
export function maakZip(
  bestanden: Record<string, string | Uint8Array>,
): Uint8Array {
  const encoder = new TextEncoder();
  const lokaal: Uint8Array[] = [];
  const centraal: Uint8Array[] = [];
  let offset = 0;

  for (const [naam, inhoud] of Object.entries(bestanden)) {
    const data = typeof inhoud === "string" ? encoder.encode(inhoud) : inhoud;
    const naamBytes = encoder.encode(naam);
    const crc = crc32(data);

    const header = new Uint8Array(30 + naamBytes.length);
    const view = new DataView(header.buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 0x0800, true);
    view.setUint16(8, 0, true);
    view.setUint16(10, 0, true);
    view.setUint16(12, 0, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, data.byteLength, true);
    view.setUint32(22, data.byteLength, true);
    view.setUint16(26, naamBytes.length, true);
    header.set(naamBytes, 30);

    const map = new Uint8Array(46 + naamBytes.length);
    const mapView = new DataView(map.buffer);
    mapView.setUint32(0, 0x02014b50, true);
    mapView.setUint16(4, 20, true);
    mapView.setUint16(6, 20, true);
    mapView.setUint16(8, 0x0800, true);
    mapView.setUint16(10, 0, true);
    mapView.setUint32(16, crc, true);
    mapView.setUint32(20, data.byteLength, true);
    mapView.setUint32(24, data.byteLength, true);
    mapView.setUint16(28, naamBytes.length, true);
    mapView.setUint32(42, offset, true);
    map.set(naamBytes, 46);

    lokaal.push(header, data);
    centraal.push(map);
    offset += header.byteLength + data.byteLength;
  }

  const centraleMap = new Uint8Array(
    centraal.reduce((som, deel) => som + deel.byteLength, 0),
  );
  let centraalOffset = 0;
  for (const deel of centraal) {
    centraleMap.set(deel, centraalOffset);
    centraalOffset += deel.byteLength;
  }

  const uit = new Uint8Array(offset + centraleMap.byteLength + 22);
  let schrijf = 0;
  for (const deel of lokaal) {
    uit.set(deel, schrijf);
    schrijf += deel.byteLength;
  }
  uit.set(centraleMap, schrijf);

  const eocd = new DataView(
    uit.buffer,
    uit.byteOffset + offset + centraleMap.byteLength,
    22,
  );
  eocd.setUint32(0, 0x06054b50, true);
  eocd.setUint16(8, centraal.length, true);
  eocd.setUint16(10, centraal.length, true);
  eocd.setUint32(12, centraleMap.byteLength, true);
  eocd.setUint32(16, offset, true);

  return uit;
}
