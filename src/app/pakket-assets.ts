import { mediaMime } from "../core/media/formaten";
import {
  PAKKET_MAX_BYTES,
  kiesPakketBeelden,
  mimeVoorBeeld,
  type GekozenBeelden,
} from "../core/pakketten/beelden";

/**
 * Beelden uit een pakket staan in IndexedDB, naast de thema-assets. Een
 * object-URL leeft per tabblad; na een herlaad maakt deze module hem opnieuw
 * aan. De projectie krijgt een data-URL, zodat een tweede venster het beeld
 * ook ziet.
 */

const DB_NAAM = "pqwidm:v1";
const STORE = "pakket-assets";

interface PakketAssetRecord {
  key: string;
  installatieId: string;
  pad: string;
  bytes: Uint8Array;
}

export class PakketAssetFout extends Error {
  constructor(bericht: string) {
    super(bericht);
    this.name = "PakketAssetFout";
  }
}

let dbBelofte: Promise<IDBDatabase> | null = null;
const objectUrls = new Map<string, string>();
const dataUrls = new Map<string, string>();

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new PakketAssetFout("Beelden bewaren lukt niet in deze browser."));
  }
  if (dbBelofte) return dbBelofte;

  dbBelofte = new Promise<IDBDatabase>((resolve, reject) => {
    const verzoek = indexedDB.open(DB_NAAM, 1);
    verzoek.onupgradeneeded = () => {
      const db = verzoek.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "key" });
      }
    };
    verzoek.onsuccess = () => resolve(verzoek.result);
    verzoek.onerror = () => reject(new PakketAssetFout("Beelden bewaren lukt niet."));
    verzoek.onblocked = () => reject(new PakketAssetFout("Beelden bewaren lukt niet."));
  }).catch((fout: unknown) => {
    dbBelofte = null;
    throw fout;
  });

  return dbBelofte;
}

function vraag<T>(verzoek: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    verzoek.onsuccess = () => resolve(verzoek.result);
    verzoek.onerror = () => reject(new PakketAssetFout("Beelden lezen lukt niet."));
  });
}

function metStore<T>(
  modus: IDBTransactionMode,
  actie: (store: IDBObjectStore) => Promise<T> | T,
): Promise<T> {
  return openDb().then(async (db) => {
    const transactie = db.transaction(STORE, modus);
    const store = transactie.objectStore(STORE);
    const resultaat = await actie(store);
    await new Promise<void>((resolve, reject) => {
      transactie.oncomplete = () => resolve();
      transactie.onerror = () => reject(new PakketAssetFout("Beelden bewaren lukt niet."));
      transactie.onabort = () => reject(new PakketAssetFout("Beelden bewaren lukt niet."));
    });
    return resultaat;
  });
}

function sleutel(installatieId: string, pad: string): string {
  return `${installatieId}|${pad.replace(/\\/g, "/")}`;
}

/**
 * Bewaart alle bruikbare beelden uit een pakket. Een te groot pakket of een
 * onveilig bestand stopt de import met een melding; de rest blijft werken.
 */
export async function bewaarPakketBeelden(
  installatieId: string,
  bestanden: Readonly<Record<string, Uint8Array>>,
): Promise<GekozenBeelden> {
  const gekozen = kiesPakketBeelden(bestanden);
  if (gekozen.totaal > PAKKET_MAX_BYTES) {
    throw new PakketAssetFout(
      "Het pakket is groter dan 40 MB. Verklein de beelden.",
    );
  }

  await metStore("readwrite", async (store) => {
    for (const [pad, bytes] of Object.entries(gekozen.beelden)) {
      const record: PakketAssetRecord = {
        key: sleutel(installatieId, pad),
        installatieId,
        pad,
        bytes,
      };
      await vraag(store.put(record));
    }
  });

  return gekozen;
}

export async function bewaarPakketBestanden(
  installatieId: string,
  bestanden: Readonly<Record<string, Uint8Array>>,
): Promise<void> {
  await metStore("readwrite", async (store) => {
    for (const [pad, bytes] of Object.entries(bestanden)) {
      if (pad === "pakket.widm" || pad === "code/main.js") continue;
      const record: PakketAssetRecord = {
        key: sleutel(installatieId, pad),
        installatieId,
        pad,
        bytes,
      };
      await vraag(store.put(record));
    }
  });
}

export async function lijstPakketBestanden(
  installatieId: string,
): Promise<Array<{ pad: string; bytes: number }>> {
  const records = await metStore<PakketAssetRecord[]>("readonly", (store) =>
    vraag<PakketAssetRecord[]>(store.getAll()),
  ).catch(() => [] as PakketAssetRecord[]);
  return records
    .filter((record) => record.installatieId === installatieId)
    .map((record) => ({ pad: record.pad, bytes: record.bytes.byteLength }));
}

export async function leesPakketBestanden(
  installatieId: string,
  paden: readonly string[],
): Promise<Record<string, Uint8Array>> {
  const bestanden: Record<string, Uint8Array> = {};
  for (const pad of paden) {
    const bytes = await leesPakketBeeld(installatieId, pad).catch(() => null);
    if (bytes) bestanden[pad] = bytes;
  }
  return bestanden;
}

export async function leesPakketBeeld(
  installatieId: string,
  pad: string,
): Promise<Uint8Array | null> {
  const record = await metStore<PakketAssetRecord | undefined>(
    "readonly",
    (store) =>
      vraag<PakketAssetRecord | undefined>(
        store.get(sleutel(installatieId, pad)),
      ),
  );
  return record?.bytes ?? null;
}

/** Een object-URL voor het huidige tabblad. */
export async function pakketBeeldUrl(
  installatieId: string,
  pad: string,
): Promise<string | undefined> {
  const key = sleutel(installatieId, pad);
  const bestaand = objectUrls.get(key);
  if (bestaand) return bestaand;

  const bytes = await leesPakketBeeld(installatieId, pad).catch(() => null);
  const mime = mimeVoorBeeld(pad);
  if (!bytes || !mime) return undefined;
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: mime }));
  objectUrls.set(key, url);
  return url;
}

function naarBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

/** Een data-URL voor de projectie in een ander venster. */
export async function pakketBeeldDataUrl(
  installatieId: string,
  pad: string,
): Promise<string | undefined> {
  const key = sleutel(installatieId, pad);
  const bestaand = dataUrls.get(key);
  if (bestaand) return bestaand;

  const bytes = await leesPakketBeeld(installatieId, pad).catch(() => null);
  const mime = mimeVoorBeeld(pad);
  if (!bytes || !mime) return undefined;
  const url = `data:${mime};base64,${naarBase64(bytes)}`;
  dataUrls.set(key, url);
  return url;
}

/** Een lokaal adres voor een mediabestand uit het pakket. */
export async function pakketMediaUrl(
  installatieId: string,
  pad: string,
): Promise<string | undefined> {
  const key = sleutel(installatieId, pad);
  const bestaand = objectUrls.get(key);
  if (bestaand) return bestaand;

  const bytes = await leesPakketBeeld(installatieId, pad).catch(() => null);
  const mime = mediaMime(pad);
  if (!bytes || !mime) return undefined;
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: mime }));
  objectUrls.set(key, url);
  return url;
}

export async function pakketMediaAdressen(
  installatieId: string,
  paden: readonly string[],
): Promise<Record<string, string>> {
  const adressen: Record<string, string> = {};
  for (const pad of paden) {
    const url = await pakketMediaUrl(installatieId, pad);
    if (url) adressen[pad] = url;
  }
  return adressen;
}

export async function pakketBeeldAdressen(
  installatieId: string,
  paden: readonly string[],
): Promise<Record<string, string>> {
  const adressen: Record<string, string> = {};
  for (const pad of paden) {
    const url = await pakketBeeldUrl(installatieId, pad);
    if (url) adressen[pad] = url;
  }
  return adressen;
}

export async function verwijderPakketAssets(installatieId: string): Promise<void> {
  const prefix = `${installatieId}|`;
  const records = await metStore<PakketAssetRecord[]>("readonly", (store) =>
    vraag<PakketAssetRecord[]>(store.getAll()),
  ).catch(() => [] as PakketAssetRecord[]);
  await metStore("readwrite", async (store) => {
    for (const record of records) {
      if (record.key.startsWith(prefix)) await vraag(store.delete(record.key));
    }
  }).catch(() => {});
  for (const [key, url] of objectUrls) {
    if (!key.startsWith(prefix)) continue;
    URL.revokeObjectURL(url);
    objectUrls.delete(key);
  }
  for (const key of [...dataUrls.keys()]) {
    if (key.startsWith(prefix)) dataUrls.delete(key);
  }
}

/** Sluit de verbinding en ruim tijdelijke URL's op voor een volledige wisactie. */
export async function sluitPakketAssets(): Promise<void> {
  for (const url of objectUrls.values()) URL.revokeObjectURL(url);
  objectUrls.clear();
  dataUrls.clear();
  const belofte = dbBelofte;
  dbBelofte = null;
  if (!belofte) return;
  try {
    (await belofte).close();
  } catch {
    // De database was nooit open.
  }
}
