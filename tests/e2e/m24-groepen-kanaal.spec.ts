import {
  expect,
  test,
  type BrowserContext,
  type Page,
} from "@playwright/test";
import {
  KAMER,
  seedAlleenLokaal,
  seedGroepenPortofoonSessie, seedAllePanelen } from "./helpers";

async function laatSpelerToe(
  context: BrowserContext,
  host: Page,
  naam: string,
): Promise<Page> {
  const speler = await context.newPage();
  await seedAlleenLokaal(speler);
  await speler.goto(`/speler/?als=speler&kamer=${KAMER}`);
  await speler.getByRole("button", { name: naam, exact: true }).click();
  await expect(
    speler.getByRole("heading", {
      name: "Je bent verbonden. Wacht tot de spelleider je toelaat.",
    }),
  ).toBeVisible();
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

test("elke groep heeft zijn eigen portofoonkanaal", async ({ browser }) => {
  test.setTimeout(90_000);
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedGroepenPortofoonSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".portofoon-paneel");
  await expect(
    paneel.getByRole("heading", { name: "De portofoon", exact: true }),
  ).toBeVisible();
  await paneel.getByRole("button", { name: "Start de portofoon" }).click();
  await expect(paneel).toContainText("Kanaal open");

  const tiamo = await laatSpelerToe(context, host, "Tiamo");
  const noor = await laatSpelerToe(context, host, "Noor");
  const chatTiamo = tiamo.locator(".portofoon-speler");
  const chatNoor = noor.locator(".portofoon-speler");

  await expect(
    chatTiamo.getByRole("heading", { name: "Portofoon", exact: true }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(chatTiamo).toContainText("Jouw kanaal: Groep 1");
  await expect(chatNoor).toContainText("Jouw kanaal: Groep 2");

  await chatTiamo
    .getByLabel("Typ een bericht")
    .fill("Alleen groep een");
  await chatTiamo.getByRole("button", { name: "Stuur" }).click();
  await expect(chatTiamo).toContainText("Alleen groep een");
  await expect(chatNoor).not.toContainText("Alleen groep een");
  await expect(paneel).toContainText("Alleen groep een");

  await chatNoor
    .getByLabel("Typ een bericht")
    .fill("Alleen groep twee");
  await chatNoor.getByRole("button", { name: "Stuur" }).click();
  await expect(chatNoor).toContainText("Alleen groep twee");
  await expect(chatTiamo).not.toContainText("Alleen groep twee");

  const kanaalKeuze = paneel.getByRole("combobox", { name: "Kanaal" });
  await kanaalKeuze.selectOption({ label: "Groep 1" });
  await expect(paneel).toContainText("Alleen groep een");
  await expect(paneel).not.toContainText("Alleen groep twee");
  await kanaalKeuze.selectOption({ label: "Groep 2" });
  await expect(paneel).toContainText("Alleen groep twee");
  await expect(paneel).not.toContainText("Alleen groep een");

  await tiamo.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(tiamo, "het groepskanaal op de telefoon");
  await host.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(host, "het portofoonpaneel met kanalen");

  await context.close();
});
