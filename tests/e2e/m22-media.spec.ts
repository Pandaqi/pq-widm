import { expect, test, type Page } from "@playwright/test";
import {
  KAMER,
  MEDIA_WIDM,
  seedAlleenLokaal,
  seedMediaSessie,
} from "./helpers";

async function geenOverloop(page: Page, waar: string): Promise<void> {
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop, `overloop bij ${waar}`).toBeLessThanOrEqual(1);
}

test("de media-tool start, pauzeert en toont de momenten", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await seedMediaSessie(page);

  await page.goto("/tool/media");
  await expect(
    page.getByRole("heading", { name: "De opening", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Controleer dit voor je start" }),
  ).toBeVisible();
  await expect(
    page.getByText("media/leader.mp4", { exact: false }).first(),
  ).toBeVisible();
  await expect(page.getByRole("img", { name: "Nog geen leader" })).toBeVisible();

  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.getByText(/Speelt/)).toBeVisible();

  await page.getByRole("button", { name: "Pauze" }).click();
  await expect(page.getByText("De media staat op pauze.")).toBeVisible();
  await page.getByRole("button", { name: "Hervat" }).click();
  await expect(page.getByText(/Speelt/)).toBeVisible();

  await page.getByRole("button", { name: "Zwart" }).click();
  await expect(page.getByText("Het scherm staat op zwart.")).toBeVisible();
  await expect(page.locator(".stage.zwart")).toHaveCount(1);
  await expect(page.getByText("ZWART SCHERM")).toHaveCount(0);
  await page.getByRole("button", { name: "Beeld terug" }).click();

  const zwartKnop = page.getByRole("button", { name: "Zwart" });
  await zwartKnop.focus();
  await page.keyboard.press("Space");
  await expect(
    page.getByRole("button", { name: "Beeld terug" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await expect(zwartKnop).toHaveAttribute("aria-pressed", "false");

  await page.getByRole("button", { name: "Volgende" }).click();
  await expect(
    page.getByText("Een gesloten envelop", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("media/foto/brief.webp", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sluit moment" }).click();
  await expect(page.getByRole("img", { name: "Nog geen leader" })).toBeVisible();

  await page.getByRole("button", { name: "Rood", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Rood", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Volgende" }).click();
  await page.keyboard.press("1");
  await expect
    .poll(() =>
      page.locator(".stage").evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      ),
    )
    .toBe("rgb(127, 29, 29)");
  await page.keyboard.press("2");
  await expect
    .poll(() =>
      page.locator(".stage").evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      ),
    )
    .toBe("rgb(20, 83, 45)");
  await geenOverloop(page, "de media-tool op 1280 pixels");
});

test("een tweede venster toont de presentatie en volgt de host", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await seedMediaSessie(page);
  await page.goto("/tool/media");

  const belofte = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Open tweede venster" }).click();
  const scherm = await belofte;
  await expect(scherm).toHaveURL(/scherm=1/);
  await expect(scherm.locator(".projectie-balk")).toBeVisible();
  await expect(
    scherm.getByRole("button", { name: "Volledig scherm" }),
  ).toBeVisible();
  await expect(scherm.locator(".site-header")).toBeHidden();
  await expect(scherm.locator(".site-footer")).toBeHidden();
  await expect(scherm.getByRole("img", { name: "Nog geen leader" })).toBeVisible();
  await expect(
    scherm.getByRole("heading", { name: "De opening", exact: true }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(scherm.locator(".projectie-balk").getByText(/Speelt/)).toBeVisible();

  await page.getByRole("button", { name: "Volgende" }).click();
  await expect(
    scherm.getByText("Een gesloten envelop", { exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Zwart" }).click();
  await expect(scherm.locator(".projectie-balk")).toBeHidden();
  await page.getByRole("button", { name: "Beeld terug" }).click();
  await expect(scherm.locator(".projectie-balk")).toBeVisible();

  await page.getByRole("button", { name: "Rood", exact: true }).click();
  await expect
    .poll(() =>
      scherm.locator(".stage").evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      ),
    )
    .toBe("rgb(127, 29, 29)");

  const dicht = scherm.waitForEvent("close");
  await page.getByRole("button", { name: "Sluit tweede venster" }).click();
  await dicht;
  await expect(
    page.getByRole("button", { name: "Open tweede venster" }),
  ).toBeVisible();
  await geenOverloop(page, "de media-tool met een tweede venster");
});

test("de presentatie is leesbaar op 1920 bij 1080", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await seedMediaSessie(page);
  await page.goto("/tool/media");

  await page.getByRole("button", { name: "Volgende" }).click();
  await page.getByRole("button", { name: "Volgende" }).click();
  await expect(
    page.getByRole("heading", { name: "De uitslag", exact: true }),
  ).toBeVisible();
  const grootte = await page
    .locator(".uitslag h3")
    .evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
  expect(grootte).toBeGreaterThanOrEqual(60);
  await geenOverloop(page, "de media-tool op 1920 pixels");

  await page.getByRole("button", { name: "Volledig scherm" }).click();
  await expect
    .poll(() => page.evaluate(() => document.fullscreenElement !== null))
    .toBe(true);
});

test("een automatische start wacht op één klik", async ({ page }) => {
  await seedMediaSessie(
    page,
    MEDIA_WIDM.replace("Automatisch => Nee", "Automatisch => Ja"),
  );
  await page.goto("/tool/media");

  await expect(
    page.getByText("De browser wacht op één klik. Druk op Start met geluid."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Start met geluid" }),
  ).toBeVisible();
  await expect(page.getByText(/Speelt/)).toHaveCount(0);

  await page.getByRole("button", { name: "Start met geluid" }).click();
  await expect(page.getByText(/Speelt/)).toBeVisible();
});

test("een geblokkeerde video vraagt om een tweede klik", async ({ page }) => {
  await seedMediaSessie(
    page,
    MEDIA_WIDM.replace("media/leader.mp4", "media/leader.wav"),
  );
  await page.goto("/tool/media");
  await page.evaluate(async () => {
    const bytes = new Uint8Array(44 + 800);
    const view = new DataView(bytes.buffer);
    const schrijf = (offset: number, tekst: string) => {
      for (let index = 0; index < tekst.length; index += 1) {
        view.setUint8(offset + index, tekst.charCodeAt(index));
      }
    };
    schrijf(0, "RIFF");
    view.setUint32(4, 36 + 800, true);
    schrijf(8, "WAVE");
    schrijf(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, 8000, true);
    view.setUint32(28, 8000, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    schrijf(36, "data");
    view.setUint32(40, 800, true);
    bytes.fill(128, 44);
    await new Promise<void>((resolve, reject) => {
      const verzoek = indexedDB.open("pqwidm:v1", 1);
      verzoek.onupgradeneeded = () => {
        const db = verzoek.result;
        if (!db.objectStoreNames.contains("pakket-assets")) {
          db.createObjectStore("pakket-assets", { keyPath: "key" });
        }
      };
      verzoek.onerror = () => reject(verzoek.error);
      verzoek.onsuccess = () => {
        const transactie = verzoek.result.transaction(
          "pakket-assets",
          "readwrite",
        );
        transactie.objectStore("pakket-assets").put({
          key: "media-proef|media/leader.wav",
          installatieId: "media-proef",
          pad: "media/leader.wav",
          bytes,
        });
        transactie.oncomplete = () => resolve();
        transactie.onerror = () => reject(transactie.error);
      };
    });
  });
  await page.addInitScript(() => {
    let eerste = true;
    HTMLMediaElement.prototype.play = function () {
      if (eerste) {
        eerste = false;
        return Promise.reject(new DOMException("Blocked", "NotAllowedError"));
      }
      return Promise.resolve();
    };
  });
  await page.reload();
  await expect(page.locator("video")).toBeVisible();

  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(
    page.getByText("De video start niet vanzelf. Druk op Start geluid."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start geluid" }).click();
  await expect(
    page.getByText("De video start niet vanzelf. Druk op Start geluid."),
  ).toHaveCount(0);
});

test("Doel Scherm toont een voorbeeld op de host", async ({ page }) => {
  await seedMediaSessie(page);
  await page.goto("/tool/media");

  await expect(page.locator(".stage.voorbeeld")).toBeVisible();
  await expect(
    page.getByText("Voorbeeld. Open het tweede venster voor het grote scherm."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Open tweede venster" }),
  ).toBeVisible();
});

test("Doel Spelleider houdt de presentatie op de host", async ({ page }) => {
  await seedMediaSessie(
    page,
    MEDIA_WIDM.replace("Doel => Scherm", "Doel => Spelleider"),
  );
  await page.goto("/tool/media");

  await expect(page.locator(".stage.voorbeeld")).toHaveCount(0);
  await expect(
    page.getByText(
      "Deze presentatie staat alleen op het scherm van de spelleider.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Open tweede venster" }),
  ).toHaveCount(0);
});

test("Doel Spelleider weigert het tweede venster", async ({ page }) => {
  await seedMediaSessie(
    page,
    MEDIA_WIDM.replace("Doel => Scherm", "Doel => Spelleider"),
  );
  await page.goto("/tool/media?scherm=1");

  await expect(
    page.getByRole("heading", { name: "De opening", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".stage")).toHaveCount(0);
  await expect(
    page.getByText(
      "Deze presentatie staat alleen op het scherm van de spelleider.",
    ),
  ).toBeVisible();
});

test("Doel Beide toont de presentatie op de host en het scherm", async ({
  page,
}) => {
  await seedMediaSessie(
    page,
    MEDIA_WIDM.replace("Doel => Scherm", "Doel => Beide"),
  );
  await page.goto("/tool/media");

  await expect(page.locator(".stage.voorbeeld")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Open tweede venster" }),
  ).toBeVisible();
});

test("een moment met een duur sluit vanzelf", async ({ page }) => {
  await seedMediaSessie(
    page,
    MEDIA_WIDM.replace("Op => 5s", "Op => 5s\nDuur => 2s"),
  );
  await page.goto("/tool/media");
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await page.getByRole("button", { name: "Volgende" }).click();
  await expect(
    page.getByText("Een gesloten envelop", { exact: true }),
  ).toBeVisible();

  await expect(
    page.getByText("Een gesloten envelop", { exact: true }),
  ).toHaveCount(0, { timeout: 6000 });
  await expect(page.getByRole("img", { name: "Nog geen leader" })).toBeVisible();
});

test("de media-tool past op 320 pixels en houdt tekstalternatief", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await seedMediaSessie(page);
  await page.goto("/tool/media");

  await expect(
    page.getByRole("heading", { name: "De opening", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Volledig scherm" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Open tweede venster" }),
  ).toBeVisible();
  await geenOverloop(page, "de media-tool op 320 pixels");

  await page.getByText("Tekstalternatief en ondertitels").click();
  await expect(page.getByText(/Leader: leader.mp4/)).toBeVisible();
  await expect(page.getByText(/Molbrief: de brief/)).toBeVisible();
  await geenOverloop(page, "het tekstalternatief op 320 pixels");
});

test("het scherm op een tweede pagina toont de media via de kamer", async ({
  browser,
}) => {
  test.setTimeout(60_000);
  const context = await browser.newContext();
  const host = await context.newPage();
  await host.setViewportSize({ width: 1280, height: 720 });
  await seedMediaSessie(host);
  await host.goto("/tool/media");
  await expect(
    host.getByRole("button", { name: "Start", exact: true }),
  ).toBeVisible();

  const spelleider = await context.newPage();
  await spelleider.goto("/spelleider/?als=spelleider");

  const scherm = await context.newPage();
  await seedAlleenLokaal(scherm);
  await scherm.setViewportSize({ width: 1280, height: 720 });
  await scherm.goto(`/scherm/?kamer=${KAMER}`);

  await host.getByRole("button", { name: "Start", exact: true }).click();
  await expect(scherm.locator(".stage")).toBeVisible({ timeout: 20_000 });
  await expect(scherm.locator(".projectie-hint")).toBeVisible();
  await expect(scherm.locator(".stage")).toContainText("Geen leader");

  await host.getByRole("button", { name: "Volgende" }).click();
  await expect(scherm.locator(".stage")).toContainText("Een gesloten envelop");
  await expect(
    scherm.getByRole("button", { name: "Open de brief nu" }),
  ).toHaveCount(0);

  await host.getByRole("button", { name: "Sluit moment" }).click();
  await host.getByRole("button", { name: "Zwart" }).click();
  await expect(scherm.locator(".stage.zwart")).toBeVisible({ timeout: 10_000 });

  await context.close();
});

const MEDIA_MET_FOTOMUUR = MEDIA_WIDM.replace(
  "#### Moment: de uitslag",
  "#### Moment: de fotomuur\nSoort => Fotomuur\nOp => 0s\n\n#### Moment: de uitslag",
);

test("het tweede scherm toont een foto die een speler inleverde", async ({
  browser,
}) => {
  test.setTimeout(60_000);
  const context = await browser.newContext();
  const host = await context.newPage();
  await host.setViewportSize({ width: 1280, height: 720 });
  await seedMediaSessie(host, MEDIA_MET_FOTOMUUR, { foto: true });
  await host.goto("/tool/media");
  await expect(
    host.getByRole("button", { name: "Start", exact: true }),
  ).toBeVisible();

  const spelleider = await context.newPage();
  await spelleider.goto("/spelleider/?als=spelleider");

  const scherm = await context.newPage();
  await seedAlleenLokaal(scherm);
  await scherm.setViewportSize({ width: 1280, height: 720 });
  await scherm.goto(`/scherm/?kamer=${KAMER}`);

  await host.getByRole("button", { name: "Start", exact: true }).click();
  const foto = scherm.locator(".fotomuur img");
  await expect(foto).toBeVisible({ timeout: 20_000 });
  await expect(foto).toHaveAttribute("alt", "Foto van Tiamo: deur.jpg");

  await host.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(host, "de fotomuur op de host");
  await context.close();
});

test("een mislukte externe video geeft een plaatsaanduiding", async ({
  page,
}) => {
  await page.route("https://voorbeeld.invalid/**", (route) => route.abort());
  await seedMediaSessie(
    page,
    MEDIA_WIDM.replace(
      "Leader => media/leader.mp4",
      "Leader => https://voorbeeld.invalid/leader.mp4",
    ),
  );
  await page.goto("/tool/media");
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(
    page.getByText(
      "De video kan niet worden geladen. Controleer het adres of je internet.",
    ),
  ).toBeVisible({ timeout: 10_000 });
});

test("het tweede scherm speelt de leader", async ({ browser }) => {
  test.setTimeout(60_000);
  const context = await browser.newContext();
  const host = await context.newPage();
  await host.setViewportSize({ width: 1280, height: 720 });
  await seedMediaSessie(
    host,
    MEDIA_WIDM.replace("media/leader.mp4", "media/leader.wav"),
  );
  await host.addInitScript(async () => {
    const bytes = new Uint8Array(44 + 16_000);
    const view = new DataView(bytes.buffer);
    const schrijf = (offset: number, tekst: string) => {
      for (let index = 0; index < tekst.length; index += 1) {
        view.setUint8(offset + index, tekst.charCodeAt(index));
      }
    };
    schrijf(0, "RIFF");
    view.setUint32(4, 36 + 16_000, true);
    schrijf(8, "WAVE");
    schrijf(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, 8000, true);
    view.setUint32(28, 8000, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    schrijf(36, "data");
    view.setUint32(40, 16_000, true);
    bytes.fill(128, 44);
    const open = indexedDB.open("pqwidm:v1", 1);
    open.onupgradeneeded = () => {
      if (!open.result.objectStoreNames.contains("pakket-assets")) {
        open.result.createObjectStore("pakket-assets", { keyPath: "key" });
      }
    };
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const transactie = db.transaction("pakket-assets", "readwrite");
    transactie.objectStore("pakket-assets").put({
      key: "media-proef|media/leader.wav",
      installatieId: "media-proef",
      pad: "media/leader.wav",
      bytes,
    });
    await new Promise<void>((resolve) => {
      transactie.oncomplete = () => resolve();
    });
  });
  await host.goto("/tool/media");
  await expect(
    host.getByRole("button", { name: "Start", exact: true }),
  ).toBeVisible();

  const spelleider = await context.newPage();
  await spelleider.goto("/spelleider/?als=spelleider");

  const scherm = await context.newPage();
  await seedAlleenLokaal(scherm);
  await scherm.setViewportSize({ width: 1280, height: 720 });
  await scherm.goto(`/scherm/?kamer=${KAMER}`);

  await host.getByRole("button", { name: "Start", exact: true }).click();
  const video = scherm.locator("video");
  await expect(video).toBeVisible({ timeout: 20_000 });
  await expect
    .poll(() => video.evaluate((element) => (element as HTMLVideoElement).paused), {
      timeout: 10_000,
    })
    .toBe(false);

  await context.close();
});
