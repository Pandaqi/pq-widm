import { test, type Page } from "@playwright/test";
import { appendFileSync, mkdirSync, rmSync } from "node:fs";
import * as h from "../e2e/helpers";

/**
 * De schermtour: een foto van elk scherm, op telefoon en laptop. Onderweg
 * noteert hij overloop, fouten in de console en te kleine tikdoelen.
 * Dit is een kijkhulp en geen test. Draai met `bun run schermen`.
 */
const MAP = "tests/schermtour/uit";
const BREEDTES = { telefoon: 375, laptop: 1280 } as const;

type Seed = (page: Page) => Promise<void>;
interface Scherm {
  naam: string;
  pad: string;
  seed?: Seed;
  doe?: Seed;
}

const demo: Seed = async (page) => {
  await page.getByRole("button", { name: /Probeer de demo/ }).click();
};

const SCHERMEN: Scherm[] = [
  { naam: "01-start", pad: "/" },
  { naam: "02-demo-pakket", pad: "/", doe: demo },
  {
    naam: "03-dashboard",
    pad: "/",
    doe: async (page) => {
      await demo(page);
      await page.getByRole("button", { name: "Start avond" }).click();
      const volgende = page.getByRole("button", { name: "Volgende", exact: true });
      for (let stap = 0; stap < 8 && (await volgende.count()) > 0; stap += 1) {
        await volgende.first().click();
      }
      await page.getByRole("button", { name: "Start avond" }).click();
    },
  },
  { naam: "04-wizard", pad: "/#/nieuw" },
  { naam: "05-editor", pad: "/editor/" },
  { naam: "06-instellingen", pad: "/instellingen/" },
  { naam: "07-thema", pad: "/thema/?als=spelleider" },
  { naam: "08-help", pad: "/#/help" },
  { naam: "09-speler", pad: "/speler/?als=speler" },
  { naam: "10-spelleider-test", pad: "/spelleider/?als=spelleider", seed: (p) => h.seedTestSessie(p) },
  { naam: "11-portofoon", pad: "/spelleider/?als=spelleider", seed: h.seedPortofoonSessie },
  { naam: "12-hoofdkwartier", pad: "/spelleider/?als=spelleider", seed: h.seedHoofdkwartierSessie },
  { naam: "13-mol", pad: "/spelleider/?als=spelleider", seed: h.seedMolSessie },
  { naam: "14-schermen", pad: "/spelleider/?als=spelleider", seed: h.seedSchermenSessie },
  { naam: "15-spellen", pad: "/tool/spellen", seed: (p) => h.seedSpellenSessie(p) },
  { naam: "16-productie", pad: "/tool/productie", seed: h.seedProductieSessie },
  {
    naam: "17-afterparty",
    pad: "/",
    seed: async (p) => {
      await h.seedHoofdkwartierSessie(p);
      await p.addInitScript(() => {
        const sleutel = "pqwidm:v1:sessies";
        const data = JSON.parse(localStorage.getItem(sleutel) ?? "null");
        if (!data) return;
        data.sessies[0].status = "afgerond";
        localStorage.setItem(sleutel, JSON.stringify(data));
      });
    },
  },
  { naam: "18-media", pad: "/tool/media", seed: (p) => h.seedMediaSessie(p) },
  { naam: "19-molboekje", pad: "/tool/molboekje", seed: h.seedMolSessie },
  { naam: "20-timer", pad: "/tool/timer/?als=spelleider", seed: (p) => h.seedTimerSessie(p) },
  { naam: "21-code", pad: "/tool/code/?als=spelleider", seed: (p) => h.seedCodeSessie(p) },
  {
    naam: "22-tegels-open",
    pad: "/",
    doe: async (page) => {
      for (const naam of ["Pakketten", "Hulpmiddelen", "Galerij"]) {
        await h.openPaneel(page, naam);
      }
    },
  },
  {
    naam: "23-speler-vraag",
    pad: "/speler/?als=speler",
    doe: async (page) => {
      const host = await page.context().newPage();
      await h.seedAllePanelen(host);
      await h.seedTestSessie(host);
      await host.goto("/spelleider/?als=spelleider");
      await host.getByRole("button", { name: "Start de test" }).click();
      await page.goto(`/speler/?als=speler&kamer=${h.KAMER}`);
      await page.getByRole("button", { name: "Tiamo" }).click();
      await host
        .locator("li.is-wacht", { hasText: "Tiamo" })
        .getByRole("button", { name: "Toelaten" })
        .click();
      await page.getByRole("button", { name: "Begin met de test" }).click();
      await page.locator(".test-speler .vraag").waitFor();
    },
  },
];

test.beforeAll(() => {
  rmSync(MAP, { recursive: true, force: true });
  mkdirSync(MAP, { recursive: true });
});

for (const scherm of SCHERMEN) {
  for (const [breedte, breed] of Object.entries(BREEDTES)) {
    test(`${scherm.naam} ${breedte}`, async ({ page }) => {
      const meldingen: string[] = [];
      page.on("pageerror", (fout) => meldingen.push(`fout: ${fout.message}`));
      page.on("console", (bericht) => {
        if (bericht.type() === "error") meldingen.push(`console: ${bericht.text()}`);
      });
      await page.setViewportSize({ width: breed, height: 850 });
      await h.seedAllePanelen(page);
      await (scherm.seed ?? h.seedAlleenLokaal)(page);
      await page.goto(scherm.pad);
      await page.locator("main").first().waitFor();
      await scherm.doe?.(page);
      await page.waitForTimeout(600);

      const overloop = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      if (overloop > 0) meldingen.push(`overloop: ${overloop}px`);
      await page.screenshot({ path: `${MAP}/${scherm.naam}-${breedte}.png`, fullPage: true });
      if (meldingen.length > 0) {
        appendFileSync(`${MAP}/meldingen.txt`, `${scherm.naam} ${breedte}\n  ${meldingen.join("\n  ")}\n`);
      }
    });
  }
}
