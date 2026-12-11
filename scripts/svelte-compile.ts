import type { BunPlugin } from "bun";
import { compile, compileModule } from "svelte/compiler";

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

      // Een `.svelte.ts`-module mag runes gebruiken. TypeScript gaat er eerst
      // uit, daarna compileert Svelte de runes naar gewone JavaScript.
      build.onLoad({ filter: /\.svelte\.ts$/ }, async (args) => {
        const source = await Bun.file(args.path).text();
        const javascript = new Bun.Transpiler({ loader: "ts" }).transformSync(
          source,
        );
        const { js } = compileModule(javascript, {
          filename: args.path,
          generate: "client",
          dev,
        });
        return { contents: js.code, loader: "js" };
      });
    },
  };
}

export default svelteCompile();
