/**
 * De buildgate voor de prestatiebudgetten uit M17.
 *
 * Meet de shell, elke toolchunk en het losse bestand. De gate gebruikt het
 * plafond uit `grootte.ts`. Een meting boven het streefdoel maar onder het
 * plafond is een waarschuwing, geen fout. Zo blijft de gate bruikbaar zonder
 * de groei te verbergen.
 *
 *   bun run build:site && bun run size
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  BUDGETTEN,
  PLAFONDS,
  beoordeelGrootte,
  formatteerGrootte,
  isToolChunk,
  ontbrekendeArtefacten,
} from "../src/core/kwaliteit/grootte";

const wortel = resolve(import.meta.dir, "..");
const dist = join(wortel, "dist");

function gzip(pad: string): number {
  return Bun.gzipSync(new Uint8Array(readFileSync(pad))).byteLength;
}

function leesGrootte(pad: string): number {
  return statSync(pad).size;
}

const shellPad = join(dist, "app.js");
const cssPad = join(dist, "app.css");
const chunksMap = join(dist, "chunks");
const singlePad = join(dist, "pq-widm.html");

const toolChunks = existsSync(chunksMap)
  ? readdirSync(chunksMap)
      .filter((naam) => naam.endsWith(".js"))
      .map((naam) => ({
        naam: naam.replace(/\.js$/, ""),
        gzipBytes: gzip(join(chunksMap, naam)),
      }))
      .filter((chunk) => isToolChunk(chunk.naam))
  : [];

const ontbrekend = ontbrekendeArtefacten({
  shell: existsSync(shellPad) && existsSync(cssPad),
  chunks: existsSync(chunksMap),
  toolChunks: toolChunks.length,
  single: existsSync(singlePad),
});
if (ontbrekend.length > 0) {
  console.error("De groottegate kan niet meten:");
  for (const fout of ontbrekend) console.error(`  ${fout}`);
  process.exit(1);
}

const shellGzipBytes =
  gzip(shellPad) + gzip(cssPad);
const singleBytes = leesGrootte(singlePad);

console.log(`Shell: ${formatteerGrootte(shellGzipBytes)} gzip`);
for (const chunk of toolChunks) {
  console.log(`Toolchunk ${chunk.naam}: ${formatteerGrootte(chunk.gzipBytes)} gzip`);
}
console.log(`Los bestand: ${formatteerGrootte(singleBytes)}`);
console.log(
  `Streefdoel: shell ${formatteerGrootte(BUDGETTEN.shellGzip)} gzip, ` +
    `toolchunk ${formatteerGrootte(BUDGETTEN.toolChunkGzip)} gzip, ` +
    `los bestand ${formatteerGrootte(BUDGETTEN.single)}.`,
);
console.log(
  `Plafond: shell ${formatteerGrootte(PLAFONDS.shellGzip)} gzip, ` +
    `toolchunk ${formatteerGrootte(PLAFONDS.toolChunkGzip)} gzip, ` +
    `los bestand ${formatteerGrootte(PLAFONDS.single)}.`,
);

const meting = { shellGzipBytes, toolChunks, singleBytes };
for (const waarschuwing of beoordeelGrootte(meting, BUDGETTEN)) {
  console.warn(`Waarschuwing, streefdoel niet gehaald: ${waarschuwing}`);
}

const fouten = beoordeelGrootte(meting, PLAFONDS);
if (fouten.length > 0) {
  console.error("De build past niet binnen de prestatieplafonds:");
  for (const fout of fouten) console.error(`  ${fout}`);
  process.exit(1);
}

console.log("De build past binnen de prestatieplafonds.");
