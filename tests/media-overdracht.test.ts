import { describe, expect, test } from "bun:test";
import {
  MEDIA_CHUNK_BYTES,
  MediaOntvanger,
  deelMediaBestand,
  begrensMediaProjectie,
  isMediaChunk,
  isMediaProjectie,
  magMediaBestandVan,
  maakMediaProjectie,
  onverzondenBestanden,
  maakMediaState,
  mediaDefinitieVanWaarden,
  vanBase64,
  naarBase64,
  type MediaChunk,
} from "../src/core/media";

const definitie = mediaDefinitieVanWaarden(
  { naam: "De opening", leader: "media/leader.mp4" },
  [],
  { toolId: "media", naam: "Media" },
);

describe("media over de kamer", () => {
  test("splitst een bestand en zet het weer heel", () => {
    const bytes = new Uint8Array(70_000);
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = index % 251;
    }
    const delen = deelMediaBestand(
      {
        id: "pakket:media/leader.mp4",
        naam: "leader.mp4",
        mime: "video/mp4",
        bytes: bytes.length,
      },
      bytes,
    );
    expect(delen).toHaveLength(3);
    expect(delen[0]!.deel).toBe(0);
    expect(delen[2]!.deel).toBe(2);
    expect(delen.every((deel) => deel.totaal === 3)).toBe(true);
    expect(delen.every((deel) => isMediaChunk(deel))).toBe(true);
    expect(
      delen.every((deel) => deel.data.length <= Math.ceil(MEDIA_CHUNK_BYTES * 1.34)),
    ).toBe(true);

    const ontvanger = new MediaOntvanger();
    expect(ontvanger.voegToe(delen[1]!)).toBeNull();
    expect(ontvanger.voegToe(delen[2]!)).toBeNull();
    const uit = ontvanger.voegToe(delen[0]!);
    expect(uit).not.toBeNull();
    expect(uit!.length).toBe(bytes.length);
    expect([...uit!]).toEqual([...bytes]);
  });

  test("negeert een dubbele of kapotte chunk", () => {
    const bytes = new Uint8Array([1, 2, 3, 4]);
    const [deel] = deelMediaBestand(
      { id: "inzending:a", naam: "a.jpg", mime: "image/jpeg", bytes: 4 },
      bytes,
      2,
    );
    expect(deel).toBeDefined();
    const ontvanger = new MediaOntvanger();
    expect(ontvanger.voegToe(deel!)).toBeNull();
    expect(ontvanger.voegToe(deel!)).toBeNull();
    expect(ontvanger.voegToe({ ...deel!, deel: 2 })).toBeNull();
    expect(
      ontvanger.voegToe({ ...deel!, data: "geen base64!" }),
    ).toBeNull();
    expect(
      isMediaChunk({ ...deel!, bytes: 100 * 1024 * 1024 }),
    ).toBe(false);
  });

  test("weigert een bestand boven de mediagrens", () => {
    const teGroot = new Uint8Array(50 * 1024 * 1024 + 1);
    const delen = deelMediaBestand(
      { id: "pakket:media/groot.mp4", naam: "groot.mp4", mime: "video/mp4", bytes: teGroot.length },
      teGroot,
    );
    expect(delen).toHaveLength(0);
  });

  test("alleen de spelleider mag een mediabestand sturen", () => {
    expect(magMediaBestandVan("host", "host", false)).toBe(true);
    expect(magMediaBestandVan("speler", "host", false)).toBe(false);
    expect(magMediaBestandVan("speler", "", false)).toBe(false);
    expect(magMediaBestandVan("speler", "host", true)).toBe(true);
  });

  test("stuurt alleen bestanden die dit scherm nog niet heeft", () => {
    const bestanden = [
      { id: "pakket:media/leader.mp4", naam: "leader.mp4", mime: "video/mp4", bytes: 100 },
      { id: "inzending:1", naam: "foto.jpg", mime: "image/jpeg", bytes: 50 },
    ];
    expect(onverzondenBestanden(bestanden, new Set())).toEqual(bestanden);
    expect(
      onverzondenBestanden(
        bestanden,
        new Set(["pakket:media/leader.mp4:100"]),
      ),
    ).toEqual([bestanden[1]!]);
    expect(
      onverzondenBestanden(
        bestanden,
        new Set(["pakket:media/leader.mp4:100", "inzending:1:50"]),
      ),
    ).toEqual([]);
  });

  test("houdt de fotomuur onder het budget en telt alles", () => {
    const items = Array.from({ length: 500 }, (_, index) => ({
      id: `inzending-${index}`,
      speler: "Tiamo",
      bestandsnaam: `foto-${index}.jpg`,
      soort: "beeld" as const,
      alt: `Foto van Tiamo: foto-${index}.jpg`,
      bron: "inzending",
    }));
    const bestanden = items.map((item, index) => ({
      id: `inzending:${item.id}`,
      naam: item.bestandsnaam,
      mime: "image/jpeg",
      bytes: 1000 + index,
    }));
    const projectie = maakMediaProjectie(
      definitie,
      maakMediaState(definitie),
      { fotomuur: items, bestanden },
    );
    const begrensd = begrensMediaProjectie(projectie, 10_000);
    expect(
      new TextEncoder().encode(JSON.stringify(begrensd)).byteLength,
    ).toBeLessThanOrEqual(10_000);
    expect(begrensd.fotomuurTotaal).toBe(500);
    expect(begrensd.fotomuur!.length).toBeGreaterThan(0);
    expect(begrensd.fotomuur!.length).toBeLessThan(500);
    expect(begrensd.fotomuur!.at(-1)!.id).toBe("inzending-499");
    const ids = new Set(begrensd.bestanden!.map((bestand) => bestand.id));
    for (const item of begrensd.fotomuur!) {
      expect(ids.has(`inzending:${item.id}`)).toBe(true);
    }
  });

  test("base64 heen en weer geeft dezelfde bytes", () => {
    const bytes = new Uint8Array([0, 1, 127, 128, 255]);
    const tekst = naarBase64(bytes);
    expect([...vanBase64(tekst)!]).toEqual([...bytes]);
  });

  test("een mediaprojectie met fotomuur en bestanden is geldig", () => {
    const projectie = maakMediaProjectie(
      definitie,
      maakMediaState(definitie),
      {
        installatieId: "media-proef",
        fotomuur: [
          {
            id: "inzending-1",
            speler: "Noor",
            bestandsnaam: "deur.jpg",
            soort: "beeld",
            alt: "Foto van Noor: deur.jpg",
            bron: "inzending",
          },
        ],
        bestanden: [
          {
            id: "pakket:media/leader.mp4",
            naam: "leader.mp4",
            mime: "video/mp4",
            bytes: 100,
          },
        ],
      },
    );
    expect(isMediaProjectie(projectie)).toBe(true);
    expect(projectie.fotomuur).toHaveLength(1);
    expect(projectie.bestanden).toHaveLength(1);
    expect(
      isMediaProjectie({
        ...projectie,
        bestanden: [{ id: "x", naam: "x", mime: "video/mp4", bytes: -1 }],
      }),
    ).toBe(false);
    expect(
      isMediaProjectie({
        ...projectie,
        fotomuur: [{ id: "x" }],
      }),
    ).toBe(false);
  });
});
