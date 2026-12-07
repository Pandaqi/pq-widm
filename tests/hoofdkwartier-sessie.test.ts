import { describe, expect, test } from "bun:test";
import type { WidmSessieBestand } from "../src/core/formaten/sessie";
import {
  parseSessieBestand,
  serialiseerSessieBestand,
} from "../src/core/formaten/sessie";
import { bouwTijdlijn } from "../src/core/herinneringen";
import {
  hoofdkwartierArchiefVanSessie,
  hoofdkwartierApparaatSessie,
  hoofdkwartierBerichtSessie,
  hoofdkwartierKanaalNotitieSessie,
  hoofdkwartierKanaalStatusSessie,
  hoofdkwartierKanaalToevoegenSessie,
  hoofdkwartierKanaalVerwijderenSessie,
  hoofdkwartierKanaalWijzigenSessie,
  hoofdkwartierOpnameStartSessie,
  hoofdkwartierOpnameStopSessie,
  hoofdkwartierOpnameVerwijderenSessie,
  hoofdkwartierOpnamesVanSessie,
  hoofdkwartierProjectiesVoorSessie,
  hoofdkwartierSessieVanSessie,
  hoofdkwartierSessiesVanSessie,
  hoofdkwartierTranscriptSessie,
  hoofdkwartierWegSessie,
  hoofdkwartierenVanSessie,
  startHoofdkwartierSessie,
  stopHoofdkwartierSessie,
} from "../src/app/hoofdkwartier-sessie";

const HOOFDKWARTIER_WIDM = `# Pakket
Naam => Avond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De avond
### Hoofdkwartier: Noord
Naam => Noord
Video => Ja
Audio => Ja
Opnemen => Ja
Kanalen => 2
Volgorde => links | rechts
Welkom => Zet je telefoon neer en laat hem staan.

#### Kanaal: Links
Bron => Camera
Chat => Ja
Notitie => Kijk naar de deur.
Status => Bezig | Klaar
Spelers => Tiamo | Noor

#### Kanaal: Rechts
Bron => Beide
Chat => Ja

### Hoofdkwartier: Zuid
Naam => Zuid
Kanalen => 1
`;

function proefSessie(tekst = HOOFDKWARTIER_WIDM): WidmSessieBestand {
  const nu = "2026-12-07T19:00:00.000Z";
  return {
    formaat: "widm-sessie",
    versie: 1,
    id: "hoofdkwartier-sessie",
    naam: "Avond",
    status: "actief",
    aangemaakt: nu,
    bijgewerkt: nu,
    appVersie: "0.1.0",
    pakket: { naam: "Avond", tekst, thema: "basis" },
    spelers: [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }],
    mol: "Noor",
    thema: "basis",
    pot: 0,
    resultaten: [],
    log: [],
    extra: {},
  };
}

function gestart(toolId = "hoofdkwartier"): WidmSessieBestand {
  return startHoofdkwartierSessie(proefSessie(), toolId, 1000);
}

const APP = {
  apparaatId: "app-tiamo",
  peerId: "peer-tiamo",
  naam: "tiamo",
  kanaalId: "links",
  bron: "camera" as const,
  video: true,
  audio: true,
};

describe("het hoofdkwartier in de sessie", () => {
  test("leest beide controlekamers uit de pakkettekst", () => {
    const lijst = hoofdkwartierenVanSessie(proefSessie());
    expect(lijst.map((def) => def.naam)).toEqual(["Noord", "Zuid"]);
    expect(lijst[0]?.kanalen.map((kanaal) => kanaal.naam)).toEqual([
      "Links",
      "Rechts",
    ]);
    expect(lijst[0]?.welkom).toBe(
      "Zet je telefoon neer en laat hem staan.",
    );
  });

  test("starten zet de kamer open en schrijft in het log", () => {
    const sessie = gestart();
    const hq = hoofdkwartierSessieVanSessie(sessie, "hoofdkwartier");
    expect(hq?.state.status).toBe("open");
    expect(hq?.state.volgorde).toEqual(["links", "rechts"]);
    expect(sessie.log.at(-1)?.regel).toContain("gestart");
  });

  test("meerdere controlekamers kunnen tegelijk open zijn", () => {
    let sessie = gestart();
    sessie = startHoofdkwartierSessie(
      sessie,
      "hoofdkwartier-2",
      2000,
    );
    expect(hoofdkwartierSessiesVanSessie(sessie).length).toBe(2);
    sessie = stopHoofdkwartierSessie(sessie, "hoofdkwartier", 3000);
    expect(hoofdkwartierSessiesVanSessie(sessie).length).toBe(1);
    expect(hoofdkwartierSessieVanSessie(sessie, "hoofdkwartier")).toBeUndefined();
    expect(hoofdkwartierArchiefVanSessie(sessie).length).toBe(1);
    expect(
      hoofdkwartierArchiefVanSessie(sessie)[0]?.toolId,
    ).toBe("hoofdkwartier");
  });

  test("een camera meldt zich aan met een canonieke spelersnaam", () => {
    const uitkomst = hoofdkwartierApparaatSessie(
      gestart(),
      "hoofdkwartier",
      APP,
      2000,
    );
    expect(uitkomst.uitslag).toBe("ok");
    const hq = hoofdkwartierSessieVanSessie(
      uitkomst.sessie,
      "hoofdkwartier",
    )!;
    expect(hq.state.apparaten["app-tiamo"]?.naam).toBe("Tiamo");
    expect(hq.state.apparaten["app-tiamo"]?.kanaalId).toBe("links");
  });

  test("een onbekende plek of een verkeerde tool-id doet niets", () => {
    const voor = proefSessie();
    expect(startHoofdkwartierSessie(voor, "bestaat-niet", 1000)).toBe(voor);
    expect(
      hoofdkwartierApparaatSessie(voor, "hoofdkwartier", APP, 2000).sessie,
    ).toBe(voor);
    expect(stopHoofdkwartierSessie(voor, "hoofdkwartier", 2000)).toBe(voor);
    expect(hoofdkwartierTranscriptSessie(voor, "hoofdkwartier")).toBeUndefined();
  });

  test("een camera afmelden ruimt het apparaat op", () => {
    let sessie = hoofdkwartierApparaatSessie(
      gestart(),
      "hoofdkwartier",
      APP,
      2000,
    ).sessie;
    sessie = hoofdkwartierWegSessie(
      sessie,
      "hoofdkwartier",
      "app-tiamo",
      3000,
    );
    expect(
      hoofdkwartierSessieVanSessie(sessie, "hoofdkwartier")!.state
        .apparaten,
    ).toEqual({});
  });

  test("chat van een speler en een mededeling van de host komen in de sessie", () => {
    let sessie = hoofdkwartierApparaatSessie(
      gestart(),
      "hoofdkwartier",
      APP,
      2000,
    ).sessie;
    const bericht = hoofdkwartierBerichtSessie(
      sessie,
      "hoofdkwartier",
      "links",
      "Hallo vanuit de keuken",
      3000,
      "tiamo",
    );
    expect(bericht.uitslag).toBe("ok");
    sessie = bericht.sessie;
    const mededeling = hoofdkwartierBerichtSessie(
      sessie,
      "hoofdkwartier",
      "algemeen",
      "Nog vijf minuten.",
      4000,
      "Spelleider",
      "host",
    );
    expect(mededeling.uitslag).toBe("ok");
    sessie = mededeling.sessie;
    const hq = hoofdkwartierSessieVanSessie(sessie, "hoofdkwartier")!;
    expect(hq.state.berichten[0]?.van).toBe("Tiamo");
    expect(hq.state.berichten[1]?.soort).toBe("host");
    expect(
      hoofdkwartierBerichtSessie(
        sessie,
        "hoofdkwartier",
        "links",
        "Hoi",
        5000,
        "Iemand",
      ).uitslag,
    ).toBe("onbekend");
  });

  test("kanalen beheren via de sessie", () => {
    let sessie = gestart();
    const toegevoegd = hoofdkwartierKanaalToevoegenSessie(
      sessie,
      "hoofdkwartier",
      { naam: "De keuken", notitie: "Kijk links." },
      2000,
    );
    expect(toegevoegd.kanaalId).toBe("de-keuken");
    sessie = toegevoegd.sessie;
    sessie = hoofdkwartierKanaalWijzigenSessie(
      sessie,
      "hoofdkwartier",
      "de-keuken",
      { apparaten: 6 },
      3000,
    );
    expect(
      hoofdkwartierSessieVanSessie(sessie, "hoofdkwartier")!.state
        .kanalen["de-keuken"]?.apparaten,
    ).toBe(6);
    sessie = hoofdkwartierKanaalStatusSessie(
      sessie,
      "hoofdkwartier",
      "de-keuken",
      "Klaar",
      3500,
    );
    expect(
      hoofdkwartierSessieVanSessie(sessie, "hoofdkwartier")!.state
        .kanalen["de-keuken"]?.status,
    ).toBe("Klaar");
    sessie = hoofdkwartierKanaalNotitieSessie(
      sessie,
      "hoofdkwartier",
      "de-keuken",
      "De deur is open.",
      3750,
    );
    expect(
      hoofdkwartierSessieVanSessie(sessie, "hoofdkwartier")!.state
        .kanalen["de-keuken"]?.notitie,
    ).toBe("De deur is open.");
    sessie = hoofdkwartierKanaalVerwijderenSessie(
      sessie,
      "hoofdkwartier",
      "de-keuken",
      4000,
    );
    expect(
      hoofdkwartierSessieVanSessie(sessie, "hoofdkwartier")!.state
        .kanalen["de-keuken"],
    ).toBeUndefined();
  });

  test("opnames worden bewaard en tellen mee voor de herinneringen", () => {
    let sessie = gestart();
    const start = hoofdkwartierOpnameStartSessie(
      sessie,
      "hoofdkwartier",
      "links",
      "Spelleider",
      2000,
    );
    expect(start.uitslag).toBe("ok");
    expect(start.opnameId).toBeDefined();
    sessie = start.sessie;
    const stop = hoofdkwartierOpnameStopSessie(
      sessie,
      "hoofdkwartier",
      start.opnameId!,
      4096,
      "noord-links.webm",
      6000,
    );
    expect(stop.opname?.duurMs).toBe(4000);
    sessie = stop.sessie;
    const opnames = hoofdkwartierOpnamesVanSessie(sessie);
    expect(opnames.length).toBe(1);
    expect(opnames[0]?.toolNaam).toBe("Noord");
    expect(opnames[0]?.opname.bestandsnaam).toBe("noord-links.webm");
    expect(opnames[0]?.opname.kanaalId).toBe("links");
    sessie = hoofdkwartierOpnameVerwijderenSessie(
      sessie,
      "hoofdkwartier",
      start.opnameId!,
      7000,
    );
    expect(hoofdkwartierOpnamesVanSessie(sessie)).toEqual([]);
  });

  test("een opname die stopt na het sluiten van de kamer komt in het archief", () => {
    let sessie = gestart();
    const start = hoofdkwartierOpnameStartSessie(
      sessie,
      "hoofdkwartier",
      "links",
      "Spelleider",
      2000,
    );
    sessie = start.sessie;
    sessie = stopHoofdkwartierSessie(sessie, "hoofdkwartier", 4000);
    const stop = hoofdkwartierOpnameStopSessie(
      sessie,
      "hoofdkwartier",
      start.opnameId!,
      2048,
      "na-het-sluiten.webm",
      5000,
    );
    expect(stop.uitslag).toBe("ok");
    expect(stop.opname?.gestoptOp).toBe(5000);
    const archief = hoofdkwartierArchiefVanSessie(stop.sessie);
    expect(
      archief[0]?.state.opnames.find((opname) => opname.id === start.opnameId)
        ?.bytes,
    ).toBe(2048);
  });

  test("een bewaarde opname komt in de tijdlijn van de herinneringen", () => {
    let sessie = gestart();
    const start = hoofdkwartierOpnameStartSessie(
      sessie,
      "hoofdkwartier",
      "links",
      "Spelleider",
      2000,
    );
    sessie = start.sessie;
    const stop = hoofdkwartierOpnameStopSessie(
      sessie,
      "hoofdkwartier",
      start.opnameId!,
      1024,
      "links.webm",
      5000,
    );
    const items = bouwTijdlijn(stop.sessie, {
      opnames: hoofdkwartierOpnamesVanSessie(stop.sessie),
    });
    const opname = items.find((item) => item.soort === "opname");
    expect(opname).toBeDefined();
    expect(opname?.tekst).toContain("links.webm");
    expect(opname?.tekst).toContain("Links");
    expect(opname?.belangrijk).toBe(true);
  });

  test("de projectie volgt de camera en de host ziet alles", () => {
    let sessie = hoofdkwartierApparaatSessie(
      gestart(),
      "hoofdkwartier",
      APP,
      2000,
    ).sessie;
    sessie = hoofdkwartierBerichtSessie(
      sessie,
      "hoofdkwartier",
      "links",
      "Hallo",
      3000,
      "tiamo",
    ).sessie;
    const beelden = hoofdkwartierProjectiesVoorSessie(
      sessie,
      "app-tiamo",
    );
    expect(beelden.length).toBe(1);
    expect(beelden[0]?.id).toBe("hoofdkwartier");
    expect(beelden[0]?.jij?.kanaalId).toBe("links");
    expect(beelden[0]?.kanalen[0]?.berichten[0]?.tekst).toBe("Hallo");
    expect(
      hoofdkwartierProjectiesVoorSessie(sessie, "app-onbekend")[0]?.jij,
    ).toBeNull();
  });

  test("het transcript volgt de sessie en bevat geen waarschuwing", () => {
    let sessie = hoofdkwartierBerichtSessie(
      gestart(),
      "hoofdkwartier",
      "links",
      "Herinnering",
      2000,
      "Tiamo",
    ).sessie;
    const tekst = hoofdkwartierTranscriptSessie(
      sessie,
      "hoofdkwartier",
    );
    expect(tekst).toContain("Noord");
    expect(tekst).toContain("Herinnering");
    expect(tekst?.toLowerCase()).not.toContain("let op");
    sessie = stopHoofdkwartierSessie(sessie, "hoofdkwartier", 3000);
    expect(
      hoofdkwartierTranscriptSessie(sessie, "hoofdkwartier"),
    ).toContain("Herinnering");
  });

  test("de sessie overleeft een export en import", () => {
    let sessie = hoofdkwartierApparaatSessie(
      gestart(),
      "hoofdkwartier",
      APP,
      2000,
    ).sessie;
    sessie = hoofdkwartierBerichtSessie(
      sessie,
      "hoofdkwartier",
      "links",
      "Bewaard",
      3000,
      "Tiamo",
    ).sessie;
    const tekst = serialiseerSessieBestand(sessie);
    const gelezen = parseSessieBestand(tekst);
    expect(gelezen.diagnoses.some((item) => item.ernst === "fout")).toBe(false);
    const hq = hoofdkwartierSessieVanSessie(
      gelezen.sessie,
      "hoofdkwartier",
    );
    expect(hq?.state.berichten[0]?.tekst).toBe("Bewaard");
    expect(hq?.state.apparaten["app-tiamo"]?.naam).toBe("Tiamo");
  });

  test("een gestopte kamer blijft in het archief en de projectie is leeg", () => {
    const gestopt = stopHoofdkwartierSessie(
      gestart(),
      "hoofdkwartier",
      2000,
    );
    expect(hoofdkwartierProjectiesVoorSessie(gestopt, "app-tiamo")).toEqual([]);
    expect(hoofdkwartierArchiefVanSessie(gestopt)[0]?.state.status).toBe("open");
  });
});
