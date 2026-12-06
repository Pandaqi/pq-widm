import type { BunPlugin } from "bun";
import { compile } from "svelte/compiler";

/**
 * Bun leest deze plugin uit `bunfig.toml` voor de dev-server en gebruikt hem
 * ook in `scripts/build.ts`. Component-CSS gaat mee in de JS, zodat elke
 * route zijn eigen styles kan laden zonder een tweede bestand.
 */
export function svelteCompile({
  dev = process.env.NODE_ENV !== "production",
}: { dev?: boolean } = {}): BunPlugin {
  return {
    name: "pq-widm-svelte",
    setup(build) {
      build.onLoad({ filter: /\.svelte$/ }, async (args) => {
        const source = await Bun.file(args.path).text();
        const { js } = compile(source, {
          filename: args.path,
          generate: "client",
          css: "injected",
          dev,
          runes: true,
        });
        return { contents: js.code, loader: "js" };
      });
    },
  };
}

export default svelteCompile();
