import {
  cpSync,
  existsSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import {
  seoVoorPad,
  statischeMetaHtml,
  statischeTitelHtml,
} from "../src/app/pagina";

export function metBody(html: string, attribuut: string): string {
  return html.replace(/<body(\s|>)/, `<body ${attribuut}$1`);
}

/** Een diepe pagina verwijst met `../` naar de bestanden in de sitehoofdmap. */
export function sitePagina(html: string, route: string): string {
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
export function kopieerPublic(wortel: string, dist: string): void {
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

export function inlinePagina(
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

export function hostedHtml(shell: string, scriptTag: RegExp): string {
  return shell.replace(
    scriptTag,
    '<link rel="stylesheet" href="./app.css" />\n    <script type="module" src="./app.js"></script>',
  );
}

export function rapporteer(js: string, css: string, single: string): void {
  console.log(
    `app.js ${kb(Buffer.byteLength(js))} (${kb(gzip(js))} gzip), ` +
      `app.css ${kb(Buffer.byteLength(css))} (${kb(gzip(css))} gzip)`,
  );
  console.log(
    `pq-widm.html ${kb(Buffer.byteLength(single))} (${kb(gzip(single))} gzip)`,
  );
}

function kb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} kB`;
}

function gzip(bytes: string): number {
  return Bun.gzipSync(new TextEncoder().encode(bytes)).byteLength;
}
