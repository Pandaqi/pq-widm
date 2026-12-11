import { describe, expect, test } from "bun:test";
import "../src/app/teksten/kern-ui";
import "../src/app/teksten/sessie";
import { maakSessie } from "../src/core/sessie/cyclus";
import {
  rondAvondAfUitkomst,
  sessieActieUitkomst,
  verlaatModusUitkomst,
} from "../src/app/sessie-controller";

function sessie(naam = "Testavond", status: "actief" | "gepauzeerd" = "actief") {
  const avond = maakSessie({
    pakketNaam: "Testpakket",
    pakketTekst: "# Pakket\nNaam => Testpakket\n",
    spelers: ["Tiamo", "Noor"],
    nu: "2026-12-11T19:00:00.000Z",
  });
  return { ...avond, naam, status };
}

const ja = () => true;

describe("verlaatModusUitkomst", () => {
  test("stoppen met editen maakt het pakket weer vrij", () => {
    const avond = sessie();
    const uitkomst = verlaatModusUitkomst("editen", [avond], avond, ja);
    expect(uitkomst?.actiefPakket).toBeNull();
    expect(uitkomst?.naarHub).toBe(true);
    expect(uitkomst?.melding).toBe(
      "Je bent gestopt met editen. Je pakket staat klaar.",
    );
  });

  test("stoppen met spelen pauzeert de sessie", () => {
    const avond = sessie();
    const uitkomst = verlaatModusUitkomst("spelen", [avond], avond, ja);
    expect(uitkomst?.actief).toBeNull();
    expect(uitkomst?.sessies[0]?.status).toBe("gepauzeerd");
    expect(uitkomst?.sessies[0]?.log.at(-1)?.regel).toBe(
      "Sessie gepauzeerd.",
    );
  });

  test("zonder bevestiging verandert er niets", () => {
    const avond = sessie();
    expect(
      verlaatModusUitkomst("spelen", [avond], avond, () => false),
    ).toBeNull();
  });
});

describe("rondAvondAfUitkomst", () => {
  test("de afgeronde sessie blijft actief voor de afterparty", () => {
    const avond = sessie();
    const uitkomst = rondAvondAfUitkomst(avond, [avond], ja);
    expect(uitkomst?.actief).toBe(avond.id);
    expect(uitkomst?.sessies[0]?.status).toBe("afgerond");
    expect(uitkomst?.naarHub).toBe(true);
  });
});

describe("sessieActieUitkomst", () => {
  test("hervatten pauzeert de andere actieve avond", () => {
    const oud = sessie("Oude avond", "actief");
    const nieuw = sessie("Nieuwe avond", "gepauzeerd");
    const uitkomst = sessieActieUitkomst(
      "hervat",
      nieuw.id,
      [oud, nieuw],
      oud.id,
      null,
      ja,
    );
    expect(uitkomst?.actief).toBe(nieuw.id);
    expect(uitkomst?.sessies.find((item) => item.id === oud.id)?.status).toBe(
      "gepauzeerd",
    );
    expect(uitkomst?.sessies.find((item) => item.id === nieuw.id)?.status).toBe(
      "actief",
    );
  });
});
