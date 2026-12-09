/**
 * Controleert of elk thema-bestand in LICENTIES.md staat.
 *
 * Elk bestand in `themas/<id>/fonts/` en `themas/<id>/beelden/` moet met zijn
 * pad of zijn bestandsnaam in LICENTIES.md genoemd worden. Zo verdwijnt er geen
 * font of beeld in de build zonder herkomst en licentie.
 *
 *   bun run scripts/controleer-licenties.ts
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative, resolve, sep } from "node:path";

const wortel = resolve(import.meta.dir, "..");
const licentiePad = join(wortel, "LICENTIES.md");
const themasMap = join(wortel, "themas");

const THEMA_MAPPEN = ["fonts", "beelden"] as const;

function naarSlashes(pad: string): string {
  return pad.split(sep).join("/");
}

function bestandenIn(map: string): string[] {
  const uit: string[] = [];
  for (const naam of readdirSync(map, { withFileTypes: true })) {
    const pad = join(map, naam.name);
    if (naam.isDirectory()) {
      uit.push(...bestandenIn(pad));
      continue;
    }
    if (naam.isFile() && statSync(pad).isFile()) uit.push(pad);
  }
  return uit;
}

function main(): number {
  if (!existsSync(licentiePad)) {
    console.error("LICENTIES.md ontbreekt.");
    return 1;
  }
  if (!existsSync(themasMap)) {
    console.log("Geen themas-map gevonden. Niets te controleren.");
    return 0;
  }

  const tekst = readFileSync(licentiePad, "utf8");
  const ontbrekend: string[] = [];
  let gecontroleerd = 0;

  for (const naam of readdirSync(themasMap, { withFileTypes: true })) {
    if (!naam.isDirectory()) continue;
    for (const soort of THEMA_MAPPEN) {
      const map = join(themasMap, naam.name, soort);
      if (!existsSync(map)) continue;
      for (const bestand of bestandenIn(map)) {
        gecontroleerd += 1;
        const relatief = naarSlashes(relative(wortel, bestand));
        const bestandsnaam = basename(bestand);
        if (!tekst.includes(relatief) && !tekst.includes(bestandsnaam)) {
          ontbrekend.push(relatief);
        }
      }
    }
  }

  if (ontbrekend.length > 0) {
    console.error("Deze bestanden staan niet in LICENTIES.md:");
    for (const pad of ontbrekend) console.error(`  ${pad}`);
    console.error(
      "Vul de herkomst en de licentie aan voordat dit bestand in een publieke build komt.",
    );
    return 1;
  }

  console.log(
    `Licenties in orde: ${gecontroleerd} themabestanden staan in LICENTIES.md.`,
  );
  return 0;
}

process.exit(main());
