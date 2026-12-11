import { expect, test } from "@playwright/test";
import { proefSessie, seedAlleenLokaal } from "./helpers";

const WIDM = `# Pakket
Naam => Galerij-avond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De foto-opdracht
### Foto
Naam => Foto
`;

const EEN_PIXEL_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=";

test("de afterparty toont alle media en past op 320 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });

  const sessie = proefSessie();
  sessie.status = "afgerond";
  sessie.naam = "Galerij-avond";
  sessie.pakket = {
    naam: "Galerij-avond",
    tekst: WIDM,
    thema: "basis",
  };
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
              id: "inzending-foto-1",
              opdrachtId: "",
              speler: "Tiamo",
              bestandsnaam: "deur.png",
              type: "image/png",
              bytes: 68,
              tijd: 1796772984000,
              cijfer: 4,
              winnaar: true,
              notitie: "",
            },
          ],
          log: [],
          revisie: 1,
        },
      },
      video: {
        versie: 1,
        toolId: "video",
        state: {
          versie: 1,
          toolId: "video",
          inzendingen: [
            {
              id: "inzending-video-1",
              opdrachtId: "",
              speler: "Noor",
              bestandsnaam: "gang.webm",
              type: "video/webm",
              bytes: 128,
              tijd: 1796772985000,
              cijfer: null,
              winnaar: false,
              notitie: "",
            },
          ],
          log: [],
          revisie: 1,
        },
      },
      audio: {
        versie: 1,
        toolId: "audio",
        state: {
          versie: 1,
          toolId: "audio",
          inzendingen: [
            {
              id: "inzending-audio-1",
              opdrachtId: "",
              speler: "Bram",
              bestandsnaam: "biecht.wav",
              type: "audio/wav",
              bytes: 64,
              tijd: 1796772986000,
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

  await page.addInitScript(
    ([data, png]) => {
      if (!localStorage.getItem("pqwidm:v1:sessies")) {
        localStorage.setItem(
          "pqwidm:v1:sessies",
          JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
        );
      }
      const bytes = Uint8Array.from(atob(png), (teken) => teken.charCodeAt(0));
      const open = indexedDB.open("pqwidm-inzendingen:v1", 1);
      open.onupgradeneeded = () => {
        if (!open.result.objectStoreNames.contains("inzendingen")) {
          open.result.createObjectStore("inzendingen", { keyPath: "id" });
        }
      };
      open.onsuccess = () => {
        const db = open.result;
        const transactie = db.transaction("inzendingen", "readwrite");
        const store = transactie.objectStore("inzendingen");
        store.put({
          id: "inzending-foto-1",
          blob: new Blob([bytes], { type: "image/png" }),
        });
        store.put({
          id: "inzending-video-1",
          blob: new Blob([bytes], { type: "video/webm" }),
        });
        store.put({
          id: "inzending-audio-1",
          blob: new Blob([bytes], { type: "audio/wav" }),
        });
      };
    },
    [sessie, EEN_PIXEL_PNG] as const,
  );
  await seedAlleenLokaal(page);
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Nabespreken", level: 1 }),
  ).toBeVisible();
  const galerij = page.locator(".galerij");
  await expect(galerij).toBeVisible();
  await expect(galerij.locator(".media-kaart")).toHaveCount(3);
  await expect(galerij).toContainText("deur.png");
  await expect(galerij).toContainText("gang.webm");
  await expect(galerij).toContainText("biecht.wav");

  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop).toBeLessThanOrEqual(1);

  await galerij
    .getByRole("button", { name: "Bekijk deur.png groot" })
    .click();
  const dialoog = page.getByRole("dialog", { name: "deur.png" });
  await expect(dialoog).toBeVisible();
  await expect(dialoog.locator("img")).toBeVisible();
  await dialoog.getByRole("button", { name: "Volgende" }).click();
  await expect(
    page.getByRole("dialog", { name: "gang.webm" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
