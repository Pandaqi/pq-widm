import { describe, expect, test } from "bun:test";
import { codeSchermVan } from "../src/app/code-scherm";
import {
  codesUitPakket,
  maakCodeState,
  probeerCode,
  volgendeCode,
} from "../src/core/code";
import { schermenUitPakket } from "../src/core/schermen";
import { parseWidm } from "../src/core/widm";

const PAKKET = `# Pakket
Naam => Scèneavond
Thema => basis

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Schermen
Naam => Avondscherm
Volgorde => welkom-scene | opdracht
Automatisch => Nee

#### Welkom scène
Soort => Tekst
Boodschap => Welkom bij de code.

#### opdracht
Soort => Tekst
Boodschap => De opdracht begint.

### Code
Naam => De kluis
Volgorde => hek | kluis
Afsluiten => Handmatig

#### Slot: hek
Code => 4711
Scherm => welkom-scene

#### Slot: kluis
Code => 1932
Scherm => opdracht
`;

const { pakket } = parseWidm(PAKKET);
const codes = codesUitPakket(pakket);
const schermen = schermenUitPakket(pakket);
const code = codes[0]!;

function sessie(state = maakCodeState(code)) {
  return { versie: 1 as const, toolId: code.toolId, state };
}

describe("de scène van een codeslot", () => {
  test("vindt de scène op naam en geeft de slotpositie mee", () => {
    const beeld = codeSchermVan(codes, sessie(), schermen);
    expect(beeld?.scène.id).toBe("welkomscene");
    expect(beeld?.scène.naam).toBe("Welkom scène");
    expect(beeld?.scène.boodschap).toBe("Welkom bij de code.");
    expect(beeld?.nummer).toBe(1);
  });

  test("wisselt als het volgende slot een andere scène heeft", () => {
    const eerste = probeerCode(code, maakCodeState(code), ["4711"]);
    const tweede = volgendeCode(code, eerste);
    const beeld = codeSchermVan(codes, sessie(tweede), schermen);
    expect(beeld?.scène.naam).toBe("opdracht");
    expect(beeld?.nummer).toBe(2);
  });

  test("zonder passende scène blijft de codeweergave over", () => {
    const onbekend = {
      ...code,
      slots: code.slots.map((slot) => ({
        ...slot,
        scherm: "bestaat-niet",
      })),
    };
    expect(codeSchermVan([onbekend], sessie(), schermen)).toBeUndefined();
  });
});
