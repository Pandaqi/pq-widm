import { schrijfZip, type ZipItem } from "../../zip-schrijven";
import { schrijfDocument } from "../document";
import { THEMA_TOKEN_DEFINITIES } from "./model";
import type { WidmThemaBestand } from "./model";

function schrijfWaarde(waarde: string | number): string {
  return typeof waarde === "number" ? String(waarde) : waarde;
}

/** Schrijft een volledig, canoniek `thema.txt`. */
export function serialiseerThema(thema: WidmThemaBestand): string {
  const sleutels: Array<readonly [string, string]> = [
    ["Naam", thema.naam || "Naamloos thema"],
    ["Versie", String(thema.versie)],
  ];

  for (const token of THEMA_TOKEN_DEFINITIES) {
    if (token.sleutel === "versie") continue;
    const waarde = thema.waarden[token.sleutel] ?? token.standaard;
    if (
      token.type === "tekst" &&
      (waarde === "" || waarde === token.standaard)
    ) {
      continue;
    }
    sleutels.push([token.sleutel, schrijfWaarde(waarde)]);
  }

  for (const [sleutel, waarde] of Object.entries(thema.extra)) {
    sleutels.push([sleutel, waarde]);
  }

  return schrijfDocument([{ titel: "Thema", sleutels }]);
}

export const THEMA_BESTANDEN = new Set(["thema.txt", "thema.css", "LICENTIE.txt"]);

/** Schrijft een `.widm-thema`-zip met tekst, css, licentie en assets. */
export function schrijfWidmThema(thema: WidmThemaBestand): Uint8Array {
  const encoder = new TextEncoder();
  const items: ZipItem[] = [
    { naam: "thema.txt", data: encoder.encode(serialiseerThema(thema)) },
  ];

  if (thema.css !== undefined) {
    items.push({ naam: "thema.css", data: encoder.encode(thema.css) });
  }
  if (thema.licentie !== undefined) {
    items.push({
      naam: "LICENTIE.txt",
      data: encoder.encode(thema.licentie),
    });
  }

  for (const [naam, data] of Object.entries(thema.bestanden)) {
    if (THEMA_BESTANDEN.has(naam)) continue;
    items.push({ naam, data });
  }

  return schrijfZip(items);
}

