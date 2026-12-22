import type { Page } from "@playwright/test";
import { VOORBEELD_WIDM } from "../../../src/core/widm/voorbeeld";
import { KAMER, proefSessie, seedAlleenLokaal } from "./basis";
import {
  CODE_WIDM,
  EXECUTIE_WIDM,
  SCHERMEN_WIDM,
  TIMER_WIDM,
} from "./pakket-basis";
import { MOL_PANEEL_WIDM, SPELLEIDER_WIDM } from "./pakket-mol";
import { SPELLEN_WIDM } from "./pakket-spel";

export async function seedCodeSessie(
  page: Page,
  tekst: string = CODE_WIDM,
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Codeavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Codeavond",
    tekst,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een sessie met de timer en drie proefspelers. */
export async function seedTimerSessie(
  page: Page,
  tekst: string = TIMER_WIDM,
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Timeravond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Timeravond",
    tekst,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een sessie met de executie en de vier proefspelers. */
export async function seedExecutieSessie(
  page: Page,
  tekst: string = EXECUTIE_WIDM,
  overschrijf = false,
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Executieavond";
  sessie.spelers = [
    { naam: "Tiamo" },
    { naam: "Noor" },
    { naam: "Bram" },
    { naam: "Raf" },
  ];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Executieavond",
    tekst,
    thema: "basis",
  };
  // Alleen de eerste keer zaaien, zodat een herlaad de bewaarde stand houdt.
  // Een test die al een andere sessie zaaide, kan met `overschrijf` toch
  // deze sessie als actieve sessie klaarzetten.
  await page.addInitScript(
    ({ data, overschrijf }) => {
      if (!overschrijf && localStorage.getItem("pqwidm:v1:sessies")) return;
      localStorage.setItem(
        "pqwidm:v1:sessies",
        JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
      );
    },
    { data: sessie, overschrijf },
  );
  await seedAlleenLokaal(page);
}

/** Een sessie met het schermenpakket en een vaste kamercode. */
export async function seedSchermenSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Schermavond";
  sessie.pakket = {
    naam: "Schermavond",
    tekst: SCHERMEN_WIDM,
    thema: "basis",
  };
  // Alleen de eerste keer zaaien, zodat een herlaad de bewaarde stand houdt.
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een kleine, geldige sessie met vier namen en een vaste kamercode. */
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
  // Meedoen met telefoons is een bewuste keuze in het pakket.
  const tekst = VOORBEELD_WIDM.replace("# Pakket\n", "# Pakket\nDigitaleTools => Ja\n");
  sessie.pakket = {
    naam: "Demo",
    tekst:
      modus === "los"
        ? tekst.replace("Modus => Live", "Modus => Los")
        : modus === "gedeeld"
          ? tekst.replace("Modus => Live", "Modus => Gedeeld")
          : tekst,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een onthulde test met een gekozen afvaller, klaar voor de executie. */
export async function seedTestExecutieSessie(
  page: Page,
  afvaller = "Bram",
): Promise<void> {
  const sessie = proefSessie();
  sessie.pakket = {
    naam: "Demo",
    tekst: MOL_PANEEL_WIDM,
    thema: "basis",
  };
  sessie.extra.test = {
    versie: 1,
    id: "test-1",
    toolId: "test",
    toolNaam: "Test",
    naam: "De test",
    status: "onthuld",
    gestartOp: "2026-12-06T19:00:00.000Z",
    onthuldOp: "2026-12-06T19:30:00.000Z",
    afvaller,
    executie: true,
    antwoorden: {},
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een molpakket met een hint, een geheim en een molpostlimiet. */
export async function seedSpellenSessie(
  page: Page,
  tekst: string = SPELLEN_WIDM,
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Spellenavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Spellenavond",
    tekst,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een sessie met de spelleider en drie proefspelers. */
export async function seedSpelleiderSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Regieavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Regieavond",
    tekst: SPELLEIDER_WIDM,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}
