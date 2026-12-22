import {
  fontFamilieVanBestand,
  type WidmThemaBestand,
} from "../formaten/thema";
import { normaliseer } from "../widm/normaliseer";
import { themaVariabelen } from "./css";
import { isDonker } from "./kleur";
import { STANDAARD_THEMAS } from "./standaard";

/**
 * De themamotor. Zet tokens als CSS-variabelen op het document, laadt de fonts
 * uit het thema als `FontFace`, hangt de textuur als losse laag achter de
 * inhoud en laadt `thema.css` na de tokens.
 *
 * Alles wat de motor maakt, wordt door `stop()` weer opgeruimd: object-URL's,
 * fonts, het stijlblok en de textuurlaag. Zo lekt een themawissel niets.
 */

const FONT_EXTENSIES = /\.(woff2?|ttf|otf)$/i;
const BEELD_EXTENSIES = /\.(webp|png|jpe?g|gif)$/i;
const FONT_TOKENS = ["font-kop", "font-body", "font-cijfers"] as const;

const SYSTEEMFONTS = new Set([
  "system-ui",
  "sans-serif",
  "serif",
  "monospace",
  "cursive",
  "fantasy",
]);

export interface ThemaToepassing {
  thema: WidmThemaBestand;
  /** Wordt klaar als alle fonts geladen of overgeslagen zijn. */
  klaar: Promise<void>;
  stop(): void;
}

export interface FontLading {
  klaar: Promise<void>;
  stop(): void;
}

function mimeVoor(pad: string): string {
  const extensie = pad.split(".").pop()?.toLowerCase() ?? "";
  switch (extensie) {
    case "webp":
      return "image/webp";
    case "png":
      return "image/png";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "gif":
      return "image/gif";
    case "woff2":
      return "font/woff2";
    case "woff":
      return "font/woff";
    case "ttf":
      return "font/ttf";
    case "otf":
      return "font/otf";
    default:
      return "application/octet-stream";
  }
}

function bufferVan(bytes: Uint8Array): ArrayBuffer {
  return bytes.slice().buffer as ArrayBuffer;
}

/** Zoekt een bestand in het thema op pad, ongeacht hoofdletters of streepjes. */
export function vindThemaBestand(
  thema: WidmThemaBestand,
  pad: string,
): Uint8Array | null {
  const doel = normaliseer(pad.replace(/\\/g, "/"));
  if (!doel || doel === "geen") return null;
  for (const [naam, bytes] of Object.entries(thema.bestanden)) {
    if (normaliseer(naam.replace(/\\/g, "/")) === doel) return bytes;
  }
  return null;
}

/** Zoekt alle fontbestanden die bij een familienaam horen, met hun gewicht. */
export function vindThemaFonts(
  thema: WidmThemaBestand,
  familie: string,
): Array<{ pad: string; bytes: Uint8Array; gewicht: string }> {
  const doel = normaliseer(familie.replace(/["']/g, ""));
  if (!doel) return [];

  const uit: Array<{ pad: string; bytes: Uint8Array; gewicht: string }> = [];
  for (const [pad, bytes] of Object.entries(thema.bestanden)) {
    if (!FONT_EXTENSIES.test(pad)) continue;
    const bestandsnaam = (pad.split("/").pop() ?? pad).replace(
      /\.[a-z0-9]+$/i,
      "",
    );
    if (
      normaliseer(bestandsnaam) !== doel &&
      normaliseer(fontFamilieVanBestand(pad)) !== doel
    ) {
      continue;
    }
    uit.push({ pad, bytes, gewicht: gewichtVanBestand(pad) });
  }
  return uit;
}

function gewichtVanBestand(pad: string): string {
  const naam = pad.toLowerCase();
  if (naam.includes("black") || naam.includes("extrabold")) return "900";
  if (naam.includes("bold")) return "700";
  if (naam.includes("semibold")) return "600";
  if (naam.includes("light")) return "300";
  return "400";
}

const geladenFonts = new Map<string, FontFace>();

/**
 * Laadt de fonts van een thema in het document. Dezelfde familie en hetzelfde
 * gewicht worden maar één keer geladen; een tweede thema met hetzelfde font
 * deelt dus het bestaande `FontFace`.
 */
export function laadThemaFonts(thema: WidmThemaBestand): FontLading {
  const eigen: Array<{ sleutel: string; face: FontFace }> = [];

  const klaar = (async () => {
    if (typeof document === "undefined" || !document.fonts) return;

    for (const token of FONT_TOKENS) {
      const familie = String(thema.waarden[token] ?? "").trim();
      if (
        !familie ||
        familie.includes(",") ||
        SYSTEEMFONTS.has(familie.toLowerCase())
      ) {
        continue;
      }

      for (const font of vindThemaFonts(thema, familie)) {
        const sleutel = `${familie.toLowerCase()}|${font.gewicht}`;
        if (geladenFonts.has(sleutel)) continue;

        try {
          const face = new FontFace(familie, bufferVan(font.bytes), {
            weight: font.gewicht,
            display: "swap",
          });
          document.fonts.add(face);
          geladenFonts.set(sleutel, face);
          eigen.push({ sleutel, face });
          await face.load();
        } catch {
          // Een beschadigd font mag het thema niet tegenhouden; de
          // systeemfallback uit de fontstack neemt het over.
        }
      }
    }
  })();

  return {
    klaar,
    stop() {
      for (const { sleutel, face } of eigen) {
        try {
          document.fonts.delete(face);
        } catch {
          // Het document is misschien al weg; dan valt er niets op te ruimen.
        }
        if (geladenFonts.get(sleutel) === face) geladenFonts.delete(sleutel);
      }
    },
  };
}

function maakObjectUrl(bytes: Uint8Array, pad: string): string {
  return URL.createObjectURL(new Blob([bytes as BlobPart], { type: mimeVoor(pad) }));
}

/**
 * Past een thema toe op het document en geeft een handle terug waarmee je het
 * weer opruimt. Een ongeldig thema komt hier nooit: de parser en de editor
 * houden dat tegen.
 */
let merkletterGeladen = false;

/**
 * Het standaardthema schrijft in "PQ Recursive". Die letter zit al in het
 * ingebouwde thema Klassiek, dus we gebruiken dezelfde bytes en niet een kopie.
 */
function laadMerkletter(): void {
  if (merkletterGeladen || typeof FontFace === "undefined" || !document.fonts) return;
  merkletterGeladen = true;
  const bron = STANDAARD_THEMAS.find((thema) => thema.id === "widm")?.bestanden;
  for (const [naam, gewicht] of [
    ["Regular", "100 600"],
    ["Black", "601 1000"],
  ] as const) {
    const data = bron?.[`fonts/Recursive-${naam}.woff2`];
    if (!data) continue;
    const bytes = Uint8Array.from(atob(data), (teken) => teken.charCodeAt(0));
    const face = new FontFace("PQ Recursive", bytes, { weight: gewicht });
    document.fonts.add(face);
    // Lukt het niet, dan blijft de systeemletter staan.
    face.load().catch(() => {});
  }
}

export function pasThemaToe(thema: WidmThemaBestand): ThemaToepassing {
  if (typeof document !== "undefined") laadMerkletter();
  const wortel = document.documentElement;
  const variabelen = themaVariabelen(thema);

  const urlLijst: string[] = [];
  const extra: HTMLElement[] = [];

  for (const [naam, waarde] of Object.entries(variabelen)) {
    wortel.style.setProperty(naam, waarde);
  }
  wortel.style.colorScheme = isDonker(
    thema.waarden.achtergrond ?? "#000000",
  )
    ? "dark"
    : "light";

  const tekstuurPad = String(thema.waarden.tekstuur ?? "geen");
  if (normaliseer(tekstuurPad) !== "geen") {
    const bytes = vindThemaBestand(thema, tekstuurPad);
    if (bytes) {
      const url = maakObjectUrl(bytes, tekstuurPad);
      urlLijst.push(url);
      wortel.style.setProperty("--thema-tekstuur-afbeelding", `url("${url}")`);
    }
  }

  const logoPad = String(thema.waarden.logo ?? "geen");
  let heeftLogo = false;
  if (normaliseer(logoPad) !== "geen") {
    const bytes = vindThemaBestand(thema, logoPad);
    if (bytes) {
      const url = maakObjectUrl(bytes, logoPad);
      urlLijst.push(url);
      wortel.style.setProperty("--thema-logo-afbeelding", `url("${url}")`);
      heeftLogo = true;
    }
  }

  wortel.toggleAttribute("data-heeft-logo", heeftLogo);

  if (document.body) {
    const laag = document.createElement("div");
    laag.className = "thema-tekstuur";
    laag.setAttribute("aria-hidden", "true");
    document.body.append(laag);
    extra.push(laag);
  }

  if (thema.css && thema.css.trim()) {
    const stijl = document.createElement("style");
    stijl.dataset.themaCss = "";
    stijl.textContent = thema.css;
    document.head.append(stijl);
    extra.push(stijl);
  }

  const fonts = laadThemaFonts(thema);

  return {
    thema,
    klaar: fonts.klaar,
    stop() {
      fonts.stop();
      for (const url of urlLijst) URL.revokeObjectURL(url);
      for (const element of extra) element.remove();
    },
  };
}

/** Houdt bij of een thema beeldbestanden meebrengt die de motor kan tonen. */
export function themaBeelden(thema: WidmThemaBestand): string[] {
  return Object.keys(thema.bestanden).filter((pad) =>
    BEELD_EXTENSIES.test(pad),
  );
}

export function themaFonts(thema: WidmThemaBestand): string[] {
  return Object.keys(thema.bestanden).filter((pad) => FONT_EXTENSIES.test(pad));
}
