import { expect, test, type Page } from "@playwright/test";
import { M21_HOSTCODE_WIDM, seedM21Sessie } from "./helpers";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZQmcAAAAASUVORK5CYII=",
  "base64",
);

async function geenOverloop(page: Page, waar: string): Promise<void> {
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop, `overloop bij ${waar}`).toBeLessThanOrEqual(1);
}

test("de zeven opdrachtvormen werken op een telefoon", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 900 },
  });
  const page = await context.newPage();
  page.on("dialog", (dialog) => void dialog.accept());
  await seedM21Sessie(page);

  await page.goto("/tool/speurtocht");
  await expect(
    page.getByRole("heading", { name: "Zoektocht" }),
  ).toBeVisible();
  await expect(page.getByText("Foto als bewijs")).toBeVisible();
  await page.locator('input[type="file"]').setInputFiles({
    name: "bewijs.png",
    mimeType: "image/png",
    buffer: PNG,
  });
  await expect(
    page.getByRole("img", { name: "Gekozen foto als bewijs" }),
  ).toBeVisible();
  await page.getByLabel("Code").fill("0000");
  await page.getByRole("button", { name: "Controleer" }).click();
  await expect(
    page.getByRole("heading", { name: "Alle checkpoints zijn gehaald." }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: "Fotobewijs voor finish" }),
  ).toBeVisible();
  await geenOverloop(page, "de speurtocht");

  await page.goto("/tool/foto");
  await expect(page.getByRole("heading", { name: "Foto", exact: true })).toBeVisible();
  const opdrachtKeuze = page.getByRole("combobox", { name: "Opdracht" });
  await expect(opdrachtKeuze.locator("option")).toHaveCount(1);
  await page
    .getByRole("combobox", { name: "Speler", exact: true })
    .selectOption("Bram");
  await expect(opdrachtKeuze.locator("option")).toHaveCount(2);
  await page
    .getByRole("combobox", { name: "Speler", exact: true })
    .selectOption("Tiamo");
  await expect(opdrachtKeuze.locator("option")).toHaveCount(1);
  await page.locator('input[type="file"]').setInputFiles({
    name: "deur.png",
    mimeType: "image/png",
    buffer: PNG,
  });
  await expect(
    page.getByRole("img", { name: "Inzending van Tiamo" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "4", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "4", exact: true }),
  ).toHaveClass(/gekozen/);
  await page.getByRole("button", { name: "Verwijder" }).click();
  await expect(page.getByText("Inzending verwijderd.")).toBeVisible();
  await expect(page.getByText("Er zijn nog geen inzendingen.")).toBeVisible();
  await geenOverloop(page, "de fotogalerij");

  await page.goto("/tool/video");
  await expect(page.getByText("Video-opdracht")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Video", exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/maximaal 1s/)).toBeVisible();
  await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#123";
    ctx.fillRect(0, 0, 32, 32);
    const stream = canvas.captureStream(30);
    let frame = 0;
    const draw = setInterval(() => {
      frame += 1;
      ctx.fillStyle = frame % 2 ? "#123" : "#456";
      ctx.fillRect(0, 0, 32, 32);
    }, 50);
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    const stopped = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });
    recorder.start();
    await new Promise((resolve) => setTimeout(resolve, 2500));
    recorder.stop();
    clearInterval(draw);
    await stopped;
    const blob = new Blob(chunks, { type: "video/webm" });
    const file = new File([blob], "te-lang.webm", { type: "video/webm" });
    const data = new DataTransfer();
    data.items.add(file);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    input.files = data.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await expect(
    page.getByText("Deze video is langer dan 1 seconden."),
  ).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Er zijn nog geen inzendingen.")).toBeVisible();
  await geenOverloop(page, "de video-opdracht");

  await page.goto("/tool/molboekje");
  await expect(
    page.getByRole("heading", { name: "Van wie is dit boekje?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Spelleider", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Spelleider", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Voor de spelleider" }),
  ).toHaveCount(0);
  await geenOverloop(page, "de hostcode");
  await page.getByLabel("Nieuwe hostcode").fill("9999");
  await page.getByLabel("Herhaal hostcode").fill("9999");
  await page.getByRole("button", { name: "Hostcode instellen" }).click();
  await expect(
    page.getByRole("heading", { name: "Voor de spelleider" }),
  ).toBeVisible();
  await geenOverloop(page, "de hoststand");
  await page
    .getByRole("combobox", { name: "Speler", exact: true })
    .selectOption("Tiamo");
  await page.getByLabel("Nieuwe pincode").fill("2468");
  await page.getByRole("button", { name: "Stel pincode in" }).click();
  await expect(
    page.getByText("Pincode voor Tiamo ingesteld. Geef hem aan de speler."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Speler", exact: true }).click();
  await page.getByRole("button", { name: "Bram", exact: true }).click();
  await page.getByLabel("Pincode", { exact: true }).fill("4711");
  await page.getByLabel("Herhaal pincode").fill("4711");
  await page.getByRole("button", { name: "Open boekje" }).click();
  await expect(
    page.getByText("Boekje geopend. Bewaar je pincode goed."),
  ).toBeVisible();
  await page.getByLabel("Ik verdenk").selectOption("Noor");
  await page.getByLabel("Waarom").fill("Hij liep weg.");
  await page.getByRole("button", { name: "Bewaar notitie" }).click();
  await expect(page.getByText(/Notitie bewaard/)).toBeVisible();
  await page.getByRole("button", { name: "Spelleider", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Voor de spelleider" }),
  ).toHaveCount(0);
  await page.getByLabel("Hostcode", { exact: true }).fill("0000");
  await page.getByRole("button", { name: "Ontgrendel" }).click();
  await expect(page.getByText("Die hostcode klopt niet.")).toBeVisible();
  await page.getByLabel("Hostcode", { exact: true }).fill("9999");
  await page.getByRole("button", { name: "Ontgrendel" }).click();
  await expect(
    page.getByRole("heading", { name: "Voor de spelleider" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Van wie is dit boekje?" }),
  ).toHaveCount(0);
  await expect(page.getByText("Jouw notities")).toHaveCount(0);
  await expect(page.getByText("Hij liep weg.")).toHaveCount(0);
  await expect(page.getByText("1× genoemd")).toBeVisible();
  await expect(page.getByText("heeft een pincode")).toHaveCount(2);
  await expect(
    page.getByRole("button", { name: "Reset pincode" }),
  ).toHaveCount(2);
  await page.getByRole("button", { name: "Vergrendel hoststand" }).click();
  await expect(
    page.getByRole("heading", { name: "Voor de spelleider" }),
  ).toHaveCount(0);
  await page.getByLabel("Hostcode", { exact: true }).fill("9999");
  await page.getByRole("button", { name: "Ontgrendel" }).click();
  await expect(
    page.getByRole("heading", { name: "Voor de spelleider" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Speler", exact: true }).click();
  await page.getByRole("button", { name: "Bram", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Open je boekje" }),
  ).toBeVisible();
  await expect(page.getByText("Hij liep weg.")).toHaveCount(0);
  await page.getByLabel("Pincode", { exact: true }).fill("0000");
  await page.getByRole("button", { name: "Open boekje" }).click();
  await expect(page.getByText("Die pincode klopt niet.")).toBeVisible();
  await page.getByLabel("Pincode", { exact: true }).fill("4711");
  await page.getByRole("button", { name: "Open boekje" }).click();
  await expect(page.getByText("Hij liep weg.")).toBeVisible();
  await page.getByRole("button", { name: "Tiamo", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Open je boekje" }),
  ).toBeVisible();
  await page.getByLabel("Pincode", { exact: true }).fill("2468");
  await page.getByRole("button", { name: "Open boekje" }).click();
  await expect(page.getByText("Nog geen notities.")).toBeVisible();
  await page.getByRole("button", { name: "Spelleider", exact: true }).click();
  await page.getByLabel("Hostcode", { exact: true }).fill("9999");
  await page.getByRole("button", { name: "Ontgrendel" }).click();
  await expect(
    page.getByRole("heading", { name: "Voor de spelleider" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Wijzig hostcode" }).click();
  await page.getByLabel("Nieuwe hostcode").fill("8888");
  await page.getByLabel("Herhaal hostcode").fill("8888");
  await page.getByRole("button", { name: "Hostcode instellen" }).click();
  await expect(
    page.getByRole("heading", { name: "Voor de spelleider" }),
  ).toBeVisible();
  await geenOverloop(page, "het molboekje");

  await page.goto("/tool/hints");
  const hint = page.locator("article.hint", { hasText: "de deur" });
  await hint.getByText("Spelleider").click();
  await hint.getByRole("button", { name: "Geef gratis" }).click();
  await expect(
    page.getByText('Hint "de deur" gratis gegeven aan Tiamo.'),
  ).toBeVisible();
  await expect(page.getByText("Gekocht")).toBeVisible();
  await expect(page.getByText("Kijk achter de deur.")).toBeVisible();
  await geenOverloop(page, "de hintwinkel");

  await page.goto("/tool/knop");
  await page.getByRole("button", { name: "Start ronde" }).click();
  await page.getByRole("button", { name: /Tiamo/ }).click();
  await page.getByRole("button", { name: "Sluit ronde" }).click();
  await expect(
    page.getByText(
      "De ronde is gesloten. De uitslag blijft bij de spelleider.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Uitslag", exact: true }),
  ).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Logboek" })).toHaveCount(0);
  await expect(page.getByText("Tiamo wint.")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Spelleider: bekijk de uitslag" }),
  ).toBeVisible();
  await geenOverloop(page, "de knop met hostcode");
  await page.getByLabel("Hostcode", { exact: true }).fill("0000");
  await page.getByRole("button", { name: "Ontgrendel" }).click();
  await expect(page.getByText("Die hostcode klopt niet.")).toBeVisible();
  await expect(page.getByText("Tiamo wint.")).toHaveCount(0);
  await page.getByLabel("Hostcode", { exact: true }).fill("8888");
  await page.getByRole("button", { name: "Ontgrendel" }).click();
  await expect(page.getByText("Tiamo wint.")).toBeVisible();
  await page.getByRole("button", { name: "Verberg uitslag" }).click();
  await expect(page.getByText("Tiamo wint.")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Spelleider: bekijk de uitslag" }),
  ).toBeVisible();
  await geenOverloop(page, "de knop");

  await page.goto("/tool/biecht");
  await expect(
    page.getByText("Kost 2 punten. De spelleider rekent dit af."),
  ).toBeVisible();
  await expect(page.getByText("De mol mag liegen.")).toBeVisible();
  await page.locator("summary", { hasText: "Spelleider" }).click();
  await expect(
    page.getByText("De mol liegt.", { exact: true }),
  ).toBeVisible();
  await geenOverloop(page, "de biecht");

  await context.close();
});

test("de knop vraagt de hostcode voor de eerste ronde", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 900 },
  });
  const page = await context.newPage();
  page.on("dialog", (dialog) => void dialog.accept());
  await seedM21Sessie(page);

  await page.goto("/tool/knop");
  await expect(
    page.getByRole("heading", { name: "Spelleider: zet de hostcode" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Start ronde" })).toHaveCount(0);
  await geenOverloop(page, "de knop zonder hostcode");
  await page.getByLabel("Nieuwe hostcode").fill("1234");
  await page.getByLabel("Herhaal hostcode").fill("1234");
  await page.getByRole("button", { name: "Hostcode instellen" }).click();
  await expect(page.getByRole("button", { name: "Start ronde" })).toBeVisible();

  await page.getByRole("button", { name: "Start ronde" }).click();
  await page.getByRole("button", { name: /Tiamo/ }).click();
  await page.getByRole("button", { name: "Sluit ronde" }).click();
  await expect(page.getByText("Tiamo wint.")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Spelleider: bekijk de uitslag" }),
  ).toBeVisible();
  await expect(page.getByLabel("Nieuwe hostcode")).toHaveCount(0);
  await page.getByLabel("Hostcode", { exact: true }).fill("1234");
  await page.getByRole("button", { name: "Ontgrendel" }).click();
  await expect(page.getByText("Tiamo wint.")).toBeVisible();
  await page.getByRole("button", { name: "Verberg uitslag" }).click();
  await expect(page.getByText("Tiamo wint.")).toHaveCount(0);
  await geenOverloop(page, "de knop na het verbergen");

  await context.close();
});

test("een hostcode uit het pakket is niet te claimen", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 900 },
  });
  const page = await context.newPage();
  page.on("dialog", (dialog) => void dialog.accept());
  await seedM21Sessie(page, M21_HOSTCODE_WIDM);

  await page.goto("/tool/knop");
  await expect(
    page.getByRole("heading", { name: "Spelleider: voer de hostcode in" }),
  ).toBeVisible();
  await expect(page.getByLabel("Nieuwe hostcode")).toHaveCount(0);
  await page.getByLabel("Hostcode", { exact: true }).fill("0000");
  await page.getByRole("button", { name: "Ontgrendel" }).click();
  await expect(page.getByText("Die hostcode klopt niet.")).toBeVisible();
  await page.getByLabel("Hostcode", { exact: true }).fill("4321");
  await page.getByRole("button", { name: "Ontgrendel" }).click();
  await expect(page.getByRole("button", { name: "Start ronde" })).toBeVisible();
  await geenOverloop(page, "de pakkethostcode");

  await page.getByRole("button", { name: "Start ronde" }).click();
  await page.getByRole("button", { name: /Tiamo/ }).click();
  await page.getByRole("button", { name: "Sluit ronde" }).click();
  await expect(page.getByText("Tiamo wint.")).toHaveCount(0);
  await page.getByLabel("Hostcode", { exact: true }).fill("4321");
  await page.getByRole("button", { name: "Ontgrendel" }).click();
  await expect(page.getByText("Tiamo wint.")).toBeVisible();

  await page.goto("/tool/molboekje");
  await page.getByRole("button", { name: "Spelleider", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Spelleider", exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Nieuwe hostcode")).toHaveCount(0);
  await page.getByLabel("Hostcode", { exact: true }).fill("4321");
  await page.getByRole("button", { name: "Ontgrendel" }).click();
  await expect(
    page.getByRole("heading", { name: "Voor de spelleider" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Wijzig hostcode" }),
  ).toHaveCount(0);

  await context.close();
});
