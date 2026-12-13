import { expect, test, type Page } from "@playwright/test";
import { openPaneel, seedAlleenLokaal } from "./helpers";

/**
 * Kleine Milestone 2-fixes: eigen thema's bij Instellingen en de timer als
 * gewoon hulpmiddel op de startpagina, zonder verplicht onderdeel.
 */

async function seedEigenThema(page: Page): Promise<void> {
  await seedAlleenLokaal(page);
  await page.goto("/");
  await page.evaluate(async () => {
    const open = indexedDB.open("pqwidm:v1", 1);
    open.onupgradeneeded = () => {
      const db = open.result;
      if (!db.objectStoreNames.contains("thema-assets")) {
        db.createObjectStore("thema-assets", { keyPath: "id" });
      }
    };
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const transactie = db.transaction("thema-assets", "readwrite");
    transactie.objectStore("thema-assets").put({
      id: "eigen-avond",
      naam: "Eigen Avond",
      opgeslagen: Date.now(),
      thema: { naam: "Eigen Avond", waarden: {} },
    });
    await new Promise<void>((resolve, reject) => {
      transactie.oncomplete = () => resolve();
      transactie.onerror = () => reject(transactie.error);
    });
    db.close();
  });
}

test("een eigen thema staat bij de themakeuze in de instellingen", async ({
  page,
}) => {
  await seedEigenThema(page);
  await page.goto("/instellingen");

  const keuze = page.getByLabel("Thema");
  await expect(keuze.locator("option", { hasText: "Eigen Avond" })).toHaveCount(
    1,
  );
  await expect(keuze).toContainText("eigen thema");
});

test("de timer staat als gewoon hulpmiddel op de startpagina", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/");
  await openPaneel(page, "Hulpmiddelen");

  const hulpmiddelen = page.getByRole("region", { name: "Hulpmiddelen" });
  await expect(
    hulpmiddelen.getByRole("heading", { name: "Timer", exact: true }),
  ).toBeVisible();
  // Je begint hem zelf als concept; hij zit niet standaard in elk pakket.
  await expect(
    hulpmiddelen.getByRole("link", { name: "Begin met Timer", exact: true }),
  ).toBeVisible();
});
