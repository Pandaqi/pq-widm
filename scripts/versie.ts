/**
 * Bumpt de app-versie en werkt alles bij wat dat nummer noemt.
 *
 *   bun run versie:bump patch
 *   bun run versie:bump minor
 *   bun run versie:bump major
 *
 * Het script past package.json en CHANGELOG.md aan. De release-workflow draait
 * het daarna in één knop.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const wortel = resolve(import.meta.dir, "..");
const SOORTEN = ["patch", "minor", "major"] as const;
const soort = process.argv[2];

if (!soort || !(SOORTEN as readonly string[]).includes(soort)) {
  console.error("Gebruik: bun run versie:bump <patch|minor|major>");
  process.exit(1);
}

const pakketPad = join(wortel, "package.json");
const pakket = JSON.parse(readFileSync(pakketPad, "utf8")) as {
  version: string;
};
const oud = pakket.version;
const delen = oud.split(".").map((deel) => Number(deel));
if (
  delen.length !== 3 ||
  delen.some((deel) => !Number.isInteger(deel) || deel < 0)
) {
  console.error(`De versie "${oud}" is geen geldige MAJOR.MINOR.PATCH.`);
  process.exit(1);
}

let [major, minor, patch] = delen as [number, number, number];
if (soort === "major") {
  major += 1;
  minor = 0;
  patch = 0;
} else if (soort === "minor") {
  minor += 1;
  patch = 0;
} else {
  patch += 1;
}
const nieuw = `${major}.${minor}.${patch}`;

pakket.version = nieuw;
writeFileSync(pakketPad, `${JSON.stringify(pakket, null, 2)}\n`);

const datum = new Date().toISOString().slice(0, 10);

const changelogPad = join(wortel, "CHANGELOG.md");
const leegChangelog =
  "# Changelog\n\nElke release van PQ WIDM staat hier.\n\n";
const changelog = existsSync(changelogPad)
  ? readFileSync(changelogPad, "utf8")
  : leegChangelog;
if (!changelog.includes(`## v${nieuw}`)) {
  const anker = "Elke release van PQ WIDM staat hier.\n\n";
  const basis = changelog.includes(anker) ? anker : "# Changelog\n\n";
  writeFileSync(
    changelogPad,
    changelog.replace(
      basis,
      `${basis}## v${nieuw} - ${datum}\n\n- Release v${nieuw}.\n\n`,
    ),
  );
}

console.log(`Nieuwe versie: ${nieuw}`);
