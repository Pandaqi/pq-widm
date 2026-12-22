import {
  expect,
  test,
  type BrowserContext,
  type Page,
} from "@playwright/test";
import { KAMER, seedAlleenLokaal, seedPortofoonSessie, seedAllePanelen } from "./helpers";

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

test("spelers chatten, de host modereert en het kanaal sluit netjes", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedPortofoonSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".portofoon-paneel");
  await expect(
    paneel.getByRole("heading", { name: "De portofoon", exact: true }),
  ).toBeVisible();
  await paneel.getByRole("button", { name: "Start de portofoon" }).click();
  await expect(paneel).toContainText("Kanaal open");
  await expect(paneel).toContainText("Maximaal 3 berichten per speler");

  const speler = await laatSpelerToe(context, host, "Tiamo");
  const chat = speler.locator(".portofoon-speler");
  await expect(
    chat.getByRole("heading", { name: "Portofoon", exact: true }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(chat).toContainText("Je hebt nog 3 berichten.");

  const invoer = chat.getByLabel("Typ een bericht");
  await invoer.fill("Hallo vanuit de keuken");
  await chat.getByRole("button", { name: "Stuur" }).click();

  await expect(chat).toContainText("Hallo vanuit de keuken");
  await expect(chat.locator(".bericht.eigen")).toContainText("Jij");
  await expect(chat.locator(".bericht.eigen .status").first()).toContainText(
    /Ontvangen|Bij/,
  );
  await expect(paneel).toContainText("Hallo vanuit de keuken");
  await expect(paneel).toContainText("Tiamo");
  await expect(chat).toContainText("Je hebt nog 2 berichten.");

  await paneel
    .locator(".deelnemers li", { hasText: "Tiamo" })
    .getByRole("button", { name: "Demp" })
    .click();
  await expect(chat).toContainText("Je bent gedempt door de spelleider.");
  await expect(chat.getByRole("button", { name: "Stuur" })).toBeDisabled();

  await paneel
    .locator(".deelnemers li", { hasText: "Tiamo" })
    .getByRole("button", { name: "Laat weer meedoen" })
    .click();
  await expect(chat).not.toContainText("Je bent gedempt door de spelleider.");

  await invoer.fill("Tweede bericht");
  await chat.getByRole("button", { name: "Stuur" }).click();
  await expect(paneel).toContainText("Tweede bericht");

  context.on("dialog", (dialog) => void dialog.accept());
  await paneel.getByRole("button", { name: "Sluit kanaal" }).click();
  await expect(chat).toContainText("De spelleider heeft het kanaal gesloten.");

  await speler.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(speler, "de portofoon op de telefoon");
  await host.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(host, "het portofoonpaneel op de host");

  await paneel.getByRole("button", { name: "Stop de portofoon" }).click();
  const herinneringen = host.locator(".herinneringen");
  // Het paneel toont de laatste momenten. De oudere staan in de hele lijst.
  await herinneringen.getByRole("button", { name: /Alle \d+ herinneringen/ }).click();
  const heleLijst = host.getByRole("dialog", { name: "Alle herinneringen" });
  await expect(heleLijst).toContainText("Hallo vanuit de keuken");
  await host.keyboard.press("Escape");
  await expect(heleLijst).toHaveCount(0);

  await herinneringen
    .locator(".acties")
    .getByRole("button", { name: "Start de presentatie" })
    .click();
  const afterparty = host.getByRole("dialog");
  await expect(afterparty).toContainText("Afterparty");
  await geenOverloop(host, "de afterparty op de host");
  await afterparty.getByRole("button", { name: "Volgende" }).click();
  await expect(afterparty).toContainText("Hallo vanuit de keuken");
  await afterparty.getByRole("button", { name: "Sluit" }).click();
  await expect(afterparty).not.toBeVisible();

  await context.close();
});
