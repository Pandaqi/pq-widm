import { readFileSync } from "node:fs";
import index from "../index.html";

const VERSIE = (
  JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as {
    version: string;
  }
).version;

// De dev-server kent geen build-define. De vlag staat in index.html en krijgt
// hier de echte versie, met de vaste terugval als dit geen tekst is.
const bron = index as unknown;
const pagina = (
  typeof bron === "string" ? bron.replace("__DEV_VERSIE__", VERSIE) : index
) as typeof index;

function argument(naam: string): string | undefined {
  const los = process.argv.indexOf(`--${naam}`);
  if (los >= 0) return process.argv[los + 1];
  return process.argv
    .find((waarde) => waarde.startsWith(`--${naam}=`))
    ?.slice(naam.length + 3);
}

const poort = Number(argument("port") ?? process.env.PORT ?? 5173);
if (!Number.isInteger(poort) || poort < 1 || poort > 65535) {
  console.error("Geef een poort tussen 1 en 65535.");
  process.exit(1);
}

const server = Bun.serve({
  port: poort,
  hostname: "127.0.0.1",
  routes: { "/*": pagina },
  development: { hmr: true, console: true },
});

console.log(`PQ WIDM draait op ${server.url}`);
