/**
 * Plakt de foto's van de schermtour op een paar grote vellen. Zo bekijk je alle
 * schermen in een handvol plaatjes. Draai met `bun run schermen:vellen`.
 */
import { chromium } from "@playwright/test";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const MAP = "tests/schermtour/uit";
const SOORTEN = [
  { naam: "telefoon", per: 6, breed: 300, hoog: 1100, kolommen: 6 },
  { naam: "laptop", per: 6, breed: 640, hoog: 760, kolommen: 3 },
];

const browser = await chromium.launch({ channel: "chrome" });
const pagina = await browser.newPage();
for (const soort of SOORTEN) {
  const fotos = readdirSync(MAP)
    .filter((naam) => naam.endsWith(`-${soort.naam}.png`))
    .sort();
  for (let begin = 0, nummer = 1; begin < fotos.length; begin += soort.per, nummer += 1) {
    const cellen = fotos
      .slice(begin, begin + soort.per)
      .map((naam) => {
        const data = readFileSync(`${MAP}/${naam}`).toString("base64");
        return `<figure><figcaption>${naam}</figcaption><div><img src="data:image/png;base64,${data}"></div></figure>`;
      })
      .join("");
    await pagina.setViewportSize({ width: soort.kolommen * (soort.breed + 16) + 16, height: 400 });
    await pagina.setContent(
      `<style>body{margin:8px;background:#777;display:grid;gap:16px;grid-template-columns:repeat(${soort.kolommen},${soort.breed}px);align-items:start}
      figure{margin:0;background:#fff}figcaption{font:14px sans-serif;color:#c00;padding:4px}
      figure div{max-height:${soort.hoog}px;overflow:hidden}img{width:100%;display:block}</style>${cellen}`,
    );
    writeFileSync(`${MAP}/vel-${soort.naam}-${nummer}.png`, await pagina.screenshot({ fullPage: true }));
  }
}
await browser.close();
console.log(`Vellen staan in ${MAP}`);
