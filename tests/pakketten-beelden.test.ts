import { describe, expect, test } from "bun:test";
import {
  BEELD_MAX_BYTES,
  PAKKET_MAX_BYTES,
  controleerPakketBeeld,
  controleerPakketGrootte,
  isBeeldPad,
  isVeiligPakketPad,
  kiesPakketBeelden,
  losBeeldPadOp,
  mimeVoorBeeld,
} from "../src/core/pakketten/beelden";

const encoder = new TextEncoder();

function bytes(grootte: number): Uint8Array {
  return new Uint8Array(grootte);
}

describe("beeldregels", () => {
  test("herkent de toegestane beeldtypen", () => {
    expect(isBeeldPad("beelden/plattegrond.png")).toBe(true);
    expect(isBeeldPad("beelden/foto.JPEG")).toBe(true);
    expect(isBeeldPad("beelden/kaart.webp")).toBe(true);
    expect(isBeeldPad("beelden/animatie.gif")).toBe(true);
    expect(isBeeldPad("beelden/logo.svg")).toBe(true);
    expect(isBeeldPad("beelden/tekst.txt")).toBe(false);
    expect(isBeeldPad("beelden/film.mp4")).toBe(false);
  });

  test("geeft het juiste mime-type", () => {
    expect(mimeVoorBeeld("a.png")).toBe("image/png");
    expect(mimeVoorBeeld("a.jpg")).toBe("image/jpeg");
    expect(mimeVoorBeeld("a.jpeg")).toBe("image/jpeg");
    expect(mimeVoorBeeld("a.webp")).toBe("image/webp");
    expect(mimeVoorBeeld("a.gif")).toBe("image/gif");
    expect(mimeVoorBeeld("a.svg")).toBe("image/svg+xml");
    expect(mimeVoorBeeld("a.txt")).toBeUndefined();
  });

  test("weigert paden die buiten het pakket vallen", () => {
    expect(isVeiligPakketPad("beelden/ok.png")).toBe(true);
    expect(isVeiligPakketPad("./beelden/ok.png")).toBe(true);
    expect(isVeiligPakketPad("../buiten.png")).toBe(false);
    expect(isVeiligPakketPad("beelden/../../buiten.png")).toBe(false);
    expect(isVeiligPakketPad("/etc/pas.png")).toBe(false);
    expect(isVeiligPakketPad("C:/foto.png")).toBe(false);
    expect(isVeiligPakketPad("beelden\\foto.png")).toBe(true);
    expect(isVeiligPakketPad("")).toBe(false);
  });

  test("controleert per beeld het type en de grootte", () => {
    expect(controleerPakketBeeld("beelden/a.png", bytes(10))).toBeNull();
    expect(controleerPakketBeeld("beelden/a.txt", bytes(10))).toContain("png");
    expect(controleerPakketBeeld("../a.png", bytes(10))).toContain("pad");
    expect(
      controleerPakketBeeld("beelden/groot.png", bytes(BEELD_MAX_BYTES + 1)),
    ).toContain("10 MB");
  });

  test("bewaakt de pakketgrootte van 40 MB", () => {
    expect(controleerPakketGrootte(PAKKET_MAX_BYTES)).toBeNull();
    expect(controleerPakketGrootte(PAKKET_MAX_BYTES + 1)).toContain("40 MB");
  });
});

describe("beelden uit een pakket kiezen", () => {
  test("houdt alleen veilige beelden over en meldt de rest", () => {
    const uitkomst = kiesPakketBeelden({
      "pakket.widm": encoder.encode("# Pakket\nNaam => Test\n"),
      "beelden/plattegrond.svg": bytes(1024),
      "beelden/foto.webp": bytes(2048),
      "thema/textuur.png": bytes(100),
      "code/main.js": encoder.encode("app.css('')"),
      "beelden/te-groot.png": bytes(BEELD_MAX_BYTES + 1),
      "beelden/leesmij.txt": encoder.encode("geen beeld"),
    });

    expect(Object.keys(uitkomst.beelden).sort()).toEqual([
      "beelden/foto.webp",
      "beelden/plattegrond.svg",
    ]);
    expect(uitkomst.geweigerd.map((item) => item.pad).sort()).toEqual([
      "beelden/leesmij.txt",
      "beelden/te-groot.png",
    ]);
    expect(uitkomst.geweigerd.every((item) => item.reden.length > 0)).toBe(true);
    expect(uitkomst.totaal).toBe(2048 + 1024 + 100);
  });

  test("een leeg pakket levert geen beelden op", () => {
    expect(kiesPakketBeelden({})).toEqual({
      beelden: {},
      geweigerd: [],
      totaal: 0,
    });
  });
});

describe("beeldpad oplossen", () => {
  const adressen = {
    "beelden/plattegrond.svg": "blob:kaart",
  };

  test("vindt het adres ook met een andere schrijfwijze", () => {
    expect(losBeeldPadOp("beelden/plattegrond.svg", adressen)).toBe("blob:kaart");
    expect(losBeeldPadOp("./beelden/plattegrond.svg", adressen)).toBe("blob:kaart");
    expect(losBeeldPadOp("beelden\\plattegrond.svg", adressen)).toBe("blob:kaart");
  });

  test("weigert onveilige en onbekende paden", () => {
    expect(losBeeldPadOp("../geheim.png", adressen)).toBeUndefined();
    expect(losBeeldPadOp("/etc/pas.png", adressen)).toBeUndefined();
    expect(losBeeldPadOp("beelden/bestaat-niet.png", adressen)).toBeUndefined();
  });
});
