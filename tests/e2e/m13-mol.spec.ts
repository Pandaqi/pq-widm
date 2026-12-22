import {
  expect,
  test,
  type BrowserContext,
  type Page,
} from "@playwright/test";
import { KAMER, seedAlleenLokaal, seedMolSessie, seedAllePanelen } from "./helpers";

async function laatSpelerToe(
  context: BrowserContext,
  host: Page,
  naam: string,
): Promise<Page> {
  const speler = await context.newPage();
  await seedAlleenLokaal(speler);
  await speler.goto(`/speler/?als=speler&kamer=${KAMER}`);
  await speler.getByRole("button", { name: naam, exact: true }).click();
  const wachtrij = host.locator("li.is-wacht", { hasText: naam });
  await expect(wachtrij).toBeVisible();
  await wachtrij.getByRole("button", { name: "Toelaten" }).click();
  await expect(
    speler.getByRole("heading", { name: "Je bent er." }),
  ).toBeVisible();
  return speler;
}

async function geenOverloop(page: Page, waar: string): Promise<void> {
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop, `overloop bij ${waar}`).toBeLessThanOrEqual(1);
}

test("rolcheck, molpost en geheimen blijven privé", async ({ browser }) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedMolSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".mol-paneel");
  await expect(
    paneel.getByRole("heading", { name: "De mol", exact: true }),
  ).toBeVisible();
  await paneel.getByRole("button", { name: "Start de mol" }).click();
  await expect(
    paneel.getByRole("button", { name: "Codes tonen" }),
  ).toBeVisible();

  await paneel.getByRole("button", { name: "Codes tonen" }).click();
  const code = await paneel
    .locator(".code-rij", { hasText: "Noor" })
    .locator("code.code:not(.verborgen)")
    .innerText();
  expect(code).toMatch(/^[23456789A-HJ-NP-Z]{6}$/);

  // De rolcheckpagina doet geen lobbyverzoek en toont nooit een naam.
  const rol = await context.newPage();
  await rol.goto(`/rol/?kamer=${KAMER}`);
  await rol.getByLabel("Kamercode").fill(KAMER);
  await rol.getByLabel("Jouw code").fill(code);
  await rol.getByRole("button", { name: "Controleer" }).click();
  const houd = rol.locator("[data-rol-houd]");
  await expect(houd).toBeVisible();
  const rolBody = rol.locator("body");
  await expect(rolBody).not.toContainText("Noor");
  await houd.hover();
  await rol.mouse.down();
  await expect(rolBody).toContainText("Jij bent de mol");
  await rol.mouse.up();
  await expect(rolBody).not.toContainText("Jij bent de mol");
  await rol.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(rol, "de rolcheck");
  await rol.close();

  const speler = await laatSpelerToe(context, host, "Noor");
  const molSpeler = speler.locator(".mol-speler");
  await expect(molSpeler).toBeVisible({ timeout: 15_000 });
  // De link brengt de speler naar zijn eigen pagina, niet naar het
  // rolcheckformulier dat om een code vraagt.
  await expect(speler.getByRole("link", { name: "Mijn rol" })).toHaveAttribute(
    "href",
    /\/speler\/?\?als=speler/,
  );

  const houdSpeler = molSpeler.locator("[data-rol-houd]");
  await houdSpeler.hover();
  await speler.mouse.down();
  await expect(molSpeler).toContainText("Jij bent de mol");
  await speler.mouse.up();

  await molSpeler.getByLabel("Typ je vraag").fill("Waar is de sleutel?");
  await molSpeler.getByRole("button", { name: "Stuur" }).click();
  await expect(paneel).toContainText("Waar is de sleutel?");
  await expect(paneel).toContainText("Van Noor");
  await paneel.getByLabel("Jouw antwoord").fill("Onder de bank.");
  await paneel.getByRole("button", { name: "Antwoord als de mol" }).click();
  await expect(molSpeler).toContainText("Onder de bank.");

  // De hint komt vanzelf vrij en alleen bij Noor.
  await expect(molSpeler.locator(".hint")).toContainText(
    "De kluis begint met 19.",
    { timeout: 10_000 },
  );
  await expect(molSpeler.locator(".hint")).toContainText("Vrijgegeven");

  const geheim = paneel.locator(".geheim", { hasText: "De klok" });
  await geheim.getByRole("button", { name: "Stuur naar speler" }).click();
  await expect(molSpeler).toContainText(
    "Zorg dat de timer een minuut te vroeg stopt.",
  );
  await molSpeler.getByRole("button", { name: "Ik heb het gedaan" }).click();
  await expect(geheim).toContainText("De speler meldt dat het gedaan is.");
  await geheim.getByRole("button", { name: "Geslaagd" }).click();
  await expect(molSpeler).toContainText("Geslaagd");

  const ander = await laatSpelerToe(context, host, "Tiamo");
  const anderMol = ander.locator(".mol-speler");
  await expect(anderMol).toBeVisible();
  await expect(anderMol).not.toContainText("Waar is de sleutel?");
  await expect(anderMol).not.toContainText("Onder de bank.");
  await expect(anderMol).not.toContainText("De kluis begint met 19.");
  await expect(anderMol).not.toContainText(
    "Zorg dat de timer een minuut te vroeg stopt.",
  );

  await speler.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(speler, "de molspeler");
  await host.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(host, "het molpaneel");

  await context.close();
});
