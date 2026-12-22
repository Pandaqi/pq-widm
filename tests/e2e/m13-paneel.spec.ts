import { expect, test } from "@playwright/test";
import {
  KAMER,
  MOL_PANEEL_WIDM,
  seedAlleenLokaal,
  seedMolPaneelSessie, seedAllePanelen } from "./helpers";

test("het molpaneel wisselt opdracht, betaalt een hint en bevestigt nieuwe codes", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedMolPaneelSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".mol-paneel");
  await expect(
    paneel.getByRole("heading", { name: "De mol", exact: true }),
  ).toBeVisible();
  await paneel.getByRole("button", { name: "Start de mol" }).click();

  const opdracht = paneel.getByLabel("Huidige opdracht");
  await expect(opdracht).toHaveValue("De avond");
  await opdracht.selectOption("De kluis");
  await expect(opdracht).toHaveValue("De kluis");
  await opdracht.selectOption("De avond");

  const betaald = paneel.locator(".hint", {
    hasText: "De sleutel hangt achter de deur.",
  });
  await expect(betaald).toContainText("Noor heeft 0 jokers, nodig 1.");
  const geef = betaald.getByRole("button", { name: "Geef vrij" });
  await expect(geef).toBeDisabled();

  const noor = paneel.locator(".joker-rij", { hasText: "Noor" });
  await noor
    .getByRole("button", { name: "Noor: Joker Eén erbij" })
    .click();
  await expect(betaald).not.toContainText("Noor heeft 0 jokers");
  await expect(geef).toBeEnabled();
  await geef.click();
  await expect(betaald).toContainText("Betaald door Noor.");

  await paneel.getByRole("button", { name: "Codes tonen" }).click();
  const codeVoor = await paneel
    .locator(".code-rij", { hasText: "Noor" })
    .locator("code.code:not(.verborgen)")
    .innerText();

  let vraag = "";
  host.once("dialog", async (dialog) => {
    vraag = dialog.message();
    await dialog.accept();
  });
  await paneel.getByRole("button", { name: "Nieuwe codes maken" }).click();
  await expect.poll(() => vraag).toContain("Nieuwe codes");
  await expect
    .poll(() =>
      paneel
        .locator(".code-rij", { hasText: "Noor" })
        .locator("code.code:not(.verborgen)")
        .innerText(),
    )
    .not.toBe(codeVoor);

  await expect(
    paneel.getByRole("button", { name: "Print jokerkaarten" }),
  ).toBeVisible();
  await expect(
    paneel.getByRole("button", { name: "Print vrijstellingskaarten" }),
  ).toBeVisible();

  await context.close();
});

test("een testjoker kost alleen tijdens een actieve test een joker", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedMolPaneelSessie(host);
  await host.goto("/spelleider/?als=spelleider");

  const paneel = host.locator(".mol-paneel");
  await paneel.getByRole("button", { name: "Start de mol" }).click();
  const noor = paneel.locator(".joker-rij", { hasText: "Noor" });
  await noor
    .getByRole("button", { name: "Noor: Joker Eén erbij" })
    .click();
  await expect(noor).toContainText("1 joker");

  await host.getByRole("button", { name: "Start de test" }).click();
  await expect(
    host.getByRole("button", { name: "Sluit de test" }),
  ).toBeVisible();

  const speler = await context.newPage();
  await seedAlleenLokaal(speler);
  await speler.goto(`/speler/?als=speler&kamer=${KAMER}`);
  await speler.getByRole("button", { name: "Noor", exact: true }).click();
  const wachtrij = host.locator("li.is-wacht", { hasText: "Noor" });
  await expect(wachtrij).toBeVisible();
  await wachtrij.getByRole("button", { name: "Toelaten" }).click();
  await expect(
    speler.getByRole("button", { name: "Begin met de test" }),
  ).toBeVisible();
  await speler.getByRole("button", { name: "Begin met de test" }).click();

  const troef = speler
    .locator(".troefblok")
    .getByRole("button", { name: "Joker", exact: true });
  await expect(troef).toBeVisible();
  await troef.click();
  await expect(noor).toContainText("0 jokers");

  await context.close();
});

test("het vrijstellingsblok volgt de executieconfiguratie en boekt alleen gekozen tokens af", async ({
  browser,
}) => {
  async function start(tekst: string) {
    const context = await browser.newContext();
    const host = await context.newPage();
    await seedAllePanelen(host);
    await seedMolPaneelSessie(host, tekst);
    await host.goto("/spelleider/?als=spelleider");

    const mol = host.locator(".mol-paneel");
    await mol.getByRole("button", { name: "Start de mol" }).click();
    const noor = mol.locator(".joker-rij", { hasText: "Noor" });
    await noor
      .getByRole("button", {
        name: "Noor: Vrijstelling Eén erbij",
      })
      .click();

    const executie = host.locator(".executie-paneel");
    await expect(
      executie.getByRole("heading", { name: "De executie" }),
    ).toBeVisible();
    return { context, executie, noor };
  }

  const zonder = await start(
    MOL_PANEEL_WIDM.replace(
      "Vrijstelling => Groen",
      "Vrijstelling => Geen",
    ),
  );
  await expect(
    zonder.executie.getByRole("heading", { name: "Vrijstellingen" }),
  ).toHaveCount(0);
  const kiesZonder = zonder.executie.locator(".kies-blok", {
    hasText: "Kies de afvaller",
  });
  await kiesZonder.getByRole("button", { name: "Bram", exact: true }).click();
  await zonder.executie
    .getByRole("button", { name: "Begin de executie" })
    .click();
  await expect(zonder.noor).toContainText("1 vrijstelling");
  await zonder.context.close();

  const met = await start(MOL_PANEEL_WIDM);
  await expect(
    met.executie.getByRole("heading", { name: "Vrijstellingen" }),
  ).toBeVisible();
  const kiesMet = met.executie.locator(".kies-blok", {
    hasText: "Kies de afvaller",
  });
  const vrij = met.executie.getByRole("button", { name: "Noor veilig (1)" });
  await vrij.click();
  await expect(vrij).toHaveAttribute("aria-pressed", "true");
  await kiesMet.getByRole("button", { name: "Bram", exact: true }).click();
  await met.executie
    .getByRole("button", { name: "Begin de executie" })
    .click();
  await expect(met.noor).toContainText("0 vrijstellingen");
  await met.context.close();
});
