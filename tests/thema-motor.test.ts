import { describe, expect, test } from "bun:test";
import {
  THEMA_TOKEN_DEFINITIES,
  parseThema,
  type WidmThemaBestand,
} from "../src/core/formaten";
import { STANDAARD_THEMAS } from "../src/core/thema/standaard";
import { STANDAARD_THEMAS as MINIMALE_THEMAS } from "../src/core/thema/standaard/minimaal";
import {
  STANDAARD_THEMA_ID,
  ThemaOnbekendFout,
  isStandaardThema,
  laadStandaardThema,
} from "../src/core/thema/standaard-lader";
import {
  fontStack,
  themaVariabelen,
} from "../src/core/thema/css";
import { contrastVerhouding, kleurNaarHex } from "../src/core/thema/kleur";
import { meetContrast } from "../src/core/thema/contrast";
import {
  beeldBytes,
  controleerStandaardThemas,
  fontBytes,
} from "../src/core/thema/controle";
import { vindThemaBestand, vindThemaFonts } from "../src/core/thema/motor";
import { leesActiefThemaId } from "../src/core/thema/opslag";

function basisThema(): WidmThemaBestand {
  return structuredClone(laadStandaardThema("basis"));
}

describe("thema-variabelen", () => {
  test("elk token wordt een CSS-variabele", () => {
    const variabelen = themaVariabelen(basisThema());
    for (const definitie of THEMA_TOKEN_DEFINITIES) {
      if (
        definitie.type === "tekst" ||
        definitie.type === "pad" ||
        definitie.sleutel === "versie"
      ) {
        continue;
      }
      expect(variabelen[`--thema-${definitie.sleutel}`]).toBeDefined();
    }
    // Paden worden pas door de motor een object-URL; de variabelen bestaan wel.
    expect(variabelen["--thema-tekstuur-afbeelding"]).toBe("none");
    expect(variabelen["--thema-logo-afbeelding"]).toBe("none");
    expect(variabelen["--thema-achtergrond"]).toBe("#f7f4ed");
    expect(variabelen["--thema-font-kop"]).toBe("system-ui, sans-serif");
    expect(variabelen["--thema-radius"]).toBe("0.5rem");
    expect(variabelen["--thema-schaduw"]).toContain("0 1px 2px");
    expect(variabelen["--thema-tekstuur-modus"]).toBe("normal");
    expect(variabelen["--thema-tekstuur-dekking"]).toBe("0");
  });

  test("Nederlandse kleurnamen worden hexkleuren", () => {
    const thema = basisThema();
    thema.waarden.accent = "rood";
    expect(themaVariabelen(thema)["--thema-accent"]).toBe("#c0392b");
    expect(kleurNaarHex("GROEN")).toBe("#1f7a3f");
    expect(kleurNaarHex("#abc")).toBe("#aabbcc");
    expect(kleurNaarHex("kobalt")).toBeNull();
  });

  test("een fonttoken wordt een bruikbare stack", () => {
    expect(fontStack("Recursive")).toBe('"Recursive", system-ui, sans-serif');
    expect(fontStack("system-ui, sans-serif")).toBe("system-ui, sans-serif");
    expect(fontStack("serif")).toBe("serif");
  });

  test("schaduw en mengmodus volgen de keuzelijsten", () => {
    const thema = basisThema();
    thema.waarden.schaduw = "groot";
    thema.waarden["tekstuur-modus"] = "zacht-licht";
    const variabelen = themaVariabelen(thema);
    expect(variabelen["--thema-schaduw"]).toContain("0 18px 48px");
    expect(variabelen["--thema-tekstuur-modus"]).toBe("soft-light");
  });
});

describe("contrast", () => {
  test("zwart op wit is 21:1", () => {
    const ratio = contrastVerhouding("#000000", "#ffffff");
    expect(ratio).toBeCloseTo(21, 0);
  });

  test("de ingebouwde thema's halen elk verplicht paar", () => {
    for (const data of STANDAARD_THEMAS) {
      const uitkomsten = meetContrast(laadStandaardThema(data.id).waarden);
      const mislukt = uitkomsten.filter((uitkomst) => !uitkomst.voldoet);
      expect(mislukt, data.id).toEqual([]);
      expect(uitkomsten).toHaveLength(14);
    }
  });

  test("de standaardcontrole meldt geen fouten", () => {
    for (const { id, controle } of controleerStandaardThemas()) {
      expect(controle.fouten, id).toEqual([]);
      expect(controle.contrast.every((paar) => paar.voldoet), id).toBe(true);
    }
  });
});

describe("ingebouwde thema's", () => {
  test("de minimale set bevat alleen Klassiek en is de standaard", () => {
    expect(MINIMALE_THEMAS.map((thema) => thema.id)).toEqual(["widm"]);
    expect(MINIMALE_THEMAS[0]?.naam).toBe("Klassiek");
  });

  test("het eerste thema van de set is de standaard en de fallback", () => {
    expect(STANDAARD_THEMA_ID).toBe(STANDAARD_THEMAS[0]?.id ?? "basis");
  });

  test("basis, widm en trol-ontwaakt bestaan met hun publieke naam", () => {
    expect(STANDAARD_THEMAS.map((thema) => thema.id)).toEqual([
      "basis",
      "widm",
      "trol-ontwaakt",
    ]);
    expect(laadStandaardThema("widm").naam).toBe("Klassiek");
    expect(laadStandaardThema("trol-ontwaakt").naam).toBe("Trol Ontwaakt");
    expect(isStandaardThema("widm")).toBe(true);
    expect(isStandaardThema("eigen-1")).toBe(false);
  });

  test("een onbekend thema geeft een duidelijke fout", () => {
    expect(() => laadStandaardThema("bestaat-niet")).toThrow(ThemaOnbekendFout);
  });

  test("de thematekst leest zonder waarschuwingen", () => {
    for (const data of STANDAARD_THEMAS) {
      const paden = Object.keys(data.bestanden);
      const { diagnoses } = parseThema(data.tekst, { bestanden: paden });
      expect(diagnoses, data.id).toEqual([]);
    }
  });

  test("de fonts zijn gesubset en de beelden zijn verkleind", () => {
    const widm = laadStandaardThema("widm");
    expect(fontBytes(widm)).toBeLessThanOrEqual(250 * 1024);
    expect(vindThemaFonts(widm, "Recursive").map((font) => font.pad)).toEqual([
      "fonts/Recursive-Black.woff2",
      "fonts/Recursive-Regular.woff2",
    ]);

    const trol = laadStandaardThema("trol-ontwaakt");
    expect(vindThemaFonts(trol, "HVD Poster").map((font) => font.pad)).toEqual([
      "fonts/HVDPoster.woff2",
    ]);
    expect(beeldBytes(trol)).toBeLessThanOrEqual(800 * 1024);
    expect(vindThemaBestand(trol, "beelden/plague-texture.webp")).not.toBeNull();
  });

  test("de opslag valt zonder localStorage terug op de standaardset", () => {
    expect(leesActiefThemaId()).toBe(STANDAARD_THEMA_ID);
  });
});

describe("documentatie", () => {
  test("de tokentabel noemt elk token met zijn standaard", async () => {
    const docs = await Bun.file("docs/formaten/thema.md").text();
    for (const definitie of THEMA_TOKEN_DEFINITIES) {
      expect(docs, definitie.sleutel).toContain(`\`${definitie.sleutel}\``);
      expect(docs, `${definitie.sleutel} standaard`).toContain(
        String(definitie.standaard),
      );
    }
  });

  test("het voorbeeld in de roadmap leest zonder waarschuwing", async () => {
    const roadmap = await Bun.file("docs/roadmap/03-themas.md").text();
    const blok = roadmap.match(/```text\n(# Thema[\s\S]*?)```/);
    expect(blok).not.toBeNull();

    const { thema, diagnoses } = parseThema(blok?.[1] ?? "", {
      bestanden: [
        "fonts/HVDPoster.woff2",
        "fonts/Recursive-Regular.woff2",
        "beelden/plague-texture.webp",
      ],
    });
    expect(diagnoses).toEqual([]);
    expect(thema.naam).toBe("Trol Ontwaakt");
  });
});
