import { build } from "vite";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { STATISCHE_ROUTES } from "../src/app/routes";
import { timerModule } from "../src/tools/timer";

const wortel = resolve(import.meta.dir, "..");
const modus = process.argv[2];
const toolArgument = process.argv[3];

const htmlPad = (map: string) => join(map, "index.html");

function leesHtml(map: string): string {
  return readFileSync(htmlPad(map), "utf8");
}

function inlineHtml(map: string, html: string, startRoute?: string): string {
  let resultaat = html;

  resultaat = resultaat.replace(
    /<link\s+[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
    (volledig, href: string) => {
      const bestand = resolve(map, href.replace(/^\.\//, ""));
      if (!existsSync(bestand)) {
        throw new Error(`CSS uit de build ontbreekt: ${href}`);
      }
      return `<style>${readFileSync(bestand, "utf8")}</style>`;
    },
  );

  resultaat = resultaat.replace(
    /<script\s+[^>]*type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
    (volledig, src: string) => {
      const bestand = resolve(map, src.replace(/^\.\//, ""));
      if (!existsSync(bestand)) {
        throw new Error(`JS uit de build ontbreekt: ${src}`);
      }
      const js = readFileSync(bestand, "utf8").replace(/<\/script/gi, "<\\/script");
      return `<script type="module">${js}</script>`;
    },
  );

  resultaat = resultaat.replace(
    /<link\s+[^>]*rel="modulepreload"[^>]*>/g,
    "",
  );

  const externeModule = resultaat.match(
    /<script\s+[^>]*type="module"[^>]*src=/i,
  );
  if (externeModule) {
    throw new Error("De single-file build bevat nog een externe module.");
  }

  if (startRoute) {
    resultaat = resultaat.replace(
      /<body(\s|>)/,
      `<body data-start-route="${startRoute}"$1`,
    );
  }

  return resultaat;
}

async function bouwSpa(outDir = "dist"): Promise<void> {
  await build({
    configFile: join(wortel, "vite.config.ts"),
    root: wortel,
    build: {
      outDir: join(wortel, outDir),
      emptyOutDir: true,
    },
  });
}

function schrijfSingle(map: string, html: string): void {
  mkdirSync(map, { recursive: true });
  writeFileSync(join(map, "pq-widm.html"), html);
}

async function buildSpa(): Promise<void> {
  const map = join(wortel, "dist");
  await bouwSpa("dist");
  schrijfSingle(map, inlineHtml(map, leesHtml(map)));
  console.log("dist/index.html en dist/pq-widm.html geschreven");
}

async function buildSingle(): Promise<void> {
  const tijdelijk = join(wortel, ".build-single");
  try {
    await bouwSpa(".build-single");
    schrijfSingle(join(wortel, "dist"), inlineHtml(tijdelijk, leesHtml(tijdelijk)));
    console.log("dist/pq-widm.html geschreven");
  } finally {
    rmSync(tijdelijk, { recursive: true, force: true });
  }
}

function sitePagina(html: string, route: string): string {
  const diepte = route.split("/").filter(Boolean).length;
  const prefix = "../".repeat(diepte);
  return html
    .replace(/(href|src)="\.\/assets\//g, `$1="${prefix}assets/`)
    .replace(/<body(\s|>)/, `<body data-route="${route}"$1`);
}

async function buildSite(): Promise<void> {
  const map = join(wortel, "dist");
  await bouwSpa("dist");
  const basis = leesHtml(map);
  const single = inlineHtml(map, basis);
  schrijfSingle(map, single);

  // Ook de root krijgt een expliciete route, zodat de app in een submap
  // (bijvoorbeeld /pq-widm/) niet de mapnaam als route leest.
  writeFileSync(htmlPad(map), sitePagina(basis, "/"));

  const urls: string[] = [];
  for (const route of STATISCHE_ROUTES) {
    if (route === "/") {
      urls.push(route);
      continue;
    }

    const paginaHtml = sitePagina(basis, route);
    const paginaPad = join(map, route.replace(/^\//, ""), "index.html");
    if (paginaPad === htmlPad(map)) {
      throw new Error(`Route "${route}" wijst naar de SPA-root.`);
    }
    mkdirSync(dirname(paginaPad), { recursive: true });
    writeFileSync(paginaPad, paginaHtml);
    urls.push(route);
  }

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
  writeFileSync(join(map, "sitemap.xml"), sitemap);
  console.log(`Site gebouwd: ${urls.length} pagina's en sitemap.xml`);
}

async function buildTool(id: string): Promise<void> {
  if (id !== timerModule.meta.id) {
    throw new Error(
      `Tool "${id}" heeft nog geen offline variant. Beschikbaar: ${timerModule.meta.id}.`,
    );
  }

  const tijdelijk = join(wortel, ".build-tool");
  try {
    await bouwSpa(".build-tool");
    const html = inlineHtml(tijdelijk, leesHtml(tijdelijk), `/tool/${id}`);
    const doel = join(wortel, "dist", "offline", id);
    mkdirSync(doel, { recursive: true });
    writeFileSync(join(doel, "index.html"), html);
    console.log(`dist/offline/${id}/index.html geschreven`);
  } finally {
    rmSync(tijdelijk, { recursive: true, force: true });
  }
}

async function buildTools(): Promise<void> {
  await buildTool(timerModule.meta.id);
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
  } else if (modus === "tools") await buildTools();
  else throw new Error(`Onbekende buildmodus "${modus}".`);
} catch (fout) {
  console.error(fout instanceof Error ? fout.message : fout);
  process.exit(1);
}
