import { describe, expect, test } from "bun:test";
import {
  contrastVerhouding,
  herhaalMedia,
  hervatMedia,
  isMediaState,
  leesMediaState,
  maakMediaState,
  mediaDefinitieVanWaarden,
  mediaKleuren,
  mediaSamenvatting,
  openMoment,
  pauzeerMedia,
  sluitMoment,
  startMedia,
  startMediaMetGebaar,
  stopMedia,
  volgendeMoment,
  zetSfeer,
  zetZwart,
  tickMedia,
  type MediaDefinitie,
} from "../src/core/media";
import type { WidmRecord } from "../src/core/widm";

const records: WidmRecord[] = [
  {
    soort: "moment",
    naam: "De molbrief",
    waarden: {
      soort: "Molbrief",
      beeld: "media/foto/molbrief.webp",
      tekst: "Lees de brief.",
      op: 5000,
      duur: 2500,
    },
    extra: {},
  },
  {
    soort: "moment",
    naam: "De uitslag",
    waarden: { soort: "RoodGroen", tekst: "Afvallers bekend.", op: 12000, duur: 0 },
    extra: {},
  },
];

function definitie(wijziging: Partial<MediaDefinitie> = {}): MediaDefinitie {
  return {
    ...mediaDefinitieVanWaarden(
      {
        naam: "De opening",
        leader: "media/leader.mp4",
        muziek: "media/intro.mp3",
        geluid: "media/gong.mp3",
        volume: 55,
        ondertitels: "media/leader.vtt",
        sfeer: "donker",
        duur: 45000,
        automatisch: true,
        loop: false,
        doel: "Beide",
      },
      records,
      { toolId: "media", naam: "Media" },
    ),
    ...wijziging,
  };
}

describe("de mediadefinitie", () => {
  test("leest leader, muziek, volume, sfeer en momenten", () => {
    const basis = definitie();
    expect(basis.leader).toBe("media/leader.mp4");
    expect(basis.muziek).toBe("media/intro.mp3");
    expect(basis.ondertitels).toBe("media/leader.vtt");
    expect(basis.volume).toBe(55);
    expect(basis.sfeer).toBe("donker");
    expect(basis.doel).toBe("Beide");
    expect(basis.duur).toBe(45000);
    expect(basis.momenten).toHaveLength(2);
    expect(basis.momenten[0]!.soort).toBe("Molbrief");
    expect(basis.momenten[0]!.op).toBe(5000);
  });

  test("een leeg blok krijgt veilige standaardwaarden", () => {
    const basis = mediaDefinitieVanWaarden({}, [], {
      toolId: "media",
      naam: "Media",
    });
    expect(basis.volume).toBe(70);
    expect(basis.sfeer).toBe("donker");
    expect(basis.doel).toBe("Scherm");
    expect(basis.duur).toBe(0);
    expect(basis.automatisch).toBe(false);
    expect(basis.loop).toBe(false);
    expect(basis.momenten).toEqual([]);
  });

  test("een verkeerd bestandstype en een lege molbrief geven een probleem", () => {
    const basis = mediaDefinitieVanWaarden(
      { leader: "media/leader.docx", ondertitels: "media/brief.mp4" },
      [
        {
          soort: "moment",
          naam: "De brief",
          waarden: { soort: "Molbrief" },
          extra: {},
        },
      ],
      { toolId: "media", naam: "Media" },
    );
    expect(basis.problemen.join(" ")).toContain("video");
    expect(basis.problemen.join(" ")).toContain("ondertitel");
    expect(basis.problemen.join(" ")).toContain("Beeld");
  });

  test("waarschuwt bij een clip die de mol kan verraden", () => {
    const basis = mediaDefinitieVanWaarden(
      {
        leader: "media/mol-onthulling.mp4",
        muziek: "media/intro.mp3",
      },
      [],
      { toolId: "media", naam: "Media" },
    );
    expect(basis.waarschuwingen.join(" ")).toContain("mol");
    expect(basis.problemen).toEqual([]);
  });

  test("een onveilig pad is een probleem", () => {
    const basis = mediaDefinitieVanWaarden(
      { leader: "../buiten.mp4" },
      [],
      { toolId: "media", naam: "Media" },
    );
    expect(basis.problemen.join(" ")).toContain("pad");
  });
});

describe("de mediaklok", () => {
  test("start, telt, pauzeert en hervat", () => {
    const basis = maakMediaState(definitie(), 0);
    expect(basis.bezig).toBe(false);
    expect(basis.sfeer).toBe("donker");

    const gestart = startMediaMetGebaar(basis, definitie(), 1000);
    expect(gestart.ok).toBe(true);
    expect(gestart.state.bezig).toBe(true);

    const naEenSeconde = tickMedia(gestart.state, definitie(), 2000);
    expect(naEenSeconde.tijd).toBe(1000);

    const gepauzeerd = pauzeerMedia(naEenSeconde, 3000);
    expect(gepauzeerd.state.gepauzeerd).toBe(true);
    expect(gepauzeerd.state.tijd).toBe(2000);

    const stil = tickMedia(gepauzeerd.state, definitie(), 6000);
    expect(stil.tijd).toBe(2000);

    const hervat = hervatMedia(stil, 6000);
    const verder = tickMedia(hervat.state, definitie(), 8000);
    expect(verder.tijd).toBe(4000);
    expect(verder.bezig).toBe(true);
  });

  test("stopt op de duur en herhaalt met loop", () => {
    const gestart = startMediaMetGebaar(
      maakMediaState(definitie(), 0),
      definitie(),
      1000,
    ).state;
    const klaar = tickMedia(gestart, definitie(), 47_000);
    expect(klaar.bezig).toBe(false);
    expect(klaar.tijd).toBe(45_000);

    const metLoop = definitie({ loop: true });
    const opnieuw = tickMedia(gestart, metLoop, 47_000);
    expect(opnieuw.bezig).toBe(true);
    expect(opnieuw.tijd).toBe(1000);
  });

  test("zonder duur blijft de media lopen", () => {
    const zonderDuur = definitie({ duur: 0 });
    const gestart = startMediaMetGebaar(
      maakMediaState(zonderDuur, 0),
      zonderDuur,
      1000,
    ).state;
    const ver = tickMedia(gestart, zonderDuur, 9_000_000);
    expect(ver.bezig).toBe(true);
    expect(ver.tijd).toBe(8_999_000);
  });

  test("automatisch starten wacht op een gebaar", () => {
    const wacht = startMedia(maakMediaState(definitie(), 0), definitie(), false, 1000);
    expect(wacht.ok).toBe(true);
    expect(wacht.state.wachtOpStart).toBe(true);
    expect(wacht.state.bezig).toBe(false);

    const metGebaar = startMediaMetGebaar(wacht.state, definitie(), 2000);
    expect(metGebaar.state.wachtOpStart).toBe(false);
    expect(metGebaar.state.bezig).toBe(true);
  });

  test("twee keer starten faalt", () => {
    const gestart = startMediaMetGebaar(
      maakMediaState(definitie(), 0),
      definitie(),
      1000,
    ).state;
    expect(startMediaMetGebaar(gestart, definitie(), 2000).ok).toBe(false);
  });

  test("stoppen zet de media stil", () => {
    const gestart = startMediaMetGebaar(
      maakMediaState(definitie(), 0),
      definitie(),
      1000,
    ).state;
    const gestopt = stopMedia(gestart, 2000);
    expect(gestopt.state.bezig).toBe(false);
    expect(gestopt.state.gepauzeerd).toBe(false);
    expect(tickMedia(gestopt.state, definitie(), 9000).tijd).toBe(1000);
  });
});

describe("momenten", () => {
  test("de molbrief opent op het ingestelde moment en niet eerder", () => {
    const gestart = startMediaMetGebaar(
      maakMediaState(definitie(), 0),
      definitie(),
      1000,
    ).state;

    const vroeg = openMoment(gestart, definitie(), "de-molbrief", 2000);
    expect(vroeg.ok).toBe(false);
    expect(vroeg.bericht).toContain("5");

    const opTijd = tickMedia(gestart, definitie(), 7000);
    expect(opTijd.actief).toBe("de-molbrief");
    expect(opTijd.geopend).toContain("de-molbrief");

    const laat = openMoment(opTijd, definitie(), "de-molbrief", 8000);
    expect(laat.ok).toBe(true);
  });

  test("de host mag een moment met geweld openen", () => {
    const gestart = startMediaMetGebaar(
      maakMediaState(definitie(), 0),
      definitie(),
      1000,
    ).state;
    const geforceerd = openMoment(gestart, definitie(), "de-uitslag", 2000, true);
    expect(geforceerd.ok).toBe(true);
    expect(geforceerd.state.actief).toBe("de-uitslag");
  });

  test("het volgende moment en sluiten werken", () => {
    const gestart = startMediaMetGebaar(
      maakMediaState(definitie(), 0),
      definitie(),
      1000,
    ).state;
    const eerste = volgendeMoment(gestart, definitie());
    expect(eerste.ok).toBe(true);
    expect(eerste.state.actief).toBe("de-molbrief");
    const tweede = volgendeMoment(eerste.state, definitie());
    expect(tweede.state.actief).toBe("de-uitslag");
    const dicht = sluitMoment(tweede.state);
    expect(dicht.state.actief).toBeNull();
  });

  test("een moment met een duur sluit vanzelf", () => {
    const gestart = startMediaMetGebaar(
      maakMediaState(definitie(), 0),
      definitie(),
      1000,
    ).state;
    const open = tickMedia(gestart, definitie(), 7000);
    expect(open.actief).toBe("de-molbrief");
    expect(open.momentSinds["de-molbrief"]).toBe(7000);

    const bijna = tickMedia(open, definitie(), 9000);
    expect(bijna.actief).toBe("de-molbrief");

    const klaar = tickMedia(bijna, definitie(), 9600);
    expect(klaar.actief).toBeNull();
    expect(klaar.momentSinds["de-molbrief"]).toBeUndefined();
    expect(klaar.log.at(-1)?.tekst).toContain("klaar");
  });

  test("een moment met een duur sluit ook als de media stil staat", () => {
    const gestart = startMediaMetGebaar(
      maakMediaState(definitie(), 0),
      definitie(),
      1000,
    ).state;
    const gestopt = stopMedia(gestart, 5000).state;
    const open = openMoment(gestopt, definitie(), "de-molbrief", 6000, true);
    expect(open.state.actief).toBe("de-molbrief");
    const klaar = tickMedia(open.state, definitie(), 8600);
    expect(klaar.actief).toBeNull();
  });

  test("een moment zonder duur blijft staan", () => {
    const alleen = definitie({ momenten: [definitie().momenten[1]!] });
    const gestart = startMediaMetGebaar(maakMediaState(alleen, 0), alleen, 1000)
      .state;
    const open = openMoment(gestart, alleen, "de-uitslag", 2000, true);
    expect(open.state.actief).toBe("de-uitslag");
    const later = tickMedia(open.state, alleen, 40_000);
    expect(later.actief).toBe("de-uitslag");
  });

  test("een loop sluit het open moment en opent het niet opnieuw", () => {
    const kort = definitie({ loop: true, duur: 10_000 });
    const gestart = startMediaMetGebaar(
      maakMediaState(kort, 0),
      kort,
      1000,
    ).state;
    const open = openMoment(gestart, kort, "de-molbrief", 2000, true);
    expect(open.state.actief).toBe("de-molbrief");
    const naLoop = tickMedia(open.state, kort, 11_000);
    expect(naLoop.bezig).toBe(true);
    expect(naLoop.tijd).toBe(0);
    expect(naLoop.actief).toBeNull();
    expect(naLoop.geopend).toEqual([]);
    expect(naLoop.momentSinds).toEqual({});
  });

  test("een loop opent een moment dat opnieuw aan de beurt is", () => {
    const kort = definitie({ loop: true, duur: 10_000 });
    const gestart = startMediaMetGebaar(
      maakMediaState(kort, 0),
      kort,
      1000,
    ).state;
    const naLoop = tickMedia(gestart, kort, 11_000);
    expect(naLoop.actief).toBeNull();
    const verder = tickMedia(naLoop, kort, 17_000);
    expect(verder.tijd).toBe(6000);
    expect(verder.actief).toBe("de-molbrief");
  });

  test("herhalen begint bij nul en sluit de momenten", () => {
    const gestart = startMediaMetGebaar(
      maakMediaState(definitie(), 0),
      definitie(),
      1000,
    ).state;
    const open = tickMedia(gestart, definitie(), 7000);
    const opnieuw = herhaalMedia(open, definitie(), 8000);
    expect(opnieuw.ok).toBe(true);
    expect(opnieuw.state.tijd).toBe(0);
    expect(opnieuw.state.geopend).toEqual([]);
    expect(opnieuw.state.actief).toBeNull();
    expect(opnieuw.state.momentSinds).toEqual({});
    expect(opnieuw.state.bezig).toBe(true);
  });
});

describe("scherm en sfeer", () => {
  test("zwart aan en uit stopt de media niet", () => {
    const gestart = startMediaMetGebaar(
      maakMediaState(definitie(), 0),
      definitie(),
      1000,
    ).state;
    const zwart = zetZwart(gestart, true);
    expect(zwart.state.zwart).toBe(true);
    expect(zwart.state.bezig).toBe(true);
    expect(zetZwart(zwart.state, false).state.zwart).toBe(false);
  });

  test("de sfeer is te kiezen en heeft leesbare kleuren", () => {
    const basis = maakMediaState(definitie(), 0);
    const rood = zetSfeer(basis, "rood");
    expect(rood.state.sfeer).toBe("rood");
    expect(rood.state.revisie).toBeGreaterThan(basis.revisie);

    for (const sfeer of ["donker", "neutraal", "fel", "rood", "groen"] as const) {
      const kleuren = mediaKleuren(sfeer);
      expect(
        contrastVerhouding(kleuren.achtergrond, kleuren.tekst),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("de samenvatting toont het moment en de ondertitel", () => {
    const gestart = startMediaMetGebaar(
      maakMediaState(definitie(), 0),
      definitie(),
      1000,
    ).state;
    const bezig = tickMedia(gestart, definitie(), 3000);
    const samenvatting = mediaSamenvatting(bezig, definitie(), [
      { start: 1000, eind: 4000, tekst: "Welkom bij de avond." },
    ]);
    expect(samenvatting.ondertitel).toBe("Welkom bij de avond.");
    expect(samenvatting.voortgang).toBeGreaterThan(0);
    expect(samenvatting.voortgang).toBeLessThan(1);
    expect(samenvatting.kleuren.achtergrond).toBe("#111411");
  });

  test("leest een kapotte stand veilig in", () => {
    const basis = maakMediaState(definitie(), 0);
    const gelezen = leesMediaState(basis, {
      bezig: "ja",
      tijd: Number.NaN,
      sfeer: "paars",
      geopend: "de-molbrief",
      momentSinds: { "de-molbrief": 7000, kapot: "ja" },
      log: {},
    });
    expect(isMediaState(gelezen)).toBe(true);
    expect(gelezen.bezig).toBe(false);
    expect(gelezen.tijd).toBe(0);
    expect(gelezen.sfeer).toBe("donker");
    expect(gelezen.geopend).toEqual([]);
    expect(gelezen.momentSinds).toEqual({ "de-molbrief": 7000 });
  });
});
