import { readFileSync, writeFileSync } from "node:fs";
import { strToU8, zipSync } from "fflate";

const wortel = new URL("../", import.meta.url);
const tekst = readFileSync(new URL("pakketten/demo/pakket.widm", wortel));
const code = readFileSync(new URL("pakketten/demo/code/main.js", wortel));

const zip = zipSync(
  {
    "pakket.widm": strToU8(tekst.toString("utf8")),
    "code/main.js": strToU8(code.toString("utf8")),
  },
  { level: 9 },
);

writeFileSync(new URL("pakketten/demo/demo.widmpakket", wortel), zip);
console.log("pakketten/demo/demo.widmpakket geschreven");
