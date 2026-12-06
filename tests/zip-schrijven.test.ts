import { describe, expect, test } from "bun:test";
import { leesWidmpakket } from "../src/core/widmpakket";
import { schrijfWidmpakket } from "../src/core/widmpakket-schrijven";
import { controleerZipNaam, schrijfZip } from "../src/core/zip-schrijven";

describe("zip schrijven", () => {
  test("schrijft een pakket dat de lezer terugleest", async () => {
    const bytes = schrijfWidmpakket({
      tekst: "# Pakket\nNaam => Test\n",
      code: "console.log('hallo');",
    });
    const inhoud = await leesWidmpakket(bytes);

    expect(inhoud.tekst).toContain("Naam => Test");
    expect(inhoud.code).toBe("console.log('hallo');");
  });

  test("bewaart extra bestanden byte voor byte", async () => {
    const data = new Uint8Array([0, 1, 2, 127, 255]);
    const bytes = schrijfWidmpakket({
      tekst: "# Pakket\nNaam => Test\n",
      bestanden: { "beelden/textuur.bin": data },
    });
    const inhoud = await leesWidmpakket(bytes);

    expect(inhoud.bestanden["beelden/textuur.bin"]).toEqual(data);
  });

  test("een leeg pakket zonder code blijft leesbaar", async () => {
    const bytes = schrijfWidmpakket({ tekst: "# Pakket\nNaam => Leeg\n" });
    const inhoud = await leesWidmpakket(bytes);

    expect(inhoud.code).toBeUndefined();
    expect(inhoud.tekst).toContain("Naam => Leeg");
  });

  test("weigert paden buiten het pakket", () => {
    expect(() => controleerZipNaam("../geheim.txt")).toThrow();
    expect(() => controleerZipNaam("/absoluut.txt")).toThrow();
    expect(() => controleerZipNaam("C:/Windows/win.ini")).toThrow();
    expect(() => controleerZipNaam("veilig/bestand.txt")).not.toThrow();
    expect(() =>
      schrijfZip([{ naam: "../x", data: new Uint8Array() }]),
    ).toThrow();
  });
});
