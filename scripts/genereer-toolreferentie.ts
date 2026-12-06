import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { schrijfReferentieMarkdown } from "../src/core/widm/vorm";

const wortel = resolve(import.meta.dir, "..");
const doel = join(wortel, "docs", "tools", "referentie.md");

mkdirSync(dirname(doel), { recursive: true });
writeFileSync(doel, schrijfReferentieMarkdown(), "utf8");
console.log(`Toolreferentie geschreven naar ${doel}.`);
