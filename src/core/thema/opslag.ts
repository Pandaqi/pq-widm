import type { WidmThemaBestand } from "../formaten/thema";
import { t } from "../i18n";
import { STANDAARD_THEMA_ID } from "./standaard-lader";

/**
 * Een thema is apparaatgebonden. Ingebouwde thema's zitten in de app;
 * geïmporteerde thema's staan met hun fonts en beelden in IndexedDB, nooit in
 * localStorage (dat is te klein en te langzaam voor binaire bestanden).
 */

const DB_NAAM = "pqwidm:v1";
const STORE = "thema-assets";
const ACTIEF_SLEUTEL = "pqwidm:v1:actief-thema";

export class ThemaOpslagFout extends Error {
  constructor(bericht: string = t("thema.opslag.fout")) {
    super(bericht);
    this.name = "ThemaOpslagFout";
  }
}

export interface OpgeslagenThema {
  id: string;
  naam: string;
  opgeslagen: number;
  thema: WidmThemaBestand;
}

let dbBelofte: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new ThemaOpslagFout());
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
    verzoek.onerror = () => reject(new ThemaOpslagFout());
    verzoek.onblocked = () => reject(new ThemaOpslagFout());
  }).catch((fout: unknown) => {
    dbBelofte = null;
    throw fout;
  });

  return dbBelofte;
}

function vraag<T>(verzoek: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    verzoek.onsuccess = () => resolve(verzoek.result);
    verzoek.onerror = () => reject(new ThemaOpslagFout());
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
      transactie.onerror = () => reject(new ThemaOpslagFout());
      transactie.onabort = () => reject(new ThemaOpslagFout());
    });
    return resultaat;
  });
}

export async function bewaarThema(
  id: string,
  thema: WidmThemaBestand,
): Promise<void> {
  const record: OpgeslagenThema = {
    id,
    naam: thema.naam,
    opgeslagen: Date.now(),
    thema,
  };
  await metStore("readwrite", (store) => vraag(store.put(record)));
}

export async function leesThema(
  id: string,
): Promise<WidmThemaBestand | null> {
  const record = await metStore<OpgeslagenThema | undefined>(
    "readonly",
    (store) => vraag<OpgeslagenThema | undefined>(store.get(id)),
  );
  return record?.thema ?? null;
}

export async function lijstEigenThemas(): Promise<
  Array<{ id: string; naam: string; opgeslagen: number }>
> {
  const records = await metStore<OpgeslagenThema[]>("readonly", (store) =>
    vraag<OpgeslagenThema[]>(store.getAll()),
  );
  return records
    .map(({ id, naam, opgeslagen }) => ({ id, naam, opgeslagen }))
    .sort((a, b) => b.opgeslagen - a.opgeslagen);
}

export async function verwijderThema(id: string): Promise<void> {
  await metStore("readwrite", (store) => vraag(store.delete(id)));
}

export function leesActiefThemaId(): string {
  try {
    return localStorage.getItem(ACTIEF_SLEUTEL)?.trim() || STANDAARD_THEMA_ID;
  } catch {
    return STANDAARD_THEMA_ID;
  }
}

export function bewaarActiefThemaId(id: string): void {
  try {
    localStorage.setItem(ACTIEF_SLEUTEL, id);
  } catch {
    // Zonder localStorage werkt het thema nog tot de pagina sluit.
  }
}

/** Sluit de open verbinding, zodat de database gewist kan worden. */
export async function sluitThemaOpslag(): Promise<void> {
  const belofte = dbBelofte;
  dbBelofte = null;
  if (!belofte) return;
  try {
    (await belofte).close();
  } catch {
    // De database was nooit open.
  }
}
