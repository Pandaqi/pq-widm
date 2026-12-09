import { describe, expect, test } from "bun:test";
import type { WidmSessieBestand } from "../src/core/formaten";
import {
  MAX_BERICHT_BYTES,
  beoordeelJoin,
  bytesVan,
  isKamerSnapshot,
  kamerSnapshot,
  kiesPeer,
  koppelPeer,
  spelerVoorNaam,
  type JoinVerzoek,
  type LobbyDeelnemer,
  type PeerKandidaat,
} from "../src/core/verbinding";
import { maakSessie } from "../src/core/sessie/cyclus";
import {
  MEDIA_PROJECTIE_MAX_BYTES,
  begrensMediaProjectie,
  isMediaProjectie,
  maakMediaProjectie,
  maakMediaState,
  mediaDefinitieVanWaarden,
} from "../src/core/media";
import {
  maakPortofoonState,
  portofoonDefinitieVanWaarden,
  portofoonProjectie,
} from "../src/core/portofoon";

function maakSessieVoorTest(): WidmSessieBestand {
  return maakSessie({
    id: "sessie-1",
    naam: "De avond",
    pakketNaam: "De Verdwenen Burgemeester",
    pakketTekst: "# Pakket\nNaam => De Verdwenen Burgemeester\n",
    spelers: ["Tiamo", "Noor", "Bram", "Jada"],
    mol: "Noor",
    thema: "widm",
    kamer: "4F7K2M",
    nu: "2026-12-06T19:00:00.000Z",
  });
}

function verzoek(wijziging: Partial<JoinVerzoek> = {}): JoinVerzoek {
  return {
    apparaat: "apparaat-1",
    peerId: "peer-1",
    rol: "speler",
    naam: "Tiamo",
    transport: "broadcast",
    tijd: 1000,
    ...wijziging,
  };
}

function deelnemer(
  wijziging: Partial<LobbyDeelnemer> = {},
): LobbyDeelnemer {
  return {
    apparaat: "apparaat-2",
    peerId: "peer-2",
    rol: "speler",
    naam: "Noor",
    transport: "broadcast",
    tijd: 1000,
    status: "toegelaten",
    ...wijziging,
  };
}

describe("lobbyregels", () => {
  test("een speler met een bestaande naam wacht op goedkeuring", () => {
    expect(beoordeelJoin(verzoek(), maakSessieVoorTest())).toEqual({
      status: "wacht",
      speler: "Tiamo",
    });
  });

  test("een onbekende of drukke naam wordt geweigerd", () => {
    expect(
      beoordeelJoin(verzoek({ naam: "Onbekend" }), maakSessieVoorTest()),
    ).toEqual({ status: "geweigerd", reden: "naam" });
    expect(
      beoordeelJoin(
        verzoek({ naam: "Noor", apparaat: "apparaat-3" }),
        maakSessieVoorTest(),
        [deelnemer()],
      ),
    ).toEqual({ status: "geweigerd", reden: "bezet" });
  });

  test("hetzelfde apparaat mag opnieuw binnen met dezelfde naam", () => {
    expect(
      beoordeelJoin(
        verzoek({ naam: "Noor", apparaat: "apparaat-2" }),
        maakSessieVoorTest(),
        [deelnemer()],
      ),
    ).toEqual({ status: "toegelaten", speler: "Noor" });
  });

  test("een afgelopen avond laat niemand meer binnen", () => {
    const sessie = maakSessieVoorTest();
    sessie.status = "afgerond";
    expect(beoordeelJoin(verzoek(), sessie)).toEqual({
      status: "geweigerd",
      reden: "afgelopen",
    });
  });

  test("de spelleiderrol kan niet als gast binnenkomen", () => {
    expect(
      beoordeelJoin(verzoek({ rol: "spelleider" }), maakSessieVoorTest()),
    ).toEqual({ status: "geweigerd", reden: "host" });
  });

  test("een scherm in dezelfde browser mag meteen en op afstand niet", () => {
    expect(
      beoordeelJoin(
        verzoek({ rol: "scherm", naam: undefined }),
        maakSessieVoorTest(),
      ),
    ).toEqual({ status: "toegelaten" });
    expect(
      beoordeelJoin(
        verzoek({ rol: "scherm", naam: undefined, transport: "trystero" }),
        maakSessieVoorTest(),
      ),
    ).toEqual({ status: "wacht", reden: "scherm" });
  });

  test("een speler zonder naam vraagt eerst om de namenlijst", () => {
    expect(
      beoordeelJoin(
        verzoek({ naam: undefined }),
        maakSessieVoorTest(),
      ),
    ).toEqual({ status: "wacht", reden: "naam" });
  });
});

describe("peerkeuze na een herlaad", () => {
  function peer(wijziging: Partial<PeerKandidaat> = {}): PeerKandidaat {
    return {
      peerId: "peer-1",
      apparaat: "apparaat-1",
      rol: "scherm",
      transport: "broadcast",
      sinds: 1000,
      laatste: 1000,
      ...wijziging,
    };
  }

  test("de huidige peer wint, ook als een oudere peer later leek", () => {
    const lijst = [
      peer({ peerId: "oud", laatste: 9000 }),
      peer({ peerId: "nieuw", laatste: 2000 }),
    ];
    expect(kiesPeer(lijst, "apparaat-1", "nieuw")?.peerId).toBe("nieuw");
  });

  test("een herlaadde pagina wint meteen van de oude peer", () => {
    const lijst = [
      peer({ peerId: "oud", sinds: 1000, laatste: 9000 }),
      peer({ peerId: "nieuw", sinds: 2000, laatste: 2000 }),
    ];
    expect(kiesPeer(lijst, "apparaat-1", "oud")?.peerId).toBe("nieuw");
  });

  test("zonder levende huidige peer wint het laatste bericht", () => {
    const lijst = [
      peer({ peerId: "oud", laatste: 2000 }),
      peer({ peerId: "nieuw", laatste: 3000 }),
    ];
    expect(kiesPeer(lijst, "apparaat-1", "dood")?.peerId).toBe("nieuw");
    expect(kiesPeer(lijst, "apparaat-1", "")?.peerId).toBe("nieuw");
  });

  test("een speler peer wisselt niet zomaar naar een nieuwe pagina", () => {
    const lijst = [
      peer({ peerId: "oud", rol: "speler", sinds: 1000, laatste: 9000 }),
      peer({ peerId: "nieuw", rol: "speler", sinds: 2000, laatste: 2000 }),
    ];
    expect(kiesPeer(lijst, "apparaat-1", "oud")?.peerId).toBe("oud");
  });

  test("een ander apparaat doet niet mee", () => {
    expect(
      kiesPeer([peer({ apparaat: "apparaat-2" })], "apparaat-1", "peer-1"),
    ).toBeUndefined();
  });

  test("een voorkeurpeer die nog niet in de lijst staat laat de koppeling staan", () => {
    const lijst = [peer({ peerId: "oud", laatste: 9000 })];
    expect(koppelPeer(lijst, "apparaat-1", "nieuw", "nieuw")).toBeNull();
  });

  test("de voorkeurpeer wint zodra hij in de lijst staat", () => {
    const lijst = [
      peer({ peerId: "oud", laatste: 9000 }),
      peer({ peerId: "nieuw", laatste: 2000 }),
    ];
    expect(
      koppelPeer(lijst, "apparaat-1", "oud", "nieuw")?.peerId,
    ).toBe("nieuw");
  });

  test("een nieuwe pagina neemt de voorkeur van de oude peer over", () => {
    const lijst = [
      peer({ peerId: "oud", sinds: 1000, laatste: 9000 }),
      peer({ peerId: "nieuw", sinds: 2000, laatste: 2000 }),
    ];
    expect(
      koppelPeer(lijst, "apparaat-1", "oud", "oud")?.peerId,
    ).toBe("nieuw");
  });

  test("zonder voorkeur wint de huidige of anders de nieuwste peer", () => {
    const lijst = [
      peer({ peerId: "oud", laatste: 2000 }),
      peer({ peerId: "nieuw", laatste: 3000 }),
    ];
    expect(koppelPeer(lijst, "apparaat-1", "oud")?.peerId).toBe("oud");
    expect(koppelPeer(lijst, "apparaat-1", "dood")?.peerId).toBe("nieuw");
  });
});

describe("veilige momentopname", () => {
  test("bevat geen mol en geen pakkettekst", () => {
    const snapshot = kamerSnapshot(maakSessieVoorTest());
    expect(snapshot.naam).toBe("De avond");
    expect(snapshot.spelers).toEqual(["Tiamo", "Noor", "Bram", "Jada"]);
    expect("mol" in snapshot).toBe(false);
    expect("pakket" in snapshot).toBe(false);
    expect(JSON.stringify(snapshot)).not.toContain("Noor\",\"mol");
  });

  test("leest alleen een volledige momentopname", () => {
    const snapshot = kamerSnapshot(maakSessieVoorTest());
    expect(isKamerSnapshot(snapshot)).toBe(true);
    expect(isKamerSnapshot(snapshot, "sessie-1")).toBe(true);
    expect(isKamerSnapshot(snapshot, "sessie-2")).toBe(false);
    expect(isKamerSnapshot({ ...snapshot, spelers: "nee" })).toBe(false);
    expect(isKamerSnapshot(null)).toBe(false);
  });

  test("een chatprojectie past in de momentopname en een kapotte chat niet", () => {
    const definitie = portofoonDefinitieVanWaarden(
      {},
      { toolId: "portofoon", toolNaam: "Portofoon", naam: "Kanaal" },
    );
    const state = maakPortofoonState(definitie, ["Tiamo"], 1000);
    const projectie = portofoonProjectie(definitie, state, "Tiamo");
    const snapshot = kamerSnapshot(maakSessieVoorTest(), {
      portofoon: projectie,
    });
    expect(isKamerSnapshot(snapshot)).toBe(true);
    expect(snapshot.portofoon?.jij?.naam).toBe("Tiamo");
    expect(isKamerSnapshot({ ...snapshot, portofoon: { versie: 1 } })).toBe(
      false,
    );
  });

  test("een mediaprojectie past in de momentopname en een kapotte niet", () => {
    const definitie = mediaDefinitieVanWaarden(
      { naam: "De opening", leader: "media/leader.mp4" },
      [],
      { toolId: "media", naam: "Media" },
    );
    const projectie = maakMediaProjectie(definitie, maakMediaState(definitie));
    expect(isMediaProjectie(projectie)).toBe(true);
    expect(isMediaProjectie({ ...projectie, versie: 2 })).toBe(false);
    const snapshot = kamerSnapshot(maakSessieVoorTest(), {
      media: projectie,
    });
    expect(isKamerSnapshot(snapshot)).toBe(true);
    expect(snapshot.media?.definitie.leader).toBe("media/leader.mp4");
    expect(isKamerSnapshot({ ...snapshot, media: { versie: 1 } })).toBe(false);
  });

  test("een grote fotomuur past in één kamerbericht", () => {
    const definitie = mediaDefinitieVanWaarden(
      { naam: "De opening" },
      [],
      { toolId: "media", naam: "Media" },
    );
    const fotomuur = Array.from({ length: 500 }, (_, index) => ({
      id: `inzending-${index}`,
      speler: "Tiamo",
      bestandsnaam: `foto-${index}.jpg`,
      soort: "beeld" as const,
      alt: `Foto van Tiamo: foto-${index}.jpg`,
      bron: "inzending",
    }));
    const bestanden = fotomuur.map((item, index) => ({
      id: `inzending:${item.id}`,
      naam: item.bestandsnaam,
      mime: "image/jpeg",
      bytes: 1000 + index,
    }));
    const media = begrensMediaProjectie(
      maakMediaProjectie(definitie, maakMediaState(definitie), {
        fotomuur,
        bestanden,
      }),
      MEDIA_PROJECTIE_MAX_BYTES,
    );
    const snapshot = kamerSnapshot(maakSessieVoorTest(), { media });
    expect(bytesVan(snapshot)).toBeLessThanOrEqual(MAX_BERICHT_BYTES);
    expect(media.fotomuurTotaal).toBe(500);
  });

  test("vindt een spelersnaam zonder hoofdletters of spaties", () => {
    expect(spelerVoorNaam(maakSessieVoorTest(), " tiamo ")).toBe("Tiamo");
    expect(spelerVoorNaam(maakSessieVoorTest(), "Onbekend")).toBeUndefined();
  });
});
