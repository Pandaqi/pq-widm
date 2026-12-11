import type { Page } from "@playwright/test";
import { maakGroepenState, wijsSpelerToe } from "../../../src/core/groepen";
import { KAMER, proefSessie, seedAlleenLokaal } from "./basis";
import { PORTOFOON_WIDM } from "./pakket-basis";
import {
  HOOFDKWARTIER_WIDM,
  MOL_PANEEL_WIDM,
  MOL_WIDM,
} from "./pakket-mol";
import { M21_WIDM, MEDIA_WIDM, PRODUCTIE_WIDM } from "./pakket-spel";

export async function seedGroepenPortofoonSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Chatavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Chatavond",
    tekst: PORTOFOON_WIDM,
    thema: "basis",
  };
  let groepen = maakGroepenState(2, KAMER);
  groepen = wijsSpelerToe(groepen, "Tiamo", "groep-1").state;
  groepen = wijsSpelerToe(groepen, "Noor", "groep-2").state;
  sessie.extra = { ...sessie.extra, groepen: { versie: 1, state: groepen } };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een sessie met de portofoon en drie proefspelers. */
export async function seedPortofoonSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Chatavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Chatavond",
    tekst: PORTOFOON_WIDM,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een pakket met twee codesloten, een hint en een mastercode. */
export async function seedMolPaneelSessie(
  page: Page,
  tekst: string = MOL_PANEEL_WIDM,
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Paneelavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Paneelavond",
    tekst,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een sessie met de mol, een hint en een geheim voor Noor. */
export async function seedMolSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Geheimenavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Geheimenavond",
    tekst: MOL_WIDM,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een controlekamer met drie kanalen: camera, scherm en een bord. */
export async function seedHoofdkwartierSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Controleavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Controleavond",
    tekst: HOOFDKWARTIER_WIDM,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een avond met drie opdrachten en een spelleiderblok in de laatste. */
export async function seedM21Sessie(
  page: Page,
  pakketTekst: string = M21_WIDM,
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Opdrachtenavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Opdrachtenavond",
    tekst: pakketTekst,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een pakket met een leader, muziek en twee momenten. */
export async function seedMediaSessie(
  page: Page,
  tekst: string = MEDIA_WIDM,
  opties: { foto?: boolean } = {},
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Media-avond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Media-avond",
    tekst,
    thema: "basis",
    installatieId: "media-proef",
  };
  if (opties.foto) {
    sessie.extra = {
      ...sessie.extra,
      opdrachten: {
        foto: {
          versie: 1,
          toolId: "foto",
          state: {
            versie: 1,
            toolId: "foto",
            inzendingen: [
              {
                id: "inzending-1",
                opdrachtId: "deur",
                speler: "Tiamo",
                bestandsnaam: "deur.jpg",
                type: "image/png",
                bytes: 68,
                tijd: 1796772984000,
                cijfer: null,
                winnaar: false,
                notitie: "",
              },
            ],
            log: [],
            revisie: 1,
          },
        },
      },
    };
    await page.addInitScript(async () => {
      const png = Uint8Array.from(
        atob(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=",
        ),
        (teken) => teken.charCodeAt(0),
      );
      const open = indexedDB.open("pqwidm-inzendingen:v1", 1);
      open.onupgradeneeded = () => {
        if (!open.result.objectStoreNames.contains("inzendingen")) {
          open.result.createObjectStore("inzendingen", { keyPath: "id" });
        }
      };
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const transactie = db.transaction("inzendingen", "readwrite");
      transactie
        .objectStore("inzendingen")
        .put({ id: "inzending-1", blob: new Blob([png], { type: "image/png" }) });
      await new Promise<void>((resolve) => {
        transactie.oncomplete = () => resolve();
      });
    });
  }
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een pakket met een volledig Productie-blok en alle records. */
export async function seedProductieSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Productieavond";
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Productieavond",
    tekst: PRODUCTIE_WIDM,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een sessie met de spellen en drie proefspelers. */
