import type { Page } from "@playwright/test";
import type { WidmSessieBestand } from "../src/core/formaten/sessie";
import { VOORBEELD_WIDM } from "../src/core/widm/voorbeeld";

export const KAMER = "4F7K2M";
export const SESSIE_ID = "e2e-sessie";

/** Een kleine, geldige sessie met vier namen en een vaste kamercode. */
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
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

export async function seedAlleenLokaal(page: Page): Promise<void> {
  await page.addInitScript(() => {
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
      }),
    );
  });
}

/** Een sessie met de volledige demo-test, voor de testavond-flow. */
export async function seedTestSessie(
  page: Page,
  modus: "live" | "los" | "gedeeld" = "live",
  langeNaam = false,
): Promise<void> {
  const sessie = proefSessie();
  if (langeNaam) {
    sessie.spelers.push({
      naam: "EenHeleLangeSpelersnaamZonderEnkeleSpatieOfStreep",
    });
  }
  sessie.pakket = {
    naam: "Demo",
    tekst:
      modus === "los"
        ? VOORBEELD_WIDM.replace("Modus => Live", "Modus => Los")
        : modus === "gedeeld"
          ? VOORBEELD_WIDM.replace("Modus => Live", "Modus => Gedeeld")
          : VOORBEELD_WIDM,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}
