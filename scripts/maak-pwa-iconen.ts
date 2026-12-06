/**
 * Genereert de twee PWA-iconen als PNG. Geen externe afhankelijkheden: het
 * script tekent eenvoudige vlakken en schrijft zelf het PNG-formaat.
 */
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const wortel = resolve(import.meta.dir, "..");
const doel = join(wortel, "public");
mkdirSync(doel, { recursive: true });

type Kleur = readonly [number, number, number, number];

const ACHTERGROND: Kleur = [17, 20, 17, 255];
const GROEN: Kleur = [31, 92, 64, 255];
const GEEL: Kleur = [242, 193, 78, 255];
const ROOD: Kleur = [192, 57, 43, 255];

function maakBuffer(size: number) {
  const data = new Uint8Array(size * size * 4);
  const zet = (x: number, y: number, kleur: Kleur): void => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const index = (Math.floor(y) * size + Math.floor(x)) * 4;
    data[index] = kleur[0];
    data[index + 1] = kleur[1];
    data[index + 2] = kleur[2];
    data[index + 3] = kleur[3];
  };
  const vul = (x: number, y: number, w: number, h: number, kleur: Kleur): void => {
    for (let yy = Math.floor(y); yy < Math.ceil(y + h); yy += 1) {
      for (let xx = Math.floor(x); xx < Math.ceil(x + w); xx += 1) {
        zet(xx, yy, kleur);
      }
    }
  };
  const schijf = (cx: number, cy: number, r: number, kleur: Kleur): void => {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y += 1) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x += 1) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) zet(x, y, kleur);
      }
    }
  };
  const ring = (
    cx: number,
    cy: number,
    r: number,
    dikte: number,
    kleur: Kleur,
  ): void => {
    const buiten = r * r;
    const binnen = (r - dikte) * (r - dikte);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y += 1) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x += 1) {
        const afstand = (x - cx) ** 2 + (y - cy) ** 2;
        if (afstand <= buiten && afstand >= binnen) zet(x, y, kleur);
      }
    }
  };
  return { data, zet, vul, schijf, ring };
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new TextEncoder().encode(type);
  const uit = new Uint8Array(12 + data.length);
  const view = new DataView(uit.buffer);
  view.setUint32(0, data.length);
  uit.set(typeBytes, 4);
  uit.set(data, 8);
  const crcData = new Uint8Array(4 + data.length);
  crcData.set(typeBytes, 0);
  crcData.set(data, 4);
  view.setUint32(8 + data.length, crc32(crcData));
  return uit;
}

function png(size: number): Uint8Array {
  const { data, zet, vul, schijf, ring } = maakBuffer(size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) zet(x, y, ACHTERGROND);
  }

  const s = size / 512;
  ring(256 * s, 256 * s, 168 * s, 26 * s, GROEN);

  // De P van PQ.
  vul(170 * s, 160 * s, 40 * s, 192 * s, GEEL);
  vul(170 * s, 160 * s, 78 * s, 40 * s, GEEL);
  vul(170 * s, 230 * s, 78 * s, 40 * s, GEEL);
  vul(208 * s, 160 * s, 40 * s, 110 * s, GEEL);
  schijf(286 * s, 204 * s, 28 * s, ACHTERGROND);
  schijf(286 * s, 204 * s, 12 * s, GEEL);

  // De Q met een rode molstip.
  ring(330 * s, 280 * s, 62 * s, 26 * s, GEEL);
  vul(350 * s, 306 * s, 62 * s, 26 * s, GEEL);
  schijf(338 * s, 178 * s, 34 * s, ROOD);

  const raw = new Uint8Array(size * (size * 4 + 1));
  for (let y = 0; y < size; y += 1) {
    raw[y * (size * 4 + 1)] = 0;
    raw.set(
      data.subarray(y * size * 4, (y + 1) * size * 4),
      y * (size * 4 + 1) + 1,
    );
  }

  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, size);
  ihdrView.setUint32(4, size);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const idat = deflateSync(raw);

  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const onderdelen = [
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", new Uint8Array()),
  ];
  const totaal = onderdelen.reduce((som, deel) => som + deel.length, 0);
  const uit = new Uint8Array(totaal);
  let offset = 0;
  for (const deel of onderdelen) {
    uit.set(deel, offset);
    offset += deel.length;
  }
  return uit;
}

writeFileSync(join(doel, "icon-192.png"), png(192));
writeFileSync(join(doel, "icon-512.png"), png(512));
console.log("public/icon-192.png en public/icon-512.png geschreven.");
