import { t } from "../core/i18n";
import { serialiseerSessieBestand } from "../core/formaten";
import {
  maakSessie,
  pauzeerAndereActieve,
  pauzeerSessie,
} from "../core/sessie/cyclus";
import { maakKamerId } from "../core/verbinding";
import { navigeer } from "./router";
import type { Route } from "./routes";
import { app } from "./app-context";
import { downloadTekst } from "./pakket-import";
import {
  bouwDeelLink,
  kamerOpslagMislukt,
  zorgKamerId,
} from "./kamer-opslag";
import { openDemoBestand } from "./app-pakket-acties";
import {
  rolUrl,
} from "./rol";
import {
  rondAvondAfUitkomst,
  sessieActieUitkomst,
  verlaatModusUitkomst,
} from "./sessie-controller";
import type { SessieStartConfig } from "./sessie-start";
import type { SessieActie } from "./sessie-acties";
import type { PakketRecord } from "./types";
import { wisSessies } from "./sessie-opslag";
import { markeerOnboardingGezien } from "./instellingen";
import { bewaarConcept, wisConceptOpties } from "./editor-opslag";
import { bouwPakketOpties } from "./pakket-import";
import { sluitInzendingOpslag } from "./inzending-opslag";
import { sluitPakketAssets } from "./pakket-assets";
import { sluitThemaOpslag } from "../core/thema/opslag";

export function verlaatHuidigeModus(): void {
  const uitkomst = verlaatModusUitkomst(
    app.modus,
    app.sessies,
    app.actieveSessie,
    (vraag) => window.confirm(vraag),
  );
  if (uitkomst) app.pasSessieUitkomstToe(uitkomst);
}

export function speelOpnieuw(): void {
  if (app.actieveSessie) sessieActie("opnieuw", app.actieveSessie.id);
}

export function rondAvondAf(): void {
  const sessie = app.actieveSessie;
  if (!sessie) return;
  const uitkomst = rondAvondAfUitkomst(
    sessie,
    app.sessies,
    (vraag) => window.confirm(vraag),
  );
  if (uitkomst) app.pasSessieUitkomstToe(uitkomst);
}

export function startSessieVoorRoute(config: SessieStartConfig): void {
  if (app.route.naam !== "pakket") return;
  const record = app.vindPakket(app.route.id);
  if (record) startSessieVanPakket(record, config);
}

export function startSessieVanPakket(
  record: PakketRecord,
  config: SessieStartConfig,
): void {
  const loopt = app.sessies.some(
    (sessie) =>
      sessie.status === "actief" ||
      sessie.status === "gepauzeerd" ||
      sessie.status === "nieuw" ||
      sessie.status === "lobby",
  );
  if (loopt && !window.confirm(t("sessie.confirm.nieuw"))) return;

  const nu = new Date().toISOString();
  const sessie = maakSessie({
    pakketNaam: record.naam,
    pakketTekst: record.tekst,
    installatieId: record.id,
    codeHash: record.geladen?.codeHash,
    spelers: config.spelers,
    mol: config.mol,
    thema: config.thema,
    kamer: maakKamerId(),
    nu,
  });
  sessie.log.push({ tijd: nu, regel: t("sessie.log.gestart") });
  app.bewaarSessies(
    pauzeerAndereActieve([...app.sessies, sessie], sessie.id, nu),
    sessie.id,
  );
  app.themaId = config.thema;
  app.zetActiefPakket(record.id);
  app.toonMelding(t("sessie.gestart", { naam: sessie.naam }));
  navigeer({ naam: "hub" });
}

export function zetKamer(sessieId: string, kamer: string): void {
  const sessie = app.vindSessie(sessieId);
  if (!sessie || sessie.kamer === kamer) return;
  const nu = new Date().toISOString();
  app.bewaarSessies(
    app.sessies.map((item) =>
      item.id === sessieId ? { ...item, kamer, bijgewerkt: nu } : item,
    ),
  );
}

export function openRol(
  soort: "speler" | "scherm",
  gedeeld = false,
  executie = false,
): boolean {
  const doel: Route = { naam: soort };
  let url = rolUrl(doel, soort);
  const sessie = app.hostSessie;
  if (sessie) {
    const kamer = zorgKamerId(sessie.id, sessie.kamer);
    if (kamerOpslagMislukt()) app.opslagFoutSessies = true;
    zetKamer(sessie.id, kamer);
    const metKamer = new URL(url);
    metKamer.searchParams.set("kamer", kamer);
    url = metKamer.href;
  }
  if (gedeeld || executie) {
    const metOpties = new URL(url);
    if (gedeeld) metOpties.searchParams.set("gedeeld", "1");
    if (executie) metOpties.searchParams.set("executie", "1");
    url = metOpties.href;
  }
  const venster = window.open(url, "_blank");
  if (venster) {
    venster.opener = null;
    return true;
  }
  app.toonMelding(t("rol.popup"));
  return false;
}

export function openScherm(): boolean {
  return openRol("scherm");
}

/**
 * Pauzeer de avond en open het pakket in de editor. De sessie en alle
 * antwoorden blijven bewaard. Na het bewerken hervat je dezelfde avond via
 * Home.
 */
export function bewerkTijdensSpelen(): void {
  const sessie = app.actieveSessie;
  if (!sessie) return;
  const record =
    app.pakketten.find(
      (pakket) => pakket.id === sessie.pakket.installatieId,
    ) ?? app.actiefPakket;
  if (!record) {
    app.toonMelding(t("dashboard.bewerk.geenPakket"));
    return;
  }

  const nu = new Date().toISOString();
  const gepauzeerd = pauzeerSessie(sessie, nu);
  const metLog = {
    ...gepauzeerd,
    log: [
      ...gepauzeerd.log,
      { tijd: nu, regel: t("sessie.log.gepauzeerd") },
    ],
  };
  app.bewaarSessies(
    app.sessies.map((item) => (item.id === sessie.id ? metLog : item)),
    null,
  );
  app.zetActiefPakket(record.id);
  bewaarConcept(
    record.tekst,
    record.geladen ? bouwPakketOpties(record.geladen) : undefined,
  );
  app.toonMelding(t("dashboard.bewerk.klaar"));
  navigeer({ naam: "editor" });
}

export function sessieActie(actie: SessieActie, id: string): void {
  if (actie === "scherm" || actie === "speler") {
    openRol(actie);
    return;
  }
  const uitkomst = sessieActieUitkomst(
    actie,
    id,
    app.sessies,
    app.actieveSessieId,
    app.actiefPakketId,
    (vraag) => window.confirm(vraag),
  );
  if (uitkomst) app.pasSessieUitkomstToe(uitkomst);
}

export function openDemo(): void {
  markeerOnboardingGezien();
  app.onboardingGezien = true;
  openDemoBestand();
}

export function sluitOnboarding(): void {
  markeerOnboardingGezien();
  app.onboardingGezien = true;
}

export async function exporteerAlles(): Promise<void> {
  for (const [index, sessie] of app.sessies.entries()) {
    if (index > 0) {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    downloadTekst(
      serialiseerSessieBestand(sessie),
      sessie.naam,
      "sessie",
    );
  }
}

function verwijderDatabase(naam: string): Promise<void> {
  if (typeof indexedDB === "undefined") return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const verzoek = indexedDB.deleteDatabase(naam);
    verzoek.onsuccess = () => resolve();
    verzoek.onerror = () =>
      reject(new Error("De database kon niet worden gewist."));
    verzoek.onblocked = () =>
      reject(new Error("Een ander tabblad houdt de database open."));
  });
}

export async function wisAlles(): Promise<void> {
  wisSessies();
  wisConceptOpties();
  try {
    for (const sleutel of Object.keys(localStorage)) {
      if (sleutel.startsWith("pqwidm:")) localStorage.removeItem(sleutel);
    }
    sessionStorage.clear();
  } catch {
    // De pagina herlaadt zo toch.
  }
  await Promise.all([
    sluitInzendingOpslag(),
    sluitPakketAssets(),
    sluitThemaOpslag(),
  ]);
  try {
    await Promise.all([
      verwijderDatabase("pqwidm:v1"),
      verwijderDatabase("pqwidm-inzendingen:v1"),
    ]);
  } catch {
    app.toonMelding(t("instellingen.wisAlles.geblokkeerd"));
    return;
  }
  app.toonMelding(t("instellingen.wisAlles.klaar"));
  setTimeout(() => window.location.reload(), 400);
}

export function schermLinkBijwerken(): void {
  const sessie = app.hostSessie;
  if (!sessie) {
    app.schermLink = "";
    return;
  }
  const kamer = zorgKamerId(sessie.id, sessie.kamer);
  if (kamerOpslagMislukt()) app.opslagFoutSessies = true;
  app.schermLink = bouwDeelLink({ naam: "scherm" }, "scherm", kamer);
}
