import { expect, test } from "@playwright/test";
import {
  KAMER,
  openPaneel,
  seedAlleenLokaal,
  seedSessie,
  seedTestSessie, seedAllePanelen } from "./helpers";

/**
 * M17 eist dat de app blijft werken als localStorage weigert. De keten is
 * lokaal, tabblad, geheugen, met een banner. Deze tests gebruiken de echte
 * browseropslag en draaien op de dev-server.
 */

test("zonder vaste opslag werkt de app door in het tabblad", async ({
  page,
}) => {
  await seedSessie(page);
  // De seed draait eerst en vult localStorage. Daarna blokkeert deze patch
  // alle vaste opslag, zodat de app bij het laden moet terugvallen.
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("Opslag geblokkeerd", "SecurityError");
      },
    });
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByText("Deze browser blokkeert vaste opslag."),
  ).toBeVisible();

  await page.goto("/instellingen/?als=spelleider");
  await expect(
    page.getByRole("heading", { name: "Instellingen", level: 1 }),
  ).toBeVisible();
});

test("zonder enige opslag valt de app terug op geheugen", async ({ page }) => {
  // Alleen de sleutels van de app weigeren. De dev-server gebruikt
  // sessionStorage voor zijn eigen herlaadlogica en mag blijven werken.
  await page.addInitScript(() => {
    const weiger = (sleutel: unknown) => {
      if (String(sleutel).startsWith("pqwidm:")) {
        throw new DOMException("Opslag geblokkeerd", "SecurityError");
      }
    };
    for (const opslag of [localStorage, sessionStorage]) {
      const origineel = opslag.setItem.bind(opslag);
      opslag.setItem = (sleutel, waarde) => {
        weiger(sleutel);
        origineel(sleutel, waarde);
      };
      opslag.getItem = (sleutel) => {
        weiger(sleutel);
        return origineel(sleutel, undefined as never) as never;
      };
      opslag.removeItem = (sleutel) => {
        weiger(sleutel);
      };
    }
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByText("Deze browser blokkeert alle opslag."),
  ).toBeVisible();
});

test("een speler met geblokkeerde vaste opslag houdt zijn antwoorden", async ({
  context,
}) => {
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedTestSessie(host);
  await host.goto("/spelleider/?als=spelleider");
  await host.getByRole("button", { name: "Start de test" }).click();
  await expect(host.getByText("Bezig", { exact: true }).first()).toBeVisible();

  const speler = await context.newPage();
  await seedAlleenLokaal(speler);
  await speler.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("Opslag geblokkeerd", "SecurityError");
      },
    });
  });

  await speler.goto(`/speler/?als=speler&kamer=${KAMER}`);
  await speler.getByRole("button", { name: "Tiamo" }).click();
  await host
    .locator("li.is-wacht", { hasText: "Tiamo" })
    .getByRole("button", { name: "Toelaten" })
    .click();
  await speler.getByRole("button", { name: "Begin met de test" }).click();

  await expect(
    speler.getByText("Deze browser blokkeert vaste opslag."),
  ).toBeVisible();
  await speler.locator(".optie", { hasText: "Noor" }).click();
  await speler.getByRole("button", { name: "Volgende" }).click();
  await expect(
    speler.getByText("Hoeveel sleutels hingen er aan het bord?"),
  ).toBeVisible();

  await speler.reload();
  await expect(
    speler.getByText("Hoeveel sleutels hingen er aan het bord?"),
  ).toBeVisible();
  const bewaard = await speler.evaluate(() => {
    const sleutel = Object.keys(sessionStorage).find((naam) =>
      naam.startsWith("widm-test-v2-"),
    );
    return sleutel
      ? JSON.parse(sessionStorage.getItem(sleutel) ?? "{}")
      : null;
  });
  expect(bewaard?.antwoorden?.v1?.waarde).toBe("Noor");
});

test("een pakketopslagfout blijft na een geslaagde sessieopslag", async ({
  page,
}) => {
  await seedAllePanelen(page);
  await page.addInitScript(() => {
    const origineel = Storage.prototype.setItem;
    Storage.prototype.setItem = function (
      this: Storage,
      sleutel: string,
      waarde: string,
    ) {
      if (sleutel === "pqwidm:pakketten") {
        throw new DOMException("Vol", "QuotaExceededError");
      }
      return origineel.call(this, sleutel, waarde);
    };
  });
  await page.goto("/");
  await openPaneel(page, "Galerij");

  const galerij = page.getByRole("region", { name: "Galerij" });
  await galerij
    .getByRole("article")
    .filter({ hasText: "De Verdwenen Burgemeester" })
    .getByRole("button", { name: "Start", exact: true })
    .click();
  const dialoog = page.getByRole("dialog");
  await dialoog.getByRole("button", { name: "Laad pakket" }).click();
  await expect(
    page.getByRole("heading", { name: "Start de avond" }),
  ).toBeVisible();
  for (let stap = 1; stap < 5; stap += 1) {
    await page.getByRole("button", { name: "Volgende" }).click();
  }
  await expect(page.getByText("Alles klopt.")).toBeVisible();

  const fout = page.locator(".opslag-fout");
  await expect(fout).toBeVisible();
  await page.getByRole("button", { name: "Start avond" }).click();
  await expect(
    page.getByRole("heading", { name: "De avond" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start de spelleider" }).click();
  await expect(fout).toBeVisible();
});

test("een volle opslag geeft een duidelijke melding zonder crash", async ({
  page,
}) => {
  await seedSessie(page);
  await page.goto("/");
  const stop = page
    .locator(".dashboard")
    .getByRole("button", { name: "Stop met spelen" });
  await expect(stop).toBeVisible();

  await page.evaluate(() => {
    const origineel = Storage.prototype.setItem;
    Storage.prototype.setItem = function (sleutel, waarde) {
      if (String(sleutel).includes("sessies")) {
        throw new DOMException("Opslag vol", "QuotaExceededError");
      }
      return origineel.call(this, sleutel, waarde);
    };
  });

  const geblokkeerd = await page.evaluate(() => {
    try {
      localStorage.setItem("pqwidm:v1:sessies", "proef");
      return false;
    } catch {
      return true;
    }
  });
  expect(geblokkeerd, "de proefopslag wordt echt geweigerd").toBe(true);

  page.once("dialog", (dialog) => void dialog.accept());
  await stop.click();
  const fout = page.locator(".opslag-fout");
  await expect(fout).toBeVisible();
  await expect(fout).toContainText("De app kon niet alles bewaren.");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
