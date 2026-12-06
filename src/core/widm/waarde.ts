import { t } from "../i18n";
import type { VeldDef } from "../types";
import { normaliseer } from "./normaliseer";
import type { DiagnoseMelder } from "./types";

export const KLEURNAMEN = [
  "rood",
  "groen",
  "blauw",
  "geel",
  "wit",
  "zwart",
  "grijs",
  "oranje",
  "paars",
  "turquoise",
] as const;

export interface LeesUitkomst {
  gezet: boolean;
  waarde?: unknown;
}

const JA = new Set(["ja", "waar", "aan", "true", "1"]);
const NEE = new Set(["nee", "onwaar", "uit", "false", "0"]);

function ontquoteer(waarde: string): string {
  if (waarde.length < 2) return waarde;
  const eerste = waarde.charAt(0);
  const laatste = waarde.charAt(waarde.length - 1);
  if ((eerste === '"' && laatste === '"') || (eerste === "'" && laatste === "'")) {
    return waarde.slice(1, -1);
  }
  return waarde;
}

/**
 * Duur in milliseconden. Ondersteunt `500ms`, `90s`, `20m`, `1u30m`, `2:30`
 * en een kaal getal (minuten). Geeft `null` bij een ongeldige waarde.
 */
export function leesDuur(tekst: string): number | null {
  const waarde = tekst.trim().toLowerCase();
  if (!waarde) return null;

  if (/^\d+(?:[.,]\d+)?$/.test(waarde)) {
    const aantal = Number(waarde.replace(",", "."));
    return Number.isFinite(aantal) ? Math.round(aantal * 60_000) : null;
  }

  if (/^\d+(?::\d+){1,2}$/.test(waarde)) {
    const delen = waarde.split(":").map((deel) => Number(deel));
    if (delen.some((deel) => !Number.isFinite(deel))) return null;
    if (delen.length === 2) {
      const [minuten, seconden] = delen;
      return (minuten ?? 0) * 60_000 + (seconden ?? 0) * 1000;
    }
    const [uren, minuten, seconden] = delen;
    return (
      (uren ?? 0) * 3_600_000 +
      (minuten ?? 0) * 60_000 +
      (seconden ?? 0) * 1000
    );
  }

  const patroon = /(\d+(?:[.,]\d+)?)\s*(ms|u|h|m|s)/g;
  let totaal = 0;
  let rest = waarde;
  let gevonden = false;
  for (const match of waarde.matchAll(patroon)) {
    gevonden = true;
    const aantal = Number((match[1] ?? "0").replace(",", "."));
    if (!Number.isFinite(aantal)) return null;
    const eenheid = match[2];
    if (eenheid === "ms") totaal += aantal;
    else if (eenheid === "s") totaal += aantal * 1000;
    else if (eenheid === "m") totaal += aantal * 60_000;
    else totaal += aantal * 3_600_000;
    rest = rest.replace(match[0], " ");
  }

  if (!gevonden) return null;
  if (rest.replace(/[\s+]/g, "") !== "") return null;
  return Math.round(totaal);
}

export function duurNaarTekst(milliseconden: number): string {
  const veilig = Math.max(0, Math.round(milliseconden));
  if (veilig === 0) return "0s";
  if (veilig % 3_600_000 === 0) return `${veilig / 3_600_000}u`;
  if (veilig % 60_000 === 0) return `${veilig / 60_000}m`;
  if (veilig % 1000 !== 0) return `${veilig}ms`;

  const uren = Math.floor(veilig / 3_600_000);
  const minuten = Math.floor((veilig % 3_600_000) / 60_000);
  const seconden = Math.floor((veilig % 60_000) / 1000);
  return `${uren ? `${uren}u` : ""}${minuten ? `${minuten}m` : ""}${seconden ? `${seconden}s` : ""}`;
}

export function leesKleur(tekst: string): string | null {
  const waarde = tekst.trim().toLowerCase();
  if ((KLEURNAMEN as readonly string[]).includes(waarde)) return waarde;
  const hex = waarde.replace(/^#/, "");
  if (/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/.test(hex)) return `#${hex}`;
  return null;
}

export function leesLijst(tekst: string): string[] {
  const items: string[] = [];
  let bron = tekst.trim();
  if (bron.length >= 2 && bron.startsWith('"') && bron.endsWith('"')) {
    bron = bron.slice(1, -1);
  }
  let huidig = "";

  for (let index = 0; index < bron.length; index += 1) {
    const teken = bron.charAt(index);
    if (teken === "\\" && bron.charAt(index + 1) === "|") {
      huidig += "|";
      index += 1;
      continue;
    }
    if (teken === "|") {
      const item = ontquoteer(huidig.trim());
      if (item) items.push(item);
      huidig = "";
      continue;
    }
    huidig += teken;
  }

  const laatste = ontquoteer(huidig.trim());
  if (laatste) items.push(laatste);
  return items;
}

export function schrijfLijst(items: readonly string[]): string {
  const samengevoegd = items
    .map((item) => item.replace(/\r?\n/g, " ").replace(/\|/g, "\\|"))
    .join(" | ");
  return /^\s|^>|^["']/.test(samengevoegd) ? `"${samengevoegd}"` : samengevoegd;
}

export function quoteer(waarde: string): string {
  if (!waarde) return '""';
  if (/^\s|\s$|^>|^["']/.test(waarde)) return `"${waarde}"`;
  return waarde;
}

function leesGetal(waarde: string): number | null {
  if (!/^[+-]?\d+(?:[.,]\d+)?$/.test(waarde)) return null;
  const getal = Number(waarde.replace(",", "."));
  return Number.isFinite(getal) ? getal : null;
}

/**
 * Leest één waarde volgens het schema. Een lege waarde betekent "niet gezet"
 * (behalve bij een lijst: dan is het een lege lijst). Een fout levert een
 * diagnose op en laat het veld ongemoeid; de parser gaat altijd door.
 */
export function leesWaarde(
  veld: VeldDef,
  ruweWaarde: string,
  regel: number,
  meld: DiagnoseMelder,
  context: string,
): LeesUitkomst {
  const ruw = ruweWaarde.trim();
  const label = veld.label;

  if (!ruw) {
    if (veld.type === "lijst") return { gezet: true, waarde: [] };
    if (veld.verplicht) {
      meld(
        "fout",
        regel,
        "VERPLICHT_VELD",
        t("diagnose.VERPLICHT_VELD", { context, label }),
        {
          hint: t("diagnose.VERPLICHT_VELD.hint"),
          voorbeeld: `${label} => …`,
        },
      );
    }
    return { gezet: false };
  }

  switch (veld.type) {
    case "tekst":
    case "tekstblok":
    case "verwijzing":
      return { gezet: true, waarde: ontquoteer(ruw) };

    case "getal": {
      const getal = leesGetal(ruw);
      if (getal === null) {
        meld(
          "fout",
          regel,
          "ONGELDIG_GETAL",
          t("diagnose.ONGELDIG_GETAL", { label, waarde: ruw }),
          {
            hint: t("diagnose.ONGELDIG_GETAL.hint"),
            voorbeeld: `${label} => 3`,
          },
        );
        return { gezet: false };
      }
      if (veld.min !== undefined && getal < veld.min) {
        meld(
          "fout",
          regel,
          "BUITEN_BEREIK",
          t("diagnose.BUITEN_BEREIK.min", {
            label,
            minimum: veld.min,
            waarde: getal,
          }),
          { hint: t("diagnose.BUITEN_BEREIK.hint") },
        );
        return { gezet: false };
      }
      if (veld.max !== undefined && getal > veld.max) {
        meld(
          "fout",
          regel,
          "BUITEN_BEREIK",
          t("diagnose.BUITEN_BEREIK.max", {
            label,
            maximum: veld.max,
            waarde: getal,
          }),
          { hint: t("diagnose.BUITEN_BEREIK.hint") },
        );
        return { gezet: false };
      }
      return { gezet: true, waarde: getal };
    }

    case "duur": {
      const milliseconden = leesDuur(ruw);
      if (milliseconden === null) {
        meld(
          "fout",
          regel,
          "ONGELDIGE_DUUR",
          t("diagnose.ONGELDIGE_DUUR", { label, waarde: ruw }),
          {
            hint: t("diagnose.ONGELDIGE_DUUR.hint"),
            voorbeeld: `${label} => 20m`,
          },
        );
        return { gezet: false };
      }
      return { gezet: true, waarde: milliseconden };
    }

    case "jaNee": {
      const genormaliseerd = normaliseer(ruw);
      if (JA.has(genormaliseerd)) return { gezet: true, waarde: true };
      if (NEE.has(genormaliseerd)) return { gezet: true, waarde: false };
      meld(
        "fout",
        regel,
        "ONGELDIGE_JA_NEE",
        t("diagnose.ONGELDIGE_JA_NEE", { label, waarde: ruw }),
        { voorbeeld: `${label} => Ja` },
      );
      return { gezet: false };
    }

    case "keuze": {
      const opties = veld.waarden ?? [];
      const gekozen = opties.find(
        (optie) => normaliseer(optie) === normaliseer(ruw),
      );
      if (gekozen !== undefined) return { gezet: true, waarde: gekozen };
      meld(
        "fout",
        regel,
        "ONGELDIGE_KEUZE",
        t("diagnose.ONGELDIGE_KEUZE", {
          label,
          opties: opties.join(", "),
        }),
        {
          hint: t("diagnose.ONGELDIGE_KEUZE.hint", { waarde: ruw }),
          voorbeeld: `${label} => ${opties[0] ?? "…"}`,
        },
      );
      return { gezet: false };
    }

    case "lijst":
      return { gezet: true, waarde: leesLijst(ruw) };

    case "kleur": {
      const kleur = leesKleur(ruw);
      if (kleur) return { gezet: true, waarde: kleur };
      meld(
        "fout",
        regel,
        "ONGELDIGE_KLEUR",
        t("diagnose.ONGELDIGE_KLEUR", { label, waarde: ruw }),
        {
          hint: t("diagnose.ONGELDIGE_KLEUR.hint", {
            namen: KLEURNAMEN.join(", "),
          }),
          voorbeeld: `${label} => #1f5c40`,
        },
      );
      return { gezet: false };
    }
  }
}
