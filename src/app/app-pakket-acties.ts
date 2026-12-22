import { bestandsnaamVoor } from "../core/bestandsnamen";
import type { GeladenPakket } from "../core/package-runtime";
import type { PakketRecord } from "./types";
import { t } from "../core/i18n";
import { parseWidm, zetDigitaleTools as zetDigitaleToolsInTekst } from "../core/widm";
import { VOORBEELD_WIDM } from "../core/widm/voorbeeld";
import { pauzeerAndereActieve } from "../core/sessie/cyclus";
import { voegResultaatToe } from "../core/formaten";
import { navigeer } from "./router";
import { app } from "./app-context";
import { registry } from "./app-registry";
import { downloadTekst } from "./pakket-import";
import { GEBUNDELDE_PAKKETTEN } from "../core/pakketten/pakketten.generated";
import { schrijfWidmpakket } from "../core/widmpakket-schrijven";
import {
  bewaarPakketten,
} from "./pakket-opslag";
import { verwijderPakketAssets } from "./pakket-assets";
import {
  bewaarConcept as bewaarEditorConcept,
  leesConcept,
  wisConceptOpties,
} from "./editor-opslag";
import { startTekst, voegToolToe } from "../core/pakketten/start";
import { toolNaam } from "../tools/meta-teksten";
import { importeerTest } from "./app-test-acties";
import type { WidmSessieBestand } from "../core/formaten";

interface ImporteerAppOpties {
  start?: boolean;
  galerijId?: string;
  kopie?: boolean;
}

export function voegCssToe(geladen: GeladenPakket): void {
  for (const css of geladen.css) {
    if (
      document.querySelector(
        `style[data-pakket-hash="${geladen.codeHash}"]`,
      )
    ) {
      continue;
    }
    const stijl = document.createElement("style");
    stijl.dataset.pakketHash = geladen.codeHash;
    stijl.dataset.pakketId = geladen.packageId;
    stijl.textContent = css;
    document.head.append(stijl);
  }
}

function verwijderCss(id: string): void {
  for (const stijl of document.querySelectorAll(
    `style[data-pakket-id="${id}"]`,
  )) {
    stijl.remove();
  }
}

/** Zet de eigen tools en stijl van een vertrouwd pakket klaar. */
export function voegPakketCodeToe(geladen: NonNullable<PakketRecord["geladen"]>): void {
  registry.addPackage(geladen);
  voegCssToe(geladen);
}

export async function importeer(
  file: File,
  opties: ImporteerAppOpties = {},
): Promise<PakketRecord | undefined> {
  app.importBezig = true;
  try {
    app.importFout = null;
    app.mislukteFile = null;
    const { importeerBestand } = await import("./importer");
    const resultaat = await importeerBestand({
      file,
      toonMelding: app.toonMelding.bind(app),
      bevestig: app.bevestig.bind(app),
    });
    if (!resultaat) return;

    const heeftFout =
      resultaat.diagnoses?.some((diagnose) => diagnose.ernst === "fout") ??
      false;

    if (resultaat.sessie && !heeftFout) {
      const geimporteerd = resultaat.sessie;
      const bestaand = app.sessies.find(
        (sessie) => sessie.id === geimporteerd.id,
      );
      if (bestaand && !window.confirm(t("sessie.confirm.vervang"))) {
        return;
      }
      if (
        !bestaand &&
        app.sessies.length > 0 &&
        !window.confirm(t("sessie.confirm.import"))
      ) {
        return;
      }
      const zonderDubbel = app.sessies.filter(
        (sessie) => sessie.id !== geimporteerd.id,
      );
      app.bewaarSessies(
        pauzeerAndereActieve(
          [...zonderDubbel, geimporteerd],
          geimporteerd.id,
          new Date().toISOString(),
        ),
        geimporteerd.id,
      );
      app.toonMelding(
        t("sessie.import.klaar", { naam: geimporteerd.naam }),
      );
      navigeer({ naam: "hub" });
      return;
    }

    if (resultaat.resultaat && !heeftFout) {
      const geimporteerdResultaat = resultaat.resultaat;
      if (app.hostTestSessie) {
        const testUitkomst = importeerTest(geimporteerdResultaat);
        if (testUitkomst.ok && testUitkomst.speler) {
          app.toonMelding(
            t("test.import.klaar", { naam: testUitkomst.speler }),
          );
          return;
        }
      }
      const doel = app.sessies.find(
        (sessie) => sessie.id === geimporteerdResultaat.sessieId,
      );
      if (!doel) {
        app.toonMelding(t("sessie.resultaat.geenSessie"));
        return;
      }
      const samen = voegResultaatToe(doel, geimporteerdResultaat);
      if (!samen.ok) {
        app.toonMelding(samen.bericht);
        return;
      }
      const nu = new Date().toISOString();
      const bijgewerkt: WidmSessieBestand = {
        ...samen.sessie,
        bijgewerkt: nu,
        log: [
          ...samen.sessie.log,
          {
            tijd: nu,
            regel: t("sessie.log.resultaat", {
              speler: resultaat.resultaat.speler,
            }),
          },
        ],
      };
      app.bewaarSessies(
        app.sessies.map((sessie) =>
          sessie.id === doel.id ? bijgewerkt : sessie,
        ),
        doel.id,
      );
      app.toonMelding(
        t("sessie.resultaat.toegevoegd", {
          speler: resultaat.resultaat.speler,
          tool: resultaat.resultaat.tool,
        }),
      );
      navigeer({ naam: "hub" });
      return;
    }

    if (resultaat.rol) {
      app.toonMelding(resultaat.bericht ?? "");
      return;
    }

    if (!resultaat.record) return;

    if (resultaat.geladen) {
      const nieuweIds = new Set(resultaat.geladen.toolIds);
      const botsing = app.pakketten.find(
        (item) =>
          item.geladen &&
          item.geladen.toolIds.some((id) => nieuweIds.has(id)),
      );
      if (botsing?.geladen) {
        registry.removePackage(botsing.geladen.packageId);
        verwijderCss(botsing.geladen.packageId);
        app.pakketten = app.pakketten.filter((item) => item !== botsing);
        if (!bewaarPakketten(app.pakketten)) app.opslagFoutPakketten = true;
      }
      registry.addPackage(resultaat.geladen);
      voegCssToe(resultaat.geladen);
    }

    const record: PakketRecord = {
      ...resultaat.record,
      ...(opties.kopie
        ? {
            naam: `${resultaat.record.naam} (kopie)`,
            groep: `${resultaat.record.groep ?? resultaat.record.naam} (kopie)`,
          }
        : {}),
      bron: opties.galerijId ? "meegeleverd" : "import",
      ...(opties.galerijId ? { galerijId: opties.galerijId } : {}),
    };
    app.pakketten = [...app.pakketten, record];
    app.zetActiefPakket(record.id);
    if (!bewaarPakketten(app.pakketten)) app.opslagFoutPakketten = true;
    navigeer({
      naam: "pakket",
      id: record.id,
      ...(opties.start ? { start: true } : {}),
    });
    return record;
  } catch (fout) {
    const bericht =
      fout instanceof Error ? fout.message : t("app.import.failed");
    app.importFout = { naam: file.name, bericht };
    app.mislukteFile = file;
    app.toonMelding(bericht);
  } finally {
    app.importBezig = false;
  }
}

function decodeBase64(waarde: string): Uint8Array {
  const binair = atob(waarde);
  const bytes = new Uint8Array(binair.length);
  for (let index = 0; index < binair.length; index += 1) {
    bytes[index] = binair.charCodeAt(index);
  }
  return bytes;
}

function gebundeldBytes(
  id: string,
): { bytes: Uint8Array; naam: string } | undefined {
  const data = GEBUNDELDE_PAKKETTEN.find((pakket) => pakket.id === id);
  if (!data) return undefined;
  const bestanden = Object.fromEntries(
    Object.entries(data.bestanden).map(([naam, waarde]) => [
      naam,
      decodeBase64(waarde),
    ]),
  );
  return {
    bytes: schrijfWidmpakket({
      tekst: data.tekst,
      ...(data.code !== undefined ? { code: data.code } : {}),
      bestanden,
    }),
    naam: `${data.id}.widm-pakket`,
  };
}

export function openGalerij(id: string, start: boolean): void {
  const bestaand = app.pakketten.find(
    (pakket) =>
      pakket.galerijId === id && (!pakket.code || Boolean(pakket.geladen)),
  );
  const oudeCode = app.pakketten.find(
    (pakket) =>
      pakket.galerijId === id && Boolean(pakket.code) && !pakket.geladen,
  );
  if (bestaand) {
    app.zetActiefPakket(bestaand.id);
    navigeer({
      naam: "pakket",
      id: bestaand.id,
      ...(start ? { start: true } : {}),
    });
    return;
  }
  const data = gebundeldBytes(id);
  if (!data) return;
  void importeer(
    new File([new Uint8Array(data.bytes)], data.naam, {
      type: "application/zip",
    }),
    { start, galerijId: id },
  ).then((nieuw) => {
    if (nieuw && oudeCode) vergeetPakket(oudeCode);
  });
}

export function kopieerGalerij(id: string): void {
  const data = gebundeldBytes(id);
  if (!data) return;
  const naam = data.naam.replace(/\.widm-pakket$/, "-kopie.widm-pakket");
  void importeer(
    new File([new Uint8Array(data.bytes)], naam, {
      type: "application/zip",
    }),
    { kopie: true },
  );
}

export async function kopieerPakket(record: PakketRecord): Promise<void> {
  const bytes = record.bestanden
    ? schrijfWidmpakket({
        tekst: record.tekst,
        ...(record.code !== undefined ? { code: record.code } : {}),
        bestanden: record.bestanden,
      })
    : new TextEncoder().encode(record.tekst);
  const naam = bestandsnaamVoor(
    `${record.naam}-kopie`,
    record.bestanden ? "pakket" : "tekst",
  );
  const kopie = await importeer(
    new File([new Uint8Array(bytes)], naam, {
      type: record.bestanden ? "application/zip" : "text/plain",
    }),
    { kopie: true },
  );
  if (!kopie) return;
  app.toonMelding(t("pakket.kopie.klaar", { naam: record.naam }));
}

export function maakConcept(toolId: string): void {
  if (app.sessies.length > 0) return;
  const naam = toolNaam(toolId);
  const concept = app.pakketten.find(
    (pakket) => pakket.bron === "concept",
  );

  if (!concept) {
    if (app.pakketten.length > 0) return;
    const tekst = startTekst(toolId, naam);
    const resultaat = parseWidm(tekst);
    const record: PakketRecord = {
      id: `concept-${Date.now()}`,
      naam: resultaat.pakket.naam,
      bestand: bestandsnaamVoor("mijn-avond", "tekst"),
      tekst,
      pakket: resultaat.pakket,
      diagnoses: resultaat.diagnoses,
      bron: "concept",
    };
    app.pakketten = [...app.pakketten, record];
    app.zetActiefPakket(record.id);
    if (!bewaarPakketten(app.pakketten)) app.opslagFoutPakketten = true;
    return;
  }

  const tekst = voegToolToe(concept.tekst, toolId, naam);
  if (tekst === concept.tekst) return;
  const resultaat = parseWidm(tekst);
  app.pakketten = app.pakketten.map((pakket) =>
    pakket.id === concept.id
      ? {
          ...pakket,
          tekst,
          pakket: resultaat.pakket,
          diagnoses: resultaat.diagnoses,
        }
      : pakket,
  );
  if (!bewaarPakketten(app.pakketten)) app.opslagFoutPakketten = true;
}

export function bewerkConceptInEditor(): void {
  const concept = app.pakketten.find(
    (pakket) => pakket.bron === "concept",
  );
  if (!concept) return;
  bewaarEditorConcept(concept.tekst);
  navigeer({ naam: "editor" });
}

export function bewaarConcept(): void {
  const concept = app.pakketten.find(
    (pakket) => pakket.bron === "concept",
  );
  if (!concept) return;
  downloadTekst(concept.tekst, concept.naam, "tekst");
  app.toonMelding(t("tool.modus.bewaard"));
}

export function wijzigConcept(tekst: string): void {
  const concept = app.pakketten.find(
    (pakket) => pakket.bron === "concept",
  );
  if (!concept) return;
  const resultaat = parseWidm(tekst);
  app.pakketten = app.pakketten.map((pakket) =>
    pakket.id === concept.id
      ? {
          ...pakket,
          tekst,
          pakket: resultaat.pakket,
          diagnoses: resultaat.diagnoses,
        }
      : pakket,
  );
  if (!bewaarPakketten(app.pakketten)) app.opslagFoutPakketten = true;
}

export function zetDigitaleTools(aan: boolean): void {
  const id = app.route.naam === "pakket" ? app.route.id : app.actiefPakketId;
  const record = id ? app.vindPakket(id) : app.actiefPakket;
  if (!record) return;

  const tekst = zetDigitaleToolsInTekst(record.tekst, aan);
  if (tekst === record.tekst) return;

  const resultaat = parseWidm(tekst);
  app.pakketten = app.pakketten.map((pakket) =>
    pakket.id === record.id
      ? {
          ...pakket,
          tekst,
          pakket: resultaat.pakket,
          diagnoses: resultaat.diagnoses,
        }
      : pakket,
  );
  if (!bewaarPakketten(app.pakketten)) app.opslagFoutPakketten = true;
}

export function beginPakket(toolId: string): void {
  const naam = toolNaam(toolId);
  void importeer(
    new File(
      [startTekst(toolId, naam)],
      bestandsnaamVoor("mijn-avond", "tekst"),
      { type: "text/plain" },
    ),
  );
}

export function startVanTekst(tekst: string, naam: string): void {
  void importeer(
    new File([tekst], bestandsnaamVoor(naam, "tekst"), {
      type: "text/plain",
    }),
  );
}

export function plak(event: ClipboardEvent): void {
  const doel = event.target;
  if (
    doel instanceof HTMLElement &&
    doel.closest("input, textarea, select, [contenteditable='true']")
  ) {
    return;
  }
  const bestand = event.clipboardData?.files?.[0];
  if (bestand) {
    event.preventDefault();
    void importeer(bestand);
    return;
  }
  const tekst = event.clipboardData?.getData("text/plain");
  if (tekst && tekst.trim()) {
    event.preventDefault();
    void importeer(
      new File([tekst], "geplakt.widm", { type: "text/plain" }),
    );
  }
}

export function vergeetPakket(record: PakketRecord): void {
  if (record.geladen) registry.removePackage(record.geladen.packageId);
  verwijderCss(record.id);
  void verwijderPakketAssets(record.id);
  if (leesConcept() === record.tekst) wisConceptOpties();
  app.pakketten = app.pakketten.filter((item) => item.id !== record.id);
  if (!bewaarPakketten(app.pakketten)) app.opslagFoutPakketten = true;
}

export function verwijderPakket(id: string): void {
  const record = app.vindPakket(id);
  if (!record) return;
  if (!window.confirm(t("app.delete.confirm", { naam: record.naam }))) {
    return;
  }
  vergeetPakket(record);
  if (app.actiefPakketId === id) app.zetActiefPakket(null);
  app.toonMelding(t("app.delete.done", { naam: record.naam }));
  navigeer({ naam: "hub" });
}

export function herprobeerImport(): void {
  const bestand = app.mislukteFile;
  app.importFout = null;
  app.mislukteFile = null;
  if (bestand) void importeer(bestand);
}

/** Opent de demo via dezelfde importroute als een gekozen bestand. */
export function openDemoBestand(): void {
  void importeer(
    new File([VOORBEELD_WIDM], "demo.widm", { type: "text/plain" }),
  );
}
