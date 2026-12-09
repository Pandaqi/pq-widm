/**
 * Bouwt de site met alleen Nederlands en zonder de mol. Daarna controleert dit
 * script de gebouwde bestanden: geen Engelse demo's, geen Engelse pagina's en
 * geen metadata van de mol.
 *
 *   bun run build:controleer
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const wortel = resolve(import.meta.dir, "..");
const dist = join(wortel, "dist");

const build = Bun.spawnSync(
  ["bun", "run", "scripts/build.ts", "site", "--talen=nl", "--zonder=mol"],
  { cwd: wortel, stdout: "inherit", stderr: "inherit" },
);
if (build.exitCode !== 0) {
  console.error("De build is niet gelukt.");
  process.exit(1);
}

function bestanden(map: string): string[] {
  const uit: string[] = [];
  for (const naam of readdirSync(map)) {
    const pad = join(map, naam);
    if (statSync(pad).isDirectory()) uit.push(...bestanden(pad));
    else uit.push(pad);
  }
  return uit;
}

const teksten = bestanden(dist).filter((pad) =>
  /\.(js|html|css|json|xml|txt|webmanifest)$/.test(pad),
);
const inhoud = new Map(
  teksten.map((pad) => [relative(wortel, pad), readFileSync(pad, "utf8")]),
);

const fouten: string[] = [];
function eisWeg(tekst: string, uitleg: string): void {
  for (const [pad, bron] of inhoud) {
    if (bron.includes(tekst)) fouten.push(`${uitleg} staat in ${pad}`);
  }
}

function eisAan(tekst: string, uitleg: string): void {
  if (![...inhoud.values()].some((bron) => bron.includes(tekst))) {
    fouten.push(`${uitleg} ontbreekt`);
  }
}

eisWeg("The Missing Mayor", "De Engelse demo");
eisWeg("The Classic Mole Evening", "De Engelse klassieke demo");
eisWeg("Starter Package", "Het Engelse startpakket");
eisWeg("No tool found.", "De Engelse UI-tekst");
eisWeg("tool.mol.naam", "De naam van de mol");
eisWeg("tool.mol.blurb", "De uitleg van de mol");
eisWeg("Rolcheck, molpost, hints en geheime opdrachten.", "De moltekst");

for (const taal of ["nl", "en"]) {
  const map = join(dist, "pakket", `demo-${taal}`);
  if (taal === "en" && statSync(map, { throwIfNoEntry: false })) {
    fouten.push("De Engelse demopagina bestaat nog");
  }
}

for (const pagina of ["demo", "klassiek", "leeg"]) {
  const pad = join(dist, "pakket", pagina, "index.html");
  if (!statSync(pad, { throwIfNoEntry: false })) {
    fouten.push(`De Nederlandse pagina ${pagina} ontbreekt`);
  }
}

eisAan("De Verdwenen Burgemeester", "De Nederlandse demo");
eisAan("Hallo-hulpmiddel", "De nieuwe zichtbare naam");
eisAan("tool.timer.naam", "De metadata van de timer");

if (fouten.length > 0) {
  for (const fout of fouten) console.error(`FOUT ${fout}`);
  process.exit(1);
}

console.log("ok   de build met alleen Nederlands bevat geen Engelse demo's of molmetadata.");
