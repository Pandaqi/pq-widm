/**
 * Meet de verplichte contrastparen van elk ingebouwd thema.
 *
 *   bun run contrast
 *
 * De build gebruikt dezelfde functie (`controleerStandaardThemas`) en stopt
 * bij een fout. Zo kan een thema nooit ongemerkt onleesbaar worden.
 */
import { controleerStandaardThemas } from "../src/core/thema/controle";
import { STANDAARD_THEMAS as MINIMALE_THEMAS } from "../src/core/thema/standaard/minimaal";

const minimaal = process.argv.includes("--minimaal");
const themas = minimaal ? MINIMALE_THEMAS : undefined;
let fouten = 0;

for (const { id, controle } of controleerStandaardThemas(themas)) {
  console.log(`\n${id}`);
  for (const paar of controle.contrast) {
    const streep = paar.voldoet ? "ok" : "TE LAAG";
    console.log(
      `  ${paar.voor} op ${paar.achter}: ${paar.ratio.toFixed(2)}:1 ` +
        `(min ${paar.minimum}) ${streep}`,
    );
  }
  for (const waarschuwing of controle.waarschuwingen) {
    console.log(`  let op: ${waarschuwing}`);
  }
  for (const fout of controle.fouten) {
    fouten += 1;
    console.error(`  fout: ${fout}`);
  }
}

if (fouten > 0) {
  console.error(`\n${fouten} contrast- of themafout(en).`);
  process.exit(1);
}
console.log("\nAlle verplichte paren halen hun drempel.");
