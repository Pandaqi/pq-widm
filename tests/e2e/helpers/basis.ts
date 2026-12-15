import { expect, type Page } from "@playwright/test";
import type { WidmSessieBestand } from "../../../src/core/formaten/sessie";

export const KAMER = "4F7K2M";
export const SESSIE_ID = "e2e-sessie";

/**
 * De laagste contrastverhouding tussen tekst en achtergrond van alle
 * gevarenknoppen op de pagina. 4,5 is de gangbare grens voor kleine tekst.
 */
export async function gevaarContrast(page: Page): Promise<number> {
  return page.evaluate(() => {
    const rgb = (kleur: string): [number, number, number] => {
      const kleurFunctie = kleur.match(
        /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/,
      );
      if (kleurFunctie) {
        return [
          Number(kleurFunctie[1]) * 255,
          Number(kleurFunctie[2]) * 255,
          Number(kleurFunctie[3]) * 255,
        ];
      }
      const rgbFunctie = kleur.match(/rgba?\(([^)]+)\)/);
      if (rgbFunctie) {
        const delen = (rgbFunctie[1] ?? "").split(/[, ]+/).filter(Boolean);
        return [Number(delen[0] ?? 0), Number(delen[1] ?? 0), Number(delen[2] ?? 0)];
      }
      return [0, 0, 0];
    };
    const luminantie = ([rood, groen, blauw]: [number, number, number]) => {
      const kanaal = (waarde: number) => {
        const deel = waarde / 255;
        return deel <= 0.03928
          ? deel / 12.92
          : ((deel + 0.055) / 1.055) ** 2.4;
      };
      return (
        0.2126 * kanaal(rood) +
        0.7152 * kanaal(groen) +
        0.0722 * kanaal(blauw)
      );
    };
    const verhoudingen = [...document.querySelectorAll(".knop--gevaar")].map(
      (knop) => {
        const stijl = getComputedStyle(knop);
        const tekst = luminantie(rgb(stijl.color));
        const achtergrond = luminantie(rgb(stijl.backgroundColor));
        return (
          (Math.max(tekst, achtergrond) + 0.05) /
          (Math.min(tekst, achtergrond) + 0.05)
        );
      },
    );
    return verhoudingen.length > 0 ? Math.min(...verhoudingen) : 0;
  });
}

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
      tekst:
        "# Pakket\nNaam => Testpakket\nDigitaleTools => Ja\n",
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
/** Zet alle panelen van de spelleiderpagina aan. */
export async function seedAllePanelen(page: Page): Promise<void> {
  await page.addInitScript(() => {
    localStorage.setItem(
      "pqwidm:v1:paneel-delen",
      JSON.stringify([
        "lobby",
        "deelnemers",
        "fallback",
        "spelleider",
        "timer",
        "code",
        "mol",
        "portofoon",
        "hoofdkwartier",
        "schermen",
        "test",
        "executie",
        "herinneringen",
      ]),
    );
  });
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
