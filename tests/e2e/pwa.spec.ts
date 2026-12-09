import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const poort = 4181;
const basis = `http://127.0.0.1:${poort}/`;
const dist = join(process.cwd(), "dist");
const index = join(dist, "index.html");
const sw = join(dist, "sw.js");
let server: ChildProcess | null = null;

test.beforeAll(async () => {
  if (!existsSync(index)) return;
  server = spawn("bun", ["run", "scripts/serve-dist.ts"], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(poort) },
    stdio: "ignore",
  });
  for (let poging = 0; poging < 80; poging += 1) {
    try {
      const antwoord = await fetch(basis);
      if (antwoord.ok) return;
    } catch {
      // De server start nog.
    }
    await new Promise((klaar) => setTimeout(klaar, 100));
  }
  throw new Error("De statische server startte niet.");
});

test.afterAll(() => {
  server?.kill();
  server = null;
});

test("de app werkt offline en meldt een nieuwe versie", async ({
  page,
  context,
}) => {
  test.skip(
    !existsSync(index),
    "dist ontbreekt; draai eerst bun run build:site",
  );
  await page.goto(basis);
  await expect(
    page.getByRole("heading", { name: "Bereid je avond voor." }),
  ).toBeVisible();
  await page.waitForFunction(async () => {
    if (!("serviceWorker" in navigator)) return false;
    const registratie = await navigator.serviceWorker.ready;
    return Boolean(registratie.active);
  });
  await page.reload();
  await page.waitForFunction(() =>
    Boolean(navigator.serviceWorker.controller),
  );

  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Bereid je avond voor." }),
  ).toBeVisible();
  await context.setOffline(false);

  const origineel = readFileSync(sw);
  try {
    writeFileSync(sw, `${origineel.toString()}\n// e2e-update\n`);
    await page.evaluate(async () => {
      const registratie = await navigator.serviceWorker.getRegistration();
      await registratie?.update();
    });
    await expect(page.getByText("Er is een update.")).toBeVisible({
      timeout: 15_000,
    });
  } finally {
    writeFileSync(sw, origineel);
  }
});
