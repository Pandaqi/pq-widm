/**
 * Foto- en videobytes staan in een eigen IndexedDB-database. Die staat los van
 * `pqwidm:v1`, zodat een nieuwe store geen versieconflict met de pakketbeelden
 * kan geven. Alleen de bytes staan hier; de metadata staat in de sessie.
 */

const DB_NAAM = "pqwidm-inzendingen:v1";
const STORE = "inzendingen";

interface InzendingRecord {
  id: string;
  blob: Blob;
}

let dbBelofte: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(
      new Error("Deze browser kan geen inzendingen bewaren."),
    );
  }
  if (dbBelofte) return dbBelofte;
  dbBelofte = new Promise<IDBDatabase>((resolve, reject) => {
    const verzoek = indexedDB.open(DB_NAAM, 1);
    verzoek.onupgradeneeded = () => {
      const db = verzoek.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    verzoek.onsuccess = () => resolve(verzoek.result);
    verzoek.onerror = () => reject(new Error("Inzendingen bewaren lukt niet."));
    verzoek.onblocked = () => reject(new Error("Inzendingen bewaren lukt niet."));
  }).catch((fout: unknown) => {
    dbBelofte = null;
    throw fout;
  });
  return dbBelofte;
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
      transactie.onerror = () => reject(new Error("Inzendingen bewaren lukt niet."));
      transactie.onabort = () => reject(new Error("Inzendingen bewaren lukt niet."));
    });
    return resultaat;
  });
}

function vraag<T>(verzoek: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    verzoek.onsuccess = () => resolve(verzoek.result);
    verzoek.onerror = () => reject(new Error("Inzendingen lezen lukt niet."));
  });
}

export async function bewaarInzendingBytes(
  id: string,
  blob: Blob,
): Promise<void> {
  const record: InzendingRecord = { id, blob };
  await metStore("readwrite", (store) => vraag(store.put(record)));
}

export async function leesInzendingBytes(
  id: string,
): Promise<Blob | undefined> {
  const record = await metStore("readonly", (store) =>
    vraag<InzendingRecord | undefined>(store.get(id)),
  );
  return record?.blob;
}

export async function verwijderInzendingBytes(id: string): Promise<void> {
  await metStore("readwrite", (store) => vraag(store.delete(id)));
}

/** Sluit de open verbinding, zodat de database gewist kan worden. */
export async function sluitInzendingOpslag(): Promise<void> {
  const belofte = dbBelofte;
  dbBelofte = null;
  if (!belofte) return;
  try {
    (await belofte).close();
  } catch {
    // De database was nooit open.
  }
}
