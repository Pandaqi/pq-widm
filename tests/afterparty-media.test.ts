import { describe, expect, test } from "bun:test";
import { verzamelAfterpartyMedia } from "../src/app/afterparty-media";
import {
  maakInzendingState,
  voegInzendingToe,
  type Inzending,
  type InzendingDefinitie,
} from "../src/core/inzending";
import { maakHoofdkwartierState } from "../src/core/hoofdkwartier";
import { hoofdkwartierDefinitieVanWaarden } from "../src/core/hoofdkwartier/definitie";
import { maakSessie } from "../src/core/sessie/cyclus";
import type { WidmSessieBestand } from "../src/core/formaten/sessie";

const WIDM = `# Pakket
Naam => Testavond
Thema => basis

# Spelers
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## Foto's
### Foto
Naam => Foto

### Video
Naam => Video

### Hoofdkwartier
Naam => Controlekamer
`;

function sessie(): WidmSessieBestand {
  return maakSessie({
    pakketNaam: "Testavond",
    pakketTekst: WIDM,
    spelers: ["Noor", "Bram"],
    mol: "Noor",
    nu: "2026-12-11T20:00:00.000Z",
  });
}

function inzending(
  id: string,
  tijd: number,
  wijziging: Partial<Inzending> = {},
): Inzending {
  return {
    id,
    opdrachtId: "",
    speler: "Noor",
    bestandsnaam: `${id}.jpg`,
    type: "image/jpeg",
    bytes: 1024,
    tijd,
    cijfer: null,
    winnaar: false,
    notitie: "",
    ...wijziging,
  };
}

function metInzendingen(
  foto: Inzending[] = [],
  video: Inzending[] = [],
): WidmSessieBestand {
  const basis = sessie();
  const fotoState = {
    ...maakInzendingState(
      {
        toolId: "foto",
        naam: "Foto",
        soort: "foto",
        opdracht: "",
        beoordeling: "Cijfers",
        maxBytes: 20 * 1024 * 1024,
        maxInzendingen: 100,
        toonNamen: true,
        maxDuur: 30_000,
        opdrachten: [],
      },
      1000,
    ),
    inzendingen: foto,
  };
  const videoState = {
    ...maakInzendingState(
      {
        toolId: "video",
        naam: "Video",
        soort: "video",
        opdracht: "",
        beoordeling: "Cijfers",
        maxBytes: 20 * 1024 * 1024,
        maxInzendingen: 100,
        toonNamen: true,
        maxDuur: 30_000,
        opdrachten: [],
      },
      1000,
    ),
    inzendingen: video,
  };
  return {
    ...basis,
    extra: {
      ...basis.extra,
      opdrachten: {
        foto: { versie: 1, toolId: "foto", state: fotoState },
        video: { versie: 1, toolId: "video", state: videoState },
      },
    },
  };
}

function metOpname(): WidmSessieBestand {
  const basis = sessie();
  const definitie = hoofdkwartierDefinitieVanWaarden(
    { kanalen: 0 },
    {
      toolId: "hoofdkwartier",
      toolNaam: "Hoofdkwartier",
      naam: "Controlekamer",
    },
  );
  const state = maakHoofdkwartierState(definitie, 5000);
  return {
    ...basis,
    extra: {
      ...basis.extra,
      hoofdkwartier: {
        hoofdkwartier: {
          versie: 1,
          toolId: "hoofdkwartier",
          state: {
            ...state,
            opnames: [
              {
                id: "hq-opname-1",
                kanaalId: null,
                door: "Spelleider",
                gestartOp: 5000,
                gestoptOp: 8000,
                duurMs: 3000,
                bytes: 2048,
                bestandsnaam: "controlekamer.webm",
                formaat: "video/webm",
              },
            ],
          },
        },
      },
    },
  };
}

function mediaDefinitie(
  toolId: "foto" | "video",
  soort: "foto" | "video",
): InzendingDefinitie {
  return {
    toolId,
    naam: toolId === "foto" ? "Foto" : "Video",
    soort,
    opdracht: "",
    beoordeling: "Cijfers",
    maxBytes: 20 * 1024 * 1024,
    maxInzendingen: 100,
    toonNamen: true,
    maxDuur: 30_000,
    opdrachten: [],
  };
}

describe("verzamelAfterpartyMedia", () => {
  test("een lege sessie geeft een lege galerij", () => {
    expect(verzamelAfterpartyMedia(null)).toEqual([]);
    expect(verzamelAfterpartyMedia(sessie())).toEqual([]);
  });

  test("foto's en video's komen op tijd in de galerij", () => {
    const media = verzamelAfterpartyMedia(
      metInzendingen(
        [
          inzending("foto-1", 2000, { bestandsnaam: "hek.jpg" }),
          inzending("foto-2", 4000, {
            speler: "Bram",
            bestandsnaam: "kluis.jpg",
            cijfer: 4,
            winnaar: true,
          }),
        ],
        [
          inzending("video-1", 3000, {
            bestandsnaam: "ronde.mp4",
            type: "video/mp4",
          }),
        ],
      ),
    );

    expect(media.map((item) => item.bestandsnaam)).toEqual([
      "hek.jpg",
      "ronde.mp4",
      "kluis.jpg",
    ]);
    expect(media.map((item) => item.soort)).toEqual(["foto", "video", "foto"]);
    expect(media[2]).toMatchObject({
      speler: "Bram",
      cijfer: 4,
      winnaar: true,
      bron: "inzending",
    });
  });

  test("een audio-inzending krijgt een eigen soort", () => {
    const media = verzamelAfterpartyMedia(
      metInzendingen([
        inzending("audio-1", 2000, {
          bestandsnaam: "biecht.ogg",
          type: "audio/ogg",
        }),
      ]),
    );

    expect(media).toHaveLength(1);
    expect(media[0]!.soort).toBe("audio");
    expect(media[0]!.id).toBe("audio-1");
  });

  test("een fotobewijs van de speurtocht doet mee", () => {
    const basis = sessie();
    const metFoto: WidmSessieBestand = {
      ...basis,
      extra: {
        ...basis.extra,
        opdrachten: {
          speurtocht: {
            versie: 1,
            toolId: "speurtocht",
            state: {
              versie: 1,
              gestart: 1000,
              gehaald: {
                finish: {
                  tijd: 5000,
                  via: "foto",
                  foto: "speurtocht-finish-123",
                },
              },
              hints: [],
              log: [],
              revisie: 1,
            },
          },
        },
      },
    };

    const media = verzamelAfterpartyMedia(metFoto);
    expect(media).toHaveLength(1);
    expect(media[0]).toMatchObject({
      id: "speurtocht-finish-123",
      soort: "foto",
      bestandsnaam: "speurtocht-finish.jpg",
      tijd: 5000,
      detail: "finish",
    });
  });

  test("een opname uit het hoofdkwartier doet mee", () => {
    const media = verzamelAfterpartyMedia(metOpname());

    expect(media).toHaveLength(1);
    expect(media[0]).toMatchObject({
      id: "hq-opname-1",
      soort: "video",
      speler: "Spelleider",
      bestandsnaam: "controlekamer.webm",
      tijd: 8000,
      bron: "opname",
    });
    expect(media[0]!.detail).toContain("Controlekamer");
  });

  test("foto's en video's krijgen een eigen bewaar-id", () => {
    const foto = mediaDefinitie("foto", "foto");
    const video = mediaDefinitie("video", "video");
    const eerste = voegInzendingToe(
      maakInzendingState(foto),
      foto,
      {
        speler: "Noor",
        bestandsnaam: "hek.jpg",
        type: "image/jpeg",
        bytes: 1024,
      },
      2000,
    );
    const tweede = voegInzendingToe(
      maakInzendingState(video),
      video,
      {
        speler: "Noor",
        bestandsnaam: "ronde.mp4",
        type: "video/mp4",
        bytes: 2048,
      },
      3000,
    );

    expect(eerste.ok).toBe(true);
    expect(tweede.ok).toBe(true);
    expect(eerste.state.inzendingen[0]!.id).not.toBe(
      tweede.state.inzendingen[0]!.id,
    );
  });

  test("ongeldige opgeslagen data wordt genegeerd", () => {
    const basis = sessie();
    const kapot: WidmSessieBestand = {
      ...basis,
      extra: {
        ...basis.extra,
        opdrachten: {
          foto: { versie: 1, toolId: "foto", state: { inzendingen: "nee" } },
          video: { versie: 1, toolId: "video", state: null },
        },
        hoofdkwartier: { kamer: { versie: 1, toolId: "hq", state: {} } },
      },
    };

    expect(verzamelAfterpartyMedia(kapot)).toEqual([]);
  });
});
