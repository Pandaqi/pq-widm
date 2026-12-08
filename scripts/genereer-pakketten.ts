/**
 * Leest de pakketten uit `pakketten/` en schrijft:
 *   - src/core/pakketten/pakketten.generated.ts (de galerij, offline in de app)
 *   - pakketten/de-verdwenen-burgemeester/demo.widm-pakket (de demo met code,
 *     thema en beeld)
 *
 *   bun run scripts/genereer-pakketten.ts
 *   bun run scripts/genereer-pakketten.ts --controleer
 *
 * De gegenereerde bestanden zijn de enige bron voor de galerij. Een pakket
 * toevoegen is een map met pakket.widm neerzetten en dit script draaien.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { parseWidm } from "../src/core/widm";
import { schrijfWidmpakket } from "../src/core/widmpakket-schrijven";

const wortel = resolve(import.meta.dir, "..");
const pakkettenMap = join(wortel, "pakketten");
const doel = join(wortel, "src", "core", "pakketten", "pakketten.generated.ts");
const PAKKET_MAPPEN: Record<string, string> = {
  demo: "de-verdwenen-burgemeester",
  klassiek: "klassiek",
  leeg: "leeg",
};
const demoZip = join(
  pakkettenMap,
  PAKKET_MAPPEN.demo ?? "demo",
  "demo.widm-pakket",
);
const controleer = process.argv.includes("--controleer");

const METADATA: Record<
  string,
  { tags: string[]; licentie: string }
> = {
  demo: {
    tags: ["demo", "kort", "code", "beeld"],
    licentie: "CC BY-SA 4.0",
  },
  klassiek: {
    tags: ["klassiek", "compleet", "acht-spelers"],
    licentie: "CC BY-SA 4.0",
  },
  leeg: {
    tags: ["start", "leeg", "maken"],
    licentie: "CC BY-SA 4.0",
  },
};

const VOLGORDE = ["demo", "klassiek", "leeg"] as const;

function* leesBestanden(map: string): Generator<string> {
  for (const naam of readdirSync(map).sort()) {
    const pad = join(map, naam);
    if (statSync(pad).isDirectory()) {
      yield* leesBestanden(pad);
    } else {
      yield pad;
    }
  }
}

function leesPakket(id: string): {
  tekst: string;
  code?: string;
  bestanden: Record<string, Uint8Array>;
} {
  const map = join(pakkettenMap, PAKKET_MAPPEN[id] ?? id);
  const tekstPad = join(map, "pakket.widm");
  if (!existsSync(tekstPad)) {
    throw new Error(`Pakket "${id}" mist pakket.widm.`);
  }
  const tekst = readFileSync(tekstPad, "utf8");
  let code: string | undefined;
  const bestanden: Record<string, Uint8Array> = {};

  for (const pad of leesBestanden(map)) {
    const naam = relative(map, pad).replace(/\\/g, "/");
    if (
      naam.endsWith(".widm-pakket") ||
      naam === "pakket.widm" ||
      naam.split("/").some((deel) => deel.startsWith("."))
    ) {
      continue;
    }
    const data = readFileSync(pad);
    bestanden[naam] = new Uint8Array(data);
    if (naam === "code/main.js") code = data.toString("utf8");
  }

  return { tekst, ...(code !== undefined ? { code } : {}), bestanden };
}

function base64(data: Uint8Array): string {
  return Buffer.from(data).toString("base64");
}

function maakBron(): string {
  const items = VOLGORDE.map((id) => {
    const pakket = leesPakket(id);
    const resultaat = parseWidm(pakket.tekst);
    if (resultaat.diagnoses.some((diagnose) => diagnose.ernst === "fout")) {
      throw new Error(
        `Pakket "${id}" heeft fouten. Draai eerst bun run lint:pakketten.`,
      );
    }
    const meta = METADATA[id] ?? { tags: [], licentie: "CC BY-SA 4.0" };
    const bestanden = Object.fromEntries(
      Object.entries(pakket.bestanden).map(([naam, data]) => [
        naam,
        base64(data),
      ]),
    );
    return {
      id,
      naam: resultaat.pakket.naam,
      versie: resultaat.pakket.versie,
      ...(resultaat.pakket.bijgewerkt
        ? { bijgewerkt: resultaat.pakket.bijgewerkt }
        : {}),
      beschrijving: resultaat.pakket.beschrijving ?? "",
      ...(resultaat.pakket.duur !== undefined
        ? { duur: resultaat.pakket.duur }
        : {}),
      licentie: meta.licentie,
      tags: meta.tags,
      tekst: pakket.tekst,
      ...(pakket.code !== undefined ? { code: pakket.code } : {}),
      bestanden,
    };
  });

  return `// Dit bestand is gegenereerd door scripts/genereer-pakketten.ts.
// Bewerk de pakketten in pakketten/ en draai:
//   bun run pakketten:genereer
// Niet met de hand aanpassen.

export interface GebundeldPakket {
  id: string;
  naam: string;
  versie: number;
  bijgewerkt?: string;
  beschrijving: string;
  /** Duur in milliseconden. */
  duur?: number;
  licentie: string;
  tags: string[];
  tekst: string;
  code?: string;
  /** Alle extra bestanden, op pad, als base64. */
  bestanden: Record<string, string>;
}

export const GEBUNDELDE_PAKKETTEN: readonly GebundeldPakket[] = ${JSON.stringify(items, null, 2)};
`;
}

const bron = maakBron();

const demo = leesPakket("demo");
const zip = schrijfWidmpakket({
  tekst: demo.tekst,
  ...(demo.code !== undefined ? { code: demo.code } : {}),
  bestanden: demo.bestanden,
  datum: new Date(Date.UTC(2026, 0, 1)),
});

if (controleer) {
  const huidig = existsSync(doel) ? readFileSync(doel, "utf8") : "";
  const zipHuidig = existsSync(demoZip) ? readFileSync(demoZip) : undefined;
  const problemen: string[] = [];
  if (huidig !== bron) problemen.push("pakketten.generated.ts is verouderd");
  if (!zipHuidig || Buffer.compare(zipHuidig, Buffer.from(zip)) !== 0) {
    problemen.push("demo.widm-pakket is verouderd");
  }
  if (problemen.length > 0) {
    for (const probleem of problemen) console.error(`FOUT ${probleem}`);
    console.error("Draai: bun run pakketten:genereer");
    process.exit(1);
  }
  console.log("ok   pakketten.generated.ts en demo.widm-pakket zijn actueel.");
} else {
  writeFileSync(doel, bron);
  writeFileSync(demoZip, zip);
  console.log(
    `Gegenereerd: ${VOLGORDE.length} pakketten en pakketten/de-verdwenen-burgemeester/demo.widm-pakket.`,
  );
}
