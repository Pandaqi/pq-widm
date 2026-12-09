/**
 * Bumpt de app-versie en werkt alles bij wat dat nummer noemt.
 *
 *   bun run versie:bump patch
 *   bun run versie:bump minor
 *   bun run versie:bump major
 *
 * Het script past package.json, CHANGELOG.md, docs/changelog.md en
 * docs/index.md aan. De release-workflow draait het daarna in één knop.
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
  "# Changelog\n\nElke release van PQ WIDM staat hier. De uitleg per versie voor gebruikers staat in `docs/changelog.md`.\n\n";
const changelog = existsSync(changelogPad)
  ? readFileSync(changelogPad, "utf8")
  : leegChangelog;
if (!changelog.includes(`## v${nieuw}`)) {
  const anker = "in `docs/changelog.md`.\n\n";
  const basis = changelog.includes(anker) ? anker : "# Changelog\n\n";
  writeFileSync(
    changelogPad,
    changelog.replace(
      basis,
      `${basis}## v${nieuw} - ${datum}\n\n- Release v${nieuw}.\n\n`,
    ),
  );
}

const docsChangelogPad = join(wortel, "docs", "changelog.md");
if (existsSync(docsChangelogPad)) {
  let docs = readFileSync(docsChangelogPad, "utf8");
  docs = docs
    .split(`**App-versie ${oud} · Formaatversie 1**`)
    .join(`**App-versie ${nieuw} · Formaatversie 1**`);
  if (!docs.includes(`## ${nieuw}`)) {
    const sectie =
      `## ${nieuw}\n\n### Onderhoud\n\nDeze versie lost kleine problemen op en maakt de app iets beter. ` +
      "De grote onderdelen zijn hetzelfde gebleven.\n\n";
    docs = docs.replace(`## ${oud}`, `${sectie}## ${oud}`);
  }
  writeFileSync(docsChangelogPad, docs);
}

const docsIndexPad = join(wortel, "docs", "index.md");
if (existsSync(docsIndexPad)) {
  const index = readFileSync(docsIndexPad, "utf8");
  writeFileSync(
    docsIndexPad,
    index.split(`app-versie ${oud}`).join(`app-versie ${nieuw}`),
  );
}

console.log(`Nieuwe versie: ${nieuw}`);
