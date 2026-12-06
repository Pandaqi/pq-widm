import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { herkenBestand } from "../src/core/bestandsnamen";
import { parseWidm, serialiseerWidm } from "../src/core/widm";
import { leesWidmpakket } from "../src/core/widmpakket";

const wortel = fileURLToPath(new URL("../", import.meta.url));
const pakkettenMap = join(wortel, "pakketten");

function* bestanden(map: string): Generator<string> {
  for (const naam of readdirSync(map)) {
    const pad = join(map, naam);
    if (statSync(pad).isDirectory()) {
      yield* bestanden(pad);
    } else {
      yield pad;
    }
  }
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

let fouten = 0;
let gecontroleerd = 0;

for (const pad of bestanden(pakkettenMap)) {
  const naam = pad.split(/[\\/]/).pop() ?? "";
  const soort = herkenBestand(naam);
  if (soort !== "tekst" && soort !== "pakket") continue;

  gecontroleerd += 1;
  const relatief = relative(wortel, pad).replace(/\\/g, "/");
  try {
    const inhoud =
      soort === "tekst"
        ? readFileSync(pad, "utf8")
        : (await leesWidmpakket(readFileSync(pad))).tekst;
    const resultaat = parseWidm(inhoud);
    const echteFouten = resultaat.diagnoses.filter(
      (diagnose) => diagnose.ernst === "fout",
    );
    const waarschuwingen = resultaat.diagnoses.filter(
      (diagnose) => diagnose.ernst === "waarschuwing",
    );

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

    const opnieuw = parseWidm(serialiseerWidm(resultaat.pakket));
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
