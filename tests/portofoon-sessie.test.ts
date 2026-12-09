import { describe, expect, test } from "bun:test";
import type { WidmSessieBestand } from "../src/core/formaten/sessie";
import {
  parseSessieBestand,
  serialiseerSessieBestand,
} from "../src/core/formaten/sessie";
import {
  portofoonDefinitieVanWaarden,
  portofoonProjectie,
} from "../src/core/portofoon";
import {
  portofoonArchiefVanSessie,
  portofoonBerichtSessie,
  portofoonGezienSessie,
  portofoonDempSessie,
  portofoonLidSessie,
  portofoonSessieVanSessie,
  portofoonTranscriptSessie,
  portofoonVerwijderBerichtSessie,
  portofoonVerwijderLidSessie,
  portofoonVoorKijker,
  portofoonWisSessie,
  portofoonsVanSessie,
  startPortofoonSessie,
  stopPortofoonSessie,
  werkPortofoonKanalenBij,
} from "../src/app/portofoon-sessie";
import { maakGroepenState, wijsSpelerToe } from "../src/core/groepen";

const PORTOFOON_WIDM = `# Pakket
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
### Portofoon
Naam => Kanaal Noord
Kanaal => pq-widm-trol-2026-noord
Anoniem => Ja
MaximaleBerichten => 3
Geschiedenis => 5
Moderatie => Ja
Snelheid => 20
`;

function proefSessie(tekst = PORTOFOON_WIDM): WidmSessieBestand {
  const nu = "2026-12-07T19:00:00.000Z";
  return {
    formaat: "widm-sessie",
    versie: 1,
    id: "portofoon-sessie",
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

function gestart(): WidmSessieBestand {
  return startPortofoonSessie(proefSessie(), "portofoon", 1000);
}

describe("de portofoon in de sessie", () => {
  test("leest de portofoon uit de pakkettekst", () => {
    const lijst = portofoonsVanSessie(proefSessie());
    expect(lijst.length).toBe(1);
    expect(lijst[0]?.naam).toBe("Kanaal Noord");
    expect(lijst[0]?.maximaleBerichten).toBe(3);
  });

  test("starten maakt alle spelers lid en schrijft in het log", () => {
    const sessie = gestart();
    const chat = portofoonSessieVanSessie(sessie);
    expect(chat).toBeDefined();
    expect(chat!.toolId).toBe("portofoon");
    expect(Object.keys(chat!.state.leden).sort()).toEqual([
      "Bram",
      "Noor",
      "Tiamo",
    ]);
    expect(sessie.log.at(-1)?.regel).toContain("gestart");
  });

  test("een foto met een tekstalternatief gaat door de sessie", () => {
    const tekst = PORTOFOON_WIDM.replace(
      "Snelheid => 20",
      "Snelheid => 20\nAfbeeldingen => Ja",
    );
    const sessie = startPortofoonSessie(proefSessie(tekst), "portofoon", 1000);
    const uitkomst = portofoonBerichtSessie(sessie, "Tiamo", "Kijk", 2000, {
      bestandsnaam: "deur.jpg",
      type: "image/jpeg",
      bytes: 2048,
      alt: "De blauwe deur",
    });
    expect(uitkomst.uitslag).toBe("ok");
    const bericht = portofoonSessieVanSessie(uitkomst.sessie)?.state.berichten.at(-1);
    expect(bericht?.bijlage?.bestandsnaam).toBe("deur.jpg");
    expect(bericht?.bijlage?.alt).toBe("De blauwe deur");
  });

  test("een bericht van een speler komt in de sessie", () => {
    const uitkomst = portofoonBerichtSessie(gestart(), "Tiamo", "Hallo", 2000);
    expect(uitkomst.uitslag).toBe("ok");
    const chat = portofoonSessieVanSessie(uitkomst.sessie)!;
    expect(chat.state.berichten[0]?.tekst).toBe("Hallo");
    expect(chat.state.berichten[0]?.van).toBe("Tiamo");
  });

  test("de naam wordt canoniek en een onbekende naam doet niets", () => {
    const voor = gestart();
    const goed = portofoonBerichtSessie(voor, "tiamo", "Hallo", 2000);
    expect(goed.uitslag).toBe("ok");
    const fout = portofoonBerichtSessie(goed.sessie, "Iemand", "Hallo", 3000);
    expect(fout.uitslag).toBe("onbekend");
    expect(fout.sessie).toBe(goed.sessie);
  });

  test("MaximaleBerichten geldt per speler", () => {
    let sessie = gestart();
    for (const [index, tijd] of [2000, 3000, 4000].entries()) {
      sessie = portofoonBerichtSessie(sessie, "Tiamo", `bericht ${index}`, tijd).sessie;
    }
    const teVeel = portofoonBerichtSessie(sessie, "Tiamo", "vier", 5000);
    expect(teVeel.uitslag).toBe("maximum");
    const noor = portofoonBerichtSessie(teVeel.sessie, "Noor", "hoi", 6000);
    expect(noor.uitslag).toBe("ok");
  });

  test("de spelleider dempt en de speler krijgt een melding", () => {
    const sessie = portofoonDempSessie(gestart(), "Tiamo", true, 2000);
    expect(portofoonSessieVanSessie(sessie)!.state.leden.Tiamo?.gedempt).toBe(true);
    const na = portofoonBerichtSessie(sessie, "Tiamo", "hoi", 3000);
    expect(na.uitslag).toBe("gedempt");
  });

  test("een nieuwe speler kan later lid worden en houdt geschiedenis", () => {
    let sessie = gestart();
    sessie = portofoonVerwijderLidSessie(sessie, "Bram", 2000).sessie;
    sessie = portofoonBerichtSessie(sessie, "Tiamo", "Welkom terug", 3000).sessie;
    sessie = portofoonLidSessie(sessie, "Bram", 4000);
    const chat = portofoonSessieVanSessie(sessie)!;
    expect(chat.state.leden.Bram).toBeDefined();
    expect(
      chat.state.berichten.some((bericht) => bericht.tekst === "Welkom terug"),
    ).toBe(true);
  });

  test("een eigen bericht verwijderen werkt via de sessie", () => {
    let sessie = gestart();
    sessie = portofoonBerichtSessie(sessie, "Tiamo", "foutje", 2000).sessie;
    const id = portofoonSessieVanSessie(sessie)!.state.berichten[0]!.id;
    const na = portofoonVerwijderBerichtSessie(sessie, "Tiamo", id, 3000);
    expect(na.uitslag).toBe("ok");
    expect(portofoonSessieVanSessie(na.sessie)!.state.berichten.length).toBe(0);
  });

  test("wissen leegt het kanaal", () => {
    let sessie = portofoonBerichtSessie(gestart(), "Tiamo", "hoi", 2000).sessie;
    sessie = portofoonWisSessie(sessie, 3000);
    expect(portofoonSessieVanSessie(sessie)!.state.berichten).toEqual([]);
  });

  test("stoppen haalt de chat uit de actieve sessie en schrijft in het log", () => {
    const sessie = stopPortofoonSessie(gestart());
    expect(portofoonSessieVanSessie(sessie)).toBeUndefined();
    expect(sessie.log.at(-1)?.regel).toContain("gestopt");
  });

  test("een andere tool-id of een actie zonder chat doet niets", () => {
    const voor = proefSessie();
    expect(startPortofoonSessie(voor, "bestaat-niet", 1000)).toBe(voor);
    expect(portofoonBerichtSessie(voor, "Tiamo", "hoi", 2000).sessie).toBe(voor);
    expect(portofoonWisSessie(voor, 2000)).toBe(voor);
    expect(stopPortofoonSessie(voor)).toBe(voor);
  });

  test("de chat blijft bewaard in de sessie en overleeft een export", () => {
    let sessie = portofoonBerichtSessie(gestart(), "Tiamo", "Herinnering", 2000).sessie;
    const tekst = serialiseerSessieBestand(sessie);
    const gelezen = parseSessieBestand(tekst);
    expect(gelezen.diagnoses.some((item) => item.ernst === "fout")).toBe(false);
    sessie = gelezen.sessie;
    const chat = portofoonSessieVanSessie(sessie);
    expect(chat).toBeDefined();
    expect(chat!.state.berichten[0]?.tekst).toBe("Herinnering");
  });

  test("stoppen bewaart de chat als herinnering", () => {
    const sessie = stopPortofoonSessie(gestart());
    expect(portofoonSessieVanSessie(sessie)).toBeUndefined();
    const archief = portofoonArchiefVanSessie(sessie);
    expect(archief.length).toBe(1);
    expect(archief[0]?.state.status).toBe("open");
    expect(portofoonTranscriptSessie(sessie)).toBeDefined();
  });

  test("het archief overleeft een export en import", () => {
    let sessie = portofoonBerichtSessie(
      gestart(),
      "Tiamo",
      "Herinnering in het archief",
      2000,
    ).sessie;
    sessie = stopPortofoonSessie(sessie);
    const gelezen = parseSessieBestand(serialiseerSessieBestand(sessie)).sessie;
    const archief = portofoonArchiefVanSessie(gelezen);
    expect(archief.length).toBe(1);
    expect(archief[0]?.state.berichten[0]?.tekst).toBe(
      "Herinnering in het archief",
    );
  });

  test("een ontvangstbevestiging werkt de afleverstatus bij", () => {
    let sessie = portofoonBerichtSessie(gestart(), "Tiamo", "Hallo", 2000).sessie;
    const bericht = portofoonSessieVanSessie(sessie)!.state.berichten[0]!;
    let beeld = portofoonProjectie(
      portofoonDefinitieVanWaarden(
        {},
        { toolId: "portofoon", toolNaam: "Portofoon", naam: "Chat" },
      ),
      portofoonSessieVanSessie(sessie)!.state,
      "Tiamo",
    );
    expect(beeld.berichten[0]?.afgeleverd).toBe(0);
    sessie = portofoonGezienSessie(sessie, "Noor", bericht.id);
    beeld = portofoonProjectie(
      portofoonDefinitieVanWaarden(
        {},
        { toolId: "portofoon", toolNaam: "Portofoon", naam: "Chat" },
      ),
      portofoonSessieVanSessie(sessie)!.state,
      "Tiamo",
    );
    expect(beeld.berichten[0]?.afgeleverd).toBe(1);
  });

  test("het transcript van de sessie is een schoon verslag", () => {
    const sessie = portofoonBerichtSessie(gestart(), "Tiamo", "Hallo", 2000).sessie;
    const tekst = portofoonTranscriptSessie(sessie);
    expect(tekst).toBeDefined();
    expect(tekst).toContain("Tiamo: Hallo");
    expect(tekst!.toLowerCase()).not.toContain("let op");
  });
});

function metGroepen(): WidmSessieBestand {
  let state = maakGroepenState(2, "4f7k2m");
  state = wijsSpelerToe(state, "Tiamo", "groep-1").state;
  state = wijsSpelerToe(state, "Noor", "groep-2").state;
  const sessie = proefSessie();
  return {
    ...sessie,
    extra: { ...sessie.extra, groepen: { versie: 1, state } },
  };
}

describe("de portofoon per groep", () => {
  test("starten geeft elke speler het kanaal van zijn groep", () => {
    const sessie = startPortofoonSessie(metGroepen(), "portofoon", 1000);
    const chat = portofoonSessieVanSessie(sessie)!;
    expect(chat.state.leden.Tiamo?.kanaal).toBe("4f7k2m-groep-1");
    expect(chat.state.leden.Noor?.kanaal).toBe("4f7k2m-groep-2");
    expect(chat.state.leden.Bram?.kanaal).toBe("");
  });

  test("een speler ziet alleen zijn eigen groepskanaal", () => {
    let sessie = startPortofoonSessie(metGroepen(), "portofoon", 1000);
    sessie = portofoonBerichtSessie(sessie, "Tiamo", "Groep een", 2000).sessie;
    sessie = portofoonBerichtSessie(sessie, "Noor", "Groep twee", 3000).sessie;
    const tiamo = portofoonVoorKijker(sessie, "Tiamo")!;
    const noor = portofoonVoorKijker(sessie, "Noor")!;
    expect(tiamo.kanaal).toBe("4f7k2m-groep-1");
    expect(tiamo.kanaalNaam).toBe("Groep 1");
    expect(tiamo.kanaalActief).toBe(true);
    expect(tiamo.berichten.map((bericht) => bericht.tekst)).toEqual([
      "Groep een",
    ]);
    expect(noor.berichten.map((bericht) => bericht.tekst)).toEqual([
      "Groep twee",
    ]);
  });

  test("een speler zonder groep ziet geen groepschat", () => {
    let sessie = startPortofoonSessie(metGroepen(), "portofoon", 1000);
    sessie = portofoonBerichtSessie(sessie, "Tiamo", "Groep een", 2000).sessie;
    const bram = portofoonVoorKijker(sessie, "Bram")!;
    expect(bram.kanaalActief).toBe(true);
    expect(bram.kanaalNaam).toBeNull();
    expect(bram.berichten).toHaveLength(0);
  });

  test("zonder groepen blijft de chat van de hele sessie open", () => {
    const sessie = startPortofoonSessie(proefSessie(), "portofoon", 1000);
    const tiamo = portofoonVoorKijker(sessie, "Tiamo")!;
    expect(tiamo.kanaalActief).toBe(false);
    expect(tiamo.kanaalNaam).toBeNull();
    expect(tiamo.kanaal).toBe("");
  });

  test("een groepswijziging werkt het kanaal bij en reset de teller", () => {
    let sessie = startPortofoonSessie(metGroepen(), "portofoon", 1000);
    sessie = portofoonBerichtSessie(sessie, "Tiamo", "Groep een", 2000).sessie;
    const chat = portofoonSessieVanSessie(sessie)!;
    expect(chat.state.leden.Tiamo?.aantal).toBe(1);

    let groepen = maakGroepenState(2, "4f7k2m");
    groepen = wijsSpelerToe(groepen, "Tiamo", "groep-2").state;
    groepen = wijsSpelerToe(groepen, "Noor", "groep-2").state;
    sessie = werkPortofoonKanalenBij(sessie, groepen);
    const na = portofoonSessieVanSessie(sessie)!;
    expect(na.state.leden.Tiamo?.kanaal).toBe("4f7k2m-groep-2");
    expect(na.state.leden.Tiamo?.aantal).toBe(0);

    sessie = portofoonBerichtSessie(sessie, "Tiamo", "Nu samen", 5000).sessie;
    expect(
      portofoonVoorKijker(sessie, "Noor")!.berichten.map(
        (bericht) => bericht.tekst,
      ),
    ).toContain("Nu samen");
  });
});
