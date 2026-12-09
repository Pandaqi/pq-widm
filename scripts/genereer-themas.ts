/**
 * Leest `examples/themas/` en schrijft `src/core/thema/standaard/`.
 *
 * De themamappen zijn de bron: daar pas je een kleur of een font aan. Dit
 * script zet elk thema om naar een eigen TypeScript-bestand met de tekst en de
 * bestanden als base64, zodat de app en de single-file build geen losse
 * bestanden hoeven te laden. Daarboven schrijft het twee sets:
 *
 *   alles.ts      alle ingebouwde thema's
 *   minimaal.ts   alleen het thema van de minimale build
 *
 * De build kiest de set; de app importeert altijd `standaard.ts`.
 *
 *   bun run thema:genereer
 *   bun run thema:genereer --controleer   # faalt als de uitvoer verouderd is
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { parseThema } from "../src/core/formaten/thema";

const wortel = resolve(import.meta.dir, "..");
const bronMap = join(wortel, "examples", "themas");
const doelMap = join(wortel, "src", "core", "thema", "standaard");
const typePad = join(doelMap, "types.ts");
const controleer = process.argv.includes("--controleer");

/**
 * De vaste volgorde in de app; nieuwe thema's komen erachter. Het eerste thema
 * van een set is meteen het standaardthema van die build.
 */
const VOLGORDE = ["basis", "widm", "trol-ontwaakt"] as const;

/** De thema's die de minimale build meedraagt. */
const MINIMAAL = ["widm"] as const;

interface ThemaData {
  id: string;
  naam: string;
  tekst: string;
  css?: string;
  licentie?: string;
  bestanden: Record<string, string>;
}

function leesMap(map: string): string[] {
  const uit: string[] = [];
  for (const naam of readdirSync(map).sort()) {
    const volledig = join(map, naam);
    if (statSync(volledig).isDirectory()) {
      uit.push(...leesMap(volledig).map((kind) => `${naam}/${kind}`));
    } else {
      uit.push(naam);
    }
  }
  return uit;
}

function tekst(pad: string): string | undefined {
  try {
    return readFileSync(pad, "utf8").replace(/\r\n/g, "\n");
  } catch {
    return undefined;
  }
}

function sorteersleutel(id: string): number {
  const plek = (VOLGORDE as readonly string[]).indexOf(id);
  return plek === -1 ? VOLGORDE.length : plek;
}

function constNaam(id: string): string {
  return id.replace(/[^a-zA-Z0-9]+/g, "_").toUpperCase();
}

function kop(regel: string): string {
  return `/*\n * ${regel}\n *\n * Gegenereerd door scripts/genereer-themas.ts. Bewerk de map in examples/themas/ en\n * draai \`bun run thema:genereer\`; niet met de hand aanpassen.\n */`;
}

const themas: ThemaData[] = [];
const ids = readdirSync(bronMap)
  .filter((naam) => statSync(join(bronMap, naam)).isDirectory())
  .sort((a, b) => sorteersleutel(a) - sorteersleutel(b) || a.localeCompare(b));

for (const id of ids) {
  const map = join(bronMap, id);
  const themaTekst = tekst(join(map, "thema.txt"));
  if (themaTekst === undefined) {
    throw new Error(`examples/themas/${id}/thema.txt ontbreekt.`);
  }

  const paden = leesMap(map).filter(
    (pad) => !["thema.txt", "thema.css", "LICENTIE.txt"].includes(pad),
  );
  const { thema, diagnoses } = parseThema(themaTekst, { bestanden: paden });

  const fouten = diagnoses.filter((diagnose) => diagnose.ernst === "fout");
  if (fouten.length > 0) {
    throw new Error(
      `examples/themas/${id}/thema.txt heeft fouten:\n` +
        fouten.map((fout) => `  regel ${fout.regel}: ${fout.bericht}`).join("\n"),
    );
  }
  for (const waarschuwing of diagnoses) {
    console.warn(`  let op (${id}, regel ${waarschuwing.regel}): ${waarschuwing.bericht}`);
  }

  const bestanden: Record<string, string> = {};
  let bytes = 0;
  for (const pad of paden) {
    const inhoud = new Uint8Array(readFileSync(join(map, pad)));
    bestanden[pad] = Buffer.from(inhoud).toString("base64");
    bytes += inhoud.byteLength;
  }

  themas.push({
    id,
    naam: thema.naam,
    tekst: themaTekst,
    ...(tekst(join(map, "thema.css")) !== undefined
      ? { css: tekst(join(map, "thema.css")) as string }
      : {}),
    ...(tekst(join(map, "LICENTIE.txt")) !== undefined
      ? { licentie: tekst(join(map, "LICENTIE.txt")) as string }
      : {}),
    bestanden,
  });

  console.log(`  ${id}: ${Object.keys(bestanden).length} bestanden, ${(bytes / 1024).toFixed(0)} kB`);
}

for (const id of MINIMAAL) {
  if (!themas.some((thema) => thema.id === id)) {
    throw new Error(`Het minimale profiel verwijst naar examples/themas/${id}, maar die map bestaat niet.`);
  }
}

function themaBestand(thema: ThemaData): string {
  const regels = [
    kop(`Thema \`${thema.id}\` (${thema.naam}).`),
    'import type { StandaardThemaData } from "./types";',
    "",
    `export const ${constNaam(thema.id)}: StandaardThemaData = {`,
    `  id: ${JSON.stringify(thema.id)},`,
    `  naam: ${JSON.stringify(thema.naam)},`,
    `  tekst: ${JSON.stringify(thema.tekst)},`,
  ];
  if (thema.css !== undefined) regels.push(`  css: ${JSON.stringify(thema.css)},`);
  if (thema.licentie !== undefined) {
    regels.push(`  licentie: ${JSON.stringify(thema.licentie)},`);
  }
  regels.push("  bestanden: {");
  for (const [pad, data] of Object.entries(thema.bestanden)) {
    regels.push(`    ${JSON.stringify(pad)}: ${JSON.stringify(data)},`);
  }
  regels.push("  },", "};", "");
  return regels.join("\n");
}

function setBestand(leden: readonly ThemaData[], uitleg: string): string {
  const imports = leden
    .map((thema) => `import { ${constNaam(thema.id)} } from "./${thema.id}";`)
    .join("\n");
  const lijst = leden.map((thema) => `  ${constNaam(thema.id)},`).join("\n");
  return [
    kop(uitleg),
    imports,
    'import type { StandaardThemaData } from "./types";',
    "",
    "/** De eerste is het standaardthema van deze set. */",
    "export const STANDAARD_THEMAS: readonly StandaardThemaData[] = [",
    lijst,
    "];",
    "",
  ].join("\n");
}

const uitvoer = new Map<string, string>();

for (const thema of themas) {
  uitvoer.set(join(doelMap, `${thema.id}.ts`), themaBestand(thema));
}

const alles = themas;
const minimaal = MINIMAAL.map((id) => themas.find((thema) => thema.id === id)!);

uitvoer.set(
  join(doelMap, "alles.ts"),
  setBestand(
    alles,
    "De volledige set: alle ingebouwde thema's, in de vaste volgorde.",
  ),
);
uitvoer.set(
  join(doelMap, "minimaal.ts"),
  setBestand(
    minimaal,
    "De minimale set: alleen het thema van de minimalistische build.",
  ),
);
uitvoer.set(
  join(wortel, "src", "core", "thema", "standaard.ts"),
  [
    kop("De standaardset van deze bundel."),
    'export type { StandaardThemaData } from "./standaard/types";',
    'export { STANDAARD_THEMAS } from "./standaard/alles";',
    "",
  ].join("\n"),
);

if (!existsSync(typePad)) {
  throw new Error("src/core/thema/standaard/types.ts ontbreekt; dat bestand is handmatig.");
}
mkdirSync(doelMap, { recursive: true });

const verouderd: string[] = [];
let totaal = 0;

for (const [pad, inhoud] of uitvoer) {
  totaal += inhoud.length;
  const bestaand = tekst(pad);
  if (bestaand === inhoud) continue;
  verouderd.push(pad.replace(`${wortel}/`, "").replace(/\\/g, "/"));
  if (!controleer) writeFileSync(pad, inhoud);
}

// Ruim bestanden op van thema's die niet meer bestaan.
const verwacht = new Set([...uitvoer.keys()].map((pad) => pad.replace(/\\/g, "/")));
for (const naam of readdirSync(doelMap)) {
  if (naam === "types.ts" || !naam.endsWith(".ts")) continue;
  const pad = join(doelMap, naam).replace(/\\/g, "/");
  if (verwacht.has(pad)) continue;
  if (!controleer) rmSync(pad);
  console.warn(`  let op: ${naam} hoort bij geen thema meer.`);
}

if (controleer) {
  if (verouderd.length > 0) {
    console.error(
      "De themabestanden zijn verouderd. Draai `bun run thema:genereer`:\n" +
        verouderd.map((pad) => `  ${pad}`).join("\n"),
    );
    process.exit(1);
  }
  console.log(`De themabestanden zijn up-to-date (${themas.length} thema's).`);
} else {
  console.log(
    `src/core/thema/standaard/ geschreven: ${themas.length} thema's, ` +
      `${(totaal / 1024).toFixed(0)} kB bron.`,
  );
  console.log(`  volledig: ${alles.map((thema) => thema.naam).join(", ")}`);
  console.log(`  minimaal: ${minimaal.map((thema) => thema.naam).join(", ")}`);
}
