import {
  expect,
  test,
  type BrowserContext,
  type Page,
} from "@playwright/test";
import { KAMER, seedAlleenLokaal, seedCodeSessie, seedAllePanelen } from "./helpers";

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

test("een reeks codes werkt op de telefoon en de host ziet de voortgang", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedCodeSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".code-paneel");
  await expect(
    paneel.getByRole("heading", { name: "De code", exact: true }),
  ).toBeVisible();
  await expect(paneel).toContainText("2 slots");
  // De twee startknoppen staan naast elkaar, niet onder elkaar.
  const startKnop = paneel.getByRole("button", { name: "Start de code" });
  const schermKnop = paneel.getByRole("button", { name: "Open het scherm" });
  const startBox = await startKnop.boundingBox();
  const schermBox = await schermKnop.boundingBox();
  const startMidden = (startBox?.y ?? 0) + (startBox?.height ?? 0) / 2;
  const schermMidden = (schermBox?.y ?? 0) + (schermBox?.height ?? 0) / 2;
  expect(Math.abs(startMidden - schermMidden)).toBeLessThan(2);
  await startKnop.click();
  await expect(paneel).toContainText("Slot 1 van 2");

  const speler = await laatSpelerToe(context, host, "Tiamo");
  const kaart = speler.locator(".code-speler");
  await expect(
    kaart.getByRole("heading", { name: "Het hek" }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(kaart).toContainText("Voer de code van het hek in.");
  await expect(kaart).toContainText("Verwacht 4 tekens.");

  const invoer = kaart.getByRole("textbox");
  await expect(invoer).toHaveCount(1);
  await expect(invoer).toHaveAttribute("inputmode", "numeric");

  await invoer.fill("0000");
  await invoer.press("Enter");
  await expect(kaart.locator(".code-melding")).toContainText(
    "Niet juist. Probeer opnieuw.",
  );
  await expect(kaart).toContainText("Poging 1 van 3");
  await expect(invoer).toBeFocused();

  await invoer.fill("1111");
  await invoer.press("Enter");
  await expect(kaart).toContainText("Poging 2 van 3");
  await expect(kaart).toContainText("Dit is je laatste poging.");
  await expect(paneel).toContainText("Dit is je laatste poging.");

  await invoer.fill("4711");
  await invoer.press("Enter");
  await expect(kaart).toContainText("Het hek zwaait open.");
  await expect(kaart.getByRole("button", { name: "Verder" })).toBeVisible();
  await expect(paneel).toContainText("Het hek zwaait open.");

  await paneel.getByRole("button", { name: "Volgende slot" }).click();
  await expect(
    kaart.getByRole("heading", { name: "De kluis" }),
  ).toBeVisible({ timeout: 15_000 });
  const velden = kaart.getByRole("textbox");
  await expect(velden).toHaveCount(3);
  await expect(kaart.getByLabel("Jaartal")).toBeVisible();
  await expect(kaart.getByLabel("Naam")).toBeVisible();
  await expect(kaart.getByLabel("Stad")).toBeVisible();

  await velden.nth(0).fill("1932");
  await velden.nth(1).fill("");
  await velden.nth(2).fill("Amsterdam");
  await kaart.getByRole("button", { name: "Verstuur" }).click();
  await expect(velden.nth(1)).toBeFocused();
  await expect(kaart).toContainText("Vul alle velden in.");
  await expect(kaart).toContainText("Poging 0");

  await velden.nth(1).fill("Noor");
  await kaart.getByRole("button", { name: "Verstuur" }).click();
  await expect(kaart).toContainText("Gefeliciteerd!");
  await paneel.getByRole("button", { name: "Afronden" }).click();
  await expect(paneel).toContainText("De reeks is klaar.");
  await expect(kaart).toContainText("De reeks is klaar.");

  await speler.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(speler, "de code op de telefoon");
  await host.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(host, "het codepaneel op de host");

  await context.close();
});

test("de spelleider ontgrendelt met de mastercode en ziet dat in het log", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedCodeSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".code-paneel");
  await paneel.getByRole("button", { name: "Start de code" }).click();
  await expect(paneel).toContainText("Slot 1 van 2");

  const master = paneel.getByLabel("Mastercode");
  await master.fill("9999");
  await paneel
    .getByRole("button", { name: "Ontgrendel met mastercode" })
    .click();
  await expect(paneel.locator(".code-master-melding")).toContainText(
    "De mastercode klopt niet.",
  );

  await master.fill("0000");
  await paneel
    .getByRole("button", { name: "Ontgrendel met mastercode" })
    .click();
  await expect(paneel).toContainText("Het hek zwaait open.");
  await expect(paneel.locator(".code-log")).toContainText("mastercode");

  await paneel.getByRole("button", { name: "Volgende slot" }).click();
  await expect(paneel).toContainText("De kluis");

  await paneel.getByRole("button", { name: "Reset slot" }).click();
  await expect(paneel.locator(".code-log")).toContainText("gereset");

  await paneel.getByRole("button", { name: "Ontgrendel slot" }).click();
  await expect(paneel).toContainText("Gefeliciteerd!");
  await expect(paneel.locator(".code-log")).toContainText("ontgrendeld");

  await context.close();
});
