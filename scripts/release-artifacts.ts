/**
 * Maakt de bestanden voor een GitHub Release in `release/`:
 *   pq-widm.html        de losse app, één bestand
 *   pq-widm.zip         de site voor eigen hosting, met LEESMIJ.txt
 *   pq-widm-tools.zip   de losse offline tools
 *   SHA256SUMS.txt      de checksums
 *
 * Draai eerst `bun run build:site` en `bun run build:tools`.
 */
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { maakZip } from "./zip";

const wortel = resolve(import.meta.dir, "..");
const dist = join(wortel, "dist");
const uit = join(wortel, "release");
const enkel = join(dist, "pq-widm.html");

if (!existsSync(join(dist, "index.html")) || !existsSync(enkel)) {
  console.error("dist/ is niet compleet.");
  console.error("Draai eerst: bun run build:site en bun run build:tools");
  process.exit(1);
}

const LEESMIJ = `PQ WIDM

Dit is de website van PQ WIDM, een hulpmiddel voor een avond in de trant van
Wie is de Mol?.

Open index.html in je browser. Wil je liever één bestand? Dubbelklik dan op
pq-widm.html. Dat bestand bevat de hele app en werkt ook zonder internet.

Meer uitleg staat op https://widm.pandaqi.com/.
De broncode staat op https://github.com/pandaqi/pq-widm.
`;

function leesMap(map: string): Record<string, Uint8Array> {
  const bestanden: Record<string, Uint8Array> = {};
  for (const naam of readdirSync(map).sort()) {
    const pad = join(map, naam);
    if (statSync(pad).isDirectory()) {
      for (const [binnen, data] of Object.entries(leesMap(pad))) {
        bestanden[`${naam}/${binnen}`] = data;
      }
    } else {
      bestanden[naam] = new Uint8Array(readFileSync(pad));
    }
  }
  return bestanden;
}

rmSync(uit, { recursive: true, force: true });
mkdirSync(uit, { recursive: true });
copyFileSync(enkel, join(uit, "pq-widm.html"));

const site = leesMap(dist);
delete site["pq-widm.html"];
// De losse tools hebben een eigen zip. Zo blijft de site-zip klein.
for (const sleutel of Object.keys(site)) {
  if (sleutel.startsWith("offline/")) delete site[sleutel];
}
site["LEESMIJ.txt"] = new TextEncoder().encode(LEESMIJ);
writeFileSync(join(uit, "pq-widm.zip"), maakZip(site));

const offline = join(dist, "offline");
const tools = existsSync(offline) ? leesMap(offline) : {};
if (Object.keys(tools).length > 0) {
  writeFileSync(join(uit, "pq-widm-tools.zip"), maakZip(tools));
}

const namen = [
  "pq-widm.html",
  "pq-widm.zip",
  "pq-widm-tools.zip",
].filter((naam) => existsSync(join(uit, naam)));
const regels = namen.map((naam) => {
  const hash = createHash("sha256")
    .update(readFileSync(join(uit, naam)))
    .digest("hex");
  return `${hash}  ${naam}`;
});
writeFileSync(join(uit, "SHA256SUMS.txt"), `${regels.join("\n")}\n`);

console.log(`Releasebestanden staan in release/: ${namen.join(", ")}.`);
