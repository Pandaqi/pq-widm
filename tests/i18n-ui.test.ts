import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Een scherm mag geen Nederlandse zin in de opmaak hebben. Deze test kijkt
 * alleen naar tekst die een bezoeker echt ziet: tekst tussen tags en de
 * bekende leesbare attributen. Code, klassennamen en reactieve expressies
 * blijven buiten beschouwing.
 */

const WORTEL = join(import.meta.dir, "..", "src");
const STOPWOORDEN =
  /\b(de|het|een|van|niet|je|jij|dat|die|voor|met|naar|nog|geen|wel|kan|moet|wordt|worden|zijn|heeft|hebben|opnieuw|alleen|altijd|nooit|hier|daar|deze|dit|ons|onze|mijn|jouw|kies|open|sluit|toon|verberg|voeg|verwijder|opslaan|wissen|beginnen|doorgaan|terug|volgende|vorige)\b/i;

function svelteBestanden(map: string): string[] {
  const uit: string[] = [];
  for (const naam of readdirSync(map)) {
    const pad = join(map, naam);
    if (statSync(pad).isDirectory()) {
      uit.push(...svelteBestanden(pad));
    } else if (naam.endsWith(".svelte")) {
      uit.push(pad);
    }
  }
  return uit;
}

function kaleOpmaak(bron: string): string {
  return bron
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/\{[^{}]*\}/g, " ")
    .replace(/\{[^{}]*\}/g, " ");
}

function tekstknopen(bron: string): string[] {
  const zonderTags = kaleOpmaak(bron)
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]*>/g, "\n")
    .split("\n")
    .map((regel) => regel.trim())
    .filter(Boolean);
  return zonderTags;
}

function attributen(bron: string): string[] {
  const uit: string[] = [];
  const patroon =
    /(?:aria-label|placeholder|title|alt)\s*=\s*"([^"]*)"|(?:aria-label|placeholder|title|alt)\s*=\s*'([^']*)'/gi;
  for (const match of kaleOpmaak(bron).matchAll(patroon)) {
    const waarde = (match[1] ?? match[2] ?? "").trim();
    if (waarde) uit.push(waarde);
  }
  return uit;
}

describe("opmaak zonder vaste Nederlandse tekst", () => {
  test("elke zichtbare tekst in een scherm komt uit de taalcatalogus", () => {
    const fouten: string[] = [];
    for (const pad of svelteBestanden(WORTEL)) {
      const bron = readFileSync(pad, "utf8");
      const kort = pad.slice(WORTEL.length + 1).replace(/\\/g, "/");
      for (const regel of [...tekstknopen(bron), ...attributen(bron)]) {
        if (STOPWOORDEN.test(regel)) {
          fouten.push(`${kort}: ${regel}`);
        }
      }
    }
    expect(fouten).toEqual([]);
  });
});
