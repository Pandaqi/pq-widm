export type NormalisatieSoort =
  | "commentaar"
  | "legeRegel"
  | "notatie"
  | "volgorde";

export interface NormalisatieVerschil {
  soort: NormalisatieSoort;
  aantal: number;
  voorbeelden: string[];
}

function zonderCommentaar(regels: string[]): string[] {
  return regels
    .filter((regel) => {
      const schoon = regel.trim();
      return schoon !== "" && !schoon.startsWith("//");
    })
    .map((regel) => regel.trim());
}

/**
 * Vergelijkt de tekst van de gebruiker met de canonieke export. De uitkomst is
 * bedoeld om vóór het downloaden concreet te tonen wat er verandert.
 */
export function normaliseerVerschillen(
  origineel: string,
  canoniek: string,
): NormalisatieVerschil[] {
  const orig = origineel.replace(/\r\n/g, "\n").split("\n");
  const can = canoniek.replace(/\r\n/g, "\n").split("\n");
  const verschillen: NormalisatieVerschil[] = [];

  const commentaar = orig.filter((regel) => regel.trim().startsWith("//"));
  if (commentaar.length > 0) {
    verschillen.push({
      soort: "commentaar",
      aantal: commentaar.length,
      voorbeelden: commentaar.slice(0, 3).map((regel) => regel.trim()),
    });
  }

  const origLeeg = orig.filter((regel) => regel.trim() === "").length;
  const canLeeg = can.filter((regel) => regel.trim() === "").length;
  const verdwenenLeeg = Math.max(0, origLeeg - canLeeg);
  if (verdwenenLeeg > 0) {
    verschillen.push({
      soort: "legeRegel",
      aantal: verdwenenLeeg,
      voorbeelden: [],
    });
  }

  const origRegels = zonderCommentaar(orig);
  const canRegels = zonderCommentaar(can);
  const gelijkAlsVerzameling =
    origRegels.length === canRegels.length &&
    [...origRegels].sort().join("\n") === [...canRegels].sort().join("\n");

  if (gelijkAlsVerzameling) {
    if (origRegels.join("\n") !== canRegels.join("\n")) {
      verschillen.push({
        soort: "volgorde",
        aantal: 1,
        voorbeelden: ["De regels staan in een andere volgorde."],
      });
    }
    return verschillen;
  }

  const sleutelVan = (regel: string): string | null => {
    const pijl = regel.indexOf("=>");
    return pijl < 0 ? null : regel.slice(0, pijl).trim().toLowerCase();
  };
  const waardenVan = (regels: string[]): Map<string, string[]> => {
    const map = new Map<string, string[]>();
    for (const regel of regels) {
      const sleutel = sleutelVan(regel);
      if (sleutel === null) continue;
      const waarde = regel.slice(regel.indexOf("=>") + 2).trim();
      const lijst = map.get(sleutel) ?? [];
      lijst.push(waarde);
      map.set(sleutel, lijst);
    }
    return map;
  };

  const origWaarden = waardenVan(origRegels);
  const canWaarden = waardenVan(canRegels);
  const notatie: string[] = [];

  for (const [sleutel, waarden] of origWaarden) {
    const andere = canWaarden.get(sleutel);
    if (!andere) {
      notatie.push(`${sleutel} => ${waarden[0] ?? ""}`);
      continue;
    }
    const lengte = Math.max(waarden.length, andere.length);
    for (let index = 0; index < lengte; index += 1) {
      const oud = waarden[index] ?? "";
      const nieuw = andere[index] ?? "";
      if (oud !== nieuw) notatie.push(`${sleutel} => ${oud} → ${nieuw}`);
    }
  }

  if (notatie.length > 0) {
    verschillen.push({
      soort: "notatie",
      aantal: notatie.length,
      voorbeelden: notatie.slice(0, 5),
    });
  }

  return verschillen;
}

