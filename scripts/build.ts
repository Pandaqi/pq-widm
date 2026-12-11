/**
 * Bouwt de app met Bun.build:
 *   spa     één pagina plus de offline kopie
 *   site    daarnaast een pagina per statische route en een sitemap
 *   single  alleen dist/pq-widm.html, met JS en CSS inline
 *   tool    één losse tool als offline pagina
 *   tools   alle losse tools
 *
 * Elk profiel bouwt dezelfde app met een andere themaset:
 *   --alles      Basis, Klassiek en Trol Ontwaakt (standaard)
 *   --minimaal   alleen Klassiek, dat meteen het standaardthema is
 *
 *   bun run scripts/build.ts site --minimaal
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { STATISCHE_ROUTES, routeVereist } from "../src/app/routes";
import { GEBUNDELDE_PAKKETTEN } from "../src/core/pakketten/pakketten.generated";
import {
  ALLE_ONDERDELEN,
  ONDERDELEN,
  type Onderdeel,
} from "../src/core/onderdelen";

import { TALEN, TAAL_CODES } from "../src/core/i18n/taal";
import { controleerStandaardThemas } from "../src/core/thema/controle";
import { STANDAARD_THEMAS as ALLE_THEMAS } from "../src/core/thema/standaard/alles";
import { STANDAARD_THEMAS as MINIMALE_THEMAS } from "../src/core/thema/standaard/minimaal";
import { codeModule } from "../src/tools/code";
import { timerModule } from "../src/tools/timer";
// De titel van een offline toolpagina komt uit de tekstmodule van de tool.
import "../src/tools/code/teksten";
import "../src/tools/hoofdkwartier/teksten";
import "../src/tools/mol/teksten";
import "../src/tools/portofoon/teksten";
import "../src/tools/timer/teksten";
import type { BunPlugin } from "bun";
import {
  seoVoorPad,
  sitemapXml,
  statischeMetaHtml,
  statischeTitelHtml,
} from "../src/app/pagina";
import { svelteCompile } from "./svelte-compile";

process.env.NODE_ENV = "production";

type Profiel = "alles" | "minimaal";

const wortel = resolve(import.meta.dir, "..");
const dist = join(wortel, "dist");
const VERSIE = (
  JSON.parse(readFileSync(join(wortel, "package.json"), "utf8")) as {
    version: string;
  }
).version;
const shellPad = join(wortel, "src", "index.html");
const scriptTag = /<script\s+type="module"\s+src="\/src\/main\.ts"><\/script>/;

const argumenten = process.argv.slice(2);
const modus = argumenten[0];
const vlaggen = argumenten.filter((argument) => argument.startsWith("--"));
const toolArgument = argumenten
  .slice(1)
  .find((argument) => !argument.startsWith("--"));

if (vlaggen.includes("--minimaal") && vlaggen.includes("--alles")) {
  console.error("Kies één profiel: --minimaal of --alles.");
  process.exit(1);
}

const profiel: Profiel = vlaggen.includes("--minimaal") ? "minimaal" : "alles";

/**
 * De talen in deze build. De minimale build is Nederlands, zoals de eerste
 * use case. `--talen=nl,en` kiest zelf. Zonder keuze gaan alle talen mee.
 */
let talen: string[] = profiel === "minimaal" ? ["nl"] : [...TAAL_CODES];

function leesTalen(waarde: string, vlag: string): string[] {
  const gekozen = waarde
    .split(",")
    .map((deel) => deel.trim().toLowerCase())
    .filter(Boolean);
  if (gekozen.length === 0) {
    console.error(`Gebruik ${vlag}=nl of ${vlag}=nl,en.`);
    process.exit(1);
  }
  for (const code of gekozen) {
    if (!Object.prototype.hasOwnProperty.call(TALEN, code)) {
      console.error(
        `Onbekende taal "${code}" bij ${vlag}. Kies uit: ${TAAL_CODES.join(", ")}.`,
      );
      process.exit(1);
    }
  }
  return [...new Set(gekozen)];
}

/** De minimale build laat de thema-editor en de ingebouwde hulp weg. */
const MINIMAAL: Readonly<Record<Onderdeel, boolean>> = {
  ...ALLE_ONDERDELEN,
  thema: false,
  help: false,
};

const aan: Record<Onderdeel, boolean> = {
  ...(profiel === "minimaal" ? MINIMAAL : ALLE_ONDERDELEN),
};

function zetOnderdelen(waarde: string, aanUit: boolean, vlag: string): void {
  for (const naam of waarde.split(",").map((deel) => deel.trim()).filter(Boolean)) {
    if (!(ONDERDELEN as readonly string[]).includes(naam)) {
      console.error(
        `Onbekend onderdeel "${naam}" bij ${vlag}. Kies uit: ${ONDERDELEN.join(", ")}.`,
      );
      process.exit(1);
    }
    aan[naam as Onderdeel] = !aanUit;
  }
}

for (const vlag of vlaggen) {
  const [naam, waarde] = vlag.slice(2).split("=");
  if (naam === "minimaal" || naam === "alles") continue;
  if (naam === "taal" || naam === "talen") {
    if (!waarde) {
      console.error(`Gebruik ${vlag}=nl of ${vlag}=nl,en.`);
      process.exit(1);
    }
    talen = leesTalen(waarde, `--${naam}`);
    continue;
  }
  if (naam !== "zonder" && naam !== "met") {
    console.error(`Onbekende vlag "${vlag}". Gebruik --minimaal, --alles, --talen=, --zonder= of --met=.`);
    process.exit(1);
  }
  if (!waarde) {
    console.error(`Gebruik ${vlag}=editor,thema om onderdelen te kiezen.`);
    process.exit(1);
  }
  zetOnderdelen(waarde, naam === "zonder", `--${naam}`);
}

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

/**
 * De app importeert altijd `./standaard`. Voor de minimale build wijst de
 * bundelaar die import naar de kleine set, zodat de andere thema's en hun
 * fonts niet in de uitvoer belanden. De bron blijft één set bestanden.
 */
const themaSet: BunPlugin = {
  name: "pq-widm-thema-set",
  setup(build) {
    build.onResolve({ filter: /^\.\/standaard$/ }, (args) => {
      const importer = args.importer.replace(/\\/g, "/");
      if (
        !importer.endsWith("/src/core/thema/standaard-lader.ts") &&
        !importer.endsWith("/src/core/thema/controle.ts")
      ) {
        return;
      }
      return {
        path: join(wortel, "src", "core", "thema", "standaard", "minimaal.ts"),
      };
    });
  },
};

function pluginsVoor(bouwProfiel: Profiel): BunPlugin[] {
  return [
    svelteProductie,
    svelteCompile({ dev: false }),
    ...(bouwProfiel === "minimaal" ? [themaSet] : []),
  ];
}

/** De vlaggen die de bundelaar in de app vervangt. */
function definities(
  bouwProfiel: Profiel,
  padRouter: boolean,
): Record<string, string> {
  return {
    "process.env.NODE_ENV": '"production"',
    __PQ_VERSIE__: JSON.stringify(VERSIE),
    __PQ_EDITOR__: String(aan.editor),
    __PQ_THEMA__: String(aan.thema),
    __PQ_WIZARD__: String(aan.wizard),
    __PQ_HELP__: String(aan.help),
    __PQ_CODE__: String(aan.code),
    __PQ_TIMER__: String(aan.timer),
    __PQ_EXECUTIE__: String(aan.executie),
    __PQ_PORTOFOON__: String(aan.portofoon),
    __PQ_HOOFDKWARTIER__: String(aan.hoofdkwartier),
    __PQ_MOL__: String(aan.mol),
    __PQ_SPELLEN__: String(aan.spellen),
    __PQ_SPEURTOCHT__: String(aan.speurtocht),
    __PQ_FOTO__: String(aan.foto),
    __PQ_VIDEO__: String(aan.video),
    __PQ_KNOP__: String(aan.knop),
    __PQ_BIECHT__: String(aan.biecht),
    __PQ_MOLBOEKJE__: String(aan.molboekje),
    __PQ_HINTS__: String(aan.hints),
    __PQ_MEDIA__: String(aan.media),
    __PQ_OPDRACHTEN__: String(aan.opdrachten),
    __PQ_PRODUCTIE__: String(aan.productie),
    __PQ_HEEFT_EN__: String(talen.includes("en")),
    __PQ_TALEN__: JSON.stringify(talen),
    __PQ_PAD_ROUTER__: String(padRouter),
  };
}

function leesShell(): string {
  const html = readFileSync(shellPad, "utf8").replace(
    /<!-- dev-vlaggen -->[\s\S]*?<!-- \/dev-vlaggen -->\n?/,
    "",
  );
  if (!scriptTag.test(html)) {
    throw new Error("src/index.html mist het script van src/main.ts.");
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
  bouwProfiel: Profiel,
  padRouter: boolean,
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
    plugins: pluginsVoor(bouwProfiel),
    conditions: ["production", "browser"],
    minify: true,
    sourcemap: "none",
    target: "browser",
    splitting,
    define: definities(bouwProfiel, padRouter),
  }).catch((fout: unknown) => {
    throw new Error(
      `Bun.build stopte: ${fout instanceof Error ? fout.message : String(fout)}`,
    );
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

/** Een diepe pagina verwijst met `../` naar de bestanden in de sitehoofdmap. */
function sitePagina(html: string, route: string): string {
  const diepte = route.split("/").filter(Boolean).length;
  const voorvoegsel = "../".repeat(diepte);
  const canonical = seoVoorPad(route).url;
  const pagina = html
    .replaceAll("./app.css", `${voorvoegsel}app.css`)
    .replaceAll("./app.js", `${voorvoegsel}app.js`)
    .replace(/<title>.*?<\/title>/, statischeTitelHtml(route))
    /* The app also updates this at runtime, but the raw HTML must already name
       its own URL: crawlers and link previews do not run the router. */
    .replace(
      "</head>",
      `  ${statischeMetaHtml(route)}\n  <link rel="canonical" href="${canonical}" />\n  </head>`,
    );
  return metBody(pagina, `data-route="${route}"`);
}

/** Kopieert de publieke bestanden en zet een unieke buildstempel in de sw. */
function kopieerPublic(): void {
  const bron = join(wortel, "public");
  if (!existsSync(bron)) return;
  cpSync(bron, dist, { recursive: true });
  const sw = join(dist, "sw.js");
  if (existsSync(sw)) {
    const chunkMap = join(dist, "chunks");
    const chunks = existsSync(chunkMap)
      ? readdirSync(chunkMap)
          .filter((naam) => naam.endsWith(".js"))
          .sort()
          .map((naam) => `./chunks/${naam}`)
      : [];
    const inhoud = readFileSync(sw, "utf8")
      .replaceAll("__PQ_BUILD__", Date.now().toString(36))
      .replace("const CHUNKS = [];", `const CHUNKS = ${JSON.stringify(chunks)};`);
    writeFileSync(sw, inhoud);
  }
}

function inlinePagina(
  html: string,
  css: string,
  js: string,
  startRoute?: string,
): string {
  // Een functie als vervanging houdt dollarreeksen in de bundel letterlijk.
  // Anders leest String.replace een $& in de JS als de gevonden scripttag.
  let pagina = html
    .replace(
      '<link rel="stylesheet" href="./app.css" />',
      () => `<style>${css.replace(/<\/style/gi, "<\\/style")}</style>`,
    )
    .replace(
      '<script type="module" src="./app.js"></script>',
      () =>
        `<script type="module">${js.replace(/<\/script/gi, "<\\/script")}</script>`,
    );

  if (startRoute) pagina = metBody(pagina, `data-start-route="${startRoute}"`);
  if (pagina.includes('src="./app.js"')) {
    const plek = pagina.indexOf('src="./app.js"');
    throw new Error(
      "De offline pagina bevat nog een externe module: " +
        JSON.stringify(pagina.slice(Math.max(0, plek - 120), plek + 120)),
    );
  }
  return pagina;
}

function hostedHtml(shell: string): string {
  return shell.replace(
    scriptTag,
    '<link rel="stylesheet" href="./app.css" />\n    <script type="module" src="./app.js"></script>',
  );
}

async function bouwSingleHtml(
  startRoute: string | undefined,
  bouwProfiel: Profiel,
  padRouter: boolean,
): Promise<string> {
  const tijdelijk = join(wortel, ".build-inline");
  try {
    const { js, css } = await bouwJs(tijdelijk, false, bouwProfiel, padRouter);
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

async function bouwApp(
  bouwProfiel: Profiel,
  padRouter: boolean,
): Promise<{ js: string; css: string; shell: string }> {
  const { js, css } = await bouwJs(dist, true, bouwProfiel, padRouter);
  return { js, css, shell: hostedHtml(leesShell()) };
}

async function buildSpa(bouwProfiel: Profiel): Promise<void> {
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  const { js, css, shell } = await bouwApp(bouwProfiel, false);
  writeFileSync(join(dist, "index.html"), sitePagina(shell, "/"));

  const single = await bouwSingleHtml(undefined, bouwProfiel, false);
  writeFileSync(join(dist, "pq-widm.html"), single);
  kopieerPublic();
  rapporteer(js, css, single);
  console.log("dist/index.html en dist/pq-widm.html geschreven.");
}

async function buildSite(bouwProfiel: Profiel): Promise<void> {
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  const { js, css, shell } = await bouwApp(bouwProfiel, true);
  writeFileSync(join(dist, "index.html"), sitePagina(shell, "/"));

  const pakketten = GEBUNDELDE_PAKKETTEN.filter((pakket) =>
    talen.includes(pakket.taal),
  );
  const routes = [
    ...STATISCHE_ROUTES.filter((pad) => {
      const vereist = routeVereist(pad);
      return !vereist || aan[vereist];
    }),
    ...pakketten.map((pakket) => `/pakket/${pakket.id}`),
  ];
  const urls: string[] = ["/"];
  for (const route of routes) {
    if (route === "/") continue;
    const pagina = sitePagina(shell, route);
    const pad = join(dist, route.replace(/^\//, ""), "index.html");
    mkdirSync(dirname(pad), { recursive: true });
    writeFileSync(pad, pagina);
    urls.push(route);
  }

  const single = await bouwSingleHtml(undefined, bouwProfiel, false);
  writeFileSync(join(dist, "pq-widm.html"), single);
  kopieerPublic();

  writeFileSync(join(dist, "sitemap.xml"), sitemapXml(urls));
  rapporteer(js, css, single);
  console.log(
    `Site gebouwd (${bouwProfiel}): ${urls.length} pagina's en sitemap.xml.`,
  );
}

async function buildSingle(bouwProfiel: Profiel): Promise<void> {
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  const single = await bouwSingleHtml(undefined, bouwProfiel, false);
  writeFileSync(join(dist, "pq-widm.html"), single);
  console.log(
    `dist/pq-widm.html ${kb(Buffer.byteLength(single))} (${kb(gzip(single))} gzip).`,
  );
}

async function buildTool(id: string, bouwProfiel: Profiel): Promise<void> {
  const beschikbaar = [codeModule.meta.id, timerModule.meta.id];
  if (!beschikbaar.includes(id)) {
    throw new Error(
      `Tool "${id}" heeft nog geen offline variant. Beschikbaar: ${beschikbaar.join(", ")}.`,
    );
  }
  if (!aan[id as Onderdeel]) {
    throw new Error(`De tool "${id}" is in deze build uitgezet.`);
  }
  const single = await bouwSingleHtml(`/tool/${id}`, bouwProfiel, false);
  const doel = join(dist, "offline", id);
  mkdirSync(doel, { recursive: true });
  writeFileSync(join(doel, "index.html"), single);
  console.log(`dist/offline/${id}/index.html geschreven.`);
}

if (!modus) {
  console.error(
    "Gebruik: bun run scripts/build.ts <spa|site|single|tool|tools> [tool-id] [--minimaal|--alles]",
  );
  process.exit(1);
}

// De contrastgate: een thema dat onleesbaar wordt, haalt de build niet. Dit
// controleert altijd alle thema's in de repository, ook als de build er maar
// één meeneemt.
const profielThemas = profiel === "minimaal" ? MINIMALE_THEMAS : ALLE_THEMAS;
const themaFouten = controleerStandaardThemas(profielThemas).flatMap(
  ({ id, controle }) => controle.fouten.map((fout) => `${id}: ${fout}`),
);
if (themaFouten.length > 0) {
  console.error("De ingebouwde thema's zijn niet in orde:");
  for (const fout of themaFouten) console.error(`  ${fout}`);
  process.exit(1);
}

const themaNamen = profielThemas.map((thema) => thema.naam).join(", ");
const uitgeschakeld = ONDERDELEN.filter((naam) => !aan[naam]);
console.log(
  `Profiel ${profiel}: ${themaNamen}` +
    (uitgeschakeld.length > 0
      ? `; uit: ${uitgeschakeld.join(", ")}.`
      : "; alle onderdelen aan."),
);
console.log(
  `Talen: ${talen
    .map((code) => `${TALEN[code]?.naam ?? code} (${code})`)
    .join(", ")}.`,
);

try {
  if (modus === "spa") await buildSpa(profiel);
  else if (modus === "site") await buildSite(profiel);
  else if (modus === "single") await buildSingle(profiel);
  else if (modus === "tool") {
    if (!toolArgument) throw new Error("Geef een tool-id op: timer.");
    await buildTool(toolArgument, profiel);
  } else if (modus === "tools") {
    let gebouwd = 0;
    for (const module of [codeModule, timerModule]) {
      if (!aan[module.meta.id as Onderdeel]) continue;
      await buildTool(module.meta.id, profiel);
      gebouwd += 1;
    }
    if (gebouwd === 0) {
      console.log("Geen ingebouwde tools met een offline variant in deze build.");
    }
  } else {
    throw new Error(`Onbekende buildmodus "${modus}".`);
  }
} catch (fout) {
  console.error(fout instanceof Error ? fout.message : fout);
  process.exit(1);
}
