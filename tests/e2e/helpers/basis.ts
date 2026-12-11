import { expect, type Page } from "@playwright/test";
import type { WidmSessieBestand } from "../../../src/core/formaten/sessie";

export const KAMER = "4F7K2M";
export const SESSIE_ID = "e2e-sessie";

/** Open een ingeklapt paneel op naam. */
export async function openPaneel(page: Page, naam: string): Promise<void> {
  const paneel = page.getByRole("region", { name: naam });
  const knop = paneel.locator(".paneel-inklap");
  if ((await knop.getAttribute("aria-expanded")) !== "true") {
    await knop.click();
  }
  await expect(knop).toHaveAttribute("aria-expanded", "true");
}

/** Een pakket met acht scènes, zoals de acceptatie van M07 vraagt. */
export function proefSessie(): WidmSessieBestand {
  const nu = "2026-12-06T19:00:00.000Z";
  return {
    formaat: "widm-sessie",
    versie: 1,
    id: SESSIE_ID,
    naam: "De Testavond",
    status: "actief",
    aangemaakt: nu,
    bijgewerkt: nu,
    appVersie: "0.1.0",
    pakket: {
      naam: "Testpakket",
      tekst: "# Testpakket\nNaam => Testpakket\n",
      thema: "basis",
    },
    spelers: [
      { naam: "Tiamo" },
      { naam: "Noor" },
      { naam: "Bram" },
      { naam: "Jada" },
    ],
    mol: "Noor",
    thema: "basis",
    pot: 0,
    kamer: KAMER,
    resultaten: [],
    log: [],
    extra: {},
  };
}

/**
 * Zet de proefsessie in localStorage voordat de app start. De kamer werkt
 * alleen lokaal, zodat de test niet van het internet afhankelijk is.
 */
export async function seedSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}
export async function seedAlleenLokaal(page: Page): Promise<void> {
  await page.addInitScript(() => {
    // Alleen de eerste keer zaaien. Een herlaad mag een keuze van de gebruiker,
    // zoals de taal, niet terugzetten.
    const bestaand = localStorage.getItem("pqwidm:v1:instellingen");
    if (bestaand) return;
    localStorage.setItem(
      "pqwidm:v1:instellingen",
      JSON.stringify({
        groteTekst: false,
        beweging: "systeem",
        geluid: false,
        volume: 0.7,
        wakeLock: false,
        projectorVeilig: false,
        alleenLokaal: true,
        taal: "nl",
      }),
    );
  });
}

/** Een sessie met de volledige demo-test, voor de testavond-flow. */
