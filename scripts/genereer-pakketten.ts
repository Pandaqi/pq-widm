/**
 * Leest de pakketten uit `examples/pakketten/` en schrijft:
 *   - src/core/pakketten/pakketten.generated.ts (de galerij, offline in de app)
 *   - examples/pakketten/de-verdwenen-burgemeester/demo.widm-pakket (de demo
 *     met code, thema en beeld)
 *   - examples/pakketten/de-verdwenen-burgemeester/demo.en.widm-pakket (de
 *     Engelse demo)
 *
 *   bun run scripts/genereer-pakketten.ts
 *   bun run scripts/genereer-pakketten.ts --controleer
 *
 * Elk pakket heeft een Nederlandse `pakket.widm` en een Engelse
 * `pakket.en.widm`. De mapnaam is de groep, zodat de app één kaart toont en de
 * taal van de app kiest.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { parseWidm } from "../src/core/widm";
import { schrijfWidmpakket } from "../src/core/widmpakket-schrijven";

const wortel = resolve(import.meta.dir, "..");
const pakkettenMap = join(wortel, "examples", "pakketten");
const doel = join(wortel, "src", "core", "pakketten", "pakketten.generated.ts");
const PAKKET_MAPPEN: Record<string, string> = {
  demo: "de-verdwenen-burgemeester",
  klassiek: "klassiek",
  leeg: "leeg",
};
const controleer = process.argv.includes("--controleer");

type Taal = "nl" | "en";
const TALEN: readonly Taal[] = ["nl", "en"];
const BESTANDSNAAM: Record<Taal, string> = {
  nl: "pakket.widm",
  en: "pakket.en.widm",
};

const METADATA: Record<
  string,
  Record<Taal, { tags: string[]; licentie: string }>
> = {
  demo: {
    nl: { tags: ["demo", "kort", "code", "beeld"], licentie: "CC BY-SA 4.0" },
    en: { tags: ["demo", "short", "code", "image"], licentie: "CC BY-SA 4.0" },
  },
  klassiek: {
    nl: {
      tags: ["klassiek", "compleet", "acht-spelers"],
      licentie: "CC BY-SA 4.0",
    },
    en: {
      tags: ["classic", "complete", "eight-players"],
      licentie: "CC BY-SA 4.0",
    },
  },
  leeg: {
    nl: { tags: ["start", "leeg", "maken"], licentie: "CC BY-SA 4.0" },
    en: { tags: ["start", "empty", "create"], licentie: "CC BY-SA 4.0" },
  },
};

const VOLGORDE = ["demo", "klassiek", "leeg"] as const;

/**
 * Dezelfde tekst moet op Windows en Linux dezelfde bytes geven. Zonder deze
 * stap verandert elke demo-zip alleen door regeleinden.
 */
function normaliseerTekst(tekst: string): string {
  return tekst.replace(/\r\n/g, "\n");
}

const TEKST_EXTENSIES = /\.(txt|md|svg|json|js|css|vtt|csv|html|xml|widm)$/i;

function leesBestand(pad: string): Uint8Array {
  const data = readFileSync(pad);
  if (!TEKST_EXTENSIES.test(pad)) return new Uint8Array(data);
  return new TextEncoder().encode(normaliseerTekst(data.toString("utf8")));
}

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

function leesPakket(id: string, taal: Taal): {
  tekst: string;
  code?: string;
  bestanden: Record<string, Uint8Array>;
} {
  const map = join(pakkettenMap, PAKKET_MAPPEN[id] ?? id);
  const tekstPad = join(map, BESTANDSNAAM[taal]);
  if (!existsSync(tekstPad)) {
    throw new Error(
      `Pakket "${id}" mist ${BESTANDSNAAM[taal]}. Elk pakket heeft een Nederlandse en een Engelse versie.`,
    );
  }
  const tekst = normaliseerTekst(readFileSync(tekstPad, "utf8"));
  let code: string | undefined;
  const bestanden: Record<string, Uint8Array> = {};

  for (const pad of leesBestanden(map)) {
    const naam = relative(map, pad).replace(/\\/g, "/");
    if (
      naam.endsWith(".widm-pakket") ||
      naam === "pakket.widm" ||
      naam === "pakket.en.widm" ||
      naam.startsWith("LEESMIJ") ||
      /^code\/main(\.[a-z]{2})?\.js$/.test(naam) ||
      naam.split("/").some((deel) => deel.startsWith("."))
    ) {
      continue;
    }
    bestanden[naam] = leesBestand(pad);
  }

  const codePad = join(map, "code", `main.${taal}.js`);
  const codeTerugval = join(map, "code", "main.js");
  const gekozenCode = existsSync(codePad)
    ? codePad
    : existsSync(codeTerugval)
      ? codeTerugval
      : undefined;
  if (gekozenCode) code = normaliseerTekst(readFileSync(gekozenCode, "utf8"));

  const leesmijPad = join(map, `LEESMIJ.${taal}.txt`);
  const leesmijTerugval = join(map, "LEESMIJ.txt");
  const gekozenLeesmij = existsSync(leesmijPad)
    ? leesmijPad
    : existsSync(leesmijTerugval)
      ? leesmijTerugval
      : undefined;
  if (gekozenLeesmij) {
    bestanden["LEESMIJ.txt"] = new TextEncoder().encode(
      normaliseerTekst(readFileSync(gekozenLeesmij, "utf8")),
    );
  }

  return { tekst, ...(code !== undefined ? { code } : {}), bestanden };
}

function base64(data: Uint8Array): string {
  return Buffer.from(data).toString("base64");
}

function maakBron(): string {
  const items = VOLGORDE.flatMap((id) =>
    TALEN.map((taal) => {
      const pakket = leesPakket(id, taal);
      const resultaat = parseWidm(pakket.tekst);
      if (resultaat.diagnoses.some((diagnose) => diagnose.ernst === "fout")) {
        throw new Error(
          `Pakket "${id}" (${taal}) heeft fouten. Draai eerst bun run lint:pakketten.`,
        );
      }
      const meta = METADATA[id]?.[taal] ?? {
        tags: [],
        licentie: "CC BY-SA 4.0",
      };
      const bestanden = Object.fromEntries(
        Object.entries(pakket.bestanden).map(([naam, data]) => [
          naam,
          base64(data),
        ]),
      );
      return {
        id: taal === "nl" ? id : `${id}-en`,
        groep: id,
        taal,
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
    }),
  );

  const nl = items.filter((item) => item.taal === "nl");
  const en = items.filter((item) => item.taal === "en");

  return `// Dit bestand is gegenereerd door scripts/genereer-pakketten.ts.
// Bewerk de pakketten in examples/pakketten/ en draai:
//   bun run pakketten:genereer
// Niet met de hand aanpassen.

export interface GebundeldPakket {
  id: string;
  /** Varianten met dezelfde groep horen bij elkaar. */
  groep: string;
  taal: "nl" | "en";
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

declare const __PQ_HEEFT_EN__: boolean | undefined;

const PAKKETTEN_NL: readonly GebundeldPakket[] = ${JSON.stringify(nl, null, 2)};

const PAKKETTEN_EN: readonly GebundeldPakket[] = ${JSON.stringify(en, null, 2)};

export const GEBUNDELDE_PAKKETTEN: readonly GebundeldPakket[] =
  typeof __PQ_HEEFT_EN__ === "undefined" || __PQ_HEEFT_EN__
    ? [...PAKKETTEN_NL, ...PAKKETTEN_EN]
    : PAKKETTEN_NL;
`;
}

function maakZip(taal: Taal): Uint8Array {
  const demo = leesPakket("demo", taal);
  return schrijfWidmpakket({
    tekst: demo.tekst,
    ...(demo.code !== undefined ? { code: demo.code } : {}),
    bestanden: demo.bestanden,
    datum: new Date(Date.UTC(2026, 0, 1)),
  });
}

const bron = maakBron();
const demoMap = join(
  pakkettenMap,
  PAKKET_MAPPEN.demo ?? "demo",
);
const zips = TALEN.map((taal) => ({
  pad: join(demoMap, taal === "nl" ? "demo.widm-pakket" : "demo.en.widm-pakket"),
  bytes: maakZip(taal),
}));

if (controleer) {
  const huidig = existsSync(doel) ? readFileSync(doel, "utf8") : "";
  const problemen: string[] = [];
  if (huidig !== bron) problemen.push("pakketten.generated.ts is verouderd");
  for (const zip of zips) {
    const zipHuidig = existsSync(zip.pad) ? readFileSync(zip.pad) : undefined;
    if (!zipHuidig || Buffer.compare(zipHuidig, Buffer.from(zip.bytes)) !== 0) {
      problemen.push(`${relative(wortel, zip.pad)} is verouderd`);
    }
  }
  if (problemen.length > 0) {
    for (const probleem of problemen) console.error(`FOUT ${probleem}`);
    console.error("Draai: bun run pakketten:genereer");
    process.exit(1);
  }
  console.log("ok   pakketten.generated.ts en de demo-zipbestanden zijn actueel.");
} else {
  writeFileSync(doel, bron);
  for (const zip of zips) writeFileSync(zip.pad, zip.bytes);
  console.log(
    `Gegenereerd: ${VOLGORDE.length} pakketten in ${TALEN.length} talen en ${zips.length} demo-zipbestanden.`,
  );
}
