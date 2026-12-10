import { describe, expect, test } from "bun:test";
import { maakPaneelSleutel } from "../src/app/panelen";

describe("paneelsleutels", () => {
  test("dezelfde basis op verschillende pagina's botst niet", () => {
    const gebruikt = new Set<string>();
    expect(maakPaneelSleutel("/spelleider", "timer-kop", gebruikt)).toBe(
      "/spelleider::timer-kop",
    );
    expect(maakPaneelSleutel("/tool/timer", "timer-kop", gebruikt)).toBe(
      "/tool/timer::timer-kop",
    );
  });

  test("een dubbele basis krijgt een eigen nummer", () => {
    const gebruikt = new Set<string>();
    expect(maakPaneelSleutel("/hub", "kaart", gebruikt)).toBe("/hub::kaart");
    expect(maakPaneelSleutel("/hub", "kaart", gebruikt)).toBe("/hub::kaart#2");
    expect(maakPaneelSleutel("/hub", "kaart", gebruikt)).toBe("/hub::kaart#3");
  });

  test("een lege basis krijgt een vaste naam", () => {
    const gebruikt = new Set<string>();
    expect(maakPaneelSleutel("/hub/", "  ", gebruikt)).toBe("/hub::paneel");
  });

  test("dezelfde volgorde geeft dezelfde sleutels", () => {
    const eerste = new Set<string>();
    const tweede = new Set<string>();
    const a = [
      maakPaneelSleutel("/avond", "a", eerste),
      maakPaneelSleutel("/avond", "a", eerste),
    ];
    const b = [
      maakPaneelSleutel("/avond", "a", tweede),
      maakPaneelSleutel("/avond", "a", tweede),
    ];
    expect(a).toEqual(b);
  });
});
