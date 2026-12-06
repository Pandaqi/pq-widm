import { readFileSync, writeFileSync } from "node:fs";
import { maakZip } from "./zip";

const wortel = new URL("../", import.meta.url);
const tekst = readFileSync(
  new URL("pakketten/demo/pakket.widm", wortel),
  "utf8",
);
const code = readFileSync(
  new URL("pakketten/demo/code/main.js", wortel),
  "utf8",
);

const zip = maakZip({
  "pakket.widm": tekst,
  "code/main.js": code,
});

writeFileSync(new URL("pakketten/demo/demo.widm-pakket", wortel), zip);
console.log("pakketten/demo/demo.widm-pakket geschreven");
