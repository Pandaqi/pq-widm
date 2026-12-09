import { describe, expect, test } from "bun:test";
import {
  MEDIA_MAX_BYTES,
  MEDIA_PAKKET_MAX_BYTES,
  controleerMediaBestand,
  fotomuurItems,
  isMediaPad,
  kiesMediaBestanden,
  leesMediaLeesmij,
  leesVtt,
  mediaDefinitieVanWaarden,
  mediaLicentieWaarschuwingen,
  mediaMime,
  mediaOntbreekt,
  mediaTekstAlternatief,
  ondertitelBij,
  vttTranscript,
  type MediaDefinitie,
} from "../src/core/media";
import {
  isPortofoonState,
  maakPortofoonState,
  portofoonProjectie,
  stuurPortofoonBericht,
  stuurPortofoonBijlage,
  type PortofoonDefinitie,
} from "../src/core/portofoon";

const encoder = new TextEncoder();

function bytes(grootte: number): Uint8Array {
  return new Uint8Array(grootte);
}

function legeDefinitie(): MediaDefinitie {
  return {
    toolId: "media",
    naam: "Media",
    leader: "",
    muziek: "",
    geluid: "",
    volume: 70,
    ondertitels: "",
    sfeer: "donker",
    duur: 0,
    automatisch: false,
    loop: false,
    doel: "Scherm",
    momenten: [],
    problemen: [],
    waarschuwingen: [],
  };
}

describe("mediaformaten", () => {
  test("herkent video, audio, ondertitels en beeld", () => {
    expect(isMediaPad("media/leader.mp4")).toBe(true);
    expect(isMediaPad("media/leader.webm")).toBe(true);
    expect(isMediaPad("media/intro.mp3")).toBe(true);
    expect(isMediaPad("media/intro.OGG")).toBe(true);
    expect(isMediaPad("media/geluid.wav")).toBe(true);
    expect(isMediaPad("media/leader.vtt")).toBe(true);
    expect(isMediaPad("media/foto/poster.webp")).toBe(true);
    expect(isMediaPad("media/foto/poster.jpeg")).toBe(true);
    expect(isMediaPad("media/leader.txt")).toBe(false);
    expect(mediaMime("media/leader.mp4")).toBe("video/mp4");
    expect(mediaMime("media/leader.vtt")).toBe("text/vtt");
  });

  test("weigert een verkeerd type, een onveilig pad en een te groot bestand", () => {
    expect(controleerMediaBestand("media/a.mp4", bytes(10))).toBeNull();
    expect(controleerMediaBestand("media/a.txt", bytes(10))).toContain("MP4");
    expect(controleerMediaBestand("../a.mp4", bytes(10))).toContain("pad");
    expect(
      controleerMediaBestand("media/groot.mp4", bytes(MEDIA_MAX_BYTES + 1)),
    ).toContain("50 MB");
  });

  test("kiest alleen media uit de mediamap", () => {
    const uitkomst = kiesMediaBestanden({
      "pakket.widm": encoder.encode("# Pakket\nNaam => Test\n"),
      "media/leader.mp4": bytes(2048),
      "media/intro.mp3": bytes(1024),
      "media/LEESMIJ.txt": encoder.encode("leader.mp4\nBron: eigen\nLicentie: eigen\n"),
      "media/leader.txt": encoder.encode("geen media"),
      "beelden/kaart.png": bytes(10),
    });
    expect(Object.keys(uitkomst.media).sort()).toEqual([
      "media/intro.mp3",
      "media/leader.mp4",
    ]);
    expect(uitkomst.geweigerd.map((item) => item.pad)).toEqual([
      "media/leader.txt",
    ]);
    expect(uitkomst.totaal).toBe(3072);
  });

  test("bewaakt de pakketgrens van 200 MB", () => {
    expect(
      kiesMediaBestanden({ "media/leader.mp4": bytes(MEDIA_PAKKET_MAX_BYTES + 1) })
        .fouten.join(" "),
    ).toContain("200 MB");
  });
});

describe("externe media", () => {
  test("waarschuwt dat een externe bron niet offline werkt", () => {
    const definitie = mediaDefinitieVanWaarden(
      { leader: "https://voorbeeld.nl/leader.mp4" },
      [],
      { toolId: "media", naam: "Media" },
    );
    expect(definitie.waarschuwingen.join(" ")).toContain("Externe media");
  });
});

describe("rechten en herkomst", () => {
  test("leest de leesmij en waarschuwt per ontbrekende bron", () => {
    const leesmij = leesMediaLeesmij(
      "leader.mp4\nBron: eigen camera\nLicentie: eigen werk\n\nintro.mp3\nLicentie: CC0\n",
    );
    expect(leesmij.get("leader.mp4")?.bron).toContain("eigen camera");

    expect(
      mediaLicentieWaarschuwingen(["media/leader.mp4"], undefined).length,
    ).toBe(1);
    expect(
      mediaLicentieWaarschuwingen(["media/leader.mp4"], leesmij).join(" "),
    ).toContain("intro.mp3");
    expect(
      mediaLicentieWaarschuwingen(
        ["media/leader.mp4"],
        leesMediaLeesmij("leader.mp4\nBron: eigen\nLicentie: eigen\n"),
      ),
    ).toEqual([]);
  });

  test("een ontbrekend bestand geeft een plaatsaanduiding", () => {
    const definitie = {
      ...legeDefinitie(),
      leader: "media/leader.mp4",
      muziek: "media/intro.mp3",
      geluid: "media/gong.mp3",
      ondertitels: "media/leader.vtt",
      momenten: [
        {
          id: "de-brief",
          naam: "De brief",
          soort: "Molbrief" as const,
          beeld: "media/foto/brief.webp",
          video: "",
          tekst: "Lees de brief.",
          alt: "Een gesloten envelop",
          op: 5000,
          duur: 0,
        },
      ],
    };
    const plaatsen = mediaOntbreekt(definitie, ["media/intro.mp3"]);
    expect(plaatsen.map((item) => item.pad).sort()).toEqual([
      "media/foto/brief.webp",
      "media/gong.mp3",
      "media/leader.mp4",
      "media/leader.vtt",
    ]);
    expect(plaatsen[0]!.melding).toContain("media/");
    expect(
      mediaOntbreekt(definitie, [
        "media/leader.mp4",
        "media/intro.mp3",
        "media/gong.mp3",
        "media/leader.vtt",
        "media/foto/brief.webp",
      ]),
    ).toEqual([]);
  });
});

describe("ondertitels", () => {
  test("leest WebVTT en vindt de regel bij een tijd", () => {
    const vtt = `WEBVTT

00:00:01.000 --> 00:00:04.000
Welkom bij de avond.

00:00:05.500 --> 00:00:07.250
De <b>mol</b> kijkt mee.
`;
    const { cues, fouten } = leesVtt(vtt);
    expect(fouten).toEqual([]);
    expect(cues).toHaveLength(2);
    expect(ondertitelBij(cues, 2000)?.tekst).toBe("Welkom bij de avond.");
    expect(ondertitelBij(cues, 6000)?.tekst).toBe("De mol kijkt mee.");
    expect(ondertitelBij(cues, 8000)).toBeUndefined();
    expect(vttTranscript(cues)).toContain("Welkom bij de avond.");
    expect(vttTranscript(cues)).toContain("De mol kijkt mee.");
  });

  test("een bestand zonder WEBVTT-kop is ongeldig", () => {
    const { cues, fouten } = leesVtt("00:00:01.000 --> 00:00:02.000\nHoi");
    expect(cues).toEqual([]);
    expect(fouten.length).toBeGreaterThan(0);
  });

  test("een tekstalternatief noemt de leader, muziek en ondertitels", () => {
    const tekst = mediaTekstAlternatief(
      {
        ...legeDefinitie(),
        leader: "media/leader.mp4",
        muziek: "media/intro.mp3",
        geluid: "media/gong.mp3",
        ondertitels: "media/leader.vtt",
        momenten: [
          {
            id: "de-brief",
            naam: "De brief",
            soort: "Molbrief" as const,
            beeld: "media/foto/brief.webp",
            video: "",
            tekst: "Lees de brief.",
            alt: "Een gesloten envelop",
            op: 5000,
            duur: 0,
          },
        ],
      },
      [{ start: 0, eind: 1000, tekst: "Welkom." }],
    );
    expect(tekst).toContain("leader.mp4");
    expect(tekst).toContain("intro.mp3");
    expect(tekst).toContain("gong.mp3");
    expect(tekst).toContain("Een gesloten envelop");
    expect(tekst).toContain("Welkom.");
  });
});

describe("de fotomuur", () => {
  test("toont inzendingen en pakketfoto's zonder upload", () => {
    const items = fotomuurItems(
      [
        {
          id: "inzending-1",
          speler: "Noor",
          bestandsnaam: "deur.jpg",
          type: "image/jpeg",
        },
        {
          id: "inzending-2",
          speler: "Bram",
          bestandsnaam: "gang.mp4",
          type: "video/mp4",
        },
      ],
      [
        "media/foto/poster.webp",
        "media/intro.mp3",
        "media/leader.mp4",
        "media/foto/film.webm",
      ],
    );
    expect(items).toHaveLength(4);
    const inzending = items.find((item) => item.id === "inzending-1")!;
    const video = items.find((item) => item.id === "inzending-2")!;
    const pakket = items.find((item) => item.bron === "media/foto/poster.webp")!;
    expect(inzending.alt).toBe("Foto van Noor: deur.jpg");
    expect(video.alt).toBe("Video van Bram: gang.mp4");
    expect(pakket.alt).toBe("Foto uit het pakket: poster.webp");
    expect(items.find((item) => item.bron === "media/foto/film.webm")!.alt).toBe(
      "Video uit het pakket: film.webm",
    );
    expect(items.map((item) => item.bron)).not.toContain("media/leader.mp4");
    expect(items.map((item) => item.bron)).not.toContain("media/intro.mp3");
    expect(items.map((item) => item.soort).sort()).toEqual([
      "beeld",
      "beeld",
      "video",
      "video",
    ]);
    expect(items.find((item) => item.speler === "Noor")?.alt).toContain("Noor");
    expect(items.map((item) => item.bron)).toContain("media/foto/poster.webp");
  });
});

describe("media in de portofoon", () => {
  function portofoon(afbeeldingen = true, video = true, audio = true): PortofoonDefinitie {
    return {
      toolId: "portofoon",
      toolNaam: "Portofoon",
      naam: "Kanaal",
      kanaal: "pq-widm-test",
      anoniem: false,
      maximaleBerichten: 0,
      geschiedenis: 5,
      afbeeldingen,
      video,
      audio,
      moderatie: true,
      snelheid: 20,
      problemen: [],
    };
  }

  test("een foto met een tekstalternatief komt in de chat", () => {
    const definitie = portofoon();
    const state = maakPortofoonState(definitie, ["Noor"], 0);

    const uitkomst = stuurPortofoonBijlage(
      definitie,
      state,
      "Noor",
      { bestandsnaam: "deur.jpg", type: "image/jpeg", bytes: 2048, alt: "De blauwe deur" },
      "Kijk hier",
      1000,
    );
    expect(uitkomst.uitslag).toBe("ok");
    expect(isPortofoonState(uitkomst.state)).toBe(true);
    const bericht = uitkomst.state.berichten.at(-1);
    expect(bericht?.bijlage?.alt).toBe("De blauwe deur");
    expect(bericht?.tekst).toBe("Kijk hier");

    const projectie = portofoonProjectie(definitie, uitkomst.state, "Noor");
    expect(projectie.berichten.at(-1)?.bijlage?.bestandsnaam).toBe("deur.jpg");
  });

  test("de sleutels, de limiet en het alternatief zijn verplicht", () => {
    const dicht = portofoon(false, false, false);
    const state = maakPortofoonState(dicht, ["Noor"], 0);
    expect(
      stuurPortofoonBijlage(
        dicht,
        state,
        "Noor",
        { bestandsnaam: "deur.jpg", type: "image/jpeg", bytes: 2048, alt: "Deur" },
        "",
        1000,
      ).uitslag,
    ).toBe("nietToegestaan");

    const open = portofoon();
    expect(
      stuurPortofoonBijlage(
        open,
        state,
        "Noor",
        {
          bestandsnaam: "groot.mp4",
          type: "video/mp4",
          bytes: MEDIA_MAX_BYTES + 1,
          alt: "Grote film",
        },
        "",
        1000,
      ).uitslag,
    ).toBe("teGroot");

    expect(
      stuurPortofoonBijlage(
        open,
        state,
        "Noor",
        { bestandsnaam: "deur.jpg", type: "image/jpeg", bytes: 2048, alt: "" },
        "",
        1000,
      ).uitslag,
    ).toBe("geenAlt");

    expect(
      stuurPortofoonBijlage(
        open,
        state,
        "Noor",
        { bestandsnaam: "deur.txt", type: "text/plain", bytes: 20, alt: "Tekst" },
        "",
        1000,
      ).uitslag,
    ).toBe("geenMedia");
  });

  test("een video en audio werken met hun eigen sleutel", () => {
    const definitie = portofoon();
    const state = maakPortofoonState(definitie, ["Noor"], 0);
    expect(
      stuurPortofoonBijlage(
        definitie,
        state,
        "Noor",
        { bestandsnaam: "gang.webm", type: "video/webm", bytes: 100, alt: "De gang" },
        "",
        1000,
      ).uitslag,
    ).toBe("ok");
    expect(
      stuurPortofoonBijlage(
        definitie,
        state,
        "Noor",
        { bestandsnaam: "stem.ogg", type: "audio/ogg", bytes: 100, alt: "Een stem" },
        "",
        1000,
      ).uitslag,
    ).toBe("ok");
  });

  test("een gewoon tekstbericht blijft werken", () => {
    const definitie = portofoon();
    const state = maakPortofoonState(definitie, ["Noor"], 0);
    expect(stuurPortofoonBericht(definitie, state, "Noor", "Hallo", 1000).uitslag).toBe(
      "ok",
    );
  });
});
