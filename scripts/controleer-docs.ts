import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import {
  FORMAAT_TOOLS,
  parseWidm,
  schrijfReferentieMarkdown,
} from "../src/core/widm";

export interface DocsProbleem {
  bestand: string;
  regel?: number;
  melding: string;
}

export interface DocsToolPagina {
  id: string;
  pagina: string;
}

export interface DocsUitkomst {
  problemen: DocsProbleem[];
  links: number;
  voorbeelden: number;
  tools: DocsToolPagina[];
}

/** De manualpagina per tool. De test heeft een eigen plek in de handleiding. */
export const TOOL_PAGINAS: Record<string, string> = {
  timer: "docs/tools/timer.md",
  test: "docs/handleiding/test.md",
  schermen: "docs/tools/schermen.md",
  executie: "docs/tools/executie.md",
  code: "docs/tools/code.md",
  portofoon: "docs/tools/portofoon.md",
  hoofdkwartier: "docs/tools/hoofdkwartier.md",
  mol: "docs/tools/mol.md",
  spelleider: "docs/tools/spelleider.md",
  pot: "docs/tools/pot.md",
  troeven: "docs/tools/troeven.md",
  afvallers: "docs/tools/afvallers.md",
  veiling: "docs/tools/veiling.md",
  koffers: "docs/tools/koffers.md",
  bommen: "docs/tools/bommen.md",
  dilemma: "docs/tools/dilemma.md",
  jury: "docs/tools/jury.md",
  spellen: "docs/tools/spellen.md",
  speurtocht: "docs/tools/speurtocht.md",
  inzending: "docs/tools/inzending.md",
  foto: "docs/tools/foto.md",
  video: "docs/tools/video.md",
  knop: "docs/tools/knop.md",
  verhoor: "docs/tools/verhoor.md",
  biecht: "docs/tools/biecht.md",
  molboekje: "docs/tools/molboekje.md",
  hints: "docs/tools/hints.md",
  media: "docs/tools/media.md",
  opdrachten: "docs/tools/opdrachten.md",
  productie: "docs/tools/productie.md",
};

const rControl = /[\u0000-\u001f]/g;
const rSpecial =
  /[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g;
const rCombining = /[\u0300-\u036f]/g;

/** Dezelfde slug als VitePress gebruikt voor een kop. */
export function slugify(kop: string): string {
  return kop
    .normalize("NFKD")
    .replace(rCombining, "")
    .replace(rControl, "")
    .replace(rSpecial, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

function naarSlashes(pad: string): string {
  return pad.split(sep).join("/");
}

function loopMarkdown(map: string): string[] {
  const uit: string[] = [];
  for (const naam of readdirSync(map, { withFileTypes: true })) {
    if (naam.name === ".vitepress" || naam.name === "public") continue;
    const pad = join(map, naam.name);
    if (naam.isDirectory()) uit.push(...loopMarkdown(pad));
    else if (naam.name.endsWith(".md")) uit.push(pad);
  }
  return uit;
}

function isBestand(pad: string): boolean {
  try {
    return statSync(pad).isFile();
  } catch {
    return false;
  }
}

function zonderFences(regels: string[]): { regel: string; nummer: number }[] {
  const uit: { regel: string; nummer: number }[] = [];
  let inFence = false;
  for (let i = 0; i < regels.length; i += 1) {
    const regel = regels[i]!;
    if (/^\s*```/.test(regel)) {
      inFence = !inFence;
      continue;
    }
    if (!inFence) uit.push({ regel, nummer: i + 1 });
  }
  return uit;
}

function inlineNaarTekst(tekst: string): string {
  return tekst
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .trim();
}

function kopAnkers(tekst: string): Set<string> {
  const ankers = new Set<string>();
  for (const { regel } of zonderFences(tekst.split(/\r?\n/))) {
    const match = /^(#{1,6})\s+(.+?)\s*$/.exec(regel);
    if (!match) continue;
    let kop = match[2]!;
    const eigen = /\{#([^}]+)\}\s*$/.exec(kop);
    if (eigen) {
      ankers.add(eigen[1]!);
      kop = kop.slice(0, eigen.index).trim();
    }
    ankers.add(slugify(inlineNaarTekst(kop)));
  }
  return ankers;
}

interface GevondenLink {
  regel: number;
  doel: string;
}

function vindLinks(tekst: string): GevondenLink[] {
  const uit: GevondenLink[] = [];
  for (const { regel, nummer } of zonderFences(tekst.split(/\r?\n/))) {
    const schoon = regel.replace(/`[^`]*`/g, "");
    const markdown = /(!?)\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    let match: RegExpExecArray | null;
    while ((match = markdown.exec(schoon))) {
      uit.push({ regel: nummer, doel: match[3]! });
    }
    const html = /(?:href|src)="([^"]+)"/g;
    while ((match = html.exec(schoon))) {
      uit.push({ regel: nummer, doel: match[1]! });
    }
  }
  return uit;
}

function kandidaten(wortel: string, bestand: string, doel: string): string[] {
  const docsMap = join(wortel, "docs");
  const publiek = join(docsMap, "public");
  let ruw = doel.trim();
  try {
    ruw = decodeURIComponent(ruw);
  } catch {
    // Een kapot procentteken laten we aan de bestandscontrole over.
  }
  ruw = ruw.replace(/^<|>$/g, "");
  const absoluut = ruw.startsWith("/");
  const zonderLeidend = ruw.replace(/^\/+/, "");
  const metSlash = ruw.endsWith("/");
  const basis = absoluut ? docsMap : dirname(bestand);
  const direct = resolve(basis, zonderLeidend);
  const uit: string[] = [];

  if (ruw === "" || ruw === "/") return [join(docsMap, "index.md")];
  if (metSlash) uit.push(join(direct, "index.md"));
  uit.push(direct);
  if (absoluut) uit.push(join(publiek, zonderLeidend));
  if (direct.endsWith(".html")) uit.push(direct.replace(/\.html$/, ".md"));
  if (!/\.[a-z0-9]+$/i.test(direct)) {
    uit.push(`${direct}.md`);
    uit.push(join(direct, "index.md"));
  }
  return uit;
}

function vindBestaand(kandidaten: string[]): string | null {
  for (const pad of kandidaten) {
    if (isBestand(pad)) return pad;
  }
  return null;
}

function voorbeeldBlokken(tekst: string): { regel: number; inhoud: string }[] {
  const uit: { regel: number; inhoud: string }[] = [];
  const regex = /```([^\n]*)\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(tekst))) {
    const info = match[1]!.trim().toLowerCase();
    if (info !== "text" && info !== "widm") continue;
    const voor = tekst.slice(0, match.index);
    const regel = voor.split("\n").length;
    uit.push({ regel, inhoud: match[2]! });
  }
  return uit;
}

const WRAP_VOOR = `# Pakket
Naam => Docs

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De avond`;

function wrapTool(inhoud: string): string {
  return `${WRAP_VOOR}

### Timer
Naam => hoofdklok
Duur => 5m

${inhoud}
`;
}

function foutenVan(tekst: string): string[] {
  const { diagnoses } = parseWidm(tekst);
  return diagnoses
    .filter((diagnose) => diagnose.ernst === "fout")
    .map((diagnose) => `regel ${diagnose.regel} ${diagnose.code}`);
}

/**
 * Controleert de hele docs-map. De build gebruikt deze functie, zodat een dode
 * link, een kapot voorbeeld of een ontbrekende toolpagina nooit ongemerkt
 * doorstroomt.
 */
export function controleerDocs(wortel = resolve(import.meta.dir, "..")): DocsUitkomst {
  const problemen: DocsProbleem[] = [];
  const docsMap = join(wortel, "docs");
  const bestanden = loopMarkdown(docsMap);
  const ankerCache = new Map<string, Set<string>>();
  const toolPaginas: DocsToolPagina[] = [];
  let links = 0;
  let voorbeelden = 0;

  const meld = (bestand: string, melding: string, regel?: number): void => {
    problemen.push({
      bestand: naarSlashes(relative(wortel, bestand)),
      ...(regel === undefined ? {} : { regel }),
      melding,
    });
  };

  for (const bestand of bestanden) {
    const tekst = readFileSync(bestand, "utf8");

    for (const link of vindLinks(tekst)) {
      const ruw = link.doel.trim();
      if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(ruw)) continue;
      links += 1;
      const [padDeel = "", anker] = ruw.split("#");
      const gevonden = vindBestaand(kandidaten(wortel, bestand, padDeel));
      if (!gevonden) {
        meld(bestand, `dode link naar "${link.doel}"`, link.regel);
        continue;
      }
      if (!anker || !gevonden.endsWith(".md")) continue;
      let ankers = ankerCache.get(gevonden);
      if (!ankers) {
        ankers = kopAnkers(readFileSync(gevonden, "utf8"));
        ankerCache.set(gevonden, ankers);
      }
      if (!ankers.has(anker)) {
        meld(
          bestand,
          `ontbrekend anker "#${anker}" in ${naarSlashes(relative(wortel, gevonden))}`,
          link.regel,
        );
      }
    }

    for (const blok of voorbeeldBlokken(tekst)) {
      const eerste = blok.inhoud
        .split(/\r?\n/)
        .map((regel) => regel.trim())
        .find((regel) => regel.length > 0);
      if (!eerste) continue;
      if (eerste === "# Pakket") {
        voorbeelden += 1;
        const fouten = foutenVan(blok.inhoud);
        if (fouten.length > 0) {
          meld(
            bestand,
            `voorbeeld is geen geldig pakket: ${fouten.join(", ")}`,
            blok.regel,
          );
        }
        continue;
      }
      if (eerste.startsWith("### ")) {
        voorbeelden += 1;
        const fouten = foutenVan(wrapTool(blok.inhoud));
        if (fouten.length > 0) {
          meld(
            bestand,
            `toolvoorbeeld is geen geldig pakket: ${fouten.join(", ")}`,
            blok.regel,
          );
        }
      }
    }
  }

  for (const tool of FORMAAT_TOOLS) {
    const pagina = TOOL_PAGINAS[tool.id];
    if (!pagina) {
      meld(join(wortel, "docs", "tools", `${tool.id}.md`), `geen manualpagina voor ${tool.id}`);
      continue;
    }
    const pad = join(wortel, pagina);
    if (!existsSync(pad)) {
      meld(pad, `manualpagina voor ${tool.id} ontbreekt`);
      continue;
    }
    toolPaginas.push({ id: tool.id, pagina });
    const tekst = readFileSync(pad, "utf8");
    const lower = tekst.toLowerCase();
    for (const sleutel of Object.keys(tool.schema.sleutels)) {
      if (!lower.includes(sleutel.toLowerCase())) {
        meld(pad, `sleutel "${sleutel}" van ${tool.id} staat niet op de pagina`);
      }
    }
    for (const record of Object.values(tool.schema.records)) {
      for (const sleutel of Object.keys(record.velden)) {
        if (!lower.includes(sleutel.toLowerCase())) {
          meld(
            pad,
            `recordsleutel "${sleutel}" van ${tool.id} staat niet op de pagina`,
          );
        }
      }
    }
    const heeftVoorbeeld = voorbeeldBlokken(tekst).some((blok) =>
      blok.inhoud
        .split(/\r?\n/)
        .map((regel) => regel.trim())
        .some((regel) => regel === `### ${tool.naam}`),
    );
    if (!heeftVoorbeeld) {
      meld(pad, `geen voorbeeld voor ${tool.naam}`);
    }
  }

  const referentiePad = join(docsMap, "tools", "referentie.md");
  if (!existsSync(referentiePad)) {
    meld(referentiePad, "de toolreferentie ontbreekt");
  } else {
    const huidig = readFileSync(referentiePad, "utf8").replace(/\r\n/g, "\n");
    const verwacht = schrijfReferentieMarkdown().replace(/\r\n/g, "\n");
    if (huidig !== verwacht) {
      meld(
        referentiePad,
        "de toolreferentie is verouderd; draai bun run docs:referentie",
      );
    }
  }

  return { problemen, links, voorbeelden, tools: toolPaginas };
}

if (import.meta.main) {
  const uitkomst = controleerDocs();
  if (uitkomst.problemen.length > 0) {
    for (const probleem of uitkomst.problemen) {
      console.error(
        `${probleem.bestand}${probleem.regel ? `:${probleem.regel}` : ""}: ${probleem.melding}`,
      );
    }
    console.error(`${uitkomst.problemen.length} probleem(en) in de documentatie.`);
    process.exit(1);
  }
  console.log(
    `Documentatie in orde: ${uitkomst.links} links, ${uitkomst.voorbeelden} voorbeelden en ${uitkomst.tools.length} toolpagina's.`,
  );
}
