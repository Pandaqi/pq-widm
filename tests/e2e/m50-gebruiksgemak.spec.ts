import { expect, test, type Page } from "@playwright/test";
import { openPaneel, seedAlleenLokaal, seedTestSessie } from "./helpers";

async function openStart(page: Page): Promise<void> {
  await seedAlleenLokaal(page);
  await page.goto("/");
}

async function openDemo(page: Page): Promise<void> {
  await openStart(page);
  await page.locator(".start-kaart--demo").click();
  await expect(page.locator(".pakket-detail")).toBeVisible();
}

async function geenOverloop(page: Page): Promise<void> {
  const overloop = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overloop).toBeLessThanOrEqual(0);
}

test("de startpagina legt in drie stappen uit wat je doet", async ({ page }) => {
  await openStart(page);
  const stappen = page.locator(".stappenplan li");
  await expect(stappen).toHaveCount(3);
  await expect(stappen.first()).toBeInViewport();
  await expect(page.locator(".start-kaart").first()).toBeInViewport();
});

test("de avond starten kan zonder te scrollen", async ({ page }) => {
  await openDemo(page);
  await expect(page.locator(".pakket-start")).toBeInViewport();
});

test("annuleren ziet er anders uit dan verdergaan", async ({ page }) => {
  await openDemo(page);
  await page.locator(".pakket-start").click();
  const kleur = (naam: string) =>
    page
      .getByRole("button", { name: naam, exact: true })
      .evaluate((node) => getComputedStyle(node).backgroundColor);
  expect(await kleur("Annuleer")).not.toBe(await kleur("Volgende"));
});

test("een bezocht scherm verandert de knoppen elders niet", async ({ page }) => {
  await openDemo(page);
  const meet = () =>
    page
      .locator(".site-footer")
      .evaluate(() => {
        const knop = document.createElement("button");
        knop.className = "knop";
        document.querySelector("main")!.append(knop);
        const stijl = getComputedStyle(knop);
        const uit = `${stijl.backgroundColor} ${stijl.borderTopWidth} ${stijl.minHeight}`;
        knop.remove();
        return uit;
      });
  const voor = await meet();
  await page.goto("/#/tool/timer");
  await page.waitForTimeout(800);
  await page.goto("/#/instellingen");
  await page.waitForTimeout(800);
  expect(await meet()).toBe(voor);
});

test("de belangrijkste schermen passen op 320 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openStart(page);
  await geenOverloop(page);
  await page.locator(".start-kaart--demo").click();
  await expect(page.locator(".pakket-detail")).toBeVisible();
  await geenOverloop(page);
  await page.locator(".pakket-start").click();
  await geenOverloop(page);
  for (const pad of ["/#/instellingen", "/#/editor", "/#/nieuw", "/#/thema"]) {
    await page.goto(pad);
    await page.waitForTimeout(500);
    await geenOverloop(page);
  }
});

test("het dashboard start de volgende opdracht in één klik", async ({ page }) => {
  await seedTestSessie(page);
  await page.goto("/");
  const kaart = page.locator(".nu-kaart");
  await kaart.getByRole("button", { name: "Start deze opdracht" }).click();
  await expect(kaart).toContainText("Nu bezig");
});

test("vanuit een hulpmiddel ben je zo terug op het dashboard", async ({ page }) => {
  await seedTestSessie(page);
  await page.goto("/#/tool/timer");
  await page.locator(".tool-modus").getByRole("link", { name: "Terug naar het dashboard" }).click();
  await expect(page.locator(".dashboard")).toBeVisible();
});

test("een melding dekt de bovenkant van het scherm niet af", async ({ page }) => {
  await openStart(page);
  await page.locator(".start-kaart--demo").click();
  const melding = page.locator(".toast");
  await expect(melding).toBeVisible();
  const vak = (await melding.boundingBox())!;
  expect(vak.y).toBeGreaterThan(page.viewportSize()!.height / 2);
});

async function speelDemo(page: Page): Promise<void> {
  await openDemo(page);
  await page.locator(".pakket-start").click();
  for (let stap = 0; stap < 4; stap += 1) {
    await page.getByRole("button", { name: "Volgende", exact: true }).click();
  }
  await page.getByRole("button", { name: "Start avond", exact: true }).click();
  await page.goto("/#/");
  await expect(page.locator(".dashboard")).toBeVisible();
}

test("'Open' bij een opdracht toont echt de bediening", async ({ page }) => {
  await speelDemo(page);
  const rij = page.locator(".opdrachten li", { hasText: "Het gemeentehuis" });
  await rij.getByRole("button", { name: "Open", exact: true }).click();
  await expect(page.locator(".timer-paneel")).toBeInViewport();
  await expect(page.locator(".code-paneel")).toBeVisible();
});

test("een opdracht starten zet de bediening klaar", async ({ page }) => {
  await speelDemo(page);
  const rij = page.locator(".opdrachten li", { hasText: "Het gemeentehuis" });
  await rij.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.locator(".timer-paneel")).toBeVisible();
});

test("tijdens het spelen valt er niets uit de menubalk", async ({ page }) => {
  for (const breedte of [1024, 900, 760]) {
    await page.setViewportSize({ width: breedte, height: 768 });
    if (breedte === 1024) await speelDemo(page);
    const past = await page.locator(".site-nav").evaluate(
      (nav) => nav.scrollWidth <= nav.clientWidth + 1,
    );
    expect(past, `bij ${breedte} pixels`).toBe(true);
  }
});

test("de galerij houdt de extra filters uit de weg en telt netjes", async ({ page }) => {
  await openStart(page);
  await openPaneel(page, "Galerij");
  const galerij = page.locator("section.galerij");
  await expect(galerij.getByPlaceholder("Zoek op naam, thema of hulpmiddel")).toBeVisible();
  await expect(galerij.getByLabel("Duur")).toBeHidden();
  await galerij.getByText("Meer filters").click();
  await expect(galerij.getByLabel("Duur")).toBeVisible();
  await expect(galerij).not.toContainText("1 opdrachten");
});

test("de wizard toont eerst alleen de gewone hulpmiddelen", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/#/nieuw");
  for (let stap = 0; stap < 2; stap += 1) {
    await page.getByRole("button", { name: "Volgende", exact: true }).click();
  }
  await expect(page.getByRole("checkbox", { name: "Timer", exact: true })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Veiling", exact: true })).toBeHidden();
  await expect(page.locator(".wizard-tools").first()).toContainText("Een grote klok");
  await page.getByText("Meer hulpmiddelen").click();
  await expect(page.getByRole("checkbox", { name: "Veiling", exact: true })).toBeVisible();
});

test("de demo vertelt wat je kunt doen", async ({ page }) => {
  await openDemo(page);
  await expect(page.locator(".demo-hint")).toContainText("Start avond");
});

test("een speler ziet geen spelleiderpraat", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/#/speler?als=speler");
  await page.goto("/speler/?als=speler");
  await expect(page.getByLabel("Kamercode")).toBeVisible();
  await expect(page.locator(".modus-chip")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("resultaat als bestand");
});

test("de test starten is de duidelijke hoofdactie", async ({ page }) => {
  await speelDemo(page);
  await page.locator(".opdrachten li", { hasText: "De Test" })
    .getByRole("button", { name: "Open", exact: true })
    .click();
  await expect(page.getByRole("button", { name: "Start de test" })).toHaveClass(/knop--primair/);
});

test("de themapagina toont zinnen en geen codewoorden", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/thema/?als=spelleider");
  await expect(page.getByRole("heading", { name: "Thema", level: 1 })).toBeVisible();
  await expect(page.locator("main")).not.toContainText("thema.uitleg");
  await expect(page.locator("main")).toContainText("Licht en speels, met nachtpaars en goud.");
});

test("de paginakop krijgt na navigeren geen blauw kader", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/instellingen/");
  await page.goto("/#/nieuw");
  const kop = page.getByRole("heading", { level: 1 });
  await expect(kop).toBeFocused();
  expect(await kop.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("none");
});

test("het pakket noemt het thema bij zijn naam", async ({ page }) => {
  await openDemo(page);
  await expect(page.locator("main")).toContainText("thema: Klassiek");
});
