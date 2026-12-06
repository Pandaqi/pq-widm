/**
 * Bouwt de app met Bun.build:
 *   spa     één pagina plus de offline kopie
 *   site    daarnaast een pagina per statische route en een sitemap
 *   single  alleen dist/pq-widm.html, met JS en CSS inline
 *   tool    één losse tool als offline pagina
 *   tools   alle losse tools
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { STATISCHE_ROUTES } from "../src/app/routes";
import { timerModule } from "../src/tools/timer";
import type { BunPlugin } from "bun";
import { svelteCompile } from "./svelte-compile";

process.env.NODE_ENV = "production";

const wortel = resolve(import.meta.dir, "..");
const dist = join(wortel, "dist");
const shellPad = join(wortel, "index.html");
const scriptTag = /<script\s+type="module"\s+src="\/src\/main\.ts"><\/script>/;

const modus = process.argv[2];
const toolArgument = process.argv[3];

/**
 * Svelte houdt dev-controles achter `if (DEV)`. Bun vouwt die niet weg als DEV
 * uit een module komt, dus zetten we de vlag in de Svelte-bron op false.
 */
const svelteProductie: BunPlugin = {
  name: "pq-widm-svelte-productie",
  setup(build) {
    build.onLoad(
      { filter: /[\\/]svelte[\\/]src[\\/].*\.js$/ },
      async (args) => {
        let source = await Bun.file(args.path).text();
        source = source
          .replace(
            /import\s*\{\s*DEV\s*\}\s*from\s*['"]esm-env['"];\s*/g,
            "",
          )
          .replace(
            /import\s*\{\s*BROWSER\s*,\s*DEV\s*\}\s*from\s*['"]esm-env['"];\s*/g,
            "import { BROWSER } from 'esm-env';\n",
          )
          .replace(/\bDEV\b/g, "false");
        return { contents: source, loader: "js" };
      },
    );
  },
};

function leesShell(): string {
  const html = readFileSync(shellPad, "utf8");
  if (!scriptTag.test(html)) {
    throw new Error("index.html mist het script van src/main.ts.");
  }
  return html;
}

function kb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} kB`;
}

function gzip(bytes: string): number {
  return Bun.gzipSync(new TextEncoder().encode(bytes)).byteLength;
}

async function bouwJs(
  map: string,
  splitting: boolean,
): Promise<{ js: string; css: string }> {
  rmSync(map, { recursive: true, force: true });
  mkdirSync(map, { recursive: true });

  const resultaat = await Bun.build({
    entrypoints: [join(wortel, "src", "main.ts")],
    outdir: map,
    naming: {
      entry: "app.[ext]",
      chunk: "chunks/[name]-[hash].[ext]",
      asset: "assets/[name]-[hash].[ext]",
    },
    plugins: [svelteProductie, svelteCompile({ dev: false })],
    conditions: ["production", "browser"],
    minify: true,
    sourcemap: "none",
    target: "browser",
    splitting,
    define: {
              "process.env.NODE_ENV": '"production"',

    },
  });

  if (!resultaat.success) {
    for (const log of resultaat.logs) console.error(log);
    throw new Error("Bun kon de app niet bouwen.");
  }

  const js = readFileSync(join(map, "app.js"), "utf8");
  let css = "";
  try {
    css = readFileSync(join(map, "app.css"), "utf8");
  } catch {
    // Een app zonder globale CSS heeft geen app.css.
  }
  return { js, css };
}

function metBody(html: string, attribuut: string): string {
  return html.replace(/<body(\s|>)/, `<body ${attribuut}$1`);
}

function sitePagina(
  html: string,
  css: string,
  js: string,
  route: string,
): string {
  const diepte = route.split("/").filter(Boolean).length;
  const voorvoegsel = "../".repeat(diepte);
  const pagina = html
    .replaceAll("./app.css", `${voorvoegsel}app.css`)
    .replaceAll("./app.js", `${voorvoegsel}app.js`);
  return metBody(pagina, `data-route="${route}"`);
}

function inlinePagina(
  html: string,
  css: string,
  js: string,
  startRoute?: string,
): string {
  let pagina = html
    .replace(
      '<link rel="stylesheet" href="./app.css" />',
      `<style>${css.replace(/<\/style/gi, "<\\/style")}</style>`,
    )
    .replace(
      '<script type="module" src="./app.js"></script>',
      `<script type="module">${js.replace(/<\/script/gi, "<\\/script")}</script>`,
    );

  if (startRoute) pagina = metBody(pagina, `data-start-route="${startRoute}"`);
  if (pagina.includes('src="./app.js"')) {
    throw new Error("De offline pagina bevat nog een externe module.");
  }
  return pagina;
}

function hostedHtml(shell: string): string {
  return shell.replace(
    scriptTag,
    '<link rel="stylesheet" href="./app.css" />\n    <script type="module" src="./app.js"></script>',
  );
}

async function bouwSingleHtml(startRoute?: string): Promise<string> {
  const tijdelijk = join(wortel, ".build-inline");
  try {
    const { js, css } = await bouwJs(tijdelijk, false);
    return inlinePagina(hostedHtml(leesShell()), css, js, startRoute);
  } finally {
    rmSync(tijdelijk, { recursive: true, force: true });
  }
}

function rapporteer(js: string, css: string, single: string): void {
  console.log(
    `app.js ${kb(Buffer.byteLength(js))} (${kb(gzip(js))} gzip), ` +
      `app.css ${kb(Buffer.byteLength(css))} (${kb(gzip(css))} gzip)`,
  );
  console.log(
    `pq-widm.html ${kb(Buffer.byteLength(single))} (${kb(gzip(single))} gzip)`,
  );
}

async function buildSpa(): Promise<void> {
  const { js, css } = await bouwJs(dist, true);
  const basis = hostedHtml(leesShell());
  writeFileSync(join(dist, "index.html"), sitePagina(basis, css, js, "/"));

  const single = await bouwSingleHtml();
  writeFileSync(join(dist, "pq-widm.html"), single);
  rapporteer(js, css, single);
  console.log("dist/index.html en dist/pq-widm.html geschreven.");
}

async function buildSite(): Promise<void> {
  const { js, css } = await bouwJs(dist, true);
  const basis = hostedHtml(leesShell());
  writeFileSync(join(dist, "index.html"), sitePagina(basis, css, js, "/"));

  const urls: string[] = ["/"];
  for (const route of STATISCHE_ROUTES) {
    if (route === "/") continue;
    const pagina = sitePagina(basis, css, js, route);
    const pad = join(dist, route.replace(/^\//, ""), "index.html");
    mkdirSync(dirname(pad), { recursive: true });
    writeFileSync(pad, pagina);
    urls.push(route);
  }

  const single = await bouwSingleHtml();
  writeFileSync(join(dist, "pq-widm.html"), single);

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (route) =>
      `  <url><loc>https://widm.pandaqi.com${route === "/" ? "/" : `${route}/`}</loc></url>`,
  )
  .join("\n")}
</urlset>
`;
  writeFileSync(join(dist, "sitemap.xml"), sitemap);
  rapporteer(js, css, single);
  console.log(`Site gebouwd: ${urls.length} pagina's en sitemap.xml.`);
}

async function buildSingle(): Promise<void> {
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  const single = await bouwSingleHtml();
  writeFileSync(join(dist, "pq-widm.html"), single);
  console.log(
    `dist/pq-widm.html ${kb(Buffer.byteLength(single))} (${kb(gzip(single))} gzip).`,
  );
}

async function buildTool(id: string): Promise<void> {
  if (id !== timerModule.meta.id) {
    throw new Error(
      `Tool "${id}" heeft nog geen offline variant. Beschikbaar: ${timerModule.meta.id}.`,
    );
  }
  const single = await bouwSingleHtml(`/tool/${id}`);
  const doel = join(dist, "offline", id);
  mkdirSync(doel, { recursive: true });
  writeFileSync(join(doel, "index.html"), single);
  console.log(`dist/offline/${id}/index.html geschreven.`);
}

if (!modus) {
  console.error(
    "Gebruik: bun run scripts/build.ts <spa|site|single|tool|tools> [tool-id]",
  );
  process.exit(1);
}

try {
  if (modus === "spa") await buildSpa();
  else if (modus === "site") await buildSite();
  else if (modus === "single") await buildSingle();
  else if (modus === "tool") {
    if (!toolArgument) throw new Error("Geef een tool-id op: timer.");
    await buildTool(toolArgument);
  } else if (modus === "tools") {
    await buildTool(timerModule.meta.id);
  } else {
    throw new Error(`Onbekende buildmodus "${modus}".`);
  }
} catch (fout) {
  console.error(fout instanceof Error ? fout.message : fout);
  process.exit(1);
}
