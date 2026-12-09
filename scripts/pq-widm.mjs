#!/usr/bin/env node
/**
 * Opent de losse app uit het npm-pakket. Zonder browser opent niets, dan
 * print dit commando het pad zodat je het bestand zelf kunt openen.
 *
 *   npx @pandaqi/pq-widm
 */
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const hier = dirname(fileURLToPath(import.meta.url));
const bestand = join(hier, "..", "dist", "pq-widm.html");

if (!existsSync(bestand)) {
  console.error("Ik kan dist/pq-widm.html niet vinden in dit pakket.");
  console.error("Draai in de repository eerst: bun run build:single");
  process.exit(1);
}

const opener =
  process.platform === "win32"
    ? { commando: "cmd.exe", argumenten: ["/c", "start", "", bestand] }
    : process.platform === "darwin"
      ? { commando: "open", argumenten: [bestand] }
      : { commando: "xdg-open", argumenten: [bestand] };

try {
  const kind = spawn(opener.commando, opener.argumenten, {
    detached: true,
    stdio: "ignore",
  });
  kind.on("error", () => {
    console.log(`Open dit bestand in je browser: ${bestand}`);
  });
  kind.unref();
  console.log(`PQ WIDM: ${bestand}`);
} catch {
  console.log(`Open dit bestand in je browser: ${bestand}`);
}
