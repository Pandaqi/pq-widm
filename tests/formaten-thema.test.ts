import { describe, expect, test } from "bun:test";
import {
  THEMA_DEFAULTS,
  leesWidmThema,
  parseThema,
  schrijfWidmThema,
  serialiseerThema,
  type WidmThemaBestand,
} from "../src/core/formaten";
import { schrijfZip } from "../src/core/zip-schrijven";

const VOORBEELD = `# Thema
Naam => Trol Ontwaakt
versie => 1
auteur => Tiamo
licentie => Eigen werk; zie LICENTIE.txt

achtergrond => #12100c
paneel => #1d1913
tekst => #ede3cf
accent => #a3b36a
font-kop => HVD Poster
font-body => Recursive
radius => 0.35rem
schaduw => groot
tekstuur => beelden/plague-texture.webp
tekstuur-dekking => 0,14
tekstuur-modus => zacht-licht
papier => #f4ecd8
papier-inkt => #1b1710
`;

describe("themaformaat", () => {
  test("leest een thema en vult ontbrekende tokens met de defaults", () => {
    const { thema, diagnoses } = parseThema(VOORBEELD);
    expect(diagnoses.filter((item) => item.ernst === "fout")).toEqual([]);
    expect(thema.naam).toBe("Trol Ontwaakt");
    expect(thema.waarden["achtergrond"]).toBe("#12100c");
    expect(thema.waarden["tekstuur-dekking"]).toBe(0.14);
    expect(thema.waarden["tekstuur-modus"]).toBe("zacht-licht");
    expect(thema.waarden["paneel-2"]).toBe(THEMA_DEFAULTS["paneel-2"]);
    expect(Object.keys(thema.waarden)).toHaveLength(
      Object.keys(THEMA_DEFAULTS).length,
    );
  });

  test("schrijft een volledig thema dat waarden-gelijk terugleest", () => {
    const eerste = parseThema(VOORBEELD).thema;
    const tekst = serialiseerThema(eerste);
    const tweede = parseThema(tekst).thema;
    expect(tweede).toEqual(eerste);
    expect(tekst).toContain("Naam => Trol Ontwaakt");
    expect(tekst).toContain("tekstuur-dekking => 0.14");
  });

  test("meldt een ongeldige kleur en een onbekende sleutel", () => {
    const { diagnoses } = parseThema(
      "# Thema\nNaam => Test\naccent => kobalt\nonbekend => ja\n",
    );
    expect(diagnoses.some((item) => item.code === "THEMA_KLEUR")).toBe(true);
    expect(
      diagnoses.some((item) => item.code === "THEMA_ONBEKENDE_SLEUTEL"),
    ).toBe(true);
  });

  test("een thema zonder # Thema of zonder naam is een fout", () => {
    expect(
      parseThema("Naam => Test\n").diagnoses.some(
        (item) => item.code === "THEMA_GEEN_THEMA",
      ),
    ).toBe(true);
    expect(
      parseThema("# Thema\naccent => #fff\n").diagnoses.some(
        (item) => item.code === "THEMA_NAAM",
      ),
    ).toBe(true);
  });

  test("een toekomstige versie waarschuwt maar blijft leesbaar", () => {
    const { thema, diagnoses } = parseThema(
      "# Thema\nNaam => Test\nversie => 2\n",
    );
    expect(thema.versie).toBe(2);
    expect(diagnoses.some((item) => item.code === "THEMA_VERSIE")).toBe(true);
  });

  test("een thema-zip met font, licentie en css leest en schrijft round-trip", async () => {
    const thema: WidmThemaBestand = {
      naam: "Testthema",
      versie: 1,
      waarden: { ...THEMA_DEFAULTS, "font-kop": "Testfont" },
      extra: {},
      bestanden: {
        "fonts/Testfont.woff2": new Uint8Array([1, 2, 3, 4]),
      },
      licentie: "Eigen werk.",
      css: "body { color: red; }",
    };

    const bytes = schrijfWidmThema(thema);
    const gelezen = await leesWidmThema(bytes);
    const fouten = gelezen.diagnoses.filter((item) => item.ernst === "fout");

    expect(fouten).toEqual([]);
    expect(gelezen.thema.naam).toBe("Testthema");
    expect(gelezen.thema.css).toBe("body { color: red; }");
    expect(gelezen.thema.licentie).toBe("Eigen werk.");
    expect(gelezen.thema.bestanden["fonts/Testfont.woff2"]).toEqual(
      new Uint8Array([1, 2, 3, 4]),
    );
    expect(serialiseerThema(gelezen.thema)).toBe(serialiseerThema(thema));
  });

  test("een zip zonder thema.txt geeft een Nederlandse fout", async () => {
    const bytes = schrijfZip([
      { naam: "los.txt", data: new TextEncoder().encode("geen thema") },
    ]);
    const gelezen = await leesWidmThema(bytes);
    expect(
      gelezen.diagnoses.some(
        (item) => item.code === "THEMA_BESTAND_ONTBREEKT",
      ),
    ).toBe(true);
  });
});
