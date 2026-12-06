/**
 * Themamateriaal: maakt van de bronnen in `assets/bron/fonts/` en de bestaande
 * themamappen de kleine bestanden die in `themas/<id>/` staan.
 *
 * Dit is een handmatige scriptstap. De uitvoer wordt gecommit, zodat de build
 * geen Python, native tooling of netwerk nodig heeft. Draai hem alleen als je
 * een font of afbeelding vervangt:
 *
 *   1. Pak het bronbestand uit naar `assets/bron/fonts/`.
 *   2. Draai `bun run thema:assets`.
 *   3. Controleer de maten en commit de uitvoer.
 *
 * De originelen staan buiten de build: `assets/bron/`, `widm-theme/` en
 * `trol-ontwaakt-theme/`. Zie docs/roadmap/03-themas.md.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import subsetFont from "subset-font";

const wortel = resolve(import.meta.dir, "..");

/**
 * De tekenset die elk themafont moet kunnen zetten: basis Latijn, Latin-1,
 * Nederlandse letters (ij zit in i + j), cijfers, leestekens, munten,
 * wiskundige tekens en pijlen. Zo blijft een subset klein zonder dat een
 * Nederlandse avond ooit een leeg hokje oplevert.
 */
const TEKENS = [
  " !\"#$%&'()*+,-./",
  "0123456789:;<=>?@",
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  "[\\]^_`",
  "abcdefghijklmnopqrstuvwxyz",
  "{|}~",
  "ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØŒÙÚÛÜÝÞß",
  "àáâãäåæçèéêëìíîïðñòóôõöøœùúûüýþÿ",
  "€–—…×÷≤≥√←↑→↓↔",
  "•‘’“”„¡¿§©®°±µ¶·¼½¾",
].join("");

type FontRol = "display" | "body" | "mono";

interface FontOpdracht {
  bron: string;
  doel: string;
  rol: FontRol;
}

const FONTS: FontOpdracht[] = [
  {
    bron: "assets/bron/fonts/xband-rough.ttf",
    doel: "themas/widm/fonts/XbandRough.woff2",
    rol: "display",
  },
  {
    bron: "assets/bron/fonts/ocr-a-extended.ttf",
    doel: "themas/widm/fonts/OCRAExtended.woff2",
    rol: "mono",
  },
  {
    bron: "assets/bron/fonts/Recursive-Regular.ttf",
    doel: "themas/widm/fonts/Recursive-Regular.woff2",
    rol: "body",
  },
  {
    bron: "assets/bron/fonts/Recursive-Black.ttf",
    doel: "themas/widm/fonts/Recursive-Black.woff2",
    rol: "body",
  },
  {
    // HVD Poster is het vaste displayfont van De Trol Ontwaakt. Het blijft,
    // ook al is de subset groter dan het displaybudget: de outlines van dit
    // grungefont zijn nu eenmaal zwaar. Zie de uitzondering in de roadmap.
    bron: "assets/bron/fonts/HVD_Poster.ttf",
    doel: "themas/trol-ontwaakt/fonts/HVDPoster.woff2",
    rol: "display",
  },
  {
    bron: "assets/bron/fonts/Recursive-Regular.ttf",
    doel: "themas/trol-ontwaakt/fonts/Recursive-Regular.woff2",
    rol: "body",
  },
];

/** Budget per rol, uit de roadmap. */
const MAXIMUM_BYTES: Record<FontRol, number> = {
  display: 60 * 1024,
  body: 80 * 1024,
  mono: 40 * 1024,
};

const OFL_BRONNEN = [
  {
    bron: "assets/bron/fonts/OFL-Recursive.txt",
    doelen: [
      "themas/widm/fonts/OFL-Recursive.txt",
      "themas/trol-ontwaakt/fonts/OFL-Recursive.txt",
    ],
  },
];

interface BeeldOpdracht {
  bron: string;
  /** Leeg betekent: alleen een geoptimaliseerde kopie buiten de build. */
  doel: string;
  breedte: number;
  hoogte: number;
  kwaliteit: number;
  bewaar?: string;
}

const BEELDEN: BeeldOpdracht[] = [
  {
    bron: "widm-theme/widm-bg-image.webp",
    doel: "themas/widm/beelden/vingerafdruk.webp",
    breedte: 1200,
    hoogte: 675,
    kwaliteit: 82,
  },
  {
    bron: "widm-theme/achtergrond-algemeen.png",
    doel: "",
    breedte: 1600,
    hoogte: 2399,
    kwaliteit: 80,
    bewaar: "assets/bron/beelden/widm-papier.webp",
  },
  {
    bron: "trol-ontwaakt-theme/plague-texture.jpg",
    doel: "themas/trol-ontwaakt/beelden/plague-texture.webp",
    breedte: 720,
    hoogte: 720,
    kwaliteit: 72,
  },
  {
    bron: "trol-ontwaakt-theme/grunge-bg.png",
    doel: "",
    breedte: 512,
    hoogte: 512,
    kwaliteit: 65,
    bewaar: "assets/bron/beelden/grunge-overlay.webp",
  },
];

function schrijf(pad: string, data: Uint8Array | string): void {
  const volledig = join(wortel, pad);
  mkdirSync(resolve(volledig, ".."), { recursive: true });
  writeFileSync(volledig, data);
}

function kb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} kB`;
}

async function bouwFonts(): Promise<void> {
  console.log("Fonts subsetten naar WOFF2");

  for (const opdracht of FONTS) {
    const bron = readFileSync(join(wortel, opdracht.bron));
    const woff2 = await subsetFont(bron, TEKENS, {
      targetFormat: "woff2",
    });
    schrijf(opdracht.doel, woff2);

    const maximum = MAXIMUM_BYTES[opdracht.rol];
    const status = woff2.byteLength > maximum ? "boven budget" : "ok";
    console.log(
      `  ${opdracht.doel}: ${kb(woff2.byteLength)} (budget ${kb(maximum)}) ${status}`,
    );
    if (woff2.byteLength > maximum) {
      if (opdracht.doel.includes("HVDPoster")) {
        console.log(
          "    HVD Poster is het identity-font van De Trol Ontwaakt; het budget is hiervoor bewust losgelaten.",
        );
      } else {
        throw new Error(
          `${opdracht.doel} is groter dan het budget van ${kb(maximum)}.`,
        );
      }
    }
  }

  for (const ofl of OFL_BRONNEN) {
    const tekst = readFileSync(join(wortel, ofl.bron));
    for (const doel of ofl.doelen) schrijf(doel, tekst);
    console.log(`  ${ofl.doelen.length} keer ${ofl.bron.split("/").pop()} gekopieerd`);
  }
}

async function bouwBeelden(): Promise<void> {
  console.log("Beelden verkleinen naar WebP");

  for (const opdracht of BEELDEN) {
    const bestand = Bun.file(join(wortel, opdracht.bron)) as unknown as {
      image(): {
        resize(breedte: number, hoogte: number): {
          webp(opties: { quality: number }): { bytes(): Promise<Uint8Array> };
        };
      };
    };
    const webp = await bestand
      .image()
      .resize(opdracht.breedte, opdracht.hoogte)
      .webp({ quality: opdracht.kwaliteit })
      .bytes();
    const doel = opdracht.doel || (opdracht.bewaar as string);
    schrijf(doel, webp);
    console.log(`  ${doel}: ${kb(webp.byteLength)}`);
  }
}

await bouwFonts();
await bouwBeelden();
console.log("Klaar. Controleer de maten en commit de uitvoer.");
