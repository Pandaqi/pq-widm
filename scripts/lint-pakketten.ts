import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { herkenBestand } from "../src/core/bestandsnamen";
import { laadPakket } from "../src/core/package-runtime";
import { parseWidm, serialiseerWidm } from "../src/core/widm";
import { leesWidmpakket } from "../src/core/widmpakket";
import { kiesPakketBeelden } from "../src/core/pakketten/beelden";
import { themaUitPakket } from "../src/core/pakketten/thema";
import { bouwPakketOpties } from "../src/app/pakket-import";
import type { Opslag, PakketUi } from "../src/core/types";

const wortel = fileURLToPath(new URL("../", import.meta.url));
const pakkettenMap = join(wortel, "examples", "pakketten");

const opslag: Opslag = {
  lees: () => null,
  schrijf: () => {},
  verwijder: () => {},
};

const ui: PakketUi = {
  melding: () => {},
  bevestig: async () => true,
};

function* bestanden(map: string): Generator<string> {
  for (const naam of readdirSync(map)) {
    if (naam.startsWith(".")) continue;
    const pad = join(map, naam);
    if (statSync(pad).isDirectory()) {
      yield* bestanden(pad);
    } else {
      yield pad;
    }
  }
}

function bestandsmap(map: string): Record<string, Uint8Array> {
  const resultaat: Record<string, Uint8Array> = {};
  for (const pad of bestanden(map)) {
    const naam = relative(map, pad).replace(/\\/g, "/");
    if (naam === "pakket.widm" || naam.endsWith(".widm-pakket")) continue;
    resultaat[naam] = readFileSync(pad);
  }
  return resultaat;
}

function stabiel(waarde: unknown): string {
  return JSON.stringify(waarde, (_sleutel, item: unknown) => {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      return Object.fromEntries(
        Object.entries(item as Record<string, unknown>).sort(([a], [b]) =>
          a.localeCompare(b),
        ),
      );
    }
    return item;
  });
}

function pakketId(naam: string): string {
  return (
    naam
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "lint"
  );
}

let fouten = 0;
let gecontroleerd = 0;

for (const pad of bestanden(pakkettenMap)) {
  const naam = pad.split(/[\\/]/).pop() ?? "";
  const soort = herkenBestand(naam);
  if (soort !== "tekst" && soort !== "pakket") continue;

  gecontroleerd += 1;
  const relatief = relative(wortel, pad).replace(/\\/g, "/");
  try {
    let tekst: string;
    let code: string | undefined;
    let inhoud: Record<string, Uint8Array>;

    if (soort === "tekst") {
      tekst = readFileSync(pad, "utf8");
      const map = dirname(pad);
      const codePad = join(map, "code/main.js");
      code = existsSync(codePad) ? readFileSync(codePad, "utf8") : undefined;
      inhoud = bestandsmap(map);
    } else {
      const gelezen = await leesWidmpakket(readFileSync(pad));
      tekst = gelezen.tekst;
      code = gelezen.code;
      inhoud = gelezen.bestanden;
    }

    let geladen;
    if (code) {
      try {
        geladen = laadPakket({
          packageId: pakketId(naam.replace(/\.[^.]+$/, "")),
          packageName: naam,
          code,
          trusted: true,
          root: {} as HTMLElement,
          opslag,
          ui,
        });
      } catch (fout) {
        console.log(
          `FOUT ${relatief}: code laadt niet: ${fout instanceof Error ? fout.message : String(fout)}`,
        );
        fouten += 1;
      }
    }

    const opties = bouwPakketOpties(geladen);
    const resultaat = parseWidm(tekst, opties);
    const echteFouten = resultaat.diagnoses.filter(
      (diagnose) => diagnose.ernst === "fout",
    );
    const waarschuwingen = resultaat.diagnoses.filter(
      (diagnose) => diagnose.ernst === "waarschuwing",
    );

    const beelden = kiesPakketBeelden(inhoud);
    for (const geweigerd of beelden.geweigerd) {
      console.log(`FOUT ${relatief}: ${geweigerd.reden}`);
      fouten += 1;
    }

    const themaBestanden: Record<string, Uint8Array> = {};
    for (const [bestand, bytes] of Object.entries(inhoud)) {
      if (bestand.startsWith("thema/") && !bestand.endsWith("/")) {
        themaBestanden[bestand.slice("thema/".length)] = bytes;
      }
    }
    if (themaBestanden["thema.txt"]) {
      const thema = await themaUitPakket(themaBestanden);
      for (const diagnose of thema?.diagnoses ?? []) {
        if (diagnose.ernst !== "fout") continue;
        console.log(
          `FOUT ${relatief}: thema regel ${diagnose.regel}: ${diagnose.bericht}`,
        );
        fouten += 1;
      }
    }

    if (echteFouten.length === 0 && waarschuwingen.length === 0) {
      console.log(
        `ok   ${relatief} — ${resultaat.samenvatting.spelers} spelers, ${resultaat.samenvatting.opdrachten} opdrachten, ${resultaat.samenvatting.tools} tools`,
      );
    } else {
      console.log(`${echteFouten.length > 0 ? "FOUT" : "let "} ${relatief}`);
      for (const diagnose of resultaat.diagnoses) {
        console.log(
          `     regel ${diagnose.regel}: [${diagnose.code}] ${diagnose.bericht}`,
        );
        if (diagnose.hint) console.log(`       ${diagnose.hint}`);
      }
    }
    fouten += echteFouten.length;

    const opnieuw = parseWidm(serialiseerWidm(resultaat.pakket, opties), opties);
    if (stabiel(opnieuw.pakket) !== stabiel(resultaat.pakket)) {
      console.log(`FOUT ${relatief}: round-trip is niet gelijk`);
      fouten += 1;
    }
  } catch (fout) {
    console.log(
      `FOUT ${relatief}: ${fout instanceof Error ? fout.message : String(fout)}`,
    );
    fouten += 1;
  }
}

const voorbeeldPad = join(wortel, "tests/golden/demo.widm");
try {
  const voorbeeld = parseWidm(readFileSync(voorbeeldPad, "utf8"));
  if (voorbeeld.diagnoses.length > 0) {
    console.log("FOUT tests/golden/demo.widm heeft meldingen:");
    for (const diagnose of voorbeeld.diagnoses) {
      console.log(
        `     regel ${diagnose.regel}: [${diagnose.code}] ${diagnose.bericht}`,
      );
    }
    fouten += 1;
  } else {
    console.log("ok   tests/golden/demo.widm");
  }
} catch (fout) {
  console.log(
    `FOUT tests/golden/demo.widm: ${fout instanceof Error ? fout.message : String(fout)}`,
  );
  fouten += 1;
}

console.log(
  `\n${gecontroleerd} pakket(ten) gecontroleerd; ${fouten > 0 ? `${fouten} fout(en)` : "alles in orde"}.`,
);
if (fouten > 0) process.exit(1);
