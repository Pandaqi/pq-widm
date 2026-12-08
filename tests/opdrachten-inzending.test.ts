import { describe, expect, test } from "bun:test";
import {
  beoordeelInzending,
  gemiddeldeCijfer,
  inzendingDefinitieVanWaarden,
  inzendingenVoor,
  isInzendingState,
  kiesInzendingWinnaar,
  leesInzendingState,
  maakInzendingState,
  verwijderInzending,
  voegInzendingToe,
  type InzendingDefinitie,
} from "../src/core/inzending";
import type { WidmRecord } from "../src/core/widm";

const records: WidmRecord[] = [
  {
    soort: "opdracht",
    naam: "de deur",
    waarden: { tekst: "Maak een foto van de deur.", punten: 2 },
    extra: {},
  },
  {
    soort: "opdracht",
    naam: "de gang",
    waarden: { tekst: "Film de gang.", punten: 1, voor: "Noor" },
    extra: {},
  },
];

function fotoDefinitie(
  wijziging: Partial<InzendingDefinitie> = {},
): InzendingDefinitie {
  return {
    ...inzendingDefinitieVanWaarden(
      {
        naam: "Fotoronde",
        opdracht: "Maak drie foto's.",
        beoordeling: "Beide",
        maxinzendingen: 3,
        maxgrootte: 20,
        maxduur: 30_000,
      },
      records,
      { toolId: "foto", naam: "Foto", soort: "foto" },
    ),
    ...wijziging,
  };
}

function state(definitie = fotoDefinitie()) {
  return maakInzendingState(definitie, 1000);
}

function invoer(
  wijziging: Record<string, unknown> = {},
): Parameters<typeof voegInzendingToe>[2] {
  return {
    speler: "Noor",
    opdrachtId: "de-deur",
    bestandsnaam: "deur.jpg",
    type: "image/jpeg",
    bytes: 1024,
    ...wijziging,
  } as Parameters<typeof voegInzendingToe>[2];
}

describe("de inzendingdefinitie", () => {
  test("leest de limieten en de opdrachten", () => {
    const definitie = fotoDefinitie();
    expect(definitie.soort).toBe("foto");
    expect(definitie.maxBytes).toBe(20 * 1024 * 1024);
    expect(definitie.maxInzendingen).toBe(3);
    expect(definitie.beoordeling).toBe("Beide");
    expect(definitie.opdrachten.map((item) => item.id)).toEqual([
      "de-deur",
      "de-gang",
    ]);
    expect(definitie.opdrachten[1]!.voor).toBe("Noor");
  });

  test("een video krijgt een maximale duur", () => {
    const definitie = inzendingDefinitieVanWaarden(
      { maxduur: 10_000 },
      records,
      { toolId: "video", naam: "Video", soort: "video" },
    );
    expect(definitie.soort).toBe("video");
    expect(definitie.maxDuur).toBe(10_000);
  });
});

describe("inzendingen toevoegen", () => {
  test("een foto komt in de galerij met een eigen id", () => {
    const uitkomst = voegInzendingToe(state(), fotoDefinitie(), invoer(), 2000);
    expect(uitkomst.ok).toBe(true);
    expect(uitkomst.state.inzendingen).toHaveLength(1);
    expect(uitkomst.state.inzendingen[0]!.speler).toBe("Noor");
    expect(uitkomst.state.inzendingen[0]!.opdrachtId).toBe("de-deur");
    expect(uitkomst.state.inzendingen[0]!.cijfer).toBeNull();
    expect(uitkomst.state.log.at(-1)?.tekst).not.toContain("image/jpeg");
  });

  test("een opdracht met Voor is alleen voor die speler", () => {
    const noor = voegInzendingToe(
      state(),
      fotoDefinitie(),
      invoer({ speler: "Noor", opdrachtId: "de-gang" }),
      2000,
    );
    expect(noor.ok).toBe(true);
    expect(noor.state.inzendingen[0]!.opdrachtId).toBe("de-gang");

    const bram = voegInzendingToe(
      state(),
      fotoDefinitie(),
      invoer({ speler: "Bram", opdrachtId: "de-gang" }),
      2000,
    );
    expect(bram.ok).toBe(false);
    expect(bram.bericht).toContain("Noor");
    expect(bram.state.inzendingen).toHaveLength(0);
  });

  test("een onbekende opdracht valt niet terug op de eerste", () => {
    const uitkomst = voegInzendingToe(
      state(),
      fotoDefinitie(),
      invoer({ opdrachtId: "bestaat-niet" }),
      2000,
    );
    expect(uitkomst.ok).toBe(false);
    expect(uitkomst.bericht).toContain("bestaande opdracht");
    expect(uitkomst.state.inzendingen).toHaveLength(0);
  });

  test("zonder opdracht kiest de app een opdracht die voor de speler is", () => {
    const bram = voegInzendingToe(
      state(),
      fotoDefinitie(),
      invoer({ speler: "Bram", opdrachtId: undefined }),
      2000,
    );
    expect(bram.ok).toBe(true);
    expect(bram.state.inzendingen[0]!.opdrachtId).toBe("de-deur");

    const alleenNoor = fotoDefinitie({
      opdrachten: fotoDefinitie().opdrachten.filter(
        (opdracht) => opdracht.id === "de-gang",
      ),
    });
    const zonder = voegInzendingToe(
      state(alleenNoor),
      alleenNoor,
      invoer({ speler: "Bram", opdrachtId: undefined }),
      2000,
    );
    expect(zonder.ok).toBe(false);
    expect(zonder.bericht).toContain("geen opdracht");
  });

  test("weigert een verkeerd bestandstype, een te groot bestand en een lege speler", () => {
    const verkeerd = voegInzendingToe(
      state(),
      fotoDefinitie(),
      invoer({ type: "video/mp4" }),
      2000,
    );
    expect(verkeerd.ok).toBe(false);
    const teGroot = voegInzendingToe(
      state(),
      fotoDefinitie(),
      invoer({ bytes: 21 * 1024 * 1024 }),
      2000,
    );
    expect(teGroot.ok).toBe(false);
    expect(teGroot.bericht?.toLowerCase()).toContain("20");
    const leeg = voegInzendingToe(
      state(),
      fotoDefinitie(),
      invoer({ speler: "  " }),
      2000,
    );
    expect(leeg.ok).toBe(false);
  });

  test("weigert een inzending boven het maximum", () => {
    let huidig = state();
    for (let index = 0; index < 3; index += 1) {
      huidig = voegInzendingToe(huidig, fotoDefinitie(), invoer(), 2000).state;
    }
    const teVeel = voegInzendingToe(huidig, fotoDefinitie(), invoer(), 3000);
    expect(teVeel.ok).toBe(false);
  });

  test("weigert een video die langer is dan de limiet", () => {
    const video = inzendingDefinitieVanWaarden(
      { maxduur: 10_000 },
      records,
      { toolId: "video", naam: "Video", soort: "video" },
    );
    const teLang = voegInzendingToe(
      maakInzendingState(video, 1000),
      video,
      invoer({ type: "video/mp4", bestandsnaam: "gang.mp4", duur: 11_000 }),
      2000,
    );
    expect(teLang.ok).toBe(false);
    const goed = voegInzendingToe(
      maakInzendingState(video, 1000),
      video,
      invoer({ type: "video/mp4", bestandsnaam: "gang.mp4", duur: 9_000 }),
      2000,
    );
    expect(goed.ok).toBe(true);
  });
});

describe("beoordelen, winnen en verwijderen", () => {
  test("een cijfer tussen 1 en 5 wordt bewaard", () => {
    const metFoto = voegInzendingToe(
      state(),
      fotoDefinitie(),
      invoer(),
      2000,
    ).state;
    const id = metFoto.inzendingen[0]!.id;
    expect(beoordeelInzending(metFoto, id, 0, 3000).ok).toBe(false);
    expect(beoordeelInzending(metFoto, id, 6, 3000).ok).toBe(false);
    const goed = beoordeelInzending(metFoto, id, 4, 3000);
    expect(goed.ok).toBe(true);
    expect(goed.state.inzendingen[0]!.cijfer).toBe(4);
    expect(gemiddeldeCijfer(goed.state, id)).toBe(4);
  });

  test("er is maar één winnaar", () => {
    let huidig = voegInzendingToe(state(), fotoDefinitie(), invoer(), 2000).state;
    huidig = voegInzendingToe(
      huidig,
      fotoDefinitie(),
      invoer({ speler: "Bram", bestandsnaam: "deur-2.jpg" }),
      2500,
    ).state;
    const [eerste, tweede] = huidig.inzendingen;
    const winst = kiesInzendingWinnaar(huidig, tweede!.id, 3000);
    expect(winst.ok).toBe(true);
    expect(
      winst.state.inzendingen.find((item) => item.id === eerste!.id)!.winnaar,
    ).toBe(false);
    expect(
      winst.state.inzendingen.find((item) => item.id === tweede!.id)!.winnaar,
    ).toBe(true);
  });

  test("verwijderen haalt de inzending uit de galerij", () => {
    const metFoto = voegInzendingToe(
      state(),
      fotoDefinitie(),
      invoer(),
      2000,
    ).state;
    const id = metFoto.inzendingen[0]!.id;
    const weg = verwijderInzending(metFoto, id, 3000);
    expect(weg.ok).toBe(true);
    expect(weg.state.inzendingen).toEqual([]);
    expect(inzendingenVoor(weg.state, "Noor")).toEqual([]);
  });

  test("leest een kapotte stand veilig in", () => {
    const gelezen = leesInzendingState(state(), {
      inzendingen: "geen",
      log: 42,
      toolId: 7,
    });
    expect(isInzendingState(gelezen)).toBe(true);
    expect(gelezen.inzendingen).toEqual([]);
    expect(gelezen.log).toEqual([]);
  });
});
